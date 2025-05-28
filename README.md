# Secretary App

Secretary is a desktop productivity application that helps you manage notes, action items, and tasks efficiently.

![Secretary App](public/logo.webp)

## Features

- 📝 **Voice Notes Management**: Create, view, and organize voice notes with transcription
- ✅ **Action Items**: Track and manage tasks and action items
- 🔄 **Smart Actions**: Automate common tasks with intelligent actions
- 👤 **User Authentication**: Secure login and user management
- 🎨 **Modern UI**: Beautiful, responsive interface built with React and Tailwind CSS
- 🔒 **Cross-Platform**: Desktop application for macOS (built with Tauri)

## Tech Stack

- **Frontend**: React 19, React Router 7, TailwindCSS 4
- **Backend**: Rust (Tauri)
- **Authentication**: Clerk
- **State Management**: Zustand, TanStack Query
- **UI Components**: Radix UI, Lucide React icons
- **Styling**: Tailwind CSS with custom animations

## Development

### Prerequisites

- Node.js (latest LTS)
- Rust toolchain
- pnpm package manager

### Installation

Install the dependencies:

```bash
pnpm install
```

### Development

Start the development server:

```bash
pnpm dev
```

This will start both the React frontend and the Tauri backend.

## Building for Production

Create a production build:

```bash
pnpm build
```

## Project Structure

```
├── app/                  # React application code
│   ├── components/       # UI components
│   ├── routes/           # Application routes
│   ├── services/         # API services
│   └── welcome/          # Welcome screen
├── src-tauri/            # Rust backend code
│   ├── src/              # Rust source code
│   └── Cargo.toml        # Rust dependencies
└── public/               # Static assets
```

## Features in Detail

### Notes Management

The app provides a powerful interface for managing voice notes, with features like:

- Voice recording and transcription
- Note organization and search
- Split-panel view for browsing and viewing notes

### Action Items

Track tasks and action items with due dates, priorities, and completion status.

### Smart Actions

Automate common tasks with intelligent actions that can be triggered based on various events.

## License

Proprietary - All Rights Reserved

---

Built with ❤️ using React, Tauri, and Rust
