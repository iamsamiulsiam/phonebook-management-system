"use strict";
/* ============ Algorithms (ported from phonebook-final.c) ============ */
class Trie {
    constructor() { this.root = { children: {}, ids: [] }; }
    insert(word, id) { let n = this.root; for (const ch of word.toLowerCase()) { if (!n.children[ch]) n.children[ch] = { children: {}, ids: [] }; n = n.children[ch]; n.ids.push(id); } }
    prefix(p) { let n = this.root; for (const ch of p.toLowerCase()) { n = n.children[ch]; if (!n) return []; } return n.ids.slice(); }
}
function levenshtein(a, b) {
    a = a.toLowerCase(); b = b.toLowerCase();
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++)dp[0][j] = j;
    for (let i = 1; i <= a.length; i++)for (let j = 1; j <= b.length; j++)
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
}
function kmpSearch(text, pattern) {
    text = text.toLowerCase(); pattern = pattern.toLowerCase();
    if (!pattern) return true;
    const lps = [0]; let len = 0;
    for (let i = 1; i < pattern.length;) {
        if (pattern[i] === pattern[len]) lps[i++] = ++len;
        else if (len) len = lps[len - 1]; else lps[i++] = 0;
    }
    let j = 0;
    for (let i = 0; i < text.length;) {
        if (text[i] === pattern[j]) { i++; j++; if (j === pattern.length) return true; }
        else if (j) j = lps[j - 1]; else i++;
    }
    return false;
}
function mergeSort(arr, cmp) {
    if (arr.length < 2) return arr;
    const mid = arr.length >> 1, L = mergeSort(arr.slice(0, mid), cmp), R = mergeSort(arr.slice(mid), cmp), out = [];
    let i = 0, j = 0;
    while (i < L.length && j < R.length) out.push(cmp(L[i], R[j]) <= 0 ? L[i++] : R[j++]);
    return out.concat(L.slice(i), R.slice(j));
}

/* ============ State ============ */
const KEY = "phonebook.v1";
const SEED = [
    { id: 1, name: "Samiul Islam", phone: "01712345678", email: "samiul@diu.edu.bd", address: "Daffodil Smart City, Savar", category: "University", birthday: "01-01-2005", favorite: true, emergency: false, callCount: 12 },
    { id: 2, name: "Sakib Hasan", phone: "01812345679", email: "sakib@gmail.com", address: "Dhaka", category: "Friends", birthday: "02-02-2005", favorite: false, emergency: false, callCount: 8 },
    { id: 3, name: "Sadman Sakib", phone: "01912345680", email: "sadman@gmail.com", address: "Dhaka", category: "Friends", birthday: "03-03-2005", favorite: false, emergency: false, callCount: 5 },
    { id: 4, name: "Farzana Biswas", phone: "01612345681", email: "farzana@diu.edu.bd", address: "Savar", category: "University", birthday: "04-04-2005", favorite: true, emergency: true, callCount: 10 },
    { id: 5, name: "Abir Hasan", phone: "01512345682", email: "abir@gmail.com", address: "Dhaka", category: "University", birthday: "05-05-2005", favorite: false, emergency: false, callCount: 3 },
    { id: 6, name: "Tanvir Ahmed", phone: "01312345683", email: "tanvir@gmail.com", address: "Dhaka", category: "Work", birthday: "06-06-2005", favorite: false, emergency: false, callCount: 7 }
];
let state;
try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
if (!state || !Array.isArray(state.contacts)) {
    state = { contacts: JSON.parse(JSON.stringify(SEED)), deleted: [], recentCalls: [], nextId: 7 };
}
let view = "contacts", editingId = null, lastDeleted = null, toastTimer = null;
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }
save();

