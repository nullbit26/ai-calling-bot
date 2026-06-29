const { CronJob } = require('cron');

function isWithinCallWindow(now, windowStart, windowEnd, timezone) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  const parts = formatter.formatToParts(now);
  const hour = parts.find((p) => p.type === 'hour')?.value || '00';
  const minute = parts.find((p) => p.type === 'minute')?.value || '00';
  const current = `${hour}:${minute}`;

  return current >= windowStart && current <= windowEnd;
}

function filterDueForReminder(rows, { hoursBefore, now = new Date() }) {
  const windowMs = hoursBefore * 60 * 60 * 1000;
  const toleranceMs = 30 * 60 * 1000;

  return rows.filter((row) => {
    if (row.status !== 'scheduled') return false;
    if (!['pending', 'no_answer'].includes(row.callStatus)) return false;

    const aptTime = new Date(row.datetime).getTime();
    const targetTime = aptTime - windowMs;
    const diff = Math.abs(now.getTime() - targetTime);

    return diff <= toleranceMs;
  });
}

function createScheduler({ config, dataStore, callSession, log }) {
  const { hoursBefore, callWindowStart, callWindowEnd } = config.reminder;
  const timezone = config.business.timezone || 'Europe/Moscow';

  async function runReminderBatch() {
    const now = new Date();

    if (!isWithinCallWindow(now, callWindowStart, callWindowEnd, timezone)) {
      log(`Outside call window (${callWindowStart}–${callWindowEnd}), skipping batch`);
      return [];
    }

    const due = await dataStore.getDueForReminder({ hoursBefore, now });

    if (due.length === 0) {
      log('No appointments due for reminder call');
      return [];
    }

    log(`Found ${due.length} appointment(s) due for reminder`);

    const results = [];
    for (const appointment of due) {
      try {
        const result = await callSession.runCall(appointment);
        results.push({ appointmentId: appointment.id, ...result, ok: true });
      } catch (err) {
        log(`Failed to call ${appointment.id}: ${err.message}`);
        results.push({ appointmentId: appointment.id, ok: false, error: err.message });
      }
    }

    return results;
  }

  const job = new CronJob(
    '*/15 * * * *',
    () => {
      runReminderBatch().catch((err) => log(`Scheduler error: ${err.message}`));
    },
    null,
    false,
    timezone
  );

  return {
    start() {
      job.start();
      log(`Scheduler started (every 15 min, ${hoursBefore}h before visit, tz: ${timezone})`);
    },
    stop() {
      job.stop();
    },
    runNow: runReminderBatch
  };
}

module.exports = { createScheduler, filterDueForReminder, isWithinCallWindow };
