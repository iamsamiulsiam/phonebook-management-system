"use strict";

/* ============ Algorithms (ported from phonebook-final.c) ============ */
class Trie {
  constructor() { this.root = { children: {}, ids: [] }; }
  insert(word, id) {
    let n = this.root;
    for (const ch of word.toLowerCase()) {
      if (!n.children[ch]) n.children[ch] = { children: {}, ids: [] };
      n = n.children[ch];
      n.ids.push(id);
    }
  }
  prefix(p) {
    let n = this.root;
    for (const ch of p.toLowerCase()) {
      n = n.children[ch];
      if (!n) return [];
    }
    return n.ids.slice();
  }
}

function levenshtein(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}

function kmpSearch(text, pattern) {
  text = String(text || "").toLowerCase();
  pattern = String(pattern || "").toLowerCase();
  if (!pattern) return true;
  const lps = [0];
  let len = 0;
  for (let i = 1; i < pattern.length;) {
    if (pattern[i] === pattern[len]) lps[i++] = ++len;
    else if (len) len = lps[len - 1];
    else lps[i++] = 0;
  }
  let j = 0;
  for (let i = 0; i < text.length;) {
    if (text[i] === pattern[j]) {
      i++; j++;
      if (j === pattern.length) return true;
    } else if (j) j = lps[j - 1];
    else i++;
  }
  return false;
}

function mergeSort(arr, cmp) {
  if (arr.length < 2) return arr;
  const mid = arr.length >> 1;
  const L = mergeSort(arr.slice(0, mid), cmp);
  const R = mergeSort(arr.slice(mid), cmp);
  const out = [];
  let i = 0, j = 0;
  while (i < L.length && j < R.length) out.push(cmp(L[i], R[j]) <= 0 ? L[i++] : R[j++]);
  return out.concat(L.slice(i), R.slice(j));
}

/* ============ Inline Material SVG Icons ============ */
const ICONS = {
  person: '<svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>',
  starOutline: '<svg viewBox="0 0 24 24"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>',
  trending: '<svg viewBox="0 0 24 24"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>',
  history: '<svg viewBox="0 0 24 24"><path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>',
  emergency: '<svg viewBox="0 0 24 24"><path d="M12 2 1 21h22L12 2zm1 14h-2v-2h2v2zm0-4h-2V8h2v4z"/></svg>',
  newReleases: '<svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>',
  fix: '<svg viewBox="0 0 24 24"><path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M7 2v11h3v9l7-12h-4l4-8z"/></svg>',
  label: '<svg viewBox="0 0 24 24"><path d="M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z"/></svg>',
  call: '<svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>',
  msg: '<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>',
  location: '<svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',
  cake: '<svg viewBox="0 0 24 24"><path d="M12 6c1.11 0 2-.9 2-2 0-.38-.1-.73-.29-1.03L12 0l-1.71 2.97c-.19.3-.29.65-.29 1.03 0 1.1.9 2 2 2zm4.6 9.99-1.07-1.07-1.08 1.07c-1.3 1.3-3.58 1.31-4.89 0l-1.07-1.07-1.09 1.07C6.75 16.64 5.88 17 4.96 17c-.73 0-1.4-.23-1.96-.61V21c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-4.61c-.56.38-1.23.61-1.96.61-.92 0-1.79-.36-2.44-1.01zM18 9h-5V7h-2v2H6c-1.66 0-3 1.34-3 3v1.54c0 1.08.88 1.96 1.96 1.96.52 0 1.02-.2 1.38-.57l2.14-2.13 2.13 2.13c.74.74 2.03.74 2.77 0l2.14-2.13 2.13 2.13c.37.37.86.57 1.38.57 1.08 0 1.96-.88 1.96-1.96V12c.01-1.66-1.33-3-2.99-3z"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>',
  restore: '<svg viewBox="0 0 24 24"><path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
  dup: '<svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
  backup: '<svg viewBox="0 0 24 24"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM17 13l-5 5-5-5h3V9h4v4h3z"/></svg>',
  reset: '<svg viewBox="0 0 24 24"><path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>',
  info: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'
};

/* Google Contacts pastel/vibrant avatar palette */
const AVATAR_COLORS = [
  "#1a73e8", "#1e8e3e", "#d93025", "#f29900",
  "#9334e6", "#00897b", "#e8710a", "#c2185b",
  "#3949ab", "#039be5", "#7cb342", "#6d4c41"
];

function avatarColor(name) {
  let h = 0;
  const s = String(name || "");
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

/* ============ State ============ */
const KEY = "phonebook.v1";
const THEME_KEY = "phonebook.theme";
const LAYOUT_KEY = "phonebook.layout";

const SEED = [];

let state;
try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
if (!state || !Array.isArray(state.contacts)) {
  state = { contacts: JSON.parse(JSON.stringify(SEED)), deleted: [], recentCalls: [], nextId: 1 };
}

let view = "contacts";
let layoutMode = localStorage.getItem(LAYOUT_KEY) || "list";
let editingId = null;
let lastDeleted = null;
let toastTimer = null;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
}
save();

/* ============ Helpers ============ */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));
const initials = n => String(n || "").trim().split(/\s+/).map(w => w[0] || "").slice(0, 2).join("").toUpperCase() || "?";
const byId = id => state.contacts.find(c => c.id === id);

function toast(msg, undo) {
  $("toastMsg").textContent = msg;
  $("toastBtn").hidden = !undo;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), undo ? 6000 : 2800);
}

$("toastBtn").onclick = () => {
  if (lastDeleted) {
    if (state.contacts.some(c => c.phone === lastDeleted.phone)) {
      toast("A contact with this phone already exists. Undo cancelled.");
    } else {
      state.deleted = state.deleted.filter(c => c.id !== lastDeleted.id);
      state.contacts.push(lastDeleted);
      save();
      render();
      toast(`Restored ${lastDeleted.name}.`);
    }
    lastDeleted = null;
  }
  $("toast").classList.remove("show");
};

function download(name, content, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: type || "text/plain" }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function copyText(text, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast(`${label} copied`)).catch(() => toast(`Copied: ${text}`));
  } else {
    toast(`${label}: ${text}`);
  }
}

