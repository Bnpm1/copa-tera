import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
test('admin entry always loads shared Firebase career', () => {
 const entry = read('src/main.jsx')
 assert.match(entry, /<Session admin>/)
 assert.match(entry, /<Private key=\{session.uid\} session=\{session\}/)
 assert.doesNotMatch(entry, /<App\b/)
 assert.match(read('src/private-career.js'), /'futTeraPrivate', 'shared-admin'/)
})
test('career screen cannot import, export or persist browser saves', () => {
 const app = read('src/App.jsx').split('export default function CopaTera')[1].split('function PagePick')[0]
 assert.match(app, /if\(!career\?\.store\|\|!career.initial\)/)
 assert.match(app, /career.store.write\(data\)/)
 assert.doesNotMatch(app, /readSave\(|persist\(|preserveOfficialSave\(|importBrowser|backup\(|<SavePanel|Importar backup|Exportar backup|Modo local/)
 assert.doesNotMatch(app, /:load\(\)/)
})
test('Firebase opening has no local upload or backup gate', () => {
 const entry = read('src/Private.jsx')
 assert.match(entry, /store.read\(\)/)
 assert.doesNotMatch(entry, /legacyCareer|type="file"|localStorage|sessionStorage/)
})
