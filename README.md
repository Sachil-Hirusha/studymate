# 🧠 StudyMate — AI-Powered Study Notes

StudyMate is a full-stack web application that helps you create, organize, and summarize study notes using **DeepSeek AI**. Built with Next.js, MongoDB, and modern React patterns.

## 🚀 Features

- **📝 Smart Notes** — Create, edit, and delete study notes with title, subject, and content
- **🤖 AI Summaries** — One-click AI summarization powered by DeepSeek API (bullet points + quiz question)
- **🔍 Quick Search** — Client-side search to filter notes by title or subject
- **🎨 Modern UI** — Responsive design with smooth animations, gradient accents, and dark-ready foundations
- **🔌 MCP Server** — Claude Desktop integration via Model Context Protocol (list and create notes)
- **📱 Responsive** — Works beautifully on desktop, tablet, and mobile

## 🛠️ Tech Stack

| Layer | Technology |
| ----- | ---------- |
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) |
| **Database** | [MongoDB](https://mongodb.com/) + [Mongoose](https://mongoosejs.com/) |
| **AI** | [DeepSeek API](https://platform.deepseek.com/) |
| **MCP** | [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/sdk) |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) |
| **Deployment** | [Vercel](https://vercel.com/) |

## 📋 Prerequisites

- **Node.js** 18+ installed
- **MongoDB Atlas** account (free tier works) or local MongoDB
- **DeepSeek API key** from [platform.deepseek.com](https://platform.deepseek.com)

## ⚡ Quick Start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd studymate
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/studymate?retryWrites=true&w=majority
DEEPSEEK_API_KEY=sk-your-deepseek-api-key
```

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see the landing page. Click **Open Dashboard** to start creating notes.

## 🤖 MCP Server Setup (Claude Desktop)

The MCP server lets Claude Desktop interact with your StudyMate notes.

### 1. Install MCP server dependencies

```bash
cd mcp-server
npm install
```

### 2. Configure Claude Desktop

Add this to your Claude Desktop config (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "studymate": {
      "command": "node",
      "args": ["C:\\path\\to\\studymate\\mcp-server\\index.js"],
      "env": {
        "API_BASE_URL": "http://localhost:3000"
      }
    }
  }
}
```

**Important:** Use the **absolute path** to `mcp-server/index.js`.

### 3. Restart Claude Desktop

After restarting, you can ask Claude:

- "What notes do I have?" → uses `list_notes`
- "Add a note about React hooks" → uses `create_note`

## 📁 Project Structure

```text
studymate/
├── landing/                           # Part 1 — standalone HTML/CSS/JS
│   ├── index.html                     # Marketing landing page
│   ├── style.css                      # Responsive styles + animations
│   └── script.js                      # Typing effect, FAQ accordion
├── client/                            # Part 2 — Vite + React frontend
│   ├── src/
│   │   ├── App.jsx                    # Dashboard with search + CRUD
│   │   ├── App.css                    # Modern styles + animations
│   │   ├── main.jsx                   # React entry point
│   │   └── components/
│   │       ├── NoteCard.jsx           # Note display + delete
│   │       └── NoteForm.jsx           # Controlled form + validation
│   └── index.html
├── src/                               # Next.js main app (Parts 3-8)
│   ├── app/
│   │   ├── (marketing)/page.jsx       # Landing page
│   │   ├── notes/page.jsx             # Dashboard
│   │   ├── api/notes/
│   │   │   ├── route.js               # GET (list) + POST (create)
│   │   │   └── [id]/
│   │   │       ├── route.js           # DELETE + PUT
│   │   │       └── summarize/
│   │   │           └── route.js       # AI summarize
│   │   ├── layout.js                  # Root layout + Navbar
│   │   └── globals.css                # Global styles + animations
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── NoteCard.jsx
│   │   ├── NoteForm.jsx
│   │   └── NoteList.jsx
│   ├── lib/
│   │   ├── mongodb.js                 # DB connection helper
│   │   └── deepseek.js                # DeepSeek API client
│   └── models/
│       └── Note.js                    # Mongoose schema
├── mcp-server/
│   ├── package.json
│   └── index.js                       # MCP server (stdio)
├── scripts/
│   └── seed.js                        # Database seeder
├── .env.example
├── .vercelignore
├── package.json
└── README.md
```

## 🌐 Deployment (Vercel)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → Import Project
3. Set environment variables in Vercel:
   - `MONGODB_URI`
   - `DEEPSEEK_API_KEY`
4. Deploy!

> **Note:** Ensure MongoDB Atlas Network Access allows `0.0.0.0/0` since Vercel uses dynamic IPs.

## 📝 Environment Variables

| Variable | Description |
| -------- | ----------- |
| `MONGODB_URI` | MongoDB connection string |
| `DEEPSEEK_API_KEY` | DeepSeek API key for AI summarization |

---

Built with ❤️ using Next.js, MongoDB, and DeepSeek AI.
