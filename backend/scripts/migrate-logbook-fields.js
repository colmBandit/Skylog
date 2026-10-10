/*
 * Fills in the logbook fields (role, landings, night/instrument time, ...) on flights that were
 * logged before those fields existed. Only fields that are MISSING are set; nothing is overwritten.
 *
 * The defaults are assumptions (every old flight becomes PIC with one day landing), so this is
 * opt-in. Without migrating, old flights simply show "not recorded" for these fields.
 *
 *   node scripts/migrate-logbook-fields.js           # dry run: report what would change
 *   node scripts/migrate-logbook-fields.js --apply   # write the changes
 */
require('dotenv').config();
const mongoose = require('mongoose');
const FlightLog = require('../src/models/FlightLog');

const DEFAULTS = {
  role: 'pic',
  aircraftRegistration: '',
  picName: '',
  nightMinutes: 0,
  instrumentMinutes: 0,
  crossCountry: false,
  dayLandings: 1,
  nightLandings: 0,
};

const main = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set');
  const apply = process.argv.includes('--apply');
  await mongoose.connect(process.env.MONGO_URI);

  console.log(apply ? 'Applying defaults:' : 'Dry run (pass --apply to write):');
  for (const [field, value] of Object.entries(DEFAULTS)) {
    const filter = { [field]: { $exists: false } };
    const count = await FlightLog.countDocuments(filter);
    if (apply && count) await FlightLog.updateMany(filter, { $set: { [field]: value } });
    console.log(
      `  ${field.padEnd(22)} ${String(count).padStart(5)} flights ${apply ? 'set to' : 'would be set to'} ${JSON.stringify(value)}`
    );
  }

  await mongoose.disconnect();
};

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
