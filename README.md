# AI Calling Bot — Вариант 1 (MVP)

Универсальный бот для автоматических звонков и напоминаний о записи.  
Подходит для **любого бизнеса** — SPA, салон, клиника, автосервис, стоматология и т.д.  
Всё настраивается через `config.json`: название, шаблоны фраз, источник записей.

> Node.js · Google Sheets · Zvonobot/Exolve · Yandex SpeechKit · SMS.ru

---

## Что умеет (Вариант 1)

- За **24 часа** до визита автоматически звонит клиенту
- Голосом напоминает о записи и спрашивает подтверждение
- Понимает **«да» / «нет» / «перенести»** (без ИИ — быстро и надёжно)
- После звонка отправляет **SMS-подтверждение**
- Обновляет статус в **Google Таблице** (или локальном JSON для тестов)
- Работает **круглосуточно** по расписанию (cron каждые 15 мин)

---

## Быстрый старт

### 1. Установка
```bash
cd ai-calling-bot
npm install
```

### 2. Конфигурация
```bash
copy config.json.example config.json
```
Отредактируй `config.json`:
- `business.name` — название вашего бизнеса
- `templates.*` — тексты звонков и SMS (плейсхолдеры: `{clientName}`, `{service}`, `{dateLabel}`, `{time}`)
- `dataSource` — `mock` для тестов или `sheets` для Google Таблицы

Пример для SPA-салона: `businesses/spa.example.json`

### 3. Тест без API-ключей (mock-режим)
```bash
npm run test-call apt-001 да
npm run test-call apt-001 нет
npm run test-call apt-001 перенести
npm run check-schedule
```

### 4. Запуск сервера
```bash
npm start
```

Эндпоинты:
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

| Сервис | Значение | Когда |
|--------|----------|-------|
| Звонки | `mock` → `zvonobot` | Есть API-ключ Zvonobot |
| STT | `mock` → `speechkit` | Yandex SpeechKit |
| TTS | `mock` → `yandex` | Yandex TTS |
| SMS | `mock` → `smsru` | SMS.ru API |

---

## Архитектура

```
config.json (бизнес + шаблоны)
       ↓
  Scheduler (cron) → находит записи за 24ч
       ↓
  Call Session → Dialog Engine (да/нет/перенос)
       ↓
  Providers: Calls · STT · TTS · SMS
       ↓
  Google Sheets / JSON → обновление статуса
```

---

## Дорожная карта

| Вариант | Статус |
|---------|--------|
| **1 — Пилот** (Sheets, да/нет, SMS) | ✅ MVP готов |
| **2 — Бизнес** (Bitrix24, amoCRM) | 🔜 следующий этап |
| **3 — Премиум** (GigaChat, свободная речь) | 🔜 после Варианта 2 |

---

## Лицензия
MIT