/* ============ Theme ============ */
function applyTheme(t) {
  const isDark = t === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  $("themeBtn").innerHTML = isDark ? ICONS.sun : ICONS.moon;
  $("themeBtn").title = isDark ? "Switch to light mode" : "Switch to dark mode";
  const meta = $("themeColorMeta");
  if (meta) meta.setAttribute("content", isDark ? "#131314" : "#f8fafd");
  try { localStorage.setItem(THEME_KEY, isDark ? "dark" : "light"); } catch (e) { }
}
applyTheme(localStorage.getItem(THEME_KEY) || "light");

$("themeBtn").onclick = () => {
  const cur = document.documentElement.getAttribute("data-theme");
  applyTheme(cur === "dark" ? "light" : "dark");
};

/* ============ Search & Sort ============ */
let lastSearchMeta = null;

function searched(list) {
  const q = $("search").value.trim();
  const cat = $("categoryFilter").value || "All";
  let out = list;
  if (cat !== "All") out = out.filter(c => c.category === cat);
  lastSearchMeta = null;
  $("searchClearBtn").hidden = !q;
  if (!q) return out;

  const t0 = performance.now();
  const ql = q.toLowerCase();
  const digits = q.replace(/\D/g, "");

  // Trie prefix (name + each word)
  const trie = new Trie();
  state.contacts.forEach(c => {
    trie.insert(c.name, c.id);
    c.name.split(/\s+/).forEach(w => trie.insert(w, c.id));
  });
  const trieIds = new Set(trie.prefix(q));
  // Hash exact phone lookup
  const hashHit = new Map(state.contacts.map(c => [c.phone, c])).get(q);

  const scored = [];
  for (const c of out) {
    let score = 0;
    const phoneDigits = String(c.phone || "").replace(/\D/g, "");
    if (hashHit && c.id === hashHit.id) score = Math.max(score, 100);
    if (digits.length >= 4 && phoneDigits.endsWith(digits)) score = Math.max(score, 95);
    else if (digits.length >= 3 && phoneDigits.includes(digits)) score = Math.max(score, 80);
    const words = c.name.toLowerCase().split(/\s+/);
    if (c.name.toLowerCase() === ql) score = Math.max(score, 98);
    else if (words.some(w => w.startsWith(ql))) score = Math.max(score, 90);
    if (trieIds.has(c.id)) score = Math.max(score, 85);
    if (kmpSearch(c.name, q)) score = Math.max(score, 75);
    if (kmpSearch(c.phone, q) || kmpSearch(c.email, q)) score = Math.max(score, 70);
    if ([c.name, c.phone, c.email, c.address, c.category].join(" ").toLowerCase().includes(ql)) score = Math.max(score, 60);
    // Fuzzy (Levenshtein) for typo tolerance
    if (ql.length >= 3) {
      const limit = ql.length <= 4 ? 1 : 2;
      const dist = Math.min(...words.map(w => levenshtein(w, ql)), levenshtein(c.name.toLowerCase(), ql));
      if (dist <= limit) score = Math.max(score, 55 - dist * 5);
    }
    if (score > 0) scored.push({ c, score });
  }
  const result = mergeSort(scored, (a, b) => b.score - a.score || a.c.name.localeCompare(b.c.name)).map(x => x.c);

  const ms = performance.now() - t0;
  lastSearchMeta = { q, algoName: "Smart search", count: result.length, ms: ms < 0.01 ? "<0.01" : ms.toFixed(2) };
  return result;
}

function sorted(list) {
  if ($("search").value.trim()) return list; // already ranked by smart search
  const s = $("sortSel").value;
  if (s === "za") return mergeSort(list, (a, b) => b.name.localeCompare(a.name));
  if (s === "calls") return mergeSort(list, (a, b) => b.callCount - a.callCount);
  if (s === "recent") return mergeSort(list, (a, b) => b.id - a.id);
  return mergeSort(list, (a, b) => a.name.localeCompare(b.name));
}

/* ============ Navigation ============ */
const VIEW_TITLES = {
  contacts: "Contacts",
  favorites: "Favorites",
  emergency: "Emergency",
  top5: "Frequent",
  recentCalls: "Recents",
  recentAdded: "Recently added",
  deleted: "Trash",
  stats: "Statistics",
  tools: "Merge & fix",
  benchmark: "Benchmark"
};

function renderNav() {
  const favCount = state.contacts.filter(c => c.favorite).length;
  const emgCount = state.contacts.filter(c => c.emergency).length;
  const cats = [...new Set(state.contacts.map(c => c.category))].sort();
  const curCat = $("categoryFilter").value || "All";

  const item = (k, icon, label, count, extraClass = "") => {
    const isActive = k === "contacts" ? (view === "contacts" && curCat === "All") : (view === k);
    return `
    <button class="nav-item ${isActive ? "active" : ""} ${extraClass}" data-view="${k}">
      ${icon}
      <span class="nav-label">${label}</span>
      ${count !== "" && count !== 0 ? `<span class="nav-count">${count}</span>` : ""}
    </button>
  `;
  };

  $("nav").innerHTML = `
    ${item("contacts", ICONS.person, "Contacts", state.contacts.length)}
    ${item("favorites", ICONS.star, "Favorites", favCount)}
    ${item("top5", ICONS.trending, "Frequent", Math.min(5, state.contacts.length))}
    ${item("recentCalls", ICONS.history, "Recents", state.recentCalls.length)}
    ${item("emergency", ICONS.emergency, "Emergency", emgCount, "emg-nav")}
    ${item("recentAdded", ICONS.newReleases, "Recently added", "")}

    <div class="nav-divider"></div>
    <div class="nav-section"><span>Fix &amp; manage</span></div>
    ${item("tools", ICONS.fix, "Merge & fix", "")}
    ${item("deleted", ICONS.trash, "Trash", state.deleted.length)}
    ${item("stats", ICONS.stats, "Statistics", "")}
    ${item("benchmark", ICONS.bolt, "Benchmark", "")}

    <div class="nav-divider"></div>
    <div class="nav-section"><span>Labels</span></div>
    ${cats.map(cat => {
      const cnt = state.contacts.filter(c => c.category === cat).length;
      const active = view === "contacts" && curCat === cat;
      return `
        <button class="nav-item ${active ? "active" : ""}" data-cat="${esc(cat)}">
          ${ICONS.label}
          <span class="nav-label">${esc(cat)}</span>
          <span class="nav-count">${cnt}</span>
        </button>`;
    }).join("")}
  `;

  document.querySelectorAll("#nav [data-view]").forEach(b => {
    b.onclick = () => {
      view = b.dataset.view;
      $("categoryFilter").value = "All";
      closeDrawer();
      render();
    };
  });
  document.querySelectorAll("#nav [data-cat]").forEach(b => {
    b.onclick = () => {
      view = "contacts";
      $("categoryFilter").value = b.dataset.cat;
      closeDrawer();
      render();
    };
  });

  // Update category dropdown
  const allCats = ["All", ...cats];
  $("categoryFilter").innerHTML = allCats.map(c =>
    `<option value="${esc(c)}" ${c === curCat ? "selected" : ""}>${c === "All" ? "All labels" : esc(c)}</option>`
  ).join("");

  // Sync mobile bottom nav
  document.querySelectorAll("#bottomNav [data-view]").forEach(b => {
    b.classList.toggle("active", b.dataset.view === view);
  });
}

