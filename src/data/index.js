const fs = require('fs');
const path = require('path');
const { filterDueForReminder } = require('../scheduler');

const STATUS = {
  SCHEDULED: 'scheduled',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  RESCHEDULE: 'reschedule'
};

const CALL_STATUS = {
  PENDING: 'pending',
  CALLING: 'calling',
  COMPLETED: 'completed',
  NO_ANSWER: 'no_answer',
  FAILED: 'failed'
};

function createMockStore(filePath) {
  const resolved = path.resolve(filePath);

  function readAll() {
    if (!fs.existsSync(resolved)) {
      fs.writeFileSync(resolved, '[]', 'utf8');
    }
    return JSON.parse(fs.readFileSync(resolved, 'utf8'));
  }

  function writeAll(rows) {
    fs.writeFileSync(resolved, JSON.stringify(rows, null, 2), 'utf8');
  }

  return {
    async getAppointments() {
      return readAll();
    },

    async getAppointmentById(id) {
      return readAll().find((row) => row.id === id) || null;
    },

    async updateAppointment(id, patch) {
      const rows = readAll();
      const index = rows.findIndex((row) => row.id === id);
      if (index === -1) throw new Error(`Appointment not found: ${id}`);

      rows[index] = { ...rows[index], ...patch };
      writeAll(rows);
      return rows[index];
    },

    async getDueForReminder(opts) {
      return filterDueForReminder(readAll(), opts);
    }
  };
}

async function createSheetsStore(sheetsConfig) {
  const { google } = require('googleapis');
  const credentials = JSON.parse(
    fs.readFileSync(path.resolve(sheetsConfig.credentialsFile), 'utf8')
  );

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  });

  const sheets = google.sheets({ version: 'v4', auth });
  const { spreadsheetId, sheetName, columns } = sheetsConfig;

  async function readRows() {
    const range = `${sheetName}!A:I`;
    const response = await sheets.spreadsheets.values.get({ spreadsheetId, range });
    const values = response.data.values || [];

    return values.slice(1).map((row, index) => ({
      id: row[0] || `row-${index + 2}`,
      clientName: row[1] || '',
      phone: row[2] || '',
      service: row[3] || '',
      datetime: row[4] || '',
      status: row[5] || STATUS.SCHEDULED,
      callStatus: row[6] || CALL_STATUS.PENDING,
      lastCallAt: row[7] || null,
      notes: row[8] || ''
    }));
  }

  async function updateRow(id, patch) {
    const rows = await readRows();
    const index = rows.findIndex((row) => row.id === id);
    if (index === -1) throw new Error(`Appointment not found: ${id}`);

    const updated = { ...rows[index], ...patch };
    const rowNumber = index + 2;

    const values = [[
      updated.id,
      updated.clientName,
      updated.phone,
      updated.service,
      updated.datetime,
      updated.status,
      updated.callStatus,
      updated.lastCallAt || '',
      updated.notes || ''
    ]];

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!A${rowNumber}:I${rowNumber}`,
      valueInputOption: 'RAW',
      requestBody: { values }
    });

    return updated;
  }

  return {
    getAppointments: readRows,
    getAppointmentById: async (id) => (await readRows()).find((r) => r.id === id) || null,
    updateAppointment: updateRow,
    getDueForReminder: async (opts) => filterDueForReminder(await readRows(), opts)
  };
}

async function createDataStore(config) {
  const { provider, mockFile, sheets } = config.dataSource;

  if (provider === 'sheets') {
    return createSheetsStore(sheets);
  }

  const file = path.resolve(mockFile || 'data/appointments.example.json');
  return createMockStore(file);
}

module.exports = {
  createDataStore,
  STATUS,
  CALL_STATUS
};