/* ============ Helpers ============ */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initials = n => n.split(/\s+/).map(w => w[0] || "").slice(0, 2).join("").toUpperCase() || "?";
const byId = id => state.contacts.find(c => c.id === id);
function toast(msg, undo) {
    $("toastMsg").textContent = msg;
    $("toastBtn").style.display = undo ? "" : "none";
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), undo ? 6000 : 2800);
}
$("toastBtn").onclick = () => {
    if (lastDeleted) {
        if (state.contacts.some(c => c.phone === lastDeleted.phone)) { toast("A contact with this phone already exists. Undo cancelled."); }
        else {
            state.deleted = state.deleted.filter(c => c.id !== lastDeleted.id);
            state.contacts.push(lastDeleted); save(); render(); toast("Last deleted contact restored.");
        }
        lastDeleted = null;
    }
    $("toast").classList.remove("show");
};
function download(name, content, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: type || "text/plain" }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ============ Search ============ */
function searched(list) {
    const q = $("search").value.trim(), mode = $("searchMode").value, cat = $("categoryFilter").value;
    let out = list;
    if (cat !== "All") out = out.filter(c => c.category === cat);
    if (!q) return out;
    if (mode === "hash") {
        const map = new Map(state.contacts.map(c => [c.phone, c]));
        const hit = map.get(q);
        return hit && out.includes(hit) ? [hit] : [];
    }
    if (mode === "trie") {
        const trie = new Trie();
        state.contacts.forEach(c => { trie.insert(c.name, c.id); c.name.split(/\s+/).forEach(w => trie.insert(w, c.id)); });
        const ids = new Set(trie.prefix(q));
        return out.filter(c => ids.has(c.id) || c.name.split(/\s+/).some(w => levenshtein(w, q) <= 2));
    }
    if (mode === "kmp") return out.filter(c => kmpSearch(c.name, q) || kmpSearch(c.phone, q) || kmpSearch(c.email, q));
    const ql = q.toLowerCase();
    return out.filter(c => [c.name, c.phone, c.email, c.address, c.category].join(" ").toLowerCase().includes(ql));
}
function sorted(list) {
    const s = $("sortSel").value;
    if (s === "za") return mergeSort(list, (a, b) => b.name.localeCompare(a.name));
    if (s === "calls") return mergeSort(list, (a, b) => b.callCount - a.callCount);
    if (s === "recent") return mergeSort(list, (a, b) => b.id - a.id);
    return mergeSort(list, (a, b) => a.name.localeCompare(b.name));
}

/* ============ Rendering ============ */
const NAV = [
    ["contacts", "📇 All Contacts", () => state.contacts.length],
    ["favorites", "⭐ Favorites", () => state.contacts.filter(c => c.favorite).length],
    ["emergency", "🚨 Emergency", () => state.contacts.filter(c => c.emergency).length],
    ["top5", "🏆 Top 5 Called", () => Math.min(5, state.contacts.length)],
    ["recentCalls", "🕘 Recent Calls", () => state.recentCalls.length],
    ["recentAdded", "🆕 Recently Added", () => ""],
    ["deleted", "🗑️ Recently Deleted", () => state.deleted.length],
    ["stats", "📊 Statistics", () => ""],
    ["tools", "🧰 Tools", () => ""],
    ["benchmark", "⚡ Benchmark", () => ""],
];
function renderNav() {
    $("nav").innerHTML = NAV.map(([k, label, count]) =>
        `<button data-view="${k}" class="${view === k ? "active" : ""}"><span>${label}</span>${count() !== "" ? `<span class="badge">${count()}</span>` : ""}</button>`).join("");
    document.querySelectorAll("#nav button").forEach(b => b.onclick = () => { view = b.dataset.view; render(); });
    const cats = ["All", ...new Set(state.contacts.map(c => c.category))];
    const cur = $("categoryFilter").value || "All";
    $("categoryFilter").innerHTML = cats.map(c => `<option ${c === cur ? "selected" : ""}>${esc(c)}</option>`).join("");
}
function card(c, deletedMode) {
    return `<div class="card">
    <div class="top"><div class="avatar">${esc(initials(c.name))}</div>
      <div><h3>${esc(c.name)}</h3><div class="phone">${esc(c.phone)}</div></div></div>
    ${c.email ? `<div class="meta">✉️ ${esc(c.email)}</div>` : ""}
    ${c.address ? `<div class="meta">📍 ${esc(c.address)}</div>` : ""}
    ${c.birthday ? `<div class="meta">🎂 ${esc(c.birthday)}</div>` : ""}
    <div class="tags">
      <span class="tag cat">${esc(c.category)}</span>
      <span class="tag">📞 ${c.callCount} calls</span>
      ${c.favorite ? '<span class="tag fav">⭐ Favorite</span>' : ""}
      ${c.emergency ? '<span class="tag emg">🚨 Emergency</span>' : ""}
    </div>
    <div class="actions">${deletedMode ? `
      <button onclick="restoreDeleted(${c.id})">↩️ Restore</button>
      <button class="danger" onclick="permDelete(${c.id})">Delete forever</button>` : `
      <button class="call" onclick="simulateCall(${c.id})">📞 Call</button>
      <button onclick="toggleFav(${c.id})" title="Favorite">${c.favorite ? "⭐" : "☆"}</button>
      <button onclick="toggleEmg(${c.id})" title="Emergency">${c.emergency ? "🚨" : "⚪"}</button>
      <button onclick="openEdit(${c.id})">✏️ Edit</button>
      <button class="danger" onclick="deleteContact(${c.id})">🗑️</button>`}
    </div></div>`;
}
function grid(list, deletedMode, emptyMsg) {
    if (!list.length) return `<div class="empty"><div class="big">📭</div>${emptyMsg}</div>`;
    return `<div class="grid">${list.map(c => card(c, deletedMode)).join("")}</div>`;
}
function render() {
    renderNav();
    const showToolbar = ["contacts", "favorites", "emergency", "recentAdded"].includes(view);
    $("toolbar").style.display = showToolbar ? "flex" : "none";
    const el = $("view");
    if (view === "contacts") el.innerHTML = grid(sorted(searched(state.contacts)), false, "No contacts found.");
    else if (view === "favorites") el.innerHTML = grid(sorted(searched(state.contacts.filter(c => c.favorite))), false, "No favorite contacts.");
    else if (view === "emergency") el.innerHTML = grid(sorted(searched(state.contacts.filter(c => c.emergency))), false, "No emergency contacts.");
    else if (view === "recentAdded") el.innerHTML = grid(searched(mergeSort(state.contacts, (a, b) => b.id - a.id)), false, "No contacts yet.");
    else if (view === "deleted") el.innerHTML = grid(state.deleted, true, "Recently Deleted is empty.");
    else if (view === "top5") {
        const top = mergeSort(state.contacts, (a, b) => b.callCount - a.callCount).slice(0, 5);
        el.innerHTML = `<div class="panel"><h2>🏆 Top 5 Most Called (Max-Heap)</h2>${top.length ? top.map((c, i) => `<div class="list-row"><div class="rank">${i + 1}</div><div style="flex:1"><b>${esc(c.name)}</b><div class="meta">${esc(c.phone)}</div></div><span class="tag">📞 ${c.callCount} calls</span><button class="call" style="background:linear-gradient(90deg,#059669,#34d399);color:#04160d;font-weight:700" onclick="simulateCall(${c.id})">📞 Call</button></div>`).join("") : "<p class='meta'>No contacts yet.</p>"}</div>`;
    }
    else if (view === "recentCalls") {
        el.innerHTML = `<div class="panel"><h2>🕘 Recent Calls (LRU, most recent first)</h2>${state.recentCalls.length ? state.recentCalls.map(r => { const c = byId(r.id); return `<div class="list-row"><div class="avatar" style="width:42px;height:42px;font-size:.9rem">${esc(initials(r.name))}</div><div style="flex:1"><b>${esc(r.name)}</b><div class="meta">${esc(r.phone)} · ${esc(r.time)}</div></div>${c ? `<button onclick="simulateCall(${c.id})">📞 Call again</button>` : ""}</div>`; }).join("") : "<p class='meta'>No recent calls recorded. Use the Call button on a contact.</p>"}</div>`;
    }
    else if (view === "stats") {
        const cats = {}; state.contacts.forEach(c => cats[c.category] = (cats[c.category] || 0) + 1);
        const max = Math.max(1, ...Object.values(cats));
        const totalCalls = state.contacts.reduce((s, c) => s + c.callCount, 0);
        el.innerHTML = `<div class="panel"><h2>📊 Statistics</h2><div class="statgrid">
      <div class="stat"><div class="n">${state.contacts.length}</div><div class="l">Total contacts</div></div>
      <div class="stat"><div class="n">${state.contacts.filter(c => c.favorite).length}</div><div class="l">Favorites</div></div>
      <div class="stat"><div class="n">${state.contacts.filter(c => c.emergency).length}</div><div class="l">Emergency</div></div>
      <div class="stat"><div class="n">${state.deleted.length}</div><div class="l">Recently deleted</div></div>
      <div class="stat"><div class="n">${totalCalls}</div><div class="l">Total calls</div></div>
      <div class="stat"><div class="n">${Object.keys(cats).length}</div><div class="l">Categories</div></div>
      </div><h2 style="margin-top:1.2rem">Contacts by category</h2>
      ${Object.entries(cats).map(([k, v]) => `<div class="bar-row"><span class="name">${esc(k)}</span><div class="bar"><i style="width:${v / max * 100}%"></i></div><b>${v}</b></div>`).join("") || "<p class='meta'>No data.</p>"}
      </div>`;
    }
    else if (view === "tools") {
        el.innerHTML = `<div class="panel"><h2>🧰 Tools</h2>
      <div style="display:flex;gap:.6rem;flex-wrap:wrap">
        <button onclick="findDuplicates()">🔎 Find Duplicates</button>
        <button onclick="exportCSV()">⬇️ Export to CSV</button>
        <button onclick="createBackup()">💾 Create Backup</button>
        <button onclick="document.getElementById('restoreFile').click()">♻️ Restore Backup</button>
        <button onclick="resetDemo()">↺ Reset to sample contacts</button>
      </div><div id="toolResult" style="margin-top:1rem"></div></div>`;
    }
    else if (view === "benchmark") {
        el.innerHTML = `<div class="panel"><h2>⚡ Benchmark — 10,000 contacts</h2>
      <p class="meta" style="margin-bottom:1rem">Compares Linear Search O(N), Trie prefix search O(L) and Hash phone lookup O(1), like menu 27 of the original C program.</p>
      <button class="primary" onclick="runBenchmark()">▶ Run Benchmark</button>
      <div id="benchResult" style="margin-top:1rem"></div></div>`;
    }
}

