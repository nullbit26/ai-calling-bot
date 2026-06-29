const STATES = {
  GREETING: 'greeting',
  AWAIT_CONFIRMATION: 'await_confirmation',
  AWAIT_RESCHEDULE: 'await_reschedule',
  COMPLETED: 'completed'
};

const OUTCOMES = {
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  RESCHEDULE: 'reschedule',
  NO_ANSWER: 'no_answer',
  FAILED: 'failed'
};

const YES_KEYWORDS = [
  'да', 'ага', 'конечно', 'буду', 'ждите', 'подтверждаю',
  'приду', 'ожидайте', 'yes', 'ok', 'ок', 'хорошо'
];

const NO_KEYWORDS = [
  'нет', 'не смогу', 'не приду', 'отмен', 'отказ', 'не буду', 'no'
];

const RESCHEDULE_KEYWORDS = [
  'перенес', 'перенос', 'другое время', 'другой день', 'позже', 'reschedule'
];

function normalize(text) {
  return (text || '').toLowerCase().trim().replace(/[^\p{L}\p{N}\s]/gu, '');
}

function matchKeywords(text, keywords) {
  const normalized = normalize(text);
  return keywords.some((kw) => normalized.includes(kw));
}

function detectIntent(text) {
  if (matchKeywords(text, RESCHEDULE_KEYWORDS)) return 'reschedule';
  if (matchKeywords(text, YES_KEYWORDS)) return 'yes';
  if (matchKeywords(text, NO_KEYWORDS)) return 'no';
  return 'unknown';
}

class DialogEngine {
  constructor(templates) {
    this.templates = templates;
    this.state = STATES.GREETING;
    this.outcome = null;
    this.history = [];
  }

  getGreetingMessage(vars) {
    return this.templates.greeting.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
  }

  processInput(text) {
    this.history.push({ role: 'user', text });

    if (this.state === STATES.GREETING) {
      this.state = STATES.AWAIT_CONFIRMATION;
    }

    if (this.state === STATES.AWAIT_CONFIRMATION) {
      const intent = detectIntent(text);

      if (intent === 'yes') {
        this.state = STATES.COMPLETED;
        this.outcome = OUTCOMES.CONFIRMED;
        return { reply: this.templates.confirmed, outcome: this.outcome, done: true };
      }

      if (intent === 'reschedule') {
        this.state = STATES.COMPLETED;
        this.outcome = OUTCOMES.RESCHEDULE;
        return { reply: this.templates.rescheduleAccepted, outcome: this.outcome, done: true };
      }

      if (intent === 'no') {
        this.state = STATES.AWAIT_RESCHEDULE;
        return { reply: this.templates.reschedulePrompt, outcome: null, done: false };
      }

      return {
        reply: 'Пожалуйста, скажите «да», если придёте, или «нет», если нужно отменить или перенести.',
        outcome: null,
        done: false
      };
    }

    if (this.state === STATES.AWAIT_RESCHEDULE) {
      const intent = detectIntent(text);

      if (intent === 'reschedule' || intent === 'yes') {
        this.state = STATES.COMPLETED;
        this.outcome = OUTCOMES.RESCHEDULE;
        return { reply: this.templates.rescheduleAccepted, outcome: this.outcome, done: true };
      }

      if (intent === 'no') {
        this.state = STATES.COMPLETED;
        this.outcome = OUTCOMES.CANCELLED;
        return { reply: this.templates.cancelled, outcome: this.outcome, done: true };
      }

      return {
        reply: 'Скажите «перенести» или «отменить», пожалуйста.',
        outcome: null,
        done: false
      };
    }

    return { reply: null, outcome: this.outcome, done: true };
  }
}

module.exports = {
  DialogEngine,
  STATES,
  OUTCOMES,
  detectIntent
};
