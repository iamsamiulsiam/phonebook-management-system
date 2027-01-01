# 📱 Phonebook — Algorithm-Based Contact Management System

A contact management system inspired by **Google Contacts**, built as an
Algorithms Lab project (CSE214) at **Daffodil International University**.
It started as a C console program and grew into a full web app with
**Google sign-in and cloud sync**, plus installable **Android** and
**Windows** apps.

## 🌐 Live App

| Platform | Link |
|---|---|
| Web (Firebase) | https://phonebook-by-samiul.web.app |
| Web (GitHub Pages) | https://iamsamiulsiam.github.io/phonebook-management-system/ |
| Android app | [⬇️ Download Phonebook.apk](https://github.com/iamsamiulsiam/phonebook-management-system/raw/main/Phonebook.apk) |
| Windows app | [⬇️ Download Phonebook.exe](https://github.com/iamsamiulsiam/phonebook-management-system/raw/main/Phonebook.exe) |

> The web app is also a **PWA** — open it in Chrome on your phone and tap
> **Install app** to use it like a native app, no download needed.

## ☁️ Cloud Sync

- Sign in with your **Google account** and your contacts are saved to
  **Firebase (Firestore)** — open the app on any device and your contacts
  are there
- Works without signing in too — contacts are then saved in the browser
  (`localStorage`)
- Each user's data is private: Firestore security rules allow only the
  owner to read or write their own contacts

## ✨ Features

- Add, view, edit and delete contacts — with duplicate-phone check and
  **Undo delete**
- **Fuzzy search** — finds a contact even if you type the name with a
  small spelling mistake (Levenshtein distance)
- **Last-4-digit search** — find a contact by only the last 4 digits of
  the number (KMP pattern matching)
- Search by name (Trie prefix), by phone (Hash table exact lookup),
  by category / label
- Sort A–Z, Z–A, most called, recently added (Merge Sort)
- Favorites, Emergency contacts, categories and birthdays
- Recently added, Recently deleted / Trash (restore or delete forever)
- Simulate call, **Top 5 most called** (Max-Heap), **Recent calls**
  (LRU cache)
- Duplicate finder, Statistics dashboard
- Export to CSV, Backup & Restore (JSON)
- **Benchmark** — Linear vs Trie vs Hash search on 10,000 contacts
- Light & Dark mode, list / grid view, mobile bottom navigation

## 🧠 Algorithms & Data Structures

| Concept | Used for |
|---|---|
| Trie | Name prefix search |
| Hash Table | Phone number lookup |
| KMP | Substring, last-4-digit & dialpad search |
| Levenshtein Distance (DP) | Fuzzy name search |
| Merge Sort | Sorting contacts |
| Max-Heap | Top 5 most called |
| LRU Cache (Doubly Linked List) | Recent calls |
| Stack | Undo delete |

## 🛠️ Built With

- **C** — the original console project (`phonebook-final.c`)
- **HTML, CSS, JavaScript** — `index.html`, `style.css`, `script.js`
  (no framework)
- **Firebase** — Google Authentication, Firestore cloud sync,
  Firebase Hosting
- **PWA** — `manifest.json` + service worker (`sw.js`), installable on
  phone and PC, works offline
- **Android (TWA)** — `Phonebook.apk`, the PWA packaged as an Android app
- **Neutralino** — `Phonebook.exe`, a lightweight Windows app
- **WebAssembly (Emscripten)** — the original C code in the browser
  (`phonebook-c-wasm.html`)

## ▶️ How to Run

- **Web:** open either live link above — nothing to install
- **Phone:** download and install `Phonebook.apk`
  (allow "install from unknown sources" if asked), or install the PWA
  from Chrome
- **Windows:** download and run `Phonebook.exe`
  (SmartScreen: *More info → Run anyway*)
- **Locally:** open `index.html` with `style.css` and `script.js` in the
  same folder
- **C version:** compile `phonebook-final.c` in Code::Blocks or with
  `gcc phonebook-final.c -o phonebook`
- **C in browser:** open `phonebook-c-wasm.html`

## 👥 Team

Algorithms Lab (CSE214), Section 70_I — Daffodil International University

- **Md. Samiul Islam** (253-15-394) — Overall Coordination
  ([LinkedIn](https://www.linkedin.com/in/7363samiul))
- Nishat Zerin (253-15-275)
- Sanzida Islam Trisha (253-15-940)
- Kazi Jubayet Kabir (253-15-497)
- SM Abir Hasan (253-15-257)
