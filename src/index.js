const express = require('express');
const { loadConfig } = require('./config');
const { createDataStore } = require('./data/index');
const { createCallProvider } = require('./providers/calls/index');
const { createSttProvider } = require('./providers/stt/index');
const { createTtsProvider } = require('./providers/tts/index');
const { createSmsProvider } = require('./providers/sms/index');
const { CallSessionManager } = require('./call-session');
const { createScheduler } = require('./scheduler');

function log(message) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${message}`);
}

async function bootstrap() {
  const config = loadConfig();
  const dataStore = await createDataStore(config);

  const deps = { onLog: log };
  const callProvider = await createCallProvider(config, deps);
  const sttProvider = await createSttProvider(config, deps);
  const ttsProvider = await createTtsProvider(config, deps);
  const smsProvider = await createSmsProvider(config, deps);

  const callSession = new CallSessionManager({
    config,
    dataStore,
    callProvider,
    sttProvider,
    ttsProvider,
    smsProvider,
    log
  });

  const scheduler = createScheduler({ config, dataStore, callSession, log });

  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({
      ok: true,
      business: config.business.name,
      providers: {
        calls: config.providers.calls,
        sms: config.providers.sms
      }
    });
  });

  app.post('/webhook/call/:callId/response', async (req, res) => {
    try {
      const { callId } = req.params;
      const text = req.body.text || req.body.transcript || '';
      const result = await callSession.handleUserSpeech(callId, text);
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  });

  app.post('/admin/run-reminders', async (_req, res) => {
    try {
      const results = await scheduler.runNow();
      res.json({ ok: true, count: results.length, results });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  const port = config.PORT || 3000;
  app.listen(port, () => {
    log(`AI Calling Bot running on port ${port}`);
    log(`Business: ${config.business.name} (${config.business.type})`);
    log(`Mode: Variant 1 — ${config.providers.calls} calls, ${config.providers.sms} SMS`);
    scheduler.start();
  });
}

bootstrap().catch((err) => {
  console.error('Fatal:', err.message);
  process.exit(1);
});