/* ============ Contact Row & Card Markup ============ */
function avatarHtml(name, cls = "", photo = "") {
  if (photo && String(photo).startsWith("data:image/")) {
    return `<div class="avatar ${cls}"><img src="${esc(photo)}" alt=""></div>`;
  }
  return `<div class="avatar ${cls}" style="background:${avatarColor(name)}">${esc(initials(name))}</div>`;
}

function contactRow(c, deletedMode) {
  const starBtn = c.favorite
    ? `<button class="row-btn star-on" onclick="event.stopPropagation();toggleFav(${c.id})" title="Remove favorite">${ICONS.star}</button>`
    : `<button class="row-btn" onclick="event.stopPropagation();toggleFav(${c.id})" title="Add to favorites">${ICONS.starOutline}</button>`;

  const actions = deletedMode
    ? `<button class="row-btn" onclick="event.stopPropagation();restoreDeleted(${c.id})" title="Restore">${ICONS.restore}</button>
       <button class="row-btn del-icon" onclick="event.stopPropagation();permDelete(${c.id})" title="Delete forever">${ICONS.trash}</button>`
    : `<button class="row-btn call-icon" onclick="event.stopPropagation();simulateCall(${c.id})" title="Call">${ICONS.call}</button>
       ${starBtn}
       <button class="row-btn edit-icon" onclick="event.stopPropagation();openEdit(${c.id})" title="Edit">${ICONS.edit}</button>
       <button class="row-btn del-icon" onclick="event.stopPropagation();deleteContact(${c.id})" title="Delete">${ICONS.trash}</button>`;

  return `
    <div class="contact-row ${deletedMode ? "always-actions" : ""}" onclick="${deletedMode ? "" : `openDetail(${c.id})`}">
      <div class="col-name">
        ${avatarHtml(c.name, "", c.photo)}
        <div class="name-stack">
          <div class="c-name">
            <span>${esc(c.name)}</span>
            ${c.emergency ? `<span class="emg-dot">SOS</span>` : ""}
          </div>
          <div class="c-sub-mobile">${esc(c.phone)} · ${esc(c.category)}</div>
        </div>
      </div>
      <div class="col-email">${esc(c.email || "—")}</div>
      <div class="col-phone">${esc(c.phone)}</div>
      <div class="col-label">
        <span class="label-pill">${esc(c.category)}</span>
        <span class="calls-tiny" title="${c.callCount} calls">${c.callCount > 0 ? `${c.callCount}×` : ""}</span>
      </div>
      <div class="col-actions">${actions}</div>
    </div>
  `;
}

function contactCard(c, deletedMode) {
  return `
    <div class="m3-card" onclick="${deletedMode ? "" : `openDetail(${c.id})`}">
      <div class="m3-card-top">
        ${avatarHtml(c.name, "md", c.photo)}
        <div class="m3-card-title">
          <h3>${esc(c.name)}</h3>
          <div class="phone">${esc(c.phone)}</div>
        </div>
      </div>
      <div class="m3-card-meta">
        ${c.email ? `<div>${esc(c.email)}</div>` : ""}
        ${c.address ? `<div>${esc(c.address)}</div>` : ""}
      </div>
      <div class="m3-card-tags">
        <span class="m3-tag">${esc(c.category)}</span>
        <span class="m3-tag">${c.callCount} calls</span>
        ${c.favorite ? `<span class="m3-tag fav">★ Favorite</span>` : ""}
        ${c.emergency ? `<span class="m3-tag emg">SOS</span>` : ""}
      </div>
      <div class="m3-card-actions">
        ${deletedMode ? `
          <button class="btn-tonal" style="height:32px;padding:0 12px;font-size:12.5px" onclick="event.stopPropagation();restoreDeleted(${c.id})">Restore</button>
          <button class="btn-danger-tonal" style="height:32px;padding:0 12px;font-size:12.5px;margin-left:auto" onclick="event.stopPropagation();permDelete(${c.id})">Delete forever</button>
        ` : `
          <button class="pill-call-btn" onclick="event.stopPropagation();simulateCall(${c.id})">${ICONS.call}<span>Call</span></button>
          <button class="row-btn ${c.favorite ? "star-on" : ""}" style="margin-left:auto" onclick="event.stopPropagation();toggleFav(${c.id})" title="Favorite">${c.favorite ? ICONS.star : ICONS.starOutline}</button>
          <button class="row-btn" onclick="event.stopPropagation();openEdit(${c.id})" title="Edit">${ICONS.edit}</button>
          <button class="row-btn del-icon" onclick="event.stopPropagation();deleteContact(${c.id})" title="Delete">${ICONS.trash}</button>
        `}
      </div>
    </div>
  `;
}

function emptyState(icon, title, subtitle, actionHtml = "") {
  return `
    <div class="empty-state">
      <div class="empty-circle">${icon}</div>
      <h3>${title}</h3>
      <p>${subtitle}</p>
      ${actionHtml}
    </div>
  `;
}

