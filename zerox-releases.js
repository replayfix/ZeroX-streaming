"use strict";

const { createHash } = require("node:crypto");
const { createWriteStream } = require("node:fs");
const { mkdtemp, rename, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { Readable, Transform } = require("node:stream");
const { pipeline } = require("node:stream/promises");

const repository = "https://github.com/replayfix/ZeroX-streaming";
const endpoint = "https://api.github.com/repos/replayfix/ZeroX-streaming/releases/latest";
const versionPattern = /^v?(\d+)\.(\d+)\.(\d+)$/;
let pending;
let cached;

function newerVersion(candidate, installed) {
  const next = candidate.match(versionPattern);
  const current = installed.match(versionPattern);
  if (!next || !current) return false;
  for (let segment = 1; segment <= 3; segment++) {
    const difference = Number(next[segment]) - Number(current[segment]);
    if (difference) return difference > 0;
  }
  return false;
}

async function fetchRelease(version) {
  const response = await fetch(endpoint, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "ZeroX/" + version },
    signal: AbortSignal.timeout(8000)
  });
  if (response.status === 404) return { version, status: "unpublished" };
  if (!response.ok) throw new Error("GitHub HTTP " + response.status);
  const release = await response.json();
  const tag = release.tag_name;
  if (typeof tag !== "string" || !versionPattern.test(tag) || release.draft || release.prerelease) {
    throw new Error("Versión de GitHub inválida");
  }

  const latest = tag.replace(/^v/, "");
  const installer = "ZeroX-Setup-" + latest + "-x64.exe";
  const asset = release.assets?.find(asset => asset.name === installer && asset.state === "uploaded");
  return {
    version,
    latest,
    status: newerVersion(tag, version) ? "available" : "current",
    notes: String(release.body || "").trim().slice(0, 8000),
    download: asset && Number.isSafeInteger(asset.size) && asset.size > 0 && asset.size <= 1024 ** 3 &&
      /^sha256:[a-f0-9]{64}$/.test(asset.digest)
      ? { url: repository + "/releases/download/" + tag + "/" + installer, size: asset.size, digest: asset.digest }
      : null
  };
}

function checkRelease(version, force) {
  if (pending) return pending;
  if (!force && cached?.version === version) return Promise.resolve(cached);
  pending = fetchRelease(version)
    .then(result => (cached = result))
    .catch(() => ({ version, status: "error" }))
    .finally(() => { pending = null; });
  return pending;
}

async function prepareInstaller(version, requestedVersion, report) {
  report({ phase: "checking" });
  const release = await checkRelease(version, true);
  if (release.status !== "available" || release.latest !== requestedVersion || !release.download) {
    throw new Error("La actualización cambió o el instalador no está disponible. Vuelve a buscar actualizaciones.");
  }
  const { url, size, digest } = release.download;
  const folder = await mkdtemp(join(tmpdir(), "zerox-update-"));
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12 * 60 * 1000) });
    if (!response.ok || !response.body) throw new Error("No se pudo descargar la actualización.");
    const partial = join(folder, "download.part");
    const filename = join(folder, "ZeroX-Setup.exe");
    const hash = createHash("sha256");
    let received = 0;
    let previousPercent = -1;
    const monitor = new Transform({
      transform(chunk, encoding, callback) {
        received += chunk.length;
        if (received > size) return callback(new Error("El tamaño del instalador es incorrecto."));
        hash.update(chunk);
        const percent = Math.floor(received / size * 100);
        if (percent !== previousPercent) {
          previousPercent = percent;
          report({ phase: "downloading", percent });
        }
        callback(null, chunk);
      }
    });
    report({ phase: "downloading", percent: 0 });
    await pipeline(Readable.fromWeb(response.body), monitor, createWriteStream(partial, { flags: "wx" }));
    report({ phase: "verifying" });
    if (received !== size || "sha256:" + hash.digest("hex") !== digest) {
      throw new Error("No se pudo verificar el instalador descargado.");
    }
    await rename(partial, filename);
    return { folder, filename };
  } catch (error) {
    await rm(folder, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
}

module.exports = { checkRelease, newerVersion, prepareInstaller };
