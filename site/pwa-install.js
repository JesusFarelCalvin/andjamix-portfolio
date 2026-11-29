(function () {
  var DEFERRED = null;
  var DISMISS_KEY = "andjamix:pwa:dismissed";
  var INSTALLED_KEY = "andjamix:pwa:installed";
  var COOLDOWN = 14 * 24 * 60 * 60 * 1000; // 14 days
  var AUTO_DELAY = 4500;

  var modal = document.getElementById("pwa-install");
  var fab = document.getElementById("pwa-install-fab");
  var primary = document.getElementById("pwa-install-primary");
  var secondary = document.getElementById("pwa-install-secondary");
  var closeBtn = document.getElementById("pwa-install-close");
  var help = document.getElementById("pwa-install-help");
  if (!modal) return;

  function isStandalone() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true ||
      localStorage.getItem(INSTALLED_KEY) === "1"
    );
  }

  function isIOS() {
    return (
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  }

  function dismissedRecently() {
    var ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return ts > 0 && Date.now() - ts < COOLDOWN;
  }

  function show() {
    if (isStandalone()) return;
    help.hidden = true;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    if (fab) fab.hidden = true;
  }

  function hide() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    hide();
    if (fab && !isStandalone()) fab.hidden = false;
  }

  function showHelp() {
    var html;
    if (isIOS()) {
      html =
        "<strong>Install on iPhone/iPad:</strong> Tap the Share button in Safari, then choose <strong>Add to Home Screen</strong>.";
    } else {
      html =
        "<strong>Install from your browser:</strong> Open the browser menu (three dots) and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>. On desktop, use the install icon in the address bar.";
    }
    help.innerHTML = html;
    help.hidden = false;
  }

  function doInstall() {
    if (DEFERRED) {
      DEFERRED.prompt();
      DEFERRED.userChoice.then(function () {
        DEFERRED = null;
        hide();
        if (fab) fab.hidden = true;
      });
    } else {
      showHelp();
    }
  }

  primary.addEventListener("click", doInstall);
  secondary.addEventListener("click", dismiss);
  closeBtn.addEventListener("click", dismiss);
  if (fab) fab.addEventListener("click", show);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) dismiss();
  });

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    DEFERRED = e;
    if (!dismissedRecently()) {
      setTimeout(show, AUTO_DELAY);
    }
  });

  window.addEventListener("appinstalled", function () {
    localStorage.setItem(INSTALLED_KEY, "1");
    localStorage.removeItem(DISMISS_KEY);
    DEFERRED = null;
    hide();
    if (fab) fab.hidden = true;
  });

  // Auto-invite eligible first-time visitors (even if beforeinstallprompt is
  // unavailable, e.g. iOS) after a short delay.
  setTimeout(function () {
    if (!isStandalone() && !dismissedRecently()) show();
  }, AUTO_DELAY + 400);
})();