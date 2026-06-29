const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'config.json');

function loadConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(
      'config.json not found. Copy config.json.example to config.json and fill in your values.'
    );
  }

  const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
  return JSON.parse(raw);
}

function fillTemplate(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `{${key}}`);
}

function formatDateLabel(isoString, timezone = 'Europe/Moscow') {
  const date = new Date(isoString);
  const now = new Date();
  const aptDay = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
  const today = new Date(now.toLocaleString('en-US', { timeZone: timezone }));

  aptDay.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round((aptDay - today) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'сегодня';
  if (diffDays === 1) return 'завтра';
  if (diffDays === 2) return 'послезавтра';

  return date.toLocaleDateString('ru-RU', {
    timeZone: timezone,
    day: 'numeric',
    month: 'long'
  });
}

function formatTime(isoString, timezone = 'Europe/Moscow') {
  return new Date(isoString).toLocaleTimeString('ru-RU', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit'
  });
}

function buildTemplateVars(appointment, business) {
  const timezone = business.timezone || 'Europe/Moscow';
  return {
    clientName: appointment.clientName,
    service: appointment.service,
    dateLabel: formatDateLabel(appointment.datetime, timezone),
    time: formatTime(appointment.datetime, timezone),
    businessName: business.name,
    contactPhone: business.contactPhone || '',
    phone: appointment.phone
  };
}

module.exports = {
  loadConfig,
  fillTemplate,
  formatDateLabel,
  formatTime,
  buildTemplateVars
};