/* ============ Actions ============ */
function simulateCall(id) {
    const c = byId(id); if (!c) return;
    c.callCount++;
    state.recentCalls = state.recentCalls.filter(r => r.id !== id);
    state.recentCalls.unshift({ id: c.id, name: c.name, phone: c.phone, time: new Date().toLocaleString() });
    state.recentCalls = state.recentCalls.slice(0, 20);
    save(); render(); toast(`📞 Calling ${c.name} (${c.phone})… call #${c.callCount}`);
}
function toggleFav(id) { const c = byId(id); c.favorite = !c.favorite; save(); render(); toast(c.favorite ? `⭐ ${c.name} marked favorite` : `${c.name} removed from favorites`); }
function toggleEmg(id) { const c = byId(id); c.emergency = !c.emergency; save(); render(); toast(c.emergency ? `🚨 ${c.name} marked emergency` : `${c.name} removed from emergency`); }
function deleteContact(id) {
    const c = byId(id); if (!c) return;
    if (!confirm(`Delete ${c.name}? You can undo or restore it from Recently Deleted.`)) return;
    state.contacts = state.contacts.filter(x => x.id !== id);
    state.deleted.unshift(c); lastDeleted = c;
    save(); render(); toast(`${c.name} moved to Recently Deleted.`, true);
}
function restoreDeleted(id) {
    const c = state.deleted.find(x => x.id === id); if (!c) return;
    if (state.contacts.some(x => x.phone === c.phone)) { toast("A contact with this phone already exists. Restore cancelled."); return; }
    state.deleted = state.deleted.filter(x => x.id !== id);
    state.contacts.push(c); save(); render(); toast(`${c.name} restored.`);
}
function permDelete(id) {
    const c = state.deleted.find(x => x.id === id); if (!c) return;
    if (!confirm(`Permanently delete ${c.name}? This cannot be undone.`)) return;
    state.deleted = state.deleted.filter(x => x.id !== id);
    save(); render(); toast(`${c.name} permanently deleted.`);
}
function findDuplicates() {
    const seen = {}, dups = [];
    state.contacts.forEach(c => { if (seen[c.phone]) dups.push([seen[c.phone], c]); else seen[c.phone] = c; });
    $("toolResult").innerHTML = dups.length
        ? `<h3 style="margin-bottom:.5rem">Duplicate phone numbers</h3>` + dups.map(([a, b]) => `<p class="meta">📞 ${esc(a.phone)}: <b>${esc(a.name)}</b> and <b>${esc(b.name)}</b></p>`).join("")
        : `<p class="meta">✅ No duplicate phone numbers found.</p>`;
}
function exportCSV() {
    const head = "ID,Name,Phone,Email,Address,Category,Birthday,Favorite,Emergency,CallCount";
    const q = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const rows = state.contacts.map(c => [c.id, c.name, c.phone, c.email, c.address, c.category, c.birthday, c.favorite ? "Yes" : "No", c.emergency ? "Yes" : "No", c.callCount].map(q).join(","));
    download("contacts.csv", [head, ...rows].join("\n"), "text/csv");
    toast("Contacts exported to contacts.csv");
}
function createBackup() {
    download("phonebook-backup.json", JSON.stringify(state, null, 2), "application/json");
    toast("Backup created: phonebook-backup.json");
}
$("restoreFile").addEventListener("change", e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => {
        try {
            const data = JSON.parse(t);
            if (!Array.isArray(data.contacts)) throw new Error("bad file");
            state = {
                contacts: data.contacts, deleted: data.deleted || [], recentCalls: data.recentCalls || [],
                nextId: data.nextId || (Math.max(0, ...data.contacts.map(c => c.id)) + 1)
            };
            save(); view = "contacts"; render(); toast("Backup restored.");
        } catch (err) { toast("Could not restore: invalid backup file."); }
    });
    e.target.value = "";
});
function resetDemo() {
    if (!confirm("Reset everything back to the 6 sample contacts?")) return;
    state = { contacts: JSON.parse(JSON.stringify(SEED)), deleted: [], recentCalls: [], nextId: 7 };
    save(); view = "contacts"; render(); toast("Sample contacts restored.");
}
function runBenchmark() {
    const N = 10000, big = [];
    for (let i = 0; i < N; i++)big.push({ id: i + 1, name: "Contact" + i, phone: "017" + String(10000000 + i) });
    const target = big[N - 1];
    let t0 = performance.now();
    let found = null; for (const c of big) if (c.name === target.name) { found = c; break; }
    const linearMs = performance.now() - t0;
    const trie = new Trie(); big.forEach(c => trie.insert(c.name, c.id));
    t0 = performance.now(); const ids = trie.prefix(target.name); const trieMs = performance.now() - t0;
    const hash = new Map(big.map(c => [c.phone, c]));
    t0 = performance.now(); const hit = hash.get(target.phone); const hashMs = performance.now() - t0;
    const fmt = ms => ms < 0.01 ? "<0.01" : ms.toFixed(3);
    $("benchResult").innerHTML = `<table>
    <tr><th>Method</th><th>Complexity</th><th>Time</th><th>Result</th></tr>
    <tr><td>Linear Search</td><td>O(N)</td><td>${fmt(linearMs)} ms</td><td>${found ? esc(found.name) : "not found"}</td></tr>
    <tr><td>Trie Search</td><td>O(L)</td><td>${fmt(trieMs)} ms</td><td>${ids.length} match(es)</td></tr>
    <tr><td>Hash Search</td><td>O(1)</td><td>${fmt(hashMs)} ms</td><td>${hit ? esc(hit.name) : "not found"}</td></tr>
    </table><p class="meta" style="margin-top:.7rem">Searched for the last of ${N.toLocaleString()} generated contacts (${esc(target.name)}, ${esc(target.phone)}).</p>`;
}

