import { DatabaseSync } from 'node:sqlite';

const p = 'C:/Users/孙逸涛/.dsh/engram/project-b4ad133c7a2fc067b3611deb.db';
const db = new DatabaseSync(p, { readOnly: true });
const rows = db.prepare('SELECT node_id, note FROM memory_affect ORDER BY stamped_at DESC LIMIT 5').all();
for (const r of rows) console.log(r.node_id, '|', r.note);
