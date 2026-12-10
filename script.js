/* =========================================================
   script.js  –  the story of the birthday page (index.html)
   ---------------------------------------------------------
   The story goes step by step:
     1. Cake falls in  →  title letters drop in
     2. Tap: blow out the candles
     3. Tap: cut the cake + make a wish
     4. Tap: envelope opens, message appears
     5. "I finished reading" button  →  gift appears
     6. Tap the gift  →  golden flash  →  necklace.html

   All the waiting times are written in milliseconds:
   1000 = 1 second. Change them if you want it faster / slower.
   ========================================================= */


/* ---------- 1. TEXTS & SETTINGS (edit these) ---------- */
const SETTINGS = {
  hintBlow: "👆 Tap the screen to blow out the candles",
  hintCut:  "👆 Tap again to cut the cake",
  wishText: "Make a wish ✨",
  hintNext: "👆 Tap the screen to continue",
  necklacePage: "necklace.html"      // the page that opens after the gift
};


/* ---------- 2. SMALL HELPERS ---------- */

// shortcut: $('hint') = document.getElementById('hint')
const $ = (id) => document.getElementById(id);

// wait(1000) pauses for 1 second (used with "await" below)
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// show one scene and hide the others
function showScene(id) {
  document.querySelectorAll('.scene').forEach((s) => s.classList.remove('active'));
  $(id).classList.add('active');
}

// show a hint text (fades out, changes the words, fades in)
function showHint(text, isWish = false, id = 'hint') {
  const el = $(id);
  el.classList.remove('show');
  setTimeout(() => {
    el.textContent = text;
    el.classList.toggle('wish', isWish);
    el.classList.add('show');
  }, 400);
}
function hideHint(id = 'hint') {
  $(id).classList.remove('show');
}


/* ---------- 3. DECORATIONS: STARS, CONFETTI, TITLE LETTERS ---------- */

// little twinkling stars in the background
function makeStars(count = 45) {
  for (let i = 0; i < count; i++) {
    const star = document.createElement('i');
    const size = 1 + Math.random() * 2.5;
    star.style.width = star.style.height = size + 'px';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDelay = Math.random() * 4 + 's';
    star.style.animationDuration = 2 + Math.random() * 3 + 's';
    $('stars').appendChild(star);
  }
}

// confetti falling from the top. You can pass your own colors.
function confetti(count = 60, colors = ['#ff6fa5', '#ffd166', '#6ee7ff', '#b388ff', '#7dffb2', '#ffffff']) {
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = 2.5 + Math.random() * 2.5 + 's';
    piece.style.animationDelay = Math.random() * 0.8 + 's';
    piece.style.setProperty('--drift', (Math.random() * 160 - 80) + 'px');
    $('confetti').appendChild(piece);
    setTimeout(() => piece.remove(), 6500);   // clean up
  }
}

// split the title into single letters so every letter can animate
function buildTitle() {
  let n = 0;                                   // counts the letters
  document.querySelectorAll('#title .line').forEach((line) => {
    const text = line.textContent;
    line.textContent = '';

    // Arabic letters must stay joined, so for Arabic we animate whole WORDS instead
    const isArabic = /[\u0600-\u06FF]/.test(text);
    const pieces = isArabic ? text.split(' ') : [...text];

    pieces.forEach((piece) => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = (!isArabic && piece === ' ') ? '\u00A0' : piece;
      // every letter starts a little later than the one before.
      // 1.7 = seconds before the first letter, 0.08 = gap between letters
      span.style.animationDelay = (1.7 + n * 0.08) + 's';
      line.appendChild(span);
      if (isArabic) line.appendChild(document.createTextNode(' '));
      n++;
    });
  });
}


/* ---------- 4. THE STORY ---------- */

// "step" tells us what the next tap should do:
//   0 = an animation is playing (taps are ignored)
//   1 = next tap blows out the candles
//   2 = next tap cuts the cake
//   3 = next tap opens the message
let step = 0;
let giftReady = false;
let letterReady = false;

