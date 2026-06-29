# AI Calling Bot (MVP) - Russian Version of this README is Below

A universal bot for automated appointment reminder calls.
Made for the russian market specifics! Integrated with the local IT solutions.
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

---

# AI Calling Bot — (MVP)

Универсальный бот для автоматических звонков с напоминанием о записи.  
Подходит для **любого бизнеса с записями** — SPA, салон, клиника, автосервис, стоматология и т.д.  
Всё настраивается через `config.json`: название бизнеса, шаблоны звонков/SMS, источник данных.

> Node.js · Google Sheets · Zvonobot/Exolve · Yandex SpeechKit · SMS.ru

---

## Сценарии использования

Идеально для:
- **SPA и wellness-центров** — массаж, обёртывания, SPA-программы
- **Салонов красоты** — стрижки, маникюр, косметология
- **Медицинских клиник** — запись к врачу
- **Фитнеса и коучинга** — персональные тренировки
- **Любого сервисного бизнеса** с записью по времени

---

## Возможности (Вариант 1)

- Автоматически звонит клиентам за **24 часа** до визита
- Голосом напоминает о записи и спрашивает подтверждение
- Понимает **«да» / «нет» / «перенести»** (по ключевым словам — быстро и надёжно, без LLM)
- Отправляет **SMS-подтверждение** после звонка
- Обновляет статус в **Google Таблице** (или локальном JSON для тестов)
- Работает **круглосуточно** по расписанию (cron каждые 15 минут)

---

## Быстрый старт

### Требования
- Node.js 16+
- Google Sheets API credentials (опционально, для продакшена)
- API-ключи Zvonobot / SMS.ru (опционально — mock-режим работает сразу)

### 1. Клонирование и установка
```bash
git clone https://github.com/yourusername/ai-calling-bot.git
cd ai-calling-bot
npm install
```

### 2. Настройка
Скопируйте пример конфига и заполните значения:
```bash
# Windows
copy config.json.example config.json

# macOS / Linux
cp config.json.example config.json
```

Отредактируйте `config.json`:
- `business.name` — название вашего бизнеса
- `templates.*` — тексты звонков и SMS (плейсхолдеры: `{clientName}`, `{service}`, `{dateLabel}`, `{time}`, `{businessName}`)
- `dataSource.provider` — `mock` для локальных тестов, `sheets` для Google Таблицы

Пример для SPA-салона: `businesses/spa.example.json`

### 3. Тест без API-ключей (mock-режим)
```bash
npm run test-call apt-001 да
npm run test-call apt-002 нет отменить
npm run test-call apt-003 перенести
npm run check-schedule
```

> Ответы по умолчанию на русском (`да`, `нет`, `перенести`) — под целевой рынок.

### 4. Запуск сервера
```bash
npm start
```

**API-эндпоинты:**

| URL | Описание |
|-----|----------|
| `GET /health` | Статус бота |
| `POST /admin/run-reminders` | Запустить обзвон вручную |
| `POST /webhook/call/:callId/response` | Webhook ответа клиента |

---

## Структура Google Таблицы

| A (id) | B (clientName) | C (phone) | D (service) | E (datetime) | F (status) | G (callStatus) | H (lastCallAt) | I (notes) |
|--------|----------------|-----------|-------------|--------------|------------|----------------|----------------|-----------|
| apt-001 | Марина | +79001234567 | массаж | 2026-06-30T13:00:00+03:00 | scheduled | pending | | |

**status:** `scheduled` → `confirmed` / `cancelled` / `reschedule`  
**callStatus:** `pending` → `calling` → `completed` / `no_answer`

---

## Подключение реальных сервисов

В `config.json` → `providers`:

| Сервис | Значение | Когда включать |
|--------|----------|----------------|
| Звонки | `mock` → `zvonobot` | Есть API-ключ Zvonobot |
| Распознавание речи | `mock` → `speechkit` | Yandex SpeechKit |
| Синтез речи | `mock` → `yandex` | Yandex TTS |
| SMS | `mock` → `smsru` | API-ключ SMS.ru |

Все провайдеры имеют mock-реализацию — полный сценарий звонка можно протестировать локально без API-ключей.

---

## Структура проекта
```
ai-calling-bot/
├── src/
│   ├── index.js              # Сервер + scheduler
│   ├── call-session.js       # Оркестрация звонка
│   ├── scheduler.js          # Cron-логика напоминаний
│   ├── config.js             # Загрузка конфига + шаблоны
│   ├── dialog/engine.js      # Диалог да/нет/перенос
│   ├── data/                 # Google Sheets + mock-хранилище
│   ├── providers/            # Адаптеры Calls, STT, TTS, SMS
│   └── cli/                  # test-call, check-schedule
├── data/
│   └── appointments.example.json
├── businesses/
│   └── spa.example.json
├── config.json.example
└── README.md
```

---

## Архитектура

```
config.json (бизнес + шаблоны)
       ↓
  Scheduler (cron) → находит записи за 24ч
       ↓
  Call Session → Dialog Engine (да / нет / перенос)
       ↓
  Providers: Calls · STT · TTS · SMS
       ↓
  Google Sheets / JSON → обновление статуса
```

---

## Дорожная карта

| Вариант | Описание | Статус |
|---------|----------|--------|
| **1 — Пилот** | Google Sheets, да/нет, SMS | ✅ MVP готов |
| **2 — Бизнес** | Интеграция Bitrix24, amoCRM | 🔜 Следующий этап |
| **3 — Премиум** | GigaChat, свободная речь | 🔜 После Варианта 2 |

---

## Технологии
- **Node.js** — runtime
- **Express** — webhook-сервер
- **cron** — проверка напоминаний по расписанию
- **googleapis** — интеграция с Google Sheets
- **Provider pattern** — переключение mock/реальных сервисов через конфиг

---

## Безопасность
- API-ключи хранятся в `config.json` (не коммитятся в Git)
- `.gitignore` исключает `config.json`, `node_modules/`, локальные данные записей
- Демо-номера в `appointments.example.json` — фейковые заглушки

---

## Лицензия
MIT

