// ── State ──────────────────────────────────────────
let currentMode = 'encode';

// ── Mode Toggle ────────────────────────────────────
function setMode(mode) {
  currentMode = mode;
  document.getElementById('tab-encode').classList.toggle('active', mode === 'encode');
  document.getElementById('tab-decode').classList.toggle('active', mode === 'decode');

  document.getElementById('railsField').style.display = mode === 'encode' ? '' : 'none';

  clearOutput();
}

function clearOutput() {
  const box = document.getElementById('outputBox');
  box.innerHTML = '—';
  box.classList.remove('has-result');
  const err = document.getElementById('railsError');
  if (err) err.textContent = '';
}

// ── Build rail pattern ─────────────────────────────
function buildPattern(len, rails) {
  const pattern = [];

  // 'rail' tracks which rail we're currently on (0 to rails-1)
  // 'dir' is the direction: +1 = going down, -1 = going up
  let rail = 0;
  let dir  = 1;

  for (let i = 0; i < len; i++) {
    // record which rail position i belongs to
    pattern.push(rail);

    // hit the top rail (0) → start going down
    if (rail === 0)          dir = 1;

    // hit the bottom rail → start going up
    if (rail === rails - 1)  dir = -1;

    // move to next rail
    rail += dir;
  }

  // result: array of rail indices, one per character
  // e.g. rails=3, len=10 → [0,1,2,1,0,1,2,1,0,1]
  //                          ↑ this is the period pattern repeating
  return pattern;
}

// ── Encode ─────────────────────────────────────────
function railFenceEncode(text, rails) {
  // if rails >= text length, zig-zag has no effect
  if (rails >= text.length) return text;

  // get the rail index for every character position
  // e.g. "HELLOWORLD" → [0,1,2,1,0,1,2,1,0,1]
  const pattern = buildPattern(text.length, rails);

  // create one empty bucket per rail
  // buckets[0] collects chars on rail 0, buckets[1] on rail 1, etc.
  const buckets = Array.from({ length: rails }, () => []);

  for (let i = 0; i < text.length; i++) {
    // pattern[i] tells us which rail char i belongs to
    buckets[pattern[i]].push(text[i]);
  }

  // read rail by rail from top to bottom → that's the ciphertext
  // buckets.flat() merges [['H','O'],['E','L','W','R','D'],['L','O']]
  // into ['H','O','E','L','W','R','D','L','O'] → "HOELWRDLO"
  return buckets.flat().join('');
}

// ── Decode ─────────────────────────────────────────
function railFenceDecode(cipher, rails) {
  if (rails >= cipher.length) return cipher;
  const len = cipher.length;
  const pattern = buildPattern(len, rails);

  const counts = Array(rails).fill(0);
  for (const r of pattern) counts[r]++;

  const buckets = [];
  let idx = 0;
  for (let r = 0; r < rails; r++) {
    buckets.push(cipher.slice(idx, idx + counts[r]).split(''));
    idx += counts[r];
  }

  const railPtrs = Array(rails).fill(0);
  let result = '';
  for (let i = 0; i < len; i++) {
    const r = pattern[i];
    result += buckets[r][railPtrs[r]++];
  }
  return result;
}

// ── Run ────────────────────────────────────────────
function run() {
  const text = document.getElementById('inputText').value;
  const box  = document.getElementById('outputBox');

  if (!text.trim()) {
    box.innerHTML = 'Empty input is not allowed.';
    box.classList.remove('has-result');
    return;
  }

  if (currentMode === 'encode') {
    const rails   = parseInt(document.getElementById('railsVal').value, 10);
    const errEl   = document.getElementById('railsError');
    const maxRails = Math.floor(text.length / 2) + 2; // 1/2 panjang + 2 untuk kasus zig-zag minimal

    if (isNaN(rails) || rails < 2) {
      errEl.textContent = 'Number of rails must be at least 2.';
      return;
    }

    if (rails > maxRails) {
      errEl.textContent = `Maximum ${maxRails} rails for this text (½ length + 2).`;
      return;
    }

    errEl.textContent = '';
    const result = railFenceEncode(text, rails);
    box.innerHTML = result;
    box.classList.add('has-result');

  } else {
    // Decode: tampilkan semua kemungkinan rel 2 s/d ½ panjang + 2
    const maxRails = Math.floor(text.length / 2) + 2;
    let html = '<div class="decode-list">';

    for (let r = 2; r <= maxRails; r++) {
      const result = railFenceDecode(text, r);
      html += `
        <div class="decode-item">
          <span class="decode-item-label">Rail ${r}: </span>
          <span class="decode-item-text">${result}</span>
        </div>`;
    }

    html += '</div>';
    box.innerHTML = html;
    box.classList.add('has-result');
  }
}

// ── Reset ──────────────────────────────────────────
function reset() {
  document.getElementById('inputText').value = '';
  if (document.getElementById('railsVal'))
    document.getElementById('railsVal').value = 3;
  clearOutput();
}

// ── Enter shortcut ─────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.key === 'Enter') run();
});