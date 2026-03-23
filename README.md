# ⚡ SmartCRM — Intelligent Client Relationship Platform

A **feature-rich, AI-powered CRM platform** built with vanilla HTML, CSS, and JavaScript. Manage clients, automate workflows, track documents, and get AI-driven insights — all from a sleek, modern interface.

![Dashboard](https://img.shields.io/badge/Dashboard-Chart.js-blue?style=flat-square)
![AI](https://img.shields.io/badge/AI-Chatbot-purple?style=flat-square)
![Kanban](https://img.shields.io/badge/Pipeline-Kanban-green?style=flat-square)
![Theme](https://img.shields.io/badge/Theme-Dark%20%2F%20Light-yellow?style=flat-square)

---

## ✨ Features

### 📊 Analytics Dashboard
- Interactive **Chart.js** donut chart for client pipeline distribution
- Bar chart for follow-up trends (Pending / Overdue / Done)
- Animated stat counters with live KPI tracking
- Quick actions bar for instant access to common tasks

### 👥 Client Management
- Full CRUD with status, priority, company, and contact info
- **Kanban Board** — drag-and-drop clients between pipeline columns (Active → Pending → Completed → Inactive)
- Table/Kanban view toggle
- CSV import for bulk client onboarding
- Health score calculation per client
- 🎉 Confetti celebration on client completion

### 📁 Document Vault
- Upload and track documents per client
- Status tracking: Pending → Uploaded → Verified
- Missing document alerts and workflow triggers

### 🔔 Follow-up Reminders
- Schedule follow-ups with due dates and priority levels
- Overdue detection and automatic status updates
- Dashboard integration with upcoming reminders

### ⚙️ Workflow Automation Engine
- Create trigger → condition → action rules
- Triggers: `client_created`, `document_uploaded`, `followup_completed`, `inactive_client`, `overdue_followup`
- Actions: create reminders, change status, send notifications, add notes
- Execution logging and run count tracking

### 🤖 AI Command Center
- **14 slash-commands** with real-time autocomplete: `/help`, `/stats`, `/clients`, `/risk`, `/missing`, `/add client`, `/go dashboard`, and more
- Natural language queries ("Who is missing documents?", "Show overdue follow-ups")
- Rich response cards with stats grids and client detail cards
- Typing indicator animation and suggestion chips
- Open with `Ctrl+K` or click the ✨ AI button

### 🔔 Notification System
- Slide-in notification drawer from the right
- Grouped by date: Today, Yesterday, Earlier
- Relative timestamps ("2m ago", "1h ago")
- Mark all read / clear all actions

### 🧠 Smart Insights
- AI-powered health scoring (0–100) per client
- Automated recommendations based on documents, follow-ups, and activity
- Risk identification for clients needing attention

### 📅 Activity Timeline
- Full chronological feed of all CRM events
- Filter by client
- Icon-coded event types

### ⚙️ Settings & Data Management
- **Dark / Light theme** toggle with instant preview
- **Export** clients as CSV or full CRM data as JSON
- **Backup & Restore** — download/upload full app state
- Reset to demo data or clear all data
- Keyboard shortcuts reference

### ⌨️ Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `?` | Show shortcuts overlay |
| `Ctrl+K` | Open AI Assistant |
| `G → D` | Go to Dashboard |
| `G → C` | Go to Clients |
| `G → W` | Go to Workflows |
| `G → S` | Go to Settings |
| `N` | New Client |
| `Esc` | Close modals/panels |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Charts | [Chart.js 4](https://www.chartjs.org/) (CDN) |
| Typography | [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts) |
| Backend | Node.js + Express (static file server) |
| Database | Browser `localStorage` |
| Design | Glassmorphism, CSS Custom Properties, Dark/Light themes |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v14+)
- A modern web browser

### Installation

```bash
# Clone the repository
git clone https://github.com/ShivamGawade-XS/smart-crm.git
cd smart-crm

# Install dependencies
npm install

# Start the server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quick Start (No Server)
You can also just open `login.html` directly in your browser — the app works fully client-side.

### Demo Login
Any email and password combination works (demo authentication).

---

## 📂 Project Structure

```
smart-crm/
├── index.html                    # Main SPA shell
├── login.html                    # Login page
├── server.js                     # Express static server
├── package.json
├── js/
│   ├── app.js                    # Router, bootstrap, charts, dashboard
│   ├── db.js                     # LocalStorage data layer
│   ├── data-seeds.js             # Demo data seeding
│   └── modules/
│       ├── clients.js            # Client CRUD & table rendering
│       ├── kanban.js             # Drag-and-drop Kanban board
│       ├── documents.js          # Document vault management
│       ├── followups.js          # Follow-up reminders
│       ├── insights.js           # AI health scoring & recommendations
│       ├── timeline.js           # Activity timeline
│       ├── workflow-engine.js    # Trigger-condition-action engine
│       ├── workflow-runner.js    # Workflow executor & scheduler
│       ├── workflow-builder.js   # Workflow builder UI
│       ├── chatbot.js            # AI chatbot with slash-commands
│       ├── ai-assistant.js       # Rule-based recommendations
│       ├── notifications.js      # Notification system
│       ├── settings.js           # Settings & data management
│       └── keyboard-shortcuts.js # Keyboard shortcut manager
└── styles/
    ├── main.css                  # Core design system (1800+ lines)
    └── login.css                 # Login page styles
```

---

## 📸 Screenshots

| Dashboard with Charts | Kanban Board |
|:---------------------:|:------------:|
| Donut + Bar charts, animated stats, quick actions | Drag-and-drop pipeline with health scores |

| AI Chatbot | Settings & Light Mode |
|:----------:|:---------------------:|
| Slash-commands, suggestion chips, rich cards | Theme toggle, export, backup/restore |

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/ShivamGawade-XS">ShivamGawade-XS</a>
</p>
