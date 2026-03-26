// ── State ────────────────────────────────────────────
let currentMode   = 'encode';
let decodeSubMode = 'single'; // 'single' | 'all'

// ── Mode Toggle ──────────────────────────────────────
function setMode(mode) {
  currentMode = mode;
  document.getElementById('tab-encode').classList.toggle('active', mode === 'encode');
  document.getElementById('tab-decode').classList.toggle('active', mode === 'decode');

  // Tampilkan sub-tabs hanya waktu decode
  document.getElementById('decodeSubField').style.display = mode === 'decode' ? '' : 'none';

  // Shift field: encode selalu tampil, decode hanya kalau single
  updateShiftVisibility();
  clearOutput();
}

function setDecodeMode(sub) {
  decodeSubMode = sub;
  document.getElementById('sub-single').classList.toggle('active', sub === 'single');
  document.getElementById('sub-all').classList.toggle('active', sub === 'all');
  updateShiftVisibility();
  clearOutput();
}

function updateShiftVisibility() {
  const show = currentMode === 'encode' || (currentMode === 'decode' && decodeSubMode === 'single');
  document.getElementById('shiftField').style.display = show ? '' : 'none';
}

function clearOutput() {
  const box = document.getElementById('outputBox');
  box.innerHTML = '—';
  box.classList.remove('has-result');
}

// ── Caesar Core ──────────────────────────────────────
function caesarShift(text, shift) {
  var result = "";

  for (var i = 0; i < text.length; i++) {
    var ch = text[i];

    if (/[a-z]/.test(ch)) {
      var base         = 97;                          // ASCII of 'a'
      var index        = ch.charCodeAt(0) - base;     // 0–25
      var shiftedIndex = ((index + shift) % 26 + 26) % 26;
      result += String.fromCharCode(shiftedIndex + base);

    } else if (/[A-Z]/.test(ch)) {
      var base         = 65;                          // ASCII of 'A'
      var index        = ch.charCodeAt(0) - base;     // 0–25
      var shiftedIndex = ((index + shift) % 26 + 26) % 26;
      result += String.fromCharCode(shiftedIndex + base);

    } else {
      result += ch; // not a letter, keep as-is
    }
  }

  return result;
}

// ── Run ──────────────────────────────────────────────
function run() {
  const text = document.getElementById('inputText').value;
  const box  = document.getElementById('outputBox');

  if (!text.trim()) {
    box.innerHTML = 'Input cannot be empty.';
    box.classList.remove('has-result');
    return;
  }

  if (currentMode === 'encode') {
    const shift = parseInt(document.getElementById('shiftVal').value, 10);
    if (isNaN(shift) || shift < 0 || shift > 25) {
      box.innerHTML = 'Shift must be between 0 and 25.';
      box.classList.remove('has-result');
      return;
    }
    box.innerHTML = caesarShift(text, shift);
    box.classList.add('has-result');

  } else if (decodeSubMode === 'single') {
    const shift = parseInt(document.getElementById('shiftVal').value, 10);
    if (isNaN(shift) || shift < 0 || shift > 25) {
      box.innerHTML = 'Shift must be between 0 and 25.';
      box.classList.remove('has-result');
      return;
    }
    const effectiveShift = (26 - shift) % 26;
    box.innerHTML = caesarShift(text, effectiveShift);
    box.classList.add('has-result');

  } else {
    // Semua kemungkinan shift 1–25
    let html = '<div class="decode-list">';
    for (let s = 1; s <= 25; s++) {
      const result = caesarShift(text, (26 - s) % 26);
      html += `
        <div class="decode-item">
          <span class="decode-item-label">Shift ${s}</span>
          <span class="decode-item-text">${result}</span>
        </div>`;
    }
    html += '</div>';
    box.innerHTML = html;
    box.classList.add('has-result');
  }
}

// ── Reset ────────────────────────────────────────────
function reset() {
  document.getElementById('inputText').value = '';
  document.getElementById('shiftVal').value  = 3;
  clearOutput();
}

// ── Enter shortcut ───────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.key === 'Enter') run();
});