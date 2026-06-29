const { loadConfig } = require('../config');
const { createDataStore } = require('../data/index');
const { filterDueForReminder } = require('../scheduler');

async function main() {
  const config = loadConfig();
  const dataStore = await createDataStore(config);
  const appointments = await dataStore.getAppointments();
  const due = filterDueForReminder(appointments, {
    hoursBefore: config.reminder.hoursBefore,
    now: new Date()
  });

  console.log(`\nBusiness: ${config.business.name}`);
  console.log(`Reminder window: ${config.reminder.hoursBefore}h before visit`);
  console.log(`Total appointments: ${appointments.length}`);
  console.log(`Due for call now: ${due.length}\n`);

  for (const apt of due) {
    console.log(`  • ${apt.clientName} — ${apt.service} — ${apt.datetime} — ${apt.phone}`);
  }

  if (due.length === 0) {
    console.log('  (none — adjust datetime in data file or wait for scheduler)\n');
  } else {
    console.log('');
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
