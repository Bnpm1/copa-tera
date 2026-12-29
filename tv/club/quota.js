import { ids } from './model.js'
import { check } from './state.js'

const interval = 15000
const lease = 35000

// Keep the existing daily counters, including readings made before the upgrade.
export function daily(previous, now) {
  const day = new Date(now).toISOString().slice(0, 10)
  const current = previous?.day === day ? previous :
    { day, total: 0, users: {}, last: previous?.last || 0 }
  const counter = { ...current, users: { ...current.users }, holds: {...current.holds},
    queue: (current.queue || []).filter(entry => entry.until > now) }
  for (const [id,hold] of Object.entries(counter.holds))
    if (hold.until <= now) settleReading(counter,id,hold.key,false)
  return counter
}

export function balance(counter, id, now) {
  const used = counter.users[id] || 0
  const reserved = ids.filter(club => !counter.users[club])
  const remaining = Math.max(0, 18 - counter.total)
  const extras = Math.max(0, remaining - reserved.length)
  return {
    pendingExtras: counter.queue.filter(entry => !ids.includes(entry.id) || counter.users[entry.id]).length,
    used, total: counter.total, extras, reserved: reserved.includes(id) && remaining > 0,
    resetAt: Date.parse(counter.day + 'T00:00:00Z') + 86400000,
    waitMs: Math.max(0, counter.last + interval - now),
  }
}

// Called inside the same Firestore transaction as the permission checks.
// Only the head can consume a reading. Renewals never store the submitted JPEG.
export function schedule(counter, id, uid, cmd, now) {
  const { ticket, action } = cmd
  const queue = counter.queue
  const index = queue.findIndex(entry => entry.id === id)
  const own = index >= 0 && queue[index].uid === uid && queue[index].ticket === ticket
  if (ticket !== undefined || action === 'imageWait' || action === 'imageCancel')
    check(typeof ticket === 'string' && /^[a-f0-9-]{36}$/i.test(ticket), 'Fila inválida.')
  if (action === 'imageCancel') {
    if (own) queue.splice(index, 1)
    return { cancelled: true }
  }
  check(!counter.holds?.[id], 'Aguarde a conclusão da leitura em andamento.', 409)
  const status = balance(counter, id, now)
  check(status.used < 3 && (status.reserved || status.extras > 0),
    'Limite de IA atingido. Use Ler neste aparelho ou aguarde até 21h de Brasília.', 429)
  if (action === 'imageWait' || cmd.resume)
    check(own, 'Sua vaga expirou. Entre na fila novamente.', 409)
  check(index < 0 || own, 'Já existe uma leitura na fila para esta conta.', 409)
  if (index > 0 || (index < 0 && queue.length) || status.waitMs || action === 'imageWait') {
    check(ticket, 'Limite de IA atingido. Aguarde a fila ou use a leitura local.', 429)
    if (index < 0) {
      check(status.reserved || status.pendingExtras < status.extras, 'As leituras extras estão em fila.', 429)
      queue.push({ id, uid, ticket, until: now + lease })
    } else queue[index].until = now + lease
    const position = index < 0 ? queue.length : index + 1
    return { queued: true, position, ...balance(counter, id, now) }
  }
  if (own) queue.shift()
  counter.total++
  counter.users[id] = status.used + 1
  counter.last = now
  return null
}

// The provider can charge an attempted request even on failure. Never refund
// its daily cap. Reserve a personal slot while the provider is working.
export function reserveReading(counter,id,uid,cmd,now,key) {
  const pending = schedule(counter,id,uid,cmd,now)
  if (!pending) counter.holds[id] = {key,until:now+60000}
  return pending
}
export function settleReading(counter,id,key,success) {
  if (!key || counter.holds?.[id]?.key !== key) return false
  delete counter.holds[id]
  if (!success) counter.users[id] = Math.max(0,counter.users[id]-1)
  return true
}
