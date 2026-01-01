# 🎊 Cloud New Year Celebration! - Frontend Project

[中文版点这里](README.md)

<div align="center">

![Main Page Preview](.github/images/main_page.png)

**An immersive and highly interactive cloud-based New Year celebration platform.**

Built with React 19 + Vite + Tailwind CSS 4 + Socket.io

[Features](#-core-features) • [Quick Start](#-quick-start) • [Architecture](#-project-architecture) • [Dev Docs](#-development-docs) • [中文文档](README.md)

</div>

---

## 📖 Introduction

"Cloud New Year Celebration" is a fully-featured, real-time interactive web application designed for New Year festivities. It integrates a real-time photo wall, online chat, blessing barrages, a music player, and cinematic countdown effects to provide users with a meaningful cloud-based celebration space.

### ✨ Tech Stack

- **Frontend Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.4
- **Styling**: Tailwind CSS 4.1.18
- **Real-time Communication**: Socket.io Client 4.8.1
- **UI Components**: Lucide React
- **VFX Library**: Canvas Confetti
- **Others**: Bad Words (filtering), UUID, etc.

---

## 🎯 Core Features

### 1. 📸 Interactive Time Photo Wall

![Photo Wall Interface](.github/images/photo-wall.png)

The Photo Wall is a core feature, offering a massive digital canvas for users to upload, browse, and manage photos freely.

**Key Highlights:**
- ✅ **Ultra-Large Canvas**: A 4000x2500 pixel physical space with free drag and zoom.
- ✅ **Smart Positioning**: Photos automatically snap to click coordinates with intelligent collision avoidance.
- ✅ **Smooth Interaction**: Supports mouse wheel zoom, touch gestures, and drag-and-drop movement.
- ✅ **Management Suite**: View details, rotate, scale, pin, and delete photos.
- ✅ **Real-time Sync**: Full-stack synchronization via WebSockets.
- ✅ **MD5 Deduplication**: Prevents duplicate uploads to optimize storage.
- ✅ **Security**: Base64 rendering and anti-debugging techniques to protect user content.

**Tutorial:**

![Photo Wall Tutorial](.github/images/photo-wall-tutorial.png)

### 2. 💬 Real-time Chat & Wishing System

- **Instant Messaging**: Real-time communication via WebSocket with emoji support.
- **Blessing Barrage**: New Year wishes displayed as scrolling barrages for a festive atmosphere.
- **Content Moderation**: Integrated profanity filter to automatically block inappropriate content.
- **User Identity**: Colorful usernames and role badges for clear identity recognition.
- **History Retrieval**: Automatic loading of historical messages and wishes upon refresh.

### 3. ⏰ High-Precision Countdown

- **Millisecond Accuracy**: Precision countdown based on physical timestamps.
- **Multi-Timezone Support**: Automatically adapts to global timezones.
- **Flip Clock**: Classic flip-digit display with responsive scaling.
- **VFX & Audio**:
  - Heartbeat sound effect for the final 50 seconds.
  - Human voice countdown for the last 10 seconds.
  - Full-screen fireworks upon reaching the new year.
- **Celebration Mode**: Sustained celebratory animations for one hour after the new year.

### 4. 🎵 Music Player

![Music Player](.github/images/music-player.png)

- **Playlist Management**: Supports switching multiple tracks.
- **Playback Control**: Play/Pause, Prev/Next, and progress bar seeking.
- **Volume Control**: Independent volume adjustment with mute support.
- **Visual Feedback**: Playback animations and progress visualization.
- **Mobile Optimized**: Responsive design with touch-friendly controls.

### 5. 🎆 Visual Effects System

- **Fireworks Engine 2.0**: Rebuilt physical collision and particle decay models.
  - Double-layer ring explosions.
  - Gushing sparklers.
  - Classic starbursts.
- **New Year Effects**: Full-screen "2026 / Happy New Year" animations.
- **Photo Memories**: Random fade-in/fade-out transitions of historical photos.
- **Background Layer**: 3D starfield with depth-of-field effects.
- **Celebration Feedback**: Confetti bursts and sound effects on login.

### 6. 🛡️ Security Guard

- **Anti-Debugging**: Detects developer tools and automatically locks the page.
- **Interaction Restrictions**: Disables right-click, text selection, and image drag-and-drop.
- **Domain Whitelist**: Production environment domain verification.
- **IP Ban System**: Prevents malicious users from registering or accessing.
- **CSRF Protection**: Cross-Site Request Forgery defenses for uploads.

### 7. 👨‍💼 Admin Control Panel

![Admin Panel](.github/images/admin-panel.png)

**Admin Capabilities:**
- 📊 **Real-time Monitor**: Tracking online users and system status.
- 👥 **User Management**: View user list, assign roles, and perform bans.
- 📝 **Content Moderation**: Review photos, manage messages, and handle violations.
- ⚙️ **System Config**: Global settings and feature toggles.
- 📋 **Audit Logs**: Complete tracking of administrative operations.

### 8. 🧪 Developer Tools

![Test Panel](.github/images/test-panel.png)

**Test Panel Features:**
- ⏱️ **Countdown Sim**: Jump to any moment before the New Year.
- 🎬 **VFX Trigger**: Manually trigger any visual effect for testing.
- 🔧 **State Reset**: Quickly reset the application state.
- 📊 **Real-time Debug**: View current timestamps, connection status, etc.

---

## 🚀 Quick Start

### Requirements

- **Node.js**: v18.0.0+ (LTS recommended)
- **npm**: v9.0.0+ (or pnpm/yarn)
- **Backend Service**: Requires the corresponding server to be running.

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd new-year-celebration

# 2. Install dependencies
npm install

# 3. Configure ENV (Optional)
# If the backend is not on port 3001, modify src/api.config.js

# 4. Start development server
npm run dev
```

Visit: `http://localhost:5173`

### Production Deployment

```bash
# 1. Build for production
npm run build

# 2. Preview build (Optional)
npm run preview
```

The output will be in the `dist/` folder.

**Nginx Configuration Example:**

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    root /var/www/new-year-celebration/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Enable Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

---

## 📂 Project Architecture

### Directory Structure

```
new-year-celebration/
├── .github/
│   └── images/              # Screen captures and assets
├── docs/                    # Detailed documentation
├── src/
│   ├── components/
│   │   ├── app/            # App-level components (Shell, AuthPage, BG)
│   │   ├── features/       # Feature-specific modules (Admin, PhotoWall, Chat)
│   │   ├── layouts/        # Global layout components
│   │   └── ui/             # Reusable UI components (Buttons, Modals)
│   ├── contexts/           # React Context (AuthContext)
│   ├── hooks/              # Custom Hooks (useTime, useSound, etc.)
│   ├── services/           # Networking & WebSocket services
│   ├── utils/              # Utility functions (MD5, logger, filters)
│   ├── styles/             # Global CSS and animations
│   ├── App.jsx             # Root Component
│   ├── main.jsx            # Entry Point
│   └── api.config.js       # API Configuration
├── LICENSE                 # License file
├── README.md               # Chinese Readme
└── README_EN.md            # English Readme
```

---

## 🛡️ License

This project is licensed under **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/) (CC BY-NC-SA 4.0)**.

**Key Terms:**
- 🚫 **Non-Commercial**: You may not use the material for commercial purposes.
- 👤 **Attribution**: You must give appropriate credit and provide a link to the license.
- 🔄 **ShareAlike**: If you remix, transform, or build upon the material, you must distribute your contributions under the same license as the original.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

**Wishing you a wonderful 2026 celebration!** ✨🎆🎉

---

<div align="center">

Made with ❤️ for New Year Celebration

[Back to Top](#-cloud-new-year-celebration---frontend-project)

</div>