/* ----- START: cake + title ----- */
async function startBirthday() {
  makeStars();
  buildTitle();
  await wait(4300);                 // wait for the cake and the title letters to finish
  confetti(70);
  showHint(SETTINGS.hintBlow);
  await wait(600);
  step = 1;
}

/* ----- TAPS on the cake screen ----- */
$('scene-cake').addEventListener('click', async () => {
  if (step === 1) {
    step = 0;
    await blowCandles();
    step = 2;
  } else if (step === 2) {
    step = 0;
    await cutCake();
    step = 3;
  } else if (step === 3) {
    step = 0;
    goToMessage();
  }
});

/* ----- Tap 1: blow out the candles ----- */
async function blowCandles() {
  hideHint();
  $('cake').classList.add('candles-out');   // CSS does the rest (flames off + smoke)
  await wait(1800);
  showHint(SETTINGS.hintCut);
  await wait(600);
}

/* ----- Tap 2: cut the cake and make a wish ----- */
async function cutCake() {
  hideHint();
  const body = $('cake-body');

  $('knife').classList.add('cut');          // the knife comes down
  await wait(900);

  // Make a COPY of the cake. CSS shows only the right part of the copy (the slice).
  const slice = body.cloneNode(true);
  slice.removeAttribute('id');
  slice.classList.add('slice');
  $('cake').appendChild(slice);
  body.classList.add('cut-away');           // the original cake loses that part
  await wait(60);
  slice.classList.add('away');              // the slice tips over
  confetti(60);
  await wait(1400);

  showHint(SETTINGS.wishText, true);        // "Make a wish ✨"
  await wait(3600);                         // time to make a wish 😉
  showHint(SETTINGS.hintNext);
  await wait(700);
}

/* ----- Tap 3: envelope opens and the message appears ----- */
async function goToMessage() {
  hideHint();
  showScene('scene-message');
  await wait(1800);                                   // envelope slides in
  $('envelope').classList.add('open');                // the flap opens
  await wait(1000);
  $('envelope').classList.add('rise');                // the paper slides up
  await wait(1400);
  $('scene-message').classList.add('read');           // the big letter appears

  // the paragraphs fade in one after another (0.7 seconds apart)
  const parts = [...$('paper').children];
  parts.forEach((el, i) => { el.style.animationDelay = (0.5 + i * 0.7) + 's'; });

  // wait until everything has appeared, then allow the button to show
  await wait((parts.length * 0.7 + 1.2) * 1000);
  letterReady = true;
  checkEnd();
}

// Show the "I finished reading" button only when she scrolled to the end of the letter
// (if the message is short and needs no scrolling, the button shows right away)
function checkEnd() {
  if (!letterReady) return;
  const paper = $('paper');
  const atEnd = paper.scrollTop + paper.clientHeight >= paper.scrollHeight - 8;
  $('finish-btn').classList.toggle('show', atEnd);
  $('scroll-hint').classList.toggle('show', !atEnd);
}
$('paper').addEventListener('scroll', checkEnd);
window.addEventListener('resize', checkEnd);

/* ----- Button: "I finished reading" -> gift ----- */
$('finish-btn').addEventListener('click', async () => {
  $('finish-btn').disabled = true;
  showScene('scene-gift');
  await wait(2400);                         // the gift drops in
  $('gift').classList.add('ready');         // it starts to wiggle
  showHint($('gift-hint').textContent, false, 'gift-hint');
  giftReady = true;
});

/* ----- Tap the gift: open it, then go to the necklace page ----- */
$('gift').addEventListener('click', async () => {
  if (!giftReady) return;
  giftReady = false;
  hideHint('gift-hint');
  $('gift').classList.remove('ready');
  $('gift').classList.add('open');          // lid flies away + golden light
  confetti(60, ['#ffd54f', '#fff3b0', '#ffb300', '#ffffff']);
  await wait(1400);
  $('flash').classList.add('show');         // golden flash covers the screen
  await wait(1000);
  window.location.href = SETTINGS.necklacePage;
});

// If she comes back with the "back" button, start the story again from the beginning
window.addEventListener('pageshow', (e) => {
  if (e.persisted) window.location.reload();
});

// GO!
startBirthday();
