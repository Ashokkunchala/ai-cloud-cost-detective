# Wish-AI

AI-powered interview assistant for Windows with stealth mode.

## What is Wish-AI?

Wish-AI is a Windows desktop application that provides real-time AI assistance during interviews. It captures your screen, transcribes speech, and provides instant answers via a floating overlay.

## Features

- **Screen Capture Analysis**: Analyzes interview questions from screenshots
- **Live Speech Recognition**: Real-time transcription and AI answers
- **Multiple Interview Modes**: Coding, System Design, Behavioral, General
- **Stealth Design**: Protected from screen sharing during interviews
- **Streaming**: AI responses stream in real-time

## Quick Start (Windows)

### Option 1: Download Pre-built

1. Download `audio-service-1.0.0.exe` from [Releases](#)
2. Run the installer
3. Configure with your API key

### Option 2: Build from Source

```powershell
# Clone this repo
git clone <repo-url>
cd cloudflare-whis-local

# Install Node.js dependencies
npm install

# Build the overlay
cd overlay
npm install
npm run build
```

The installer will be in `overlay/dist-build/`.

## Setup

### 1. Generate API Key

1. Visit [AI-Assistance](https://ai-universal-assistant.ashokkunchla.workers.dev)
2. Click **API Keys** in the sidebar
3. Click **+ Create API Key**
4. Copy the key (shown only once)

### 2. Install Wish-AI

Run `audio-service-1.0.0.exe` and follow the wizard.

### 3. Configure

1. Launch the app
2. Click the header to open Settings
3. Enter:
   - **Backend URL**: `https://whis-local-ai.ashokkunchla.workers.dev`
   - **API Key**: Your key from step 1
4. Click Save

## Hotkeys

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+C` | Capture + Coding answer |
| `Ctrl+Shift+D` | Capture + System Design answer |
| `Ctrl+Shift+B` | Capture + Behavioral answer |
| `Ctrl+Shift+G` | Capture + General answer |
| `Ctrl+Shift+S` | Toggle overlay visibility |
| `Ctrl+Shift+H` | Panic hide (instant) |

## Architecture

```
Wish-AI (Windows)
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

### AI-Assistance
- `POST /api/keys` - Create API key
- `GET /api/keys` - List API keys
- `DELETE /api/keys` - Revoke API key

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

## Privacy

- The overlay is protected from screen sharing using Windows content protection
- Process appears as "Windows Audio Service" in Task Manager
- No data is stored locally except settings
- All AI processing happens on Cloudflare Workers

## License

MIT
