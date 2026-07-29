# WhisLocal AI

AI-powered interview assistant for Windows.

## What is WhisLocal?

WhisLocal is a Windows desktop application that provides real-time AI assistance during interviews. It transcribes speech and provides instant answers with auto-detection of question type (coding, system design, behavioral, or general).

## Features

- **Live Speech Recognition**: Real-time transcription and AI answers
- **Auto Question Detection**: Automatically detects question type (coding/design/behavioral/general)
- **Streaming**: AI responses stream in real-time
- **Standard Window**: Maximizable, resizable window

## Quick Start (Windows)

### Option 1: Download Pre-built

1. Download `audio-service-1.0.0.exe` from the [Releases](https://github.com/Ashokkunchala/projects/releases) page
2. Run the installer
3. Configure with your API key

### Option 2: Build from Source

```powershell
# Clone this repo
git clone <repo-url>
cd cloudflare-whis-local/overlay

# Install dependencies
npm install

# Build and package
npm run build
npm run dist:win
```

The installer will be in `overlay/release/`.

## Setup

### 1. Generate API Key

1. Visit [AI-Assistance](https://ai-universal-assistant.ashokkunchla.workers.dev)
2. Click **API Keys** in the sidebar
3. Click **+ Create API Key**
4. Copy the key (shown only once)

### 2. Install

Run the installer and follow the wizard.

### 3. Configure

1. Launch the app
2. Click the gear icon to open Settings
3. Enter:
   - **Backend URL**: `https://whis-local-ai.ashokkunchla.workers.dev`
   - **API Key**: Your key from step 1
4. Click Save

## Hotkeys

| Shortcut | Action |
|----------|--------|
| `Esc` | Hide window |
| `Ctrl+Shift+S` | Toggle visibility |

## Architecture

```
WhisLocal (Windows)
    |
    +--> whis-local-ai (Cloudflare Worker)
    |       |
    |       +--> /api/ai (generate answers, streaming)
    |       +--> /api/interview (interview modes)
    |       +--> /api/health (health check)
    |
    +--> AI-Assistance (API key management)
            |
            +--> /api/keys (generate/revoke keys)
```

## API Endpoints

### Backend (whis-local-ai)
- `POST /api/ai` - Generate AI answer (streaming support)
- `POST /api/interview` - Interview-specific answer (with mode selection)
- `GET /api/health` - Health check

## Project Structure

```
cloudflare-whis-local/
├── src/
│   ├── index.ts          # Cloudflare Worker (API + UI)
│   └── app.ts            # Unified single-page app UI
├── overlay/
│   ├── src/
│   │   ├── main.ts       # Electron main process
│   │   ├── preload.ts    # Electron preload
│   │   ├── overlay.html  # Overlay UI
│   │   └── settings.html # Settings UI
│   └── package.json
├── package.json
├── wrangler.toml
└── README.md
```

## License

UNLICENSED
