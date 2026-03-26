// ── State ────────────────────────────────────────────
let currentMode = 'encode';

// ── Mode Toggle ──────────────────────────────────────
function setMode(mode) {
  currentMode = mode;
  document.getElementById('tab-encode').classList.toggle('active', mode === 'encode');
  document.getElementById('tab-decode').classList.toggle('active', mode === 'decode');
  clearOutput();
}

function clearOutput() {
  const box = document.getElementById('outputBox');
  box.innerHTML = '—';
  box.classList.remove('has-result');
  document.getElementById('keyError').textContent = '';
}

// ── Validate key ─────────────────────────────────────
function validateKey(key) {
  if (key.length !== 26) return 'Key must be exactly 26 letters.';
  if (!/^[A-Z]+$/.test(key)) return 'Key must contain letters only (A–Z).';
  if (new Set(key).size !== 26) return 'Key must contain each letter exactly once.';
  return null;
} 

// ── Encode ───────────────────────────────────────────
function monoEncode(text, key) {
  var result = "";

  for (var i = 0; i < text.length; i++) {
    var ch = text[i];
    // ch = character

    if (/[A-Z]/.test(ch)) {
      // get position of letter in alphabet (A=0, B=1, ..., Z=25)
      var index = ch.charCodeAt(0) - 65;
      // use that position to look up the substitute letter in the key
      result += key[index];

    } else if (/[a-z]/.test(ch)) {
      // same thing but lowercase — look up using 97 (ASCII of 'a')
      var index = ch.charCodeAt(0) - 97;
      // key is uppercase, so convert the result back to lowercase
      result += key[index].toLowerCase();

    } else {
      // not a letter, keep as-is (spaces, punctuation, etc.)
      result += ch;
    }
  }

  return result;
}

// ── Decode ───────────────────────────────────────────
function monoDecode(text, key) {

  // encode:  alphabet[i] → key[i]
  // decode:  key[i] → alphabet[i]
  // so we build a reverse lookup: for each letter in key,
  // store what original alphabet letter it came from

  var reverse = new Array(26);

  for (var i = 0; i < 26; i++) {
    // key[i] is the substitute letter for alphabet position i
    // we want reverse[ position of key[i] ] = original letter at position i
    var substituteIndex  = key.charCodeAt(i) - 65;
    var originalLetter   = String.fromCharCode(i + 65);
    reverse[substituteIndex] = originalLetter;
  }

  // now use reverse the same way monoEncode uses key
  var result = "";

  for (var i = 0; i < text.length; i++) {
    var ch = text[i];

    if (/[A-Z]/.test(ch)) {
      var index = ch.charCodeAt(0) - 65;
      result += reverse[index];

    } else if (/[a-z]/.test(ch)) {
      var index = ch.charCodeAt(0) - 97;
      result += reverse[index].toLowerCase();

    } else {
      result += ch;
    }
  }

  return result;
}

// encode:  index huruf asli  → ambil key[index]
// decode:  index huruf cipher → ambil reverse[index]

// contoh key = "QWERTY..."
//   encode: A(0) → key[0] = 'Q'
//   decode: Q(16) → reverse[16] = 'A'

// ── Random Key ───────────────────────────────────────
function randomKey() {
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  for (let i = alpha.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [alpha[i], alpha[j]] = [alpha[j], alpha[i]];
  }
  document.getElementById('keyInput').value = alpha.join('');
  document.getElementById('keyError').textContent = '';
}

// ── Run ──────────────────────────────────────────────
function run() {
  const text  = document.getElementById('inputText').value;
  const raw   = document.getElementById('keyInput').value.toUpperCase().trim();
  const box   = document.getElementById('outputBox');
  const errEl = document.getElementById('keyError');

  if (!text.trim()) {
    box.innerHTML = 'Input cannot be empty.';
    box.classList.remove('has-result');
    return;
  }

  const err = validateKey(raw);
  if (err) {
    errEl.textContent = err;
    return;
  }

  errEl.textContent = '';
  const result = currentMode === 'encode' ? monoEncode(text, raw) : monoDecode(text, raw);
  box.innerHTML = result;
  box.classList.add('has-result');
}

// ── Reset ────────────────────────────────────────────
function reset() {
  document.getElementById('inputText').value = '';
  document.getElementById('keyInput').value  = '';
  clearOutput();
}

// ── Enter shortcut ───────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.key === 'Enter') run();
});