/* ============ Add / Edit form ============ */
function openModal(title) { $("modalTitle").textContent = title; $("modalBg").classList.add("open"); $("f_name").focus(); }
function closeModal() { $("modalBg").classList.remove("open"); editingId = null; $("contactForm").reset(); }
$("addBtn").onclick = () => { editingId = null; $("contactForm").reset(); openModal("Add Contact"); };
$("cancelBtn").onclick = closeModal;
$("modalBg").addEventListener("click", e => { if (e.target === $("modalBg")) closeModal(); });
function openEdit(id) {
    const c = byId(id); if (!c) return; editingId = id;
    $("f_name").value = c.name; $("f_phone").value = c.phone; $("f_email").value = c.email || "";
    $("f_address").value = c.address || ""; $("f_category").value = c.category;
    $("f_birthday").value = c.birthday || ""; $("f_favorite").checked = !!c.favorite; $("f_emergency").checked = !!c.emergency;
    openModal("Edit Contact");
}
$("contactForm").addEventListener("submit", e => {
    e.preventDefault();
    const data = {
        name: $("f_name").value.trim(), phone: $("f_phone").value.trim(), email: $("f_email").value.trim(),
        address: $("f_address").value.trim(), category: $("f_category").value, birthday: $("f_birthday").value.trim(),
        favorite: $("f_favorite").checked, emergency: $("f_emergency").checked
    };
    if (state.contacts.some(c => c.phone === data.phone && c.id !== editingId)) {
        toast("Duplicate. This phone number already exists."); return;
    }
    if (editingId) {
        Object.assign(byId(editingId), data); toast("Contact updated.");
    } else {
        const c = Object.assign({ id: state.nextId++, callCount: 0 }, data);
        state.contacts.push(c); toast(`Contact added. ID: ${c.id}`);
    }
    save(); closeModal(); render();
});
["search", "searchMode", "categoryFilter", "sortSel"].forEach(id => {
    $(id).addEventListener("input", render); $(id).addEventListener("change", render);
});
render();