function renderList(list, deletedMode, emptyTitle, emptySub) {
  if (!list.length) {
    const btn = !deletedMode && !($("search").value.trim())
      ? `<button class="btn-tonal" onclick="openCreate()">Create contact</button>`
      : "";
    return emptyState(ICONS.person, emptyTitle, emptySub, btn);
  }

  if (layoutMode === "grid") {
    return `<div class="card-grid">${list.map(c => contactCard(c, deletedMode)).join("")}</div>`;
  }

  const sortMode = $("sortSel").value;
  const showAlpha = !deletedMode && (sortMode === "az" || sortMode === "za") && view !== "recentAdded";
  let lastLetter = "";
  const rows = list.map(c => {
    let header = "";
    if (showAlpha) {
      const letter = (String(c.name || "").trim()[0] || "#").toUpperCase();
      if (letter !== lastLetter) {
        lastLetter = letter;
        header = `<div class="alpha-header">${esc(letter)}</div>`;
      }
    }
    return header + contactRow(c, deletedMode);
  }).join("");

  return `
    <div class="contacts-table-head">
      <div class="col-name-h">Name</div>
      <div class="col-email">Email</div>
      <div class="col-phone">Phone number</div>
      <div class="col-label">Label</div>
      <div class="col-actions-h" style="text-align:right">Actions</div>
    </div>
    ${rows}
  `;
}

/* ============ Main Render ============ */
function render() {
  renderNav();

  const isListView = ["contacts", "favorites", "emergency", "recentAdded"].includes(view);
  $("categoryFilter").style.display = isListView ? "" : "none";
  $("sortSel").style.display = isListView && view !== "recentAdded" ? "" : "none";
  document.querySelector(".view-toggle").style.display = isListView || view === "deleted" ? "inline-flex" : "none";
  $("viewListBtn").classList.toggle("active", layoutMode === "list");
  $("viewGridBtn").classList.toggle("active", layoutMode === "grid");

  const curCat = $("categoryFilter").value || "All";
  let title = VIEW_TITLES[view] || "Contacts";
  if (view === "contacts" && curCat !== "All") title = curCat;
  $("viewTitle").textContent = title;

  const el = $("view");
  $("searchStatus").hidden = true;

  if (view === "contacts") {
    const list = sorted(searched(state.contacts));
    $("viewCount").textContent = `(${list.length})`;
    el.innerHTML = renderList(list, false, "No contacts found", "Try another search term or add a new contact.");
  } else if (view === "favorites") {
    const list = sorted(searched(state.contacts.filter(c => c.favorite)));
    $("viewCount").textContent = `(${list.length})`;
    el.innerHTML = renderList(list, false, "No favorites yet", "Star contacts to keep them handy here.");
  } else if (view === "emergency") {
    const list = sorted(searched(state.contacts.filter(c => c.emergency)));
    $("viewCount").textContent = `(${list.length})`;
    el.innerHTML = renderList(list, false, "No emergency contacts", "Mark important contacts as emergency for quick access.");
  } else if (view === "recentAdded") {
    const list = searched(mergeSort(state.contacts, (a, b) => b.id - a.id));
    $("viewCount").textContent = `(${list.length})`;
    el.innerHTML = renderList(list, false, "No contacts yet", "Contacts you create will appear here first.");
  } else if (view === "deleted") {
    $("viewCount").textContent = `(${state.deleted.length})`;
    const banner = state.deleted.length
      ? `<div class="trash-banner">${ICONS.trash}<span>Deleted contacts can be restored or permanently removed.</span></div>`
      : "";
    el.innerHTML = banner + renderList(state.deleted, true, "Trash is empty", "Contacts you delete will appear here.");
  } else if (view === "top5") {
    const top = mergeSort(state.contacts, (a, b) => b.callCount - a.callCount).slice(0, 5);
    $("viewCount").textContent = `(${top.length})`;
    el.innerHTML = `
      <div class="m3-panel">
        <h2>Most contacted</h2>
        <p class="panel-sub">Top 5 most frequently called contacts ranked using Max-Heap priority order.</p>
        ${top.length ? top.map((c, i) => `
          <div class="list-item" onclick="openDetail(${c.id})">
            <div class="rank-circle ${i === 0 ? "top1" : ""}">${i + 1}</div>
            ${avatarHtml(c.name, "", c.photo)}
            <div class="list-item-main">
              <div class="li-title">${esc(c.name)}</div>
              <div class="li-sub">${esc(c.phone)} · ${c.callCount} calls</div>
            </div>
            <button class="pill-call-btn" onclick="event.stopPropagation();simulateCall(${c.id})">${ICONS.call}<span>Call</span></button>
          </div>
        `).join("") : `<p class="li-sub">No contacts yet.</p>`}
      </div>
    `;
  } else if (view === "recentCalls") {
    $("viewCount").textContent = `(${state.recentCalls.length})`;
    el.innerHTML = `
      <div class="m3-panel">
        <h2>Recent calls</h2>
        <p class="panel-sub">Ordered most recent first using an LRU cache (up to 20 entries).</p>
        ${state.recentCalls.length ? state.recentCalls.map(r => {
          const c = byId(r.id);
          return `
            <div class="list-item" onclick="${c ? `openDetail(${c.id})` : ""}">
              ${avatarHtml(r.name, "", c ? c.photo : "")}
              <div class="list-item-main">
                <div class="li-title">${esc(r.name)}</div>
                <div class="li-sub">${esc(r.phone)} · ${esc(r.time)}</div>
              </div>
              ${c ? `<button class="pill-call-btn" onclick="event.stopPropagation();simulateCall(${c.id})">${ICONS.call}<span>Call</span></button>` : ""}
            </div>
          `;
        }).join("") : emptyState(ICONS.history, "No recent calls", "Call any contact or use the keypad to start your call history.")}
      </div>
    `;
  } else if (view === "stats") {
    const cats = {};
    state.contacts.forEach(c => cats[c.category] = (cats[c.category] || 0) + 1);
    const max = Math.max(1, ...Object.values(cats));
    const totalCalls = state.contacts.reduce((s, c) => s + c.callCount, 0);
    $("viewCount").textContent = "";
    el.innerHTML = `
      <div class="m3-panel">
        <h2>Overview</h2>
        <p class="panel-sub">Summary of your contacts, labels, and calling activity.</p>
        <div class="stat-grid">
          <div class="stat-card"><div class="s-val">${state.contacts.length}</div><div class="s-lbl">Total contacts</div></div>
          <div class="stat-card"><div class="s-val">${state.contacts.filter(c => c.favorite).length}</div><div class="s-lbl">Favorites</div></div>
          <div class="stat-card"><div class="s-val">${state.contacts.filter(c => c.emergency).length}</div><div class="s-lbl">Emergency</div></div>
          <div class="stat-card"><div class="s-val">${totalCalls}</div><div class="s-lbl">Total calls</div></div>
          <div class="stat-card"><div class="s-val">${Object.keys(cats).length}</div><div class="s-lbl">Labels</div></div>
          <div class="stat-card"><div class="s-val">${state.deleted.length}</div><div class="s-lbl">In Trash</div></div>
        </div>
        <h2>Contacts by label</h2>
        <div style="margin-top:12px">
          ${Object.entries(cats).map(([k, v]) => `
            <div class="bar-row">
              <span class="b-name">${esc(k)}</span>
              <div class="bar-track"><div class="bar-fill" style="width:${(v / max * 100).toFixed(1)}%"></div></div>
              <b>${v}</b>
            </div>
          `).join("") || `<p class="panel-sub">No data yet.</p>`}
        </div>
      </div>
    `;
  } else if (view === "tools") {
    $("viewCount").textContent = "";
    el.innerHTML = `
      <div class="m3-panel">
        <h2>Contact tools</h2>
        <p class="panel-sub">Find duplicate numbers, export CSV, or back up and restore your phonebook.</p>
        <div class="tools-grid">
          <button class="tool-card" onclick="findDuplicates()">
            <div class="tool-icon">${ICONS.dup}</div>
            <h3>Find duplicates</h3>
            <p>Scan all contacts for matching phone numbers.</p>
          </button>
          <button class="tool-card" onclick="exportCSV()">
            <div class="tool-icon">${ICONS.download}</div>
            <h3>Export to CSV</h3>
            <p>Download a spreadsheet-ready copy of your contacts.</p>
          </button>
          <button class="tool-card" onclick="createBackup()">
            <div class="tool-icon">${ICONS.backup}</div>
            <h3>Create backup</h3>
            <p>Save contacts, trash, and call history as JSON.</p>
          </button>
          <button class="tool-card" onclick="document.getElementById('restoreFile').click()">
            <div class="tool-icon">${ICONS.upload}</div>
            <h3>Restore backup</h3>
            <p>Import a previously saved phonebook JSON backup.</p>
          </button>
          <button class="tool-card warn" onclick="resetDemo()">
            <div class="tool-icon">${ICONS.reset}</div>
            <h3>Reset sample data</h3>
            <p>Clear all contacts and start fresh.</p>
          </button>
        </div>
        <div id="toolResult" style="margin-top:16px"></div>
      </div>
    `;
  } else if (view === "benchmark") {
    $("viewCount").textContent = "";
    el.innerHTML = `
      <div class="m3-panel">
        <h2>Search benchmark · 10,000 contacts</h2>
        <p class="panel-sub">Compares Linear Search O(N), Trie prefix search O(L), and Hash Table lookup O(1) — matching menu 27 of phonebook-final.c.</p>
        <button class="btn-filled" onclick="runBenchmark()">${ICONS.play}<span>Run benchmark</span></button>
        <div id="benchResult" style="margin-top:18px"></div>
      </div>
    `;
  }

  if (lastSearchMeta && isListView) {
    $("searchStatus").hidden = false;
    $("searchStatus").innerHTML = `
      <span class="ss-badge">${esc(lastSearchMeta.algoName)}</span>
      <span>${lastSearchMeta.count} match${lastSearchMeta.count === 1 ? "" : "es"} for "${esc(lastSearchMeta.q)}" in ${lastSearchMeta.ms} ms</span>
      <button type="button" class="ss-clear" id="ssClearBtn">Clear</button>
    `;
    $("ssClearBtn").onclick = clearSearch;
  }
}

