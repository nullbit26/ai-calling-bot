const { DialogEngine, OUTCOMES } = require('./dialog/engine');
const { buildTemplateVars, fillTemplate } = require('./config');
const { STATUS, CALL_STATUS } = require('./data/index');

const OUTCOME_TO_STATUS = {
  [OUTCOMES.CONFIRMED]: STATUS.CONFIRMED,
  [OUTCOMES.CANCELLED]: STATUS.CANCELLED,
  [OUTCOMES.RESCHEDULE]: STATUS.RESCHEDULE,
  [OUTCOMES.NO_ANSWER]: STATUS.SCHEDULED,
  [OUTCOMES.FAILED]: STATUS.SCHEDULED
};

const OUTCOME_TO_SMS_KEY = {
  [OUTCOMES.CONFIRMED]: 'smsConfirmed',
  [OUTCOMES.CANCELLED]: 'smsCancelled',
  [OUTCOMES.RESCHEDULE]: 'smsReschedule',
  [OUTCOMES.NO_ANSWER]: 'smsNoAnswer'
};

class CallSessionManager {
  constructor({ config, dataStore, callProvider, sttProvider, ttsProvider, smsProvider, log }) {
    this.config = config;
    this.dataStore = dataStore;
    this.callProvider = callProvider;
    this.sttProvider = sttProvider;
    this.ttsProvider = ttsProvider;
    this.smsProvider = smsProvider;
    this.log = log || console.log;
    this.sessions = new Map();
  }

  async runCall(appointment) {
    const vars = buildTemplateVars(appointment, this.config.business);
    const dialog = new DialogEngine(this.config.templates);
    const greeting = dialog.getGreetingMessage(vars);

    await this.dataStore.updateAppointment(appointment.id, {
      callStatus: CALL_STATUS.CALLING,
      lastCallAt: new Date().toISOString()
    });

    const { callId } = await this.callProvider.initiateCall({
      appointmentId: appointment.id,
      phone: appointment.phone,
      greetingText: greeting
    });

    await this.ttsProvider.synthesize(greeting);

    this.sessions.set(callId, { appointment, dialog, vars });

    this.log(`Call started: ${callId} → ${appointment.clientName} (${appointment.phone})`);

    return { callId, greeting, appointmentId: appointment.id };
  }

  async handleUserSpeech(callId, userInput) {
    const session = this.sessions.get(callId);
    if (!session) throw new Error(`Unknown call session: ${callId}`);

    const { text: transcribed } = await this.sttProvider.transcribe(userInput);
    const text = transcribed || userInput;

    const result = dialogProcess(session.dialog, text);
    if (result.reply) {
      result.reply = fillTemplate(result.reply, session.vars);
    }
    await this.ttsProvider.synthesize(result.reply);

    if (!result.done) {
      return { callId, ...result, transcript: text };
    }

    await this.finalizeSession(callId, result.outcome);
    return { callId, ...result, transcript: text, finalized: true };
  }

  async finalizeSession(callId, outcome) {
    const session = this.sessions.get(callId);
    if (!session) return;

    const { appointment, vars } = session;
    const status = OUTCOME_TO_STATUS[outcome] || STATUS.SCHEDULED;
    const callStatus = outcome === OUTCOMES.NO_ANSWER ? CALL_STATUS.NO_ANSWER : CALL_STATUS.COMPLETED;

    await this.dataStore.updateAppointment(appointment.id, {
      status,
      callStatus,
      notes: `Call outcome: ${outcome}`
    });

    const smsKey = OUTCOME_TO_SMS_KEY[outcome];
    if (smsKey) {
      const message = fillTemplate(this.config.templates[smsKey], vars);
      await this.smsProvider.send({ phone: appointment.phone, message });
    }

    this.sessions.delete(callId);
    this.log(`Call finalized: ${callId} → ${outcome} (${appointment.clientName})`);
  }

  async simulateFullCall(appointment, userResponses) {
    const { callId, greeting } = await this.runCall(appointment);
    this.log(`Bot: ${greeting}`);

    for (const response of userResponses) {
      const step = await this.handleUserSpeech(callId, response);
      this.log(`Client: ${response}`);
      if (step.reply) this.log(`Bot: ${step.reply}`);
      if (step.finalized) break;
    }

    return callId;
  }
}

function dialogProcess(dialog, text) {
  return dialog.processInput(text);
}

module.exports = { CallSessionManager };
