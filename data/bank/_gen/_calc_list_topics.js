const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('data/app.db');
const cols = db.prepare("PRAGMA table_info(topics)").all().map(c => c.name);
console.log('topcols:', cols.join(','));
const rows = db.prepare("SELECT * FROM topics ORDER BY sort_order").all();
for (const r of rows) console.log(JSON.stringify(r).slice(0, 160));
db.close();
