const BLOCKED_SITES = [
    "google.com",
    "bank",
    "payment",
];

const DOMAIN = location.hostname;
const STYLE_ID = "devboost-dark-mode-style";

/* ===============================
   DARK MODE CSS
=============================== */
const darkCSS = `
:root {
  color-scheme: dark !important;
}

html, body {
  background-color: #0f1115 !important;
  color: #f0f6fc !important;
}

* {
  background-color: transparent !important;
  color: inherit !important;
  border-color: #30363d !important;
}

a, a * {
  color: #58a6ff !important;
}

button, input, textarea, select {
  background-color: #161b22 !important;
  color: #f0f6fc !important;
  border: 1px solid #30363d !important;
}

pre, code, kbd, samp {
  background-color: #161b22 !important;
  color: #f0f6fc !important;
}

table, th, td {
  background-color: #0f1115 !important;
  border-color: #30363d !important;
}

img, video {
  background-color: transparent !important;
}
`;


/* ===============================
   APPLY / REMOVE
=============================== */
function enableDarkMode() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = darkCSS;
    document.head.appendChild(style);
}

function disableDarkMode() {
    const style = document.getElementById(STYLE_ID);
    if (style) style.remove();
}

/* ===============================
   AUTO APPLY ON RELOAD
=============================== */
chrome.storage.local.get("devboost_dark_sites", (res) => {
    const sites = res.devboost_dark_sites || {};
    const blocked = BLOCKED_SITES.some(site => DOMAIN.includes(site));
    if (sites[DOMAIN] && !blocked) {
        enableDarkMode();
    }
});

/* ===============================
   LISTEN FROM POPUP
=============================== */
chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "TOGGLE_DARK_MODE") {
        chrome.storage.local.get("devboost_dark_sites", (res) => {
            const sites = res.devboost_dark_sites || {};
            const enabled = !sites[DOMAIN];

            sites[DOMAIN] = enabled;
            chrome.storage.local.set({ devboost_dark_sites: sites });

            console.log(`[DevBoost] Dark mode ${enabled ? 'enabled' : 'disabled'} for ${DOMAIN}`);
            enabled ? enableDarkMode() : disableDarkMode();
        });
    }
});
