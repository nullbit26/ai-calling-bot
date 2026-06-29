function createMockTtsProvider({ onLog }) {
  return {
    name: 'mock',

    async synthesize(text) {
      onLog?.(`[MOCK TTS] "${text.slice(0, 80)}${text.length > 80 ? '...' : ''}"`);
      return { audioUrl: null, text };
    }
  };
}

async function createYandexTtsProvider(config, { onLog }) {
  const { apiKey, folderId, voice } = config.providers.yandexTts;

  return {
    name: 'yandex-tts',

    async synthesize(text) {
      onLog?.('[Yandex TTS stub] synthesize called');
      if (!apiKey) throw new Error('Yandex TTS API key required');
      return { audioUrl: null, text, voice, folderId };
    }
  };
}

async function createTtsProvider(config, deps = {}) {
  const provider = config.providers.tts;
  if (provider === 'yandex') return createYandexTtsProvider(config, deps);
  return createMockTtsProvider(deps);
}

module.exports = { createTtsProvider };
