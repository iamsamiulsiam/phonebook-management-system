# 📱 Phonebook — Algorithm-Based Contact Management System

A contact management system built as an Algorithms Lab project (CSE214) at
Daffodil International University, featuring a **Google Contacts / Google Phone (Material Design 3)**
inspired web interface — alongside **Windows**, **Android**, and **WebAssembly C** builds.

**Live demo:** https://iamsamiulsiam.github.io/phonebook-management-system/

## 🎨 UI Highlights (Google Contacts Style)

- Clean **Material Design 3** interface with **Light & Dark mode** toggle (saved in `localStorage`)
- Google Contacts-style **top search bar** with inline algorithm selector (**All fields**, **Trie + Fuzzy**, **Hash exact**, **KMP substr**) and live execution-time chip
- Collapsible sidebar with **Create contact** FAB, **Fix & manage** tools, and dynamic **Labels** filtering
- **List view** (with sticky A–Z headers, colored initials avatars, hover actions) and **Grid view** toggle
- **Contact Detail Sheet** with circular **Call**, **Text** (`sms:`), **Email** (`mailto:`), and **Copy** actions
- **Google Phone-style Dialpad** with live KMP contact matching and one-tap **Create new contact** for unsaved numbers
- Responsive **mobile bottom navigation** (`Favorites`, `Recents`, `Contacts`, `Keypad`) and slide-out drawer
- Matching Material 3 redesign for the WebAssembly C runner (`phonebook-c-wasm.html`) that shares the same Light/Dark theme preference

## ✨ Features (27)

- Add, view, edit and delete contacts — with duplicate-phone check and **Undo delete**
- **Search by name** — Trie prefix search + Levenshtein fuzzy matching
- **Search by phone** — Hash table exact lookup
- **Substring / last-4 search** — KMP pattern matching
- Search & filter by category / label
- Sort A–Z, Z–A, most called, recently added (Merge Sort)
- Favorites and Emergency contacts
- Recently added, Recently deleted / Trash (restore / permanently delete)
- Simulate call, **Top 5 most called** (Max-Heap), **Recent calls** (LRU cache)
- Duplicate finder, Statistics dashboard
- Export to CSV, Backup & Restore (JSON)
- **Benchmark** — Linear vs Trie vs Hash search on 10,000 contacts

## 🧠 Algorithms & Data Structures

| Concept | Used for |
|---|---|
| Trie | Name prefix search |
| Hash Table | Phone number lookup |
| KMP | Substring & dialpad search |
| Levenshtein Distance (DP) | Fuzzy name search |
| Merge Sort | Sorting contacts |
| Max-Heap | Top 5 most called |
| LRU Cache (Doubly Linked List) | Recent calls |
| Stack | Undo delete |

## 🛠️ Built With

- **C** — original console project (`phonebook-final.c`, runs in Code::Blocks)
- **HTML, CSS, JavaScript** — `index.html`, `style.css`, and `script.js` with no framework and no server; contacts, theme, and layout are saved in `localStorage`
- **WebAssembly (Emscripten)** — the original C code compiled to run in the browser (`phonebook-c-wasm.html`)
- **Electron** — Windows app (prebuilt release)
- **Android WebView** — Android app (`Phonebook-Android.apk`, prebuilt binary)

## ▶️ How to Run

- **Web:** open the live demo above, or open `index.html` (with `style.css` and `script.js` in the same folder) in any browser
- **C in Browser (WASM):** open `phonebook-c-wasm.html` in any browser
- **Android:** download `Phonebook-Android.apk` and install it
  (allow "install from unknown sources" if asked)
- **Windows:** download `Phonebook-Windows.zip` from Releases, unzip, run `Phonebook.exe`
  (SmartScreen: *More info → Run anyway*)
- **C version:** compile `phonebook-final.c` in Code::Blocks or with
  `gcc phonebook-final.c -o phonebook`

> **Note:** The web app (`index.html`, `style.css`, `script.js`) and `phonebook-c-wasm.html` have the updated Google Contacts Material 3 redesign. `Phonebook-Android.apk` is a prebuilt binary whose Android source project is not in this repository.

## 👥 Team

Algorithms Lab (CSE214), Section 70_I — Daffodil International University

- Md. Samiul Islam (253-15-394) — Overall Coordination
- Nishat Zerin (253-15-275)
- Sanzida Islam Trisha (253-15-940)
- Kazi Jubayet Kabir (253-15-497)
- SM Abir Hasan (253-15-257)
