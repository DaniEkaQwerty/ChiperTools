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
  document.getElementById('matrixError').textContent = '';
}

// ── Math helpers ─────────────────────────────────────
function mod(n, m) { return ((n % m) + m) % m; }

// Extended Euclidean — cari invers mod 26
function modInverse(a, m) {
  a = mod(a, m);
  for (let x = 1; x < m; x++) {
    if (mod(a * x, m) === 1) return x;
  }
  return null; // tidak ada invers
}

// Det 2x2 mod 26
function det2(k) {
  return mod(k[0][0] * k[1][1] - k[0][1] * k[1][0], 26);
}

// Invers matrix 2x2 mod 26
function invertMatrix2(k) {
  const d = det2(k);
  const dInv = modInverse(d, 26);
  if (dInv === null) return null;
  return [
    [mod( k[1][1] * dInv, 26), mod(-k[0][1] * dInv, 26)],
    [mod(-k[1][0] * dInv, 26), mod( k[0][0] * dInv, 26)]
  ];
}

// Kalikan vector [a, b] dengan matrix 2x2, mod 26
function multiplyBlock(mat, a, b) {
  return [
    mod(mat[0][0] * a + mat[0][1] * b, 26),
    mod(mat[1][0] * a + mat[1][1] * b, 26)
  ];
}

// ── Encode ───────────────────────────────────────────
function hillEncode(text, key) {
  // Filter huruf saja, uppercase
  let clean = text.toUpperCase().replace(/[^A-Z]/g, '');
  if (clean.length % 2 !== 0) clean += 'X'; // padding

  let result = '';
  for (let i = 0; i < clean.length; i += 2) {
    const a = clean.charCodeAt(i)     - 65;
    const b = clean.charCodeAt(i + 1) - 65;
    const [c, d] = multiplyBlock(key, a, b);
    result += String.fromCharCode(c + 65) + String.fromCharCode(d + 65);
  }
  return result;
}

// ── Decode ───────────────────────────────────────────
function hillDecode(cipher, key) {
  const inv = invertMatrix2(key);
  if (!inv) return null;
  return hillEncode(cipher, inv);
}

// ── Get key from inputs ──────────────────────────────
function getKey() {
  return [
    [parseInt(document.getElementById('k00').value, 10), parseInt(document.getElementById('k01').value, 10)],
    [parseInt(document.getElementById('k10').value, 10), parseInt(document.getElementById('k11').value, 10)]
  ];
}

// ── Run ──────────────────────────────────────────────
function run() {
  const text   = document.getElementById('inputText').value;
  const box    = document.getElementById('outputBox');
  const errEl  = document.getElementById('matrixError');

  if (!text.trim()) {
    box.innerHTML = 'Input tidak boleh kosong.';
    box.classList.remove('has-result');
    return;
  }

  const key = getKey();

  // Validasi nilai key
  for (const row of key) {
    for (const v of row) {
      if (isNaN(v) || v < 0 || v > 25) {
        errEl.textContent = 'Same key from 0 to 25 only.';
        return;
      }
    }
  }

  // Validasi det
  const d = det2(key);
  if (d === 0) {
    errEl.textContent = 'Determinant of the matrix is 0, the matrix is not valid (not invertible).';
    return;
  }
  if (modInverse(d, 26) === null) {
    errEl.textContent = `Determinant = ${d}, does not have an inverse modulo 26. Try a different key.`;
    return;
  }

  errEl.textContent = '';

  let result;
  if (currentMode === 'encode') {
    result = hillEncode(text, key);
  } else {
    result = hillDecode(text, key);
    if (result === null) {
      box.innerHTML = 'Key matrix is not invertible modulo 26.';
      box.classList.remove('has-result');
      return;
    }
  }

  box.innerHTML = result;
  box.classList.add('has-result');
}

// ── Reset ────────────────────────────────────────────
function reset() {
  document.getElementById('inputText').value = '';
  document.getElementById('k00').value = 3;
  document.getElementById('k01').value = 3;
  document.getElementById('k10').value = 2;
  document.getElementById('k11').value = 5;
  clearOutput();
}

// ── Enter shortcut ───────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.key === 'Enter') run();
});
