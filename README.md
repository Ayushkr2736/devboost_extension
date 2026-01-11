# 🚀 DevBoost – Productivity for Developers

> **Boost your developer workflow with essential tools right in your browser.**

**DevBoost** is a lightweight, powerful Chrome Extension designed to help developers stay focused and efficient. Whether you need to toggle dark mode on a blindingly bright documentation site, save a reusable code snippet, or time your focus sessions, DevBoost has you covered.

![DevBoost Preview](path/to/preview.png)
*(Replace with actual screenshot)*

## ✨ Features

### 🌙 Smart Dark Mode
- **Per-Website Toggle:** Enable dark mode only where you need it.
- **Auto-Persistence:** Remembers your preferences for each domain automatically.
- **Intelligent Injection:** detailed CSS injection that works on most static sites without breaking layout.

### 📋 Code Snippets Manager
- Save your frequently used code blocks (regex, boilerplates, configs).
- **One-Click Copy:** distinctive UI to copy snippets to clipboard instantly.
- **Local Storage:** Your snippets stay private on your machine.

### ⏱️ Focus Timer
- Integrated **Pomodoro-style** timer to help you maintain flow state.
- Control directly from the popup (Start/Stop/Reset).

### 🔍 Quick Search
- Jump straight to **GitHub** or **StackOverflow** search results.
- Save time typing search operators manually.

### 📝 Notes & Todos
- Quick scratchpad for ideas and tasks.
- Keep your todo list contextual within your browser.

## 🛠️ Tech Stack

Built with modern web technologies and the latest Chrome Extension standards.

- **Core:** HTML5, CSS3, Vanilla JavaScript
- **Architecture:** Chrome Extension Manifest V3 (MV3)
- **Styling:** CSS Variables, Flexbox, Dark/Light Theme aware
- **Storage:** `chrome.storage.local` for robust data persistence
- **Messaging:** `chrome.runtime` messaging for component communication

## 📥 Installation

1.  **Clone the repository** (or download usage files):
    ```bash
    git clone https://github.com/yourusername/devboost-extension.git
    ```
2.  Open **Google Chrome** and navigate to `chrome://extensions`.
3.  Enable **Developer Mode** (toggle in the top-right corner).
4.  Click **Load unpacked**.
5.  Select the `devboost-extension` folder.
6.  🚀 **DevBoost** is now installed! Pin it to your toolbar for easy access.

## 📸 Screenshots

| Dark Mode Toggle | Snippets Manager | Focus Timer |
|:---:|:---:|:---:|
| ![Dark Mode](path/to/darkmode.png) | ![Snippets](path/to/snippets.png) | ![Timer](path/to/timer.png) |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
