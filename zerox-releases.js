"use strict";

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
  return {
    version,
    latest,
    status: newerVersion(tag, version) ? "available" : "current",
    notes: String(release.body || "").trim().slice(0, 8000),
    url: repository + "/releases/tag/" + tag,
    download: release.assets?.some(asset => asset.name === installer && asset.state === "uploaded")
      ? repository + "/releases/download/" + tag + "/" + installer : null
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

module.exports = { checkRelease, newerVersion };