function clearSearch() {
  $("search").value = "";
  $("searchClearBtn").hidden = true;
  render();
}

/* ============ Detail View (Google Contacts style) ============ */
function openDetail(id) {
  const c = byId(id);
  if (!c) return;

  $("detailSheet").innerHTML = `
    <div class="detail-topbar">
      <button class="icon-btn" onclick="closeDetail()" title="Back" aria-label="Back">${ICONS.back}</button>
      <div class="detail-topbar-right">
        <button class="icon-btn ${c.favorite ? "star-on" : ""}" style="${c.favorite ? "color:var(--amber)" : ""}" onclick="toggleFav(${c.id});openDetail(${c.id})" title="Favorite">${c.favorite ? ICONS.star : ICONS.starOutline}</button>
        <button class="icon-btn" onclick="closeDetail();openEdit(${c.id})" title="Edit">${ICONS.edit}</button>
        <button class="icon-btn" style="color:var(--red)" onclick="deleteContact(${c.id})" title="Delete">${ICONS.trash}</button>
      </div>
    </div>

    <div class="detail-hero">
      ${avatarHtml(c.name, "lg", c.photo)}
      <div class="detail-name">${esc(c.name)}</div>
      <div class="detail-badges">
        <span class="label-pill">${esc(c.category)}</span>
        ${c.favorite ? `<span class="m3-tag fav">★ Favorite</span>` : ""}
        ${c.emergency ? `<span class="m3-tag emg">Emergency</span>` : ""}
      </div>
    </div>

    <div class="detail-actions">
      <button class="circle-action call-act" onclick="simulateCall(${c.id});openDetail(${c.id})">
        <span class="ca-ico">${ICONS.call}</span>
        <span>Call</span>
      </button>
      <a class="circle-action" href="sms:${encodeURIComponent(c.phone)}">
        <span class="ca-ico">${ICONS.msg}</span>
        <span>Text</span>
      </a>
      ${c.email ? `
      <a class="circle-action" href="mailto:${encodeURIComponent(c.email)}">
        <span class="ca-ico">${ICONS.mail}</span>
        <span>Email</span>
      </a>` : ""}
      <button class="circle-action" onclick="copyText('${esc(c.phone).replace(/'/g, "\\'")}','Phone number')">
        <span class="ca-ico">${ICONS.copy}</span>
        <span>Copy</span>
      </button>
    </div>

    <div class="detail-card">
      <h3>Contact details</h3>
      <div class="detail-item">
        ${ICONS.call}
        <div>
          <div class="di-val">${esc(c.phone)}</div>
          <div class="di-lbl">Mobile · ${c.callCount} call${c.callCount === 1 ? "" : "s"}</div>
        </div>
      </div>
      ${c.email ? `
      <div class="detail-item">
        ${ICONS.mail}
        <div>
          <div class="di-val">${esc(c.email)}</div>
          <div class="di-lbl">Email</div>
        </div>
      </div>` : ""}
      ${c.address ? `
      <div class="detail-item">
        ${ICONS.location}
        <div>
          <div class="di-val">${esc(c.address)}</div>
          <div class="di-lbl">Address</div>
        </div>
      </div>` : ""}
      ${c.birthday ? `
      <div class="detail-item">
        ${ICONS.cake}
        <div>
          <div class="di-val">${esc(c.birthday)}</div>
          <div class="di-lbl">Birthday</div>
        </div>
      </div>` : ""}
    </div>

    <div class="detail-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div>
        <div class="di-lbl">Contact ID</div>
        <div class="di-val">#${c.id}</div>
      </div>
      <button class="btn-outlined" onclick="toggleEmg(${c.id});openDetail(${c.id})">
        ${c.emergency ? "Remove emergency" : "Mark emergency"}
      </button>
    </div>
  `;

  $("detailBg").classList.add("open");
}

