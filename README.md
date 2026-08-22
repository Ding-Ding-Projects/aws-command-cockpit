# AWS Command Cockpit

A Material Design 3 desktop application that turns the entire AWS CLI into fully interactive GUI controls.

## Quick Start

```
git clone https://github.com/Ding-Ding-Projects/aws-command-cockpit.git
cd aws-command-cockpit
build.bat /s
```

Or manually:

```
npm install --ignore-scripts
node node_modules/electron/install.js
npm run build
npm start
```

## Build Installer

```
build-installer.bat /s
```

Produces an unsigned Squirrel.Windows `Setup.exe` in the release output directory.

## Features

- Schema-driven command builder covering EC2, S3, IAM, Lambda, DynamoDB, CloudFormation, CloudWatch, ECS, Route 53, STS, and Secrets Manager
- Every parameter rendered as its natural control type (select, switch, stepper, date picker, path browser)
- Array parameters open anchored dialogs with searchable list boxes, bulk actions, and regex toggle
- Profiles and credentials editor backed by real `~/.aws` files
- Streamed command execution with formatted output, copy/export, and history
- Three language modes (English / Cantonese / bilingual), funny-level sliders, School mode
- TTS narrator, dim sum surprise, command palette (Ctrl+Shift+F), tabbed navigation
- ADHD modes (focus / low stimulation / time awareness / one thing / momentum), all off by default

## Day Teet Hui

The landing page is deployed via GitHub Pages at https://ding-ding-projects.github.io/aws-command-cockpit/

Source lives in [site/](site/index.html).

## License

MIT