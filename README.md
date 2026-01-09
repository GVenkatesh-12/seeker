# SEEKER - .seek Editor

A Word-like visual editor for `.seek` files - interactive learning documents that feel like PDFs but are alive with questions, hints, and AI integration.

## Features

- **Word-like Editor**: Clean, PDF-like interface for editing learning documents
- **Interactive Blocks**: 
  - Text blocks
  - Multiple Choice Questions (MCQ) with feedback
  - Numerical questions with tolerance checking
  - Hidden/revealable text
  - Images with captions
- **AI Integration**: OpenAI API integration for hints and explanations
- **State Tracking**: Auto-save learner progress (answers, hints used, reveals)
- **File Format**: ZIP-based `.seek` format (like .docx) containing JSON metadata, content, and state

## Tech Stack

- **Frontend**: React + TypeScript + Tailwind CSS
- **Desktop**: Tauri (Rust backend)
- **File I/O**: Rust ZIP handling for `.seek` files

## Setup

### Prerequisites

- Node.js (v18+)
- Rust (latest stable)
- System dependencies for Tauri (see [Tauri setup guide](https://tauri.app/v1/guides/getting-started/prerequisites))

### Installation

1. Install frontend dependencies:
```bash
cd src-react
npm install
```

2. Install Rust dependencies (automatically handled by Cargo on first build)

### Development

1. First, install frontend dependencies:
```bash
cd src-react
npm install
cd ..
```

2. Run the development server (from project root):
```bash
npm run tauri
```

This will automatically:
- Start the Vite dev server for React (on port 1420)
- Build and run the Tauri application

Alternatively, run manually:
```bash
# Terminal 1: Start React dev server
cd src-react
npm run dev

# Terminal 2: Run Tauri (from project root)
cd src-tauri
cargo tauri dev
```

### Building

Build for production:

```bash
npm run tauri:build
```

Or:
```bash
cd src-tauri
cargo tauri build
```

## Configuration

### OpenAI API Key

Set your OpenAI API key via environment variable:

```bash
export VITE_OPENAI_API_KEY=your-api-key-here
```

Or it will be stored in localStorage after first use (accessed via settings in the app).

## Project Structure

```
SEEKER_PROTOTYPE/
├── src-react/          # React frontend
│   ├── src/
│   │   ├── components/ # UI components
│   │   ├── hooks/      # React hooks
│   │   ├── services/   # API services
│   │   ├── store/      # Zustand state management
│   │   └── types/      # TypeScript types
│   └── package.json
├── src-tauri/          # Tauri backend (Rust)
│   ├── src/
│   │   ├── main.rs     # Entry point
│   │   ├── tauri.rs    # Tauri commands
│   │   └── file_handler.rs # ZIP/JSON handling
│   └── Cargo.toml
└── package.json        # Root package.json
```

## File Format

`.seek` files are ZIP archives containing:

- `meta.json`: Document metadata (title, subject, author, version)
- `content.json`: Array of content blocks
- `state.json`: Learner progress and state
- `media/`: Images and other assets

## Keyboard Shortcuts

- `Ctrl+S` (or `Cmd+S`): Save document
- `Ctrl+O` (or `Cmd+O`): Open document
- `Ctrl+N` (or `Cmd+N`): New document

## License

MIT