function closeDetail() {
  $("detailBg").classList.remove("open");
}
$("detailBg").addEventListener("click", e => {
  if (e.target === $("detailBg")) closeDetail();
});

/* ============ Dialpad (Google Phone style) ============ */
const DIAL_KEYS = [
  ["1", ""], ["2", "ABC"], ["3", "DEF"],
  ["4", "GHI"], ["5", "JKL"], ["6", "MNO"],
  ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"],
  ["*", ""], ["0", "+"], ["#", ""]
];

$("dialGrid").innerHTML = DIAL_KEYS.map(([n, sub]) => `
  <button type="button" class="dial-key" data-key="${n}">
    <span class="dk-num">${n}</span>
    <span class="dk-sub">${sub}</span>
  </button>
`).join("");

document.querySelectorAll(".dial-key").forEach(btn => {
  btn.onclick = () => {
    $("dialInput").value += btn.dataset.key;
    updateDialMatches();
  };
});

function updateDialMatches() {
  const q = $("dialInput").value.trim();
  const box = $("dialMatches");
  if (!q) {
    box.innerHTML = `<div style="text-align:center;font-size:13px;color:var(--txt-mut);padding:14px 0">Type a number to search with KMP</div>`;
    return;
  }
  const matches = state.contacts.filter(c => kmpSearch(c.phone, q) || kmpSearch(c.name, q)).slice(0, 4);
  if (matches.length) {
    box.innerHTML = matches.map(c => `
      <button type="button" class="dial-match-row" onclick="simulateCall(${c.id});closeDialpad()">
        ${avatarHtml(c.name, "", c.photo)}
        <div class="dm-info">
          <div class="dm-name">${esc(c.name)}</div>
          <div class="dm-phone">${esc(c.phone)}</div>
        </div>
        <span style="color:var(--green)">${ICONS.call}</span>
      </button>
    `).join("");
  } else {
    box.innerHTML = `
      <button type="button" class="dial-match-row" onclick="openCreateWithPhone('${esc(q).replace(/'/g, "\\'")}')">
        <div class="avatar" style="background:var(--primary-container);color:var(--on-primary-container)">+</div>
        <div class="dm-info">
          <div class="dm-name">Create new contact</div>
          <div class="dm-phone">${esc(q)}</div>
        </div>
      </button>
    `;
  }
}

function openDialpad() {
  $("dialpadBg").classList.add("open");
  updateDialMatches();
  setTimeout(() => $("dialInput").focus(), 50);
}
function closeDialpad() {
  $("dialpadBg").classList.remove("open");
}
function openCreateWithPhone(phone) {
  closeDialpad();
  openCreate();
  $("f_phone").value = phone;
}

$("dialpadBtn").onclick = openDialpad;
$("bnKeypadBtn").onclick = openDialpad;
$("closeDialpadBtn").onclick = closeDialpad;
$("dialpadBg").addEventListener("click", e => {
  if (e.target === $("dialpadBg")) closeDialpad();
});
$("dialInput").addEventListener("input", updateDialMatches);
$("dialBackspaceBtn").onclick = () => {
  $("dialInput").value = $("dialInput").value.slice(0, -1);
  updateDialMatches();
};
$("dialCallBtn").onclick = () => {
  const num = $("dialInput").value.trim();
  if (!num) { toast("Enter a phone number first"); return; }
  const exact = state.contacts.find(c => c.phone === num);
  if (exact) {
    simulateCall(exact.id);
    closeDialpad();
  } else {
    state.recentCalls.unshift({ id: -1, name: "Unknown", phone: num, time: new Date().toLocaleString() });
    state.recentCalls = state.recentCalls.slice(0, 20);
    save();
    render();
    closeDialpad();
    toast(`Calling ${num}…`);
  }
};

/* ============ Actions ============ */
function simulateCall(id) {
  const c = byId(id);
  if (!c) return;
  c.callCount++;
  state.recentCalls = state.recentCalls.filter(r => r.id !== id);
  state.recentCalls.unshift({ id: c.id, name: c.name, phone: c.phone, time: new Date().toLocaleString() });
  state.recentCalls = state.recentCalls.slice(0, 20);
  save();
  render();
  toast(`Calling ${c.name} (${c.phone}) · call #${c.callCount}`);
}

function toggleFav(id) {
  const c = byId(id);
  if (!c) return;
  c.favorite = !c.favorite;
  save();
  render();
  toast(c.favorite ? `Added ${c.name} to Favorites` : `Removed ${c.name} from Favorites`);
}

function toggleEmg(id) {
  const c = byId(id);
  if (!c) return;
  c.emergency = !c.emergency;
  save();
  render();
  toast(c.emergency ? `${c.name} marked as Emergency` : `${c.name} removed from Emergency`);
}

function deleteContact(id) {
  const c = byId(id);
  if (!c) return;
  if (!confirm(`Move "${c.name}" to Trash? You can undo or restore it later.`)) return;
  closeDetail();
  state.contacts = state.contacts.filter(x => x.id !== id);
  state.deleted.unshift(c);
  lastDeleted = c;
  save();
  render();
  toast(`${c.name} moved to Trash`, true);
}

function restoreDeleted(id) {
  const c = state.deleted.find(x => x.id === id);
  if (!c) return;
  if (state.contacts.some(x => x.phone === c.phone)) {
    toast("A contact with this phone already exists. Restore cancelled.");
    return;
  }
  state.deleted = state.deleted.filter(x => x.id !== id);
  state.contacts.push(c);
  save();
  render();
  toast(`${c.name} restored`);
}

