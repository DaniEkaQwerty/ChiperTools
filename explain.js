// ============================================================
//  CIPHER TOOLS — Standalone JavaScript (No I/O, No DOM)
//  Run with: node ciphers.js
// ============================================================


// ============================================================
//  1. CAESAR CIPHER
// ============================================================

function caesarEncode(text, shift) {
  shift = ((shift % 26) + 26) % 26;
  return text.split('').map(ch => {
    if (/[a-z]/.test(ch)) return String.fromCharCode((ch.charCodeAt(0) - 97 + shift) % 26 + 97);
    if (/[A-Z]/.test(ch)) return String.fromCharCode((ch.charCodeAt(0) - 65 + shift) % 26 + 65);
    return ch;
  }).join('');
}

function caesarDecode(text, shift) {
  return caesarEncode(text, 26 - ((shift % 26 + 26) % 26));
}

function caesarDecodeAll(text) {
  const results = {};
  for (let s = 1; s <= 25; s++) {
    results[`shift_${s}`] = caesarDecode(text, s);
  }
  return results;
}

// ── Caesar variables ─────────────────────────────────
const caesar_text     = "Hello World";
const caesar_shift    = 3;
const caesar_encoded  = caesarEncode(caesar_text, caesar_shift);
const caesar_decoded  = caesarDecode(caesar_encoded, caesar_shift);
const caesar_all      = caesarDecodeAll(caesar_encoded); // decode all shifts

console.log("=== CAESAR CIPHER ===");
console.log("Original :", caesar_text);
console.log("Shift    :", caesar_shift);
console.log("Encoded  :", caesar_encoded);
console.log("Decoded  :", caesar_decoded);
console.log("Decode All Shifts:");
const caesar_all_entries = Object.entries(caesar_all);
for (let i = 0; i < caesar_all_entries.length; i++) {
  const key   = caesar_all_entries[i][0];
  const value = caesar_all_entries[i][1];
  console.log("  " + key + ": " + value);
}


// ============================================================
//  2. RAIL FENCE CIPHER
// ============================================================

function buildPattern(len, rails) {
  const pattern = [];
  let rail = 0, dir = 1;
  for (let i = 0; i < len; i++) {
    pattern.push(rail);
    if (rail === 0) dir = 1;
    if (rail === rails - 1) dir = -1;
    rail += dir;
  }
  return pattern;
}

function railFenceEncode(text, rails) {
  if (rails < 2) throw new Error("Rails must be at least 2.");
  if (rails >= text.length) return text;
  const pattern = buildPattern(text.length, rails);
  const buckets = Array.from({ length: rails }, () => []);
  for (let i = 0; i < text.length; i++) buckets[pattern[i]].push(text[i]);
  return buckets.flat().join('');
}

function railFenceDecode(cipher, rails) {
  if (rails < 2) throw new Error("Rails must be at least 2.");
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
  const ptrs = Array(rails).fill(0);
  let result = '';
  for (let i = 0; i < len; i++) {
    const r = pattern[i];
    result += buckets[r][ptrs[r]++];
  }
  return result;
}

function railFenceDecodeAll(cipher) {
  const maxRails = Math.floor(cipher.length / 2) + 2;
  const results = {};
  for (let r = 2; r <= maxRails; r++) {
    results[`rails_${r}`] = railFenceDecode(cipher, r);
  }
  return results;
}

// Rail Fence variables
const rail_text     = "HELLOWORLD";
const rail_rails    = 3;
const rail_encoded  = railFenceEncode(rail_text, rail_rails);
const rail_decoded  = railFenceDecode(rail_encoded, rail_rails);
const rail_all      = railFenceDecodeAll(rail_encoded); // decode all possible rails

console.log("\n=== RAIL FENCE CIPHER ===");
console.log("Original :", rail_text);
console.log("Rails    :", rail_rails);
console.log("Encoded  :", rail_encoded);
console.log("Decoded  :", rail_decoded);
console.log("Decode All Rails:");
const rail_all_entries = Object.entries(rail_all);
for (let i = 0; i < rail_all_entries.length; i++) {
  const key   = rail_all_entries[i][0];
  const value = rail_all_entries[i][1];
  console.log("  " + key + ": " + value);
}


// ============================================================
//  3. MONOALPHABETIC CIPHER
// ============================================================

function monoEncode(text, key) {
  key = key.toUpperCase();
  return text.split('').map(ch => {
    if (/[A-Z]/.test(ch)) return key[ch.charCodeAt(0) - 65];
    if (/[a-z]/.test(ch)) return key[ch.charCodeAt(0) - 97].toLowerCase();
    return ch;
  }).join('');
}

function monoDecode(text, key) {
  key = key.toUpperCase();
  const reverse = Array(26);
  for (let i = 0; i < 26; i++) reverse[key.charCodeAt(i) - 65] = String.fromCharCode(i + 65);
  return text.split('').map(ch => {
    if (/[A-Z]/.test(ch)) return reverse[ch.charCodeAt(0) - 65];
    if (/[a-z]/.test(ch)) return reverse[ch.charCodeAt(0) - 97].toLowerCase();
    return ch;
  }).join('');
}

// Monoalphabetic variables
const mono_text     = "Hello World";
const mono_key      = "QWERTYUIOPASDFGHJKLZXCVBNM"; // 26 unique letters
const mono_encoded  = monoEncode(mono_text, mono_key);
const mono_decoded  = monoDecode(mono_encoded, mono_key);

console.log("\n=== MONOALPHABETIC CIPHER ===");
console.log("Original :", mono_text);
console.log("Key      :", mono_key);
console.log("Encoded  :", mono_encoded);
console.log("Decoded  :", mono_decoded);