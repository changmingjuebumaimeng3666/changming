const { DatabaseSync } = require('node:sqlite')
const path = process.argv[2] || 'C:/Users/孙逸涛/.dsh/engram/user.db'
const db = new DatabaseSync(path, { readOnly: true })
const rows = db.prepare("select name, sql from sqlite_master where type='table' order by name").all()
for (const r of rows) {
  let n = 0
  try { n = db.prepare(`select count(*) c from "${r.name}"`).get().c } catch {}
  console.log(`== ${r.name} (${n})`)
  console.log(r.sql)
}