function permDelete(id) {
  const c = state.deleted.find(x => x.id === id);
  if (!c) return;
  if (!confirm(`Permanently delete "${c.name}"? This cannot be undone.`)) return;
  state.deleted = state.deleted.filter(x => x.id !== id);
  save();
  render();
  toast(`${c.name} permanently deleted`);
}

function findDuplicates() {
  const seen = {}, dups = [];
  state.contacts.forEach(c => {
    if (seen[c.phone]) dups.push([seen[c.phone], c]);
    else seen[c.phone] = c;
  });
  $("toolResult").innerHTML = dups.length
    ? `<div class="trash-banner" style="background:var(--amber-bg);color:var(--amber)"><span>Found ${dups.length} duplicate phone number${dups.length > 1 ? "s" : ""}</span></div>` +
      dups.map(([a, b]) => `<div class="list-item"><div class="list-item-main"><div class="li-title">${esc(a.phone)}</div><div class="li-sub">${esc(a.name)} and ${esc(b.name)}</div></div></div>`).join("")
    : `<div class="trash-banner" style="background:var(--green-bg);color:var(--green)"><span>No duplicate phone numbers found. Everything looks clean!</span></div>`;
}

function exportCSV() {
  const head = "ID,Name,Phone,Email,Address,Category,Birthday,Favorite,Emergency,CallCount";
  const q = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  const rows = state.contacts.map(c =>
    [c.id, c.name, c.phone, c.email, c.address, c.category, c.birthday, c.favorite ? "Yes" : "No", c.emergency ? "Yes" : "No", c.callCount].map(q).join(",")
  );
  download("contacts.csv", [head, ...rows].join("\n"), "text/csv");
  toast("Contacts exported to contacts.csv");
}

function createBackup() {
  download("phonebook-backup.json", JSON.stringify(state, null, 2), "application/json");
  toast("Backup created: phonebook-backup.json");
}

$("restoreFile").addEventListener("change", e => {
  const f = e.target.files[0];
  if (!f) return;
  f.text().then(t => {
    try {
      const data = JSON.parse(t);
      if (!Array.isArray(data.contacts)) throw new Error("bad file");
      state = {
        contacts: data.contacts,
        deleted: data.deleted || [],
        recentCalls: data.recentCalls || [],
        nextId: data.nextId || (Math.max(0, ...data.contacts.map(c => c.id)) + 1)
      };
      save();
      view = "contacts";
      render();
      toast("Backup restored");
    } catch (err) {
      toast("Could not restore: invalid backup file");
    }
  });
  e.target.value = "";
});

function resetDemo() {
  if (!confirm("Clear all contacts and start fresh?")) return;
  state = { contacts: JSON.parse(JSON.stringify(SEED)), deleted: [], recentCalls: [], nextId: 1 };
  save();
  view = "contacts";
  $("categoryFilter").value = "All";
  render();
  toast("Phonebook cleared");
}

function runBenchmark() {
  const N = 10000, big = [];
  for (let i = 0; i < N; i++) big.push({ id: i + 1, name: "Contact" + i, phone: "017" + String(10000000 + i) });
  const target = big[N - 1];

  let t0 = performance.now();
  let found = null;
  for (const c of big) if (c.name === target.name) { found = c; break; }
  const linearMs = performance.now() - t0;

  const trie = new Trie();
  big.forEach(c => trie.insert(c.name, c.id));
  t0 = performance.now();
  const ids = trie.prefix(target.name);
  const trieMs = performance.now() - t0;

  const hash = new Map(big.map(c => [c.phone, c]));
  t0 = performance.now();
  const hit = hash.get(target.phone);
  const hashMs = performance.now() - t0;

  const fmt = ms => ms < 0.01 ? "<0.01" : ms.toFixed(3);
  $("benchResult").innerHTML = `
    <table class="bench-table">
      <tr><th>Algorithm</th><th>Time complexity</th><th>Elapsed</th><th>Result</th></tr>
      <tr><td>Linear Search</td><td><span class="label-pill">O(N)</span></td><td><b>${fmt(linearMs)} ms</b></td><td>${found ? esc(found.name) : "not found"}</td></tr>
      <tr><td>Trie Prefix Search</td><td><span class="label-pill">O(L)</span></td><td><b>${fmt(trieMs)} ms</b></td><td>${ids.length} match(es)</td></tr>
      <tr><td>Hash Table Lookup</td><td><span class="label-pill">O(1)</span></td><td><b>${fmt(hashMs)} ms</b></td><td>${hit ? esc(hit.name) : "not found"}</td></tr>
    </table>
    <p class="panel-sub" style="margin-top:12px;margin-bottom:0">Target: ${esc(target.name)} (${esc(target.phone)}) — worst-case last item of ${N.toLocaleString()} contacts.</p>
  `;
}

/* ============ Add / Edit Modal ============ */
let pendingPhoto = "";

function updateAvatarPreview() {
  const n = $("f_name").value.trim();
  const pv = $("modalAvatarPreview");
  if (pendingPhoto) {
    pv.innerHTML = `<img src="${esc(pendingPhoto)}" alt="">`;
    pv.style.background = "";
    pv.style.color = "";
  } else if (n) {
    pv.textContent = initials(n);
    pv.style.background = avatarColor(n);
    pv.style.color = "#fff";
  } else {
    pv.textContent = "+";
    pv.style.background = "";
    pv.style.color = "";
  }
}
$("f_name").addEventListener("input", updateAvatarPreview);

$("modalAvatarPreview").addEventListener("click", () => $("f_photo").click());
$("modalAvatarPreview").addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("f_photo").click(); }
});
$("f_photo").addEventListener("change", e => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const size = Math.min(256, img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    canvas.getContext("2d").drawImage(img,
      (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side,
      0, 0, size, size);
    pendingPhoto = canvas.toDataURL("image/jpeg", 0.85);
    URL.revokeObjectURL(url);
    updateAvatarPreview();
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast("Could not load that photo"); };
  img.src = url;
});

function openCreate() {
  editingId = null;
  pendingPhoto = "";
  $("contactForm").reset();
  $("modalTitle").textContent = "Create contact";
  updateAvatarPreview();
  $("modalBg").classList.add("open");
  setTimeout(() => $("f_name").focus(), 40);
}

