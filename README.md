<div align="center">

# ⚡ AWS Command Cockpit

**Every AWS CLI command, every argument, every config option rendered as a fully interactive Material Design 3 control.**

[![Build](https://github.com/Ding-Ding-Projects/aws-command-cockpit/actions/workflows/release.yml/badge.svg)](https://github.com/Ding-Ding-Projects/aws-command-cockpit/actions)
[![Release](https://img.shields.io/github/v/release/Ding-Ding-Projects/aws-command-cockpit)](https://github.com/Ding-Ding-Projects/aws-command-cockpit/releases)
[![License](https://img.shields.io/github/license/Ding-Ding-Projects/aws-command-cockpit)](LICENSE)

[⬇ Download Latest](https://github.com/Ding-Ding-Projects/aws-command-cockpit/releases/latest) · [🌐 Day Teet Hui](https://ding-ding-projects.github.io/aws-command-cockpit/)

</div>

---

## 📸 Screenshots

<details>
<summary><b>Click to expand all captures</b></summary>

### Command Builder

25 AWS services across 6 categories (Compute, Storage, Networking, Security, Databases, Developer Tools). Every parameter rendered as its natural control type.

![Command Builder showing 25 AWS services with category tabs and search](docs/captures/tab-commands.png)

### Settings

Language modes (English / Cantonese / Bilingual), funny-level sliders, School mode toggle, TTS narrator controls, ADHD mode toggles, and theme selection.

![Settings page with language selector, funny-level sliders, and accessibility toggles](docs/captures/tab-settings.png)

### Notification Centre

Slide-out drawer with notification history, bulk dismiss, regex-wired search filter, and export actions.

![Notification centre drawer with history list and bulk action buttons](docs/captures/tab-notifications.png)

### TOTP Authenticator

Built-in RFC 6238 verified authenticator with QR pairing, countdown ring, and next-code peek. Secrets stored in the OS credential vault.

![TOTP authenticator page with code display and countdown](docs/captures/tab-authenticator.png)

### Scheduled Settings

Time-based rules for language, theme, density, and appearance with HTTPS API and Home Assistant boolean entity sources.

![Scheduled settings rules list with date pickers and source selectors](docs/captures/tab-schedules.png)

### Profiles

AWS credential profile editor backed by real ~/.aws files with structured field rendering.

![Profiles page listing configured AWS credential profiles](docs/captures/tab-profiles.png)

### Execution History

Per-record JSON execution history with exit codes, timing, and command line details.

![History page showing past command executions with status icons](docs/captures/tab-history.png)

</details>

## ✨ Features

<details open>
<summary><b>Core</b></summary>

| Feature | Description |
|---|---|
| 🏗️ Schema-Driven Builder | 25 services, every parameter as select / switch / stepper / date picker / path browser |
| 📋 Array Parameter Dialogs | Anchored dialogs with searchable list boxes and bulk actions |
| ▶️ Streamed Execution | Real aws-cli v2 output rendered as JSON / table / raw |
| 👤 Profiles &amp; Credentials | Guided editor backed by real `~/.aws` files |

</details>

<details>
<summary><b>Interface</b></summary>

| Feature | Description |
|---|---|
| 🎨 Material Design 3 | Full M3 conformance with per-element appearance editing |
| ⌨️ Command Palette | Ctrl+Shift+F teleports to every setting and control |
| 📑 Tabbed Navigation | Dock to any edge with pinning and grouping |
| 🔍 Regex Builder | Anchored beside every search bar and dropdown |
| 📤 Export Everything | JSON / YAML / TOML / XML / CSV / TSV / MD / HTML / SQL |
| 📦 Bulk Actions | Multi-select, select-all, inverse, bulk delete/export/move |

</details>

<details>
<summary><b>Accessibility &amp; Privacy</b></summary>

| Feature | Description |
|---|---|
| 🧠 ADHD Modes | Focus spotlight, low stimulation, time awareness, momentum prompts |
| 🔊 TTS Narrator | Per-language voice pickers with rate/pitch controls |
| 🏫 School Mode | Shared switch hides playful features across every surface |
| 🥟 Dim Sum Surprise | 10% startup chance shows a dish from the public catalog |
| 🔒 Toy Locks | Password/TOTP locks with unlock ladder and Support Tickets recovery |
| 🕐 Local Version History | Git-backed snapshots for all user records |

</details>

## 🚀 Quick Start

```bash
git clone https://github.com/Ding-Ding-Projects/aws-command-cockpit.git
cd aws-command-cockpit
build.bat /s
```

Or manually:

```bash
npm install --ignore-scripts
node node_modules/electron/install.js
npm run build
npm start
```

## 📦 Build Installer

```bash
build-installer.bat /s
```

Produces an **unsigned** Squirrel.Windows `Setup.exe`. Windows may show a SmartScreen warning on first launch.

## 🌐 Day Teet Hui

Landing page deployed via GitHub Pages: [ding-ding-projects.github.io/aws-command-cockpit](https://ding-ding-projects.github.io/aws-command-cockpit/)

Source lives in [`site/index.html`](site/index.html).

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Electron | 39.x | Desktop runtime |
| TypeScript | 5.8 | Type-safe development |
| esbuild | latest | Fast browser bundling |
| Squirrel.Windows | via electron-builder | Installer packaging |
| Material Design 3 | CSS custom properties | UI framework |

## License

MIT — see [LICENSE](LICENSE).

## Feature conditions

Each feature the software ships is protected by its own condition in `LICENSE`. No one may modify,
remove, disable or bypass a protected feature without written permission.
