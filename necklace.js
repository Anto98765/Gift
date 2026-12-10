/* =========================================================
   necklace.js  –  logic of the necklace page (necklace.html)
   1. twinkling stars
   2. register the "service worker" (needed so the phone allows INSTALL)
   3. the install button
   ========================================================= */

/* ---------- 1. Stars ---------- */
(function makeStars() {
  const box = document.getElementById('stars');
  for (let i = 0; i < 45; i++) {
    const star = document.createElement('i');
    const size = 1 + Math.random() * 2.5;
    star.style.width = star.style.height = size + 'px';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDelay = Math.random() * 4 + 's';
    star.style.animationDuration = 2 + Math.random() * 3 + 's';
    box.appendChild(star);
  }
})();


/* ---------- 2. Service worker ---------- */
// The service worker (sw.js) lets the necklace work even without internet.
// Phones only offer "install" when a service worker exists.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => { /* ignore errors */ });
  });
}

// Ask the phone to keep the saved necklace safe (so it is not cleared when the phone is low on space)
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => { /* ignore errors */ });
}


/* ---------- 3. Install button ---------- */
const installArea = document.getElementById('install-area');
const installBtn  = document.getElementById('install-btn');
const installNote = document.getElementById('install-note');
const help        = document.getElementById('help');
const helpContent = document.getElementById('help-content');

// Is the page already running as an installed app? Then we hide the button.
const isInstalledApp =
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;      // (iPhone)

if (isInstalledApp) {
  installArea.hidden = true;
}

// Is this an iPhone / iPad?
const isIOS =
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Android Chrome tells us when installing is possible. We keep that "event" and
// use it when the button is pressed.
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();       // stop Chrome's own small banner
  installPrompt = event;
});

// Show the help window with some HTML inside
function openHelp(html) {
  helpContent.innerHTML = html;
  help.hidden = false;
}
document.getElementById('help-close').addEventListener('click', () => { help.hidden = true; });

// When the button is pressed
installBtn.addEventListener('click', async () => {

  // Case 1: Android / Chrome – show the real install window
  if (installPrompt) {
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    return;
  }

  // Case 2: the site is not on https (for example opened from a file) – install is impossible
  if (!window.isSecureContext) {
    openHelp('<p>Installing only works when the website is online with <b>https</b>.</p>' +
             '<p>Upload the site (for example to GitHub Pages) and open that link on the phone.</p>');
    return;
  }

  // Case 3: iPhone – no automatic install, so we explain the steps
  if (isIOS) {
    openHelp('<p><b>To save the necklace on your iPhone:</b></p>' +
             '<ol>' +
             '<li>Open this page in <b>Safari</b></li>' +
             '<li>Tap the <b>Share</b> button (the square with an arrow ⬆️)</li>' +
             '<li>Choose <b>Add to Home Screen</b></li>' +
             '<li>Tap <b>Add</b> 💛</li>' +
             '</ol>');
    return;
  }

  // Case 4: any other browser – explain the steps
  openHelp('<p><b>To save the necklace on your phone:</b></p>' +
           '<ol>' +
           '<li>Open the browser menu (⋮ or ⋯)</li>' +
           '<li>Tap <b>Install app</b> or <b>Add to Home screen</b></li>' +
           '<li>Tap <b>Install</b> 💛</li>' +
           '</ol>');
});

// After the install finished
window.addEventListener('appinstalled', () => {
  installBtn.textContent = '✅ Saved on your phone';
  installBtn.disabled = true;
  installNote.textContent = 'Open it from your home screen any time 💛';
});
