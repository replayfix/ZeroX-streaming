(function () {
  "use strict";
  window.__XUPER_DESKTOP__ = true;
  var appRoot = document.getElementById("app");
  appRoot.classList.toggle("zerox-public-profile", !window.xuperDesktopInfo?.canManageSettings);
  function markPointerInput(event) {
    if (event.pointerType === "mouse" && !appRoot.classList.contains("zerox-pointer-input")) {
      appRoot.classList.add("zerox-pointer-input");
    }
  }
  window.addEventListener("pointermove", markPointerInput, { capture: true, passive: true });
  window.addEventListener("pointerdown", markPointerInput, { capture: true, passive: true });
  window.addEventListener("keydown", function () {
    appRoot.classList.remove("zerox-pointer-input");
  }, true);

  var info = {
    modelName: "Windows PC",
    manufacturer: "PC",
    platformVersionMajor: 10,
    screenWidth: (window.screen && window.screen.width) || window.innerWidth || 1920,
    screenHeight: (window.screen && window.screen.height) || window.innerHeight || 1080,
    uhd: ((window.screen && window.screen.width) || 0) >= 3800
  };
  window.PalmSystem = {
    identifier: "XuperTV-PC",
    deviceInfo: JSON.stringify(info),
    platformBack: function () {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", keyCode: 27, which: 27, bubbles: true }));
    }
  };
  window.webOSTV = { platformBack: window.PalmSystem.platformBack };
  window.webOS = {
    systemInfo: { version: "Windows 10/11", modelName: "Windows PC" },
    deviceInfo: function (callback) {
      if (typeof callback === "function") callback({
        version: "10.0", versionMajor: 10, sdkVersion: "10.0",
        modelName: "Windows PC", manufacturer: "PC", uhd: info.uhd
      });
    },
    platformBack: window.PalmSystem.platformBack
  };
})();
