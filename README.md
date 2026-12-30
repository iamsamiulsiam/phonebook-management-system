# 📱 Phonebook — Algorithm-Based Contact Management System

A contact management system built as an Algorithms Lab project (CSE214) at
Daffodil International University, then turned into real apps: **Web**,
**Windows**, and **Android** — all from one codebase.

**Live demo:** https://iamsamiulsiam.github.io/phonebook-management-system/

## ✨ Features (27)

- Add, view, edit and delete contacts — with duplicate-phone check and **Undo delete**
- **Search by name** — Trie prefix search + Levenshtein fuzzy matching
- **Search by phone** — Hash table exact lookup
- **Substring / last-4 search** — KMP pattern matching
- Search & filter by category
- Sort A–Z, Z–A, most called, recently added (Merge Sort)
- Favorites and Emergency contacts
- Recently added, Recently deleted (restore / permanently delete)
- Simulate call, **Top 5 most called** (Max-Heap), **Recent calls** (LRU cache)
- Duplicate finder, Statistics dashboard
- Export to CSV, Backup & Restore
- **Benchmark** — Linear vs Trie vs Hash search on 10,000 contacts

## 🧠 Algorithms & Data Structures

| Concept | Used for |
|---|---|
| Trie | Name prefix search |
| Hash Table | Phone number lookup |
| KMP | Substring search |
| Levenshtein Distance (DP) | Fuzzy name search |
| Merge Sort | Sorting contacts |
| Max-Heap | Top 5 most called |
| LRU Cache (Doubly Linked List) | Recent calls |
| Stack | Undo delete |

## 🛠️ Built With

- **C** — original console project (`phonebook-final.c`, runs in Code::Blocks)
- **HTML, CSS, JavaScript** — web app in a single `index.html` file, no framework,
  no server; contacts are saved in the browser with `localStorage`
- **Electron** — Windows app (same web app, packaged)
- **Android WebView** — Android app (same web app, packaged as APK)
- **WebAssembly (Emscripten)** — the original C code itself, compiled to run
  in the browser (`phonebook-c-wasm.html`)

## ▶️ How to Run

- **Web:** open the live demo above, or download `index.html` and open it in any browser
- **Android:** download `Phonebook-Android.apk` and install it
  (allow "install from unknown sources" if asked)
- **Windows:** download `Phonebook-Windows.zip` from Releases, unzip, run `Phonebook.exe`
  (SmartScreen: *More info → Run anyway*)
- **C version:** compile `phonebook-final.c` in Code::Blocks or with
  `gcc phonebook-final.c -o phonebook`

## 👥 Team

Algorithms Lab (CSE214), Section 70_I — Daffodil International University

- Md. Samiul Islam (253-15-394) — Overall Coordination
- Nishat Zerin (253-15-275)
- Shanzida Islam Trisha (253-15-940)
- Kazi Jubayet Kabir (253-15-497)
- SM Abir Hasan (253-15-257)
