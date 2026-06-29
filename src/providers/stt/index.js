function createMockSttProvider({ onLog }) {
  return {
    name: 'mock',

    async transcribe(_audioOrText) {
      onLog?.('[MOCK STT] transcription skipped in mock mode — text passed directly');
      return { text: _audioOrText || '' };
    }
  };
}

async function createSpeechkitProvider(config, { onLog }) {
  const { apiKey, folderId } = config.providers.speechkit;

  return {
    name: 'speechkit',

    async transcribe(_audioBuffer) {
      // TODO: Yandex SpeechKit streaming STT
      onLog?.('[SpeechKit stub] transcribe called');
      if (!apiKey) throw new Error('SpeechKit API key required');
      return { text: '' };
    }
  };
}

async function createSttProvider(config, deps = {}) {
  const provider = config.providers.stt;
  if (provider === 'speechkit') return createSpeechkitProvider(config, deps);
  return createMockSttProvider(deps);
}

module.exports = { createSttProvider };
