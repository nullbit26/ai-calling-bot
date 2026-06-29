const { loadConfig } = require('../config');
const { createDataStore } = require('../data/index');
const { createCallProvider } = require('../providers/calls/index');
const { createSttProvider } = require('../providers/stt/index');
const { createTtsProvider } = require('../providers/tts/index');
const { createSmsProvider } = require('../providers/sms/index');
const { CallSessionManager } = require('../call-session');

function log(message) {
  console.log(message);
}

async function main() {
  const config = loadConfig();
  const dataStore = await createDataStore(config);
  const deps = { onLog: log };

  const callSession = new CallSessionManager({
    config,
    dataStore,
    callProvider: await createCallProvider(config, deps),
    sttProvider: await createSttProvider(config, deps),
    ttsProvider: await createTtsProvider(config, deps),
    smsProvider: await createSmsProvider(config, deps),
    log
  });

  const appointmentId = process.argv[2] || 'apt-001';
  const userResponses = process.argv.slice(3);
  if (userResponses.length === 0) userResponses.push('да');

  const appointment = await dataStore.getAppointmentById(appointmentId);
  if (!appointment) {
    console.error(`Appointment not found: ${appointmentId}`);
    process.exit(1);
  }

  console.log('\n=== Simulated call ===');
  console.log(`Client: ${appointment.clientName}, ${appointment.service}, ${appointment.datetime}\n`);

  await callSession.simulateFullCall(appointment, userResponses);

  const updated = await dataStore.getAppointmentById(appointmentId);
  console.log('\n=== Result ===');
  console.log(`Status: ${updated.status}, Call: ${updated.callStatus}`);
  console.log(`Notes: ${updated.notes}\n`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