function openEdit(id) {
  const c = byId(id);
  if (!c) return;
  editingId = id;
  $("f_name").value = c.name;
  $("f_phone").value = c.phone;
  $("f_email").value = c.email || "";
  $("f_address").value = c.address || "";
  $("f_category").value = c.category;
  $("f_birthday").value = c.birthday || "";
  pendingPhoto = c.photo || "";
  $("f_favorite").checked = !!c.favorite;
  $("f_emergency").checked = !!c.emergency;
  $("modalTitle").textContent = "Edit contact";
  updateAvatarPreview();
  $("modalBg").classList.add("open");
  setTimeout(() => $("f_name").focus(), 40);
}

function closeModal() {
  $("modalBg").classList.remove("open");
  editingId = null;
  pendingPhoto = "";
  $("contactForm").reset();
}

$("addBtn").onclick = openCreate;
$("mobileAddBtn").onclick = openCreate;
$("cancelBtn").onclick = closeModal;
$("cancelIconBtn").onclick = closeModal;
$("modalBg").addEventListener("click", e => { if (e.target === $("modalBg")) closeModal(); });

$("contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const data = {
    name: $("f_name").value.trim(),
    phone: $("f_phone").value.trim(),
    email: $("f_email").value.trim(),
    address: $("f_address").value.trim(),
    category: $("f_category").value,
    birthday: $("f_birthday").value.trim(),
    favorite: $("f_favorite").checked,
    emergency: $("f_emergency").checked,
    photo: pendingPhoto || ""
  };
  if (state.contacts.some(c => c.phone === data.phone && c.id !== editingId)) {
    toast("Duplicate: this phone number already exists");
    return;
  }
  if (editingId) {
    Object.assign(byId(editingId), data);
    toast("Contact updated");
  } else {
    const c = Object.assign({ id: state.nextId++, callCount: 0 }, data);
    state.contacts.push(c);
    toast(`Saved ${c.name}`);
  }
  save();
  closeModal();
  render();
});

/* ============ Birthday reminders ============ */
function parseBirthday(value) {
  const m = String(value || "").trim().match(/^(\d{1,4})[-\/](\d{1,2})[-\/](\d{1,4})$/);
  if (!m) return null;
  let day, month;
  if (m[1].length === 4) { month = +m[2]; day = +m[3]; }
  else { day = +m[1]; month = +m[2]; }
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { day, month };
}

function checkBirthdays(force) {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const hits = [];
  state.contacts.forEach(c => {
    const b = parseBirthday(c.birthday);
    if (!b) return;
    if (b.day === now.getDate() && b.month === now.getMonth() + 1) hits.push({ c, when: "today" });
    else if (b.day === tomorrow.getDate() && b.month === tomorrow.getMonth() + 1) hits.push({ c, when: "tomorrow" });
  });
  if (!hits.length) return;
  const key = now.toDateString() + "|" + hits.map(h => h.c.id + h.when).join(",");
  if (!force && localStorage.getItem("phonebook.birthdayNotified") === key) return;
  try { localStorage.setItem("phonebook.birthdayNotified", key); } catch (e) { }
  const msg = hits.map(h => `${h.c.name}'s birthday is ${h.when}`).join(" · ");
  toast("🎂 " + msg);
  const np = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.NotifyPlugin;
  if (np && np.show) {
    np.show({ title: "Birthday reminder", body: msg }).catch(() => {});
  } else if ("Notification" in window && Notification.permission === "granted") {
    try { new Notification("Birthday reminder", { body: msg, icon: "icons/icon-192.png" }); } catch (e) { }
  }
}

function notifyPlugin() {
  return (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.NotifyPlugin) || null;
}

function updateBirthdayBtn() {
  const btn = $("birthdayBtn");
  if (!btn) return;
  const np = notifyPlugin();
  if (np && np.checkPermission) {
    np.checkPermission().then(r => {
      btn.textContent = (r && r.granted) ? "Birthday reminders on" : "Enable birthday reminders";
    }).catch(() => {});
    return;
  }
  btn.textContent = ("Notification" in window && Notification.permission === "granted")
    ? "Birthday reminders on"
    : "Enable birthday reminders";
}

if ($("birthdayBtn")) {
  $("birthdayBtn").onclick = () => {
    const np = notifyPlugin();
    if (np && np.requestPermission) {
      np.requestPermission().then(r => {
        updateBirthdayBtn();
        if (r && r.granted) { toast("Birthday reminders enabled"); checkBirthdays(true); }
        else toast("Notification permission denied");
      }).catch(() => toast("Could not request notification permission"));
      return;
    }
    if (!("Notification" in window)) { toast("Notifications are not supported on this device"); return; }
    Notification.requestPermission().then(perm => {
      updateBirthdayBtn();
      if (perm === "granted") { toast("Birthday reminders enabled"); checkBirthdays(true); }
      else toast("Notification permission denied");
    }).catch(() => toast("Could not request notification permission"));
  };
  updateBirthdayBtn();
}

/* ============ Shell Controls ============ */
function closeDrawer() {
  $("appShell").classList.remove("drawer-open");
}

$("menuBtn").onclick = () => {
  if (window.innerWidth <= 768) {
    $("appShell").classList.toggle("drawer-open");
  } else {
    $("appShell").classList.toggle("sidebar-collapsed");
  }
};
$("drawerBackdrop").onclick = closeDrawer;

$("brandHome").onclick = () => {
  view = "contacts";
  $("categoryFilter").value = "All";
  $("search").value = "";
  render();
};

$("viewListBtn").onclick = () => {
  layoutMode = "list";
  try { localStorage.setItem(LAYOUT_KEY, "list"); } catch (e) { }
  render();
};
$("viewGridBtn").onclick = () => {
  layoutMode = "grid";
  try { localStorage.setItem(LAYOUT_KEY, "grid"); } catch (e) { }
  render();
};

$("searchClearBtn").onclick = clearSearch;
$("searchIconBtn").onclick = () => $("search").focus();


// Mobile bottom nav
document.querySelectorAll("#bottomNav [data-view]").forEach(b => {
  b.onclick = () => {
    view = b.dataset.view;
    $("categoryFilter").value = "All";
    render();
  };
});

// Keyboard shortcuts
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeModal();
    closeDetail();
    closeDialpad();
    closeDrawer();
  }
  if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    e.preventDefault();
    $("search").focus();
  }
});

$("search").addEventListener("input", render);
["categoryFilter", "sortSel"].forEach(id => {
  $(id).addEventListener("change", render);
});

render();
checkBirthdays();
