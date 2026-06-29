function createMockCallProvider({ onLog }) {
  const activeCalls = new Map();

  return {
    name: 'mock',

    async initiateCall({ appointmentId, phone, greetingText }) {
      const callId = `mock-${Date.now()}-${appointmentId}`;
      activeCalls.set(callId, { appointmentId, phone, greetingText, startedAt: new Date() });

      onLog?.(`[MOCK CALL] → ${phone}: "${greetingText}"`);

      return { callId, status: 'initiated' };
    },

    async speak(callId, text) {
      onLog?.(`[MOCK CALL] ${callId} bot: "${text}"`);
      return { ok: true };
    },

    getActiveCall(callId) {
      return activeCalls.get(callId) || null;
    }
  };
}

async function createZvonobotProvider(config, { onLog }) {
  const { apiKey, scenarioId } = config.providers.zvonobot;

  if (!apiKey) {
    throw new Error('Zvonobot API key is required when calls provider is "zvonobot"');
  }

  return {
    name: 'zvonobot',

    async initiateCall({ appointmentId, phone, greetingText }) {
      // TODO: integrate Zvonobot API when keys are available
      // https://zvonobot.ru/api
      onLog?.(`[Zvonobot stub] call to ${phone} for ${appointmentId}`);
      return { callId: `zv-${appointmentId}`, status: 'initiated', greetingText, scenarioId };
    },

    async speak(callId, text) {
      onLog?.(`[Zvonobot stub] ${callId}: ${text}`);
      return { ok: true };
    }
  };
}

async function createCallProvider(config, deps = {}) {
  const provider = config.providers.calls;

  if (provider === 'zvonobot') return createZvonobotProvider(config, deps);
  return createMockCallProvider(deps);
}

module.exports = { createCallProvider };
