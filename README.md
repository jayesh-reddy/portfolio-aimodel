# portfolio-aimodel

J.A.R.V.I.S. Command Line CLI Terminal & Iron Man Dark-Mode Developer Portfolio.

## Features
- **Iron Man STARK HUD Aesthetics**: Dynamic neon glow, status diagnostic counters, glassmorphism layout, and dark-mode obsidian visual system.
- **J.A.R.V.I.S. Terminal CLI**: Interactive command line interface with real-time command prompt inputs (`> SENDER_IDENTITY`, `> SENDER_COMM_LINK`, `> PAYLOAD_HEADER`, `> TRANSMISSION_BODY`).
- **Direct Email Transmission via EmailJS**: Integrated with EmailJS (`service_7g2ft8n` / `template_03ssb4p` / `lDyMiw_qqV3NrdfRD`) to send email payloads directly to `jayeshallampati@gmail.com`.
- **Node.js Local Server Backup**: Auto-logs incoming payload transmissions locally in `inbox_transmissions.json` via `/api/send-payload`.

## Tech Stack
- **Frontend**: HTML5, Tailwind CSS, JavaScript (ES6+), Share Tech Mono & Outfit Fonts
- **Integrations**: EmailJS Browser SDK
- **Backend**: Node.js HTTP Server (`server.js`)

## Getting Started
```bash
# Start local development server
node server.js
```
Open `http://localhost:3000` in your browser.
