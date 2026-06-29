function createMockSmsProvider({ onLog }) {
  return {
    name: 'mock',

    async send({ phone, message }) {
      onLog?.(`[MOCK SMS] → ${phone}: "${message}"`);
      return { ok: true, messageId: `mock-sms-${Date.now()}` };
    }
  };
}

async function createSmsRuProvider(config, { onLog }) {
  const { apiKey, from } = config.providers.smsru;

  return {
    name: 'smsru',

    async send({ phone, message }) {
      if (!apiKey) throw new Error('SMS.ru API key required');

      const params = new URLSearchParams({
        api_id: apiKey,
        to: phone.replace(/\D/g, ''),
        msg: message,
        json: '1'
      });
      if (from) params.set('from', from);

      const url = `https://sms.ru/sms/send?${params}`;
      const response = await fetch(url);
      const data = await response.json();

      onLog?.(`[SMS.ru] → ${phone}: status ${data.status}`);

      return { ok: data.status === 'OK', raw: data };
    }
  };
}

async function createSmsProvider(config, deps = {}) {
  const provider = config.providers.sms;
  if (provider === 'smsru') return createSmsRuProvider(config, deps);
  return createMockSmsProvider(deps);
}

module.exports = { createSmsProvider };
