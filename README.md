# AI Calling Bot — Variant 1 (MVP)

A universal bot for automated appointment reminder calls.  
Works for **any appointment-based business** — SPA, salon, clinic, auto shop, dental office, and more.  
Everything is configured via `config.json`: business name, call/SMS templates, data source.

> Built with Node.js · Google Sheets · Zvonobot/Exolve · Yandex SpeechKit · SMS.ru

---

## Use Cases

Perfect for:
- **SPA & wellness centers** — massage, wraps, spa programs
- **Beauty salons** — haircuts, nails, cosmetology
- **Medical clinics** — doctor appointments
- **Fitness & coaching** — personal training sessions
- **Any service business** with scheduled appointments

---

## Features (Variant 1)

- Automatically calls clients **24 hours** before their visit
- Speaks a personalized reminder and asks for confirmation
- Understands **yes / no / reschedule** (keyword-based — fast and reliable, no LLM required)
- Sends an **SMS confirmation** after the call
- Updates status in **Google Sheets** (or local JSON for testing)
- Runs **24/7** on a schedule (cron every 15 minutes)

---

## Getting Started

### Prerequisites
- Node.js 16+
- Google Sheets API credentials (optional, for production)
- Zvonobot / SMS.ru API keys (optional — mock mode works out of the box)

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/ai-calling-bot.git
cd ai-calling-bot
npm install
```

### 2. Configure
Copy the example config and fill in your values:
```bash
# Windows
copy config.json.example config.json

# macOS / Linux
cp config.json.example config.json
```

Edit `config.json`:
- `business.name` — your business name
- `templates.*` — call and SMS scripts (placeholders: `{clientName}`, `{service}`, `{dateLabel}`, `{time}`, `{businessName}`)
- `dataSource.provider` — `mock` for local testing, `sheets` for Google Sheets

SPA salon example: `businesses/spa.example.json`

### 3. Test Without API Keys (mock mode)
```bash
npm run test-call apt-001 yes
npm run test-call apt-002 no cancel
npm run test-call apt-003 reschedule
npm run check-schedule
```

> Responses are in Russian by default (`да`, `нет`, `перенести`) — matching the target market.

### 4. Run the Server
```bash
npm start
```

**API endpoints:**

| URL | Description |
|-----|-------------|
| `GET /health` | Bot status |
| `POST /admin/run-reminders` | Trigger reminder calls manually |
| `POST /webhook/call/:callId/response` | Client response webhook |

---

## Google Sheets Structure

| A (id) | B (clientName) | C (phone) | D (service) | E (datetime) | F (status) | G (callStatus) | H (lastCallAt) | I (notes) |
|--------|----------------|-----------|-------------|--------------|------------|----------------|----------------|-----------|
| apt-001 | Marina | +79001234567 | massage | 2026-06-30T13:00:00+03:00 | scheduled | pending | | |

**status:** `scheduled` → `confirmed` / `cancelled` / `reschedule`  
**callStatus:** `pending` → `calling` → `completed` / `no_answer`

---

## Connecting Real Services

In `config.json` → `providers`:

| Service | Setting | When to enable |
|---------|---------|----------------|
| Calls | `mock` → `zvonobot` | Zvonobot API key available |
| Speech-to-text | `mock` → `speechkit` | Yandex SpeechKit |
| Text-to-speech | `mock` → `yandex` | Yandex TTS |
| SMS | `mock` → `smsru` | SMS.ru API key |

All providers ship with mock implementations — the full call flow can be tested locally without any API keys.

---

## Project Structure
```
ai-calling-bot/
├── src/
│   ├── index.js              # Server + scheduler
│   ├── call-session.js       # Call orchestration
│   ├── scheduler.js          # Cron reminder logic
│   ├── config.js             # Config loader + template helpers
│   ├── dialog/engine.js      # Yes/no/reschedule dialog
│   ├── data/                 # Google Sheets + mock store
│   ├── providers/            # Calls, STT, TTS, SMS adapters
│   └── cli/                  # test-call, check-schedule
├── data/
│   └── appointments.example.json
├── businesses/
│   └── spa.example.json
├── config.json.example
└── README.md
```

---

## Architecture

```
config.json (business + templates)
       ↓
  Scheduler (cron) → finds appointments due in 24h
       ↓
  Call Session → Dialog Engine (yes / no / reschedule)
       ↓
  Providers: Calls · STT · TTS · SMS
       ↓
  Google Sheets / JSON → status update
```

---

## Roadmap

| Variant | Description | Status |
|---------|-------------|--------|
| **1 — Pilot** | Google Sheets, yes/no, SMS | ✅ MVP ready |
| **2 — Business** | Bitrix24, amoCRM integration | 🔜 Next |
| **3 — Premium** | GigaChat, free-form speech | 🔜 After Variant 2 |

---

## Tech Stack
- **Node.js** — runtime
- **Express** — webhook server
- **cron** — scheduled reminder checks
- **googleapis** — Google Sheets integration
- **Provider pattern** — swap mock/real services via config

---

## Security
- API keys stored in `config.json` (not committed to Git)
- `.gitignore` excludes `config.json`, `node_modules/`, local appointment data
- Demo phone numbers in `appointments.example.json` are fake placeholders

---

## License
MIT
