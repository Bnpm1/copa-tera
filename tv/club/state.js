import { changePosition } from './position.js'
import { fixtureIds, forfeitScore, standings, reportTable } from './fixtures.js'
import { EDITION_ALIGNMENT, FIRST_TITLES } from './editions.js'
import { randomUUID } from 'node:crypto'
import { nameKey as key, cameFromPrint } from './names.js'
import { ids, POS, TACTICS, DETAIL_KEYS, calculateOverall, tacticalLineup, transferShirt } from './model.js'

export class ClubError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}
export function check(value, message = 'Dados inválidos.', status) {
  if (!value) throw new ClubError(message, status)
}
const deny = (ok) => check(ok, 'Acesso não autorizado.', 403)
const stale = (ok) => check(ok, 'Versão desatualizada. Recarregue os dados antes de continuar.', 409)
const label = (s, max = 56, empty = false) => {
  check(
    typeof s === 'string' && s.length <= max && !/[\p{Cc}\p{Cf}]/u.test(s) && (empty || s.trim()),
    'Confira os nomes e o tamanho dos campos.',
  )
  return s.trim()
}
const color = (s) => {
  check(typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s))
  return s
}
// Personalidade tática: três eixos de -1 a 1. Nulo volta ao automático do técnico.
function strategy(raw) {
  if (raw == null) return null
  const plan = {}
  for (const axis of ['risk', 'width', 'press']) {
    check(typeof raw === 'object' && Number.isFinite(raw[axis]) && Math.abs(raw[axis]) <= 1, 'Estratégia inválida.')
    plan[axis] = Math.round(raw[axis] * 100) / 100
  }
  return plan
}
function gamePlans(raw, own) {
  if (raw == null) return {}
  check(typeof raw === 'object' && !Array.isArray(raw), 'Plano por adversário inválido.')
  return Object.fromEntries(
    Object.entries(raw).flatMap(([rival, plan]) => {
      check(ids.includes(rival) && rival !== own, 'Adversário inválido.')
      return plan ? [[rival, strategy(plan)]] : []
    }),
  )
}
export const photoKey = (value) => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value)
// Um cliente antigo que não conhece o campo mantém o que já estava salvo.
const keep = (value, prior) => (value === undefined ? prior : value)
// read: nomes da última leitura por imagem do clube.
function roster(raw, old, full, read = []) {
  check(ids.includes(raw.id) && Object.hasOwn(TACTICS, raw.formation), 'Formação inválida.')
  check(
    typeof raw.formation === 'string' && Array.isArray(raw.players) && raw.players.length === 11,
    'São necessários 11 titulares.',
  )
  const replaced = new Set()
  const players = raw.players.map((row) => {
    const prior = old?.players.find((p) => p.id === row.id)
    if (old) deny(prior)
    const id = label(row.id, 100),
      name = label(row.name),
      pos = row.pos,
      detail = row.detail
    check(POS.includes(pos), 'Posição inválida.')
    check(
      Array.isArray(detail) &&
        detail.length === DETAIL_KEYS.length &&
        detail.every((v) => Number.isFinite(v) && v >= 10 && v <= 99),
      'Os 31 atributos devem estar entre 10 e 99.',
    )
    const player = { id, name, pos, detail, ovr: calculateOverall(pos, detail) }
    // Never trust a rating or base profile supplied by a client.
    const expected = prior && changePosition(prior, pos)
    const matches = expected && JSON.stringify(expected.detail) === JSON.stringify(detail)
    if (matches && expected.positionBase) player.positionBase = expected.positionBase
    for (const [k, min, max] of [
      ['heightCm', 140, 220],
      ['weightKg', 40, 160],
    ])
      if (row[k] != null) {
        check(Number.isInteger(row[k]) && row[k] >= min && row[k] <= max)
        player[k] = row[k]
      }
    if (row.foot) {
      check(['E', 'D'].includes(row.foot))
      player.foot = row.foot
    }
    const photo = keep(row.photo, prior?.photo)
    if (photo) {
      check(photoKey(photo), 'Foto inválida. Envie a imagem novamente.')
      player.photo = photo
    }
    // Apenas a conversão calculada pelo servidor pode alterar atributos sem o admin.
    if (old && full !== 'admin')
      deny(prior.heightCm === player.heightCm && prior.weightKg === player.weightKg &&
        matches)
    // Personagem novo vindo do print ocupa a vaga, inclusive a de quem chegou por troca.
    const imported = !!old && key(prior.name) !== key(name) && cameFromPrint(name, read)
    if (imported) replaced.add(id)
    if (full !== 'admin' && old?.traded?.includes(id) && !imported) {
      deny(JSON.stringify(prior) === JSON.stringify(player))
    } else if (!full) {
      // Outside full registration only position, preferred foot and photo are editable.
      deny((prior.pos === 'GOL') === (pos === 'GOL'))
      check(
        prior.name === name || imported,
        'O nome "' + name + '" não veio da última leitura do elenco. Leia a imagem novamente ou peça a liberação de nomes.',
        403,
      )
    }
    return player
  })
  check(players.filter((p) => p.pos === 'GOL').length === 1, 'Mantenha exatamente um goleiro.')
  const crestData = raw.crestData || null
  if (crestData)
    check(
      typeof crestData === 'string' &&
        crestData.length <= 38000 &&
        /^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/.test(crestData),
      'Escudo inválido. Use WebP compactado.',
    )
  const club = {
    id: raw.id,
    name: label(raw.name),
    creator: label(raw.creator),
    coach: label(raw.coach, 55, true),
    groundName: label(raw.groundName || '', 55, true),
    color: color(raw.color),
    bg: color(raw.bg),
    formation: raw.formation,
    players,
    crestData,
    ...(old?.traded && { traded: old.traded.filter((id) => !replaced.has(id)) }),
    official: true,
    version: (old?.version || 0) + 1,
    confirmed: false,
  }
  // Older clients omit numbering. Preserve the club's last saved assignment.
  const shirts = raw.shirtNumbers === undefined ? old?.shirtNumbers : raw.shirtNumbers
  if (shirts !== undefined) {
    check(shirts && typeof shirts === 'object' && !Array.isArray(shirts) &&
      Object.keys(shirts).length === players.length, 'Informe a numeração dos 11 titulares.')
    const numbers = players.map(p => shirts[p.id])
    check(numbers.every(n => Number.isInteger(n) && n >= 1 && n <= 99), 'Escolha números de camisa de 1 a 99.')
    check(new Set(numbers).size === players.length, 'Número de camisa repetido no clube.')
    club.shirtNumbers = Object.fromEntries(players.map(p => [p.id, shirts[p.id]]))
  }
  const order = raw.manualXI?.ids ?? tacticalLineup(club).map((z) => z.player?.id)
  check(
    Array.isArray(order) &&
      order.length === 11 &&
      new Set(order).size === 11 &&
      order.every((id, i) => players.some((p) => p.id === id && (p.pos === 'GOL') === (i === 0))),
    'Escalação incompatível com a formação.',
  )
  club.manualXI = { formation: club.formation, ids: order }
  const plan = keep(raw.strategy, old?.strategy),
    rivals = keep(raw.gamePlans, old?.gamePlans)
  if (plan !== undefined) club.strategy = strategy(plan)
  if (rivals !== undefined) club.gamePlans = gamePlans(rivals, club.id)
  return club
}
function validate(s) {
  // Só nomes em campo ficam reservados. Quem saiu de todos os clubes pode voltar.
  const used = new Set(),
    owners = new Map()
  for (const t of s.clubs) {
    for (const p of t.players) {
      const k = key(p.name)
      check(
        k && !used.has(p.id) && !owners.has(k),
        'Nome ou identificador de atleta já registrado: ' + p.name + '.',
      )
      used.add(p.id)
      owners.set(k, p.id)
    }
  }
  check(new Set(s.clubs.map((t) => key(t.name))).size === ids.length, 'Nome de clube repetido.')
  s.names = [...owners]
  check(
    Buffer.byteLength(JSON.stringify(s)) < 900000,
    'Limite do cadastro atingido. Revise os escudos e o histórico.',
  )
}
function initial(cmd) {
  check(cmd.clubs?.length === ids.length, 'Importe os 13 clubes oficiais.')
  const clubs = ids.map((id) => roster(cmd.clubs.find((t) => t.id === id) || {}, null, true))
  const titles = FIRST_TITLES.map(t => ({ ...t, champion: clubs.find(c => c.id === t.championId).name }))
  return {
    version: 0,
    nextEdition: 6,
    editionAlignment: EDITION_ALIGNMENT,
    phase: 'preparation',
    full: false,
    clubs,
    offers: [],
    archives: [],
    titles,
    report: null,
  }
}
const club = (s, id) => s.clubs.find((t) => t.id === id)
function swap(team, give, take) {
  Object.assign(team, transferShirt(team, give.id, take.id))
  team.players = team.players.map((p) => (p.id === give.id ? take : p))
  team.manualXI.ids = team.manualXI.ids.map((id) => (id === give.id ? take.id : id))
  // Keep incoming players tied to their traded identity even if registration is reopened.
  team.traded = [...(team.traded || []).filter(id => id !== give.id), take.id]
  team.version++
  team.confirmed = false
}
function proposal(s, cmd, actor, parent) {
  const a = club(s, cmd.from),
    b = club(s, cmd.to)
  check(a && b && a !== b)
  deny(!s.blocked?.includes(a.id)&&!s.blocked?.includes(b.id))
  deny(actor.role === 'admin' || actor.club === a.id)
  if (parent) check(parent.to === a.id && parent.from === b.id)
  stale(a.version === cmd.a && b.version === cmd.b)
  const out = a.players.find((p) => p.id === cmd.out),
    want = b.players.find((p) => p.id === cmd.want)
  check(
    out && want && (out.pos === 'GOL') === (want.pos === 'GOL'),
    'Goleiro só pode ser trocado por outro goleiro.',
  )
  const pending = s.offers.filter((o) => o.status === 'pending' && o.from === a.id)
  check(
    pending.length < 6 && !pending.some((o) => o.out === out.id && o.want === want.id),
    'Proposta repetida ou limite de seis propostas atingido.',
  )
  s.offers.unshift({
    id: randomUUID(),
    from: a.id,
    to: b.id,
    a: a.version,
    b: b.version,
    out: out.id,
    want: want.id,
    names: [out.name, want.name],
    status: 'pending',
    at: Date.now(),
    parent: parent?.id || null,
  })
}
const validScore = a => Array.isArray(a) && a.length === 2 && a.every(n => Number.isSafeInteger(n) && n >= 0)
function checkChampion(s) {
  const {games, championId, champion, table, format} = s.report
  check(games.length && games.every(g => g.score && g.clubIds?.every(Boolean)), 'Ainda há partidas pendentes.')
  check(championId && club(s, championId)?.name === champion, 'Campeão inválido.')
  if (format === 'Pontos Corridos') {
    const ranked = standings({
      ids: [...new Set(games.flatMap(g => g.clubIds))],
      games: games.map(g => ({result:{teams:g.clubIds, score:g.score}}))
    })
    const expected = reportTable(ranked, id => club(s,id).name)
    check(ranked[0].id === championId && JSON.stringify(expected) === JSON.stringify(table), 'Classificação divergente.')
  } else {
    const final = games.find(g => ['GF','F'].includes(g.matchId)) || games.at(-1)
    const scores = final.pen || final.score
    check(scores[0] !== scores[1] && final.clubIds[scores[0]>scores[1]?0:1] === championId, 'Campeão diverge da final.')
  }
}
function report(s, r) {
  check(
    Number.isSafeInteger(r?.edition) &&
      Array.isArray(r.games) &&
      r.games.length <= 160 &&
      Array.isArray(r.table) &&
      Array.isArray(r.ranking),
  )
  const keys = r.games.map(g=>g?.matchId)
  if (keys.some(id=>id!==undefined))
    check(keys.every(id=>typeof id==='string' && id.length && id.length<=64) && new Set(keys).size===keys.length)
  const normalize = game => {
    check(Array.isArray(game?.names) && game.names.length === 2)
    check(game.score == null || validScore(game.score), 'Placar inválido.')
    const tied = game.score && game.score[0] === game.score[1]
    check(game.pen == null || (tied && validScore(game.pen) && game.pen[0] !== game.pen[1] && r.format !== 'Pontos Corridos'), 'Pênaltis inválidos.')
    if (tied && r.format && r.format !== 'Pontos Corridos') check(game.pen, 'Falta a decisão por pênaltis.')
    const clubIds = fixtureIds(game, s.clubs)
    if (game.score) check(clubIds.every(Boolean) && clubIds[0] !== clubIds[1])
    if (game.forfeit != null) {
      const {playedScore,team,minute}=game.forfeit
      const loser=clubIds.indexOf(team)
      check(game.score && loser>=0 && validScore(playedScore) && Number.isSafeInteger(minute) && minute>0 &&
        JSON.stringify(forfeitScore(playedScore,loser))===JSON.stringify(game.score),'W.O. inválido.')
    }
    if (game.clubIds !== undefined) {
      check(Array.isArray(game.clubIds) && game.clubIds.length === 2 &&
        clubIds.every((id,i) => id ? s.clubs.find(c => c.id === id).name === game.names[i]
          : game.clubIds[i] === null && !game.score) &&
        (!clubIds[0] || clubIds[0] !== clubIds[1]), 'Identidade do confronto inválida.')
    }
    // Older organizers can still publish and finish a running competition.
    const {clubIds: ignored, ...rest} = game
    return clubIds.every(Boolean) ? {...rest,clubIds} : game
  }
  r = {...r, games:r.games.map(normalize)}
  check(Buffer.byteLength(JSON.stringify(r)) <= 140000)
  if (s.report) {
    stale(r.format === s.report.format && r.edition === s.report.edition && r.games.length === s.report.games.length)
    for (const [i, g] of s.report.games.entries()) {
      const next = r.games[i]
      stale(g.matchId === next.matchId && g.stage === next.stage && JSON.stringify(g.from) === JSON.stringify(next.from))
      const pair = fixtureIds(next, s.clubs)
      stale(fixtureIds(g,s.clubs).every((id,j) => !id || id === pair[j]))
      if (g.score) stale(JSON.stringify(r.games[i]) === JSON.stringify(normalize(g)))
    }
  }
  s.report = r
}
export function change(state, cmd, actor, read = []) {
  const admin = actor?.role === 'admin'
  deny(admin || (actor?.role === 'president' && ids.includes(actor.club)))
  const action = cmd.action
  if (action === 'seed') {
    deny(admin)
    stale(!state)
    state = initial(cmd)
  }
  check(state, 'A organização ainda não publicou os clubes.')
  const s = structuredClone(state)
  let archive = null
  if (['openHalf', 'halfPlan', 'closeHalf'].includes(action)) {
    stale(s.phase === 'running' && cmd.run === s.run)
    const half = s.halftime
    if (action === 'openHalf') {
      deny(admin)
      const game = s.report.games[cmd.index]
      stale(Number.isInteger(cmd.index) && game && !game.score && (!game.matchId || game.matchId === cmd.matchId))
      const clubs = fixtureIds(game, s.clubs)
      check(clubs.every(Boolean) && clubs[0] !== clubs[1], 'Confronto ainda indefinido.')
      check(typeof cmd.windowId === 'string' && /^[a-zA-Z0-9_-]{8,80}$/.test(cmd.windowId))
      if (half?.id !== cmd.windowId) {
        stale(s.version === cmd.version)
        s.halftime = { id: cmd.windowId, index: cmd.index, clubs, plans: {}, closed: false }
      } else stale(half.index === cmd.index && !half.closed)
    } else {
      stale(half && half.id === cmd.windowId)
      if (action === 'closeHalf') {
        deny(admin)
        half.closed = true
      } else {
        deny(!admin && half.clubs.includes(actor.club) && !s.blocked?.includes(actor.club))
        stale(!half.closed)
        check(typeof cmd.formation === 'string' && Object.hasOwn(TACTICS, cmd.formation), 'Formação inválida.')
        half.plans[actor.club] = { formation: cmd.formation, strategy: strategy(cmd.strategy) }
      }
    }
  } else if(action==='broadcast'){
    deny(admin)
    stale(s.phase==='running'&&s.version===cmd.version)
    check(cmd.channel===null||typeof cmd.channel==='string'&&/^[a-f0-9]{64}$/.test(cmd.channel))
    s.channel=cmd.channel
  } else if (action==='freeze'||action==='permission') {
    deny(admin)
    stale(s.phase==='preparation' && s.version===cmd.version)
    if(action==='freeze') s.frozen=!s.frozen
    else {
      stale(!s.frozen)
      check(ids.includes(cmd.id))
      const blocked=new Set(s.blocked||[])
      if(blocked.has(cmd.id)) blocked.delete(cmd.id)
      else blocked.add(cmd.id)
      s.blocked=[...blocked]
    }
  } else if (['aiPolicy', 'policy', 'start', 'finish', 'abandon', 'reopen', 'report'].includes(action)) {
    deny(admin)
    stale(cmd.version === s.version)
    if (action === 'aiPolicy') {
      stale(s.phase === 'preparation' && !s.frozen)
      check(typeof cmd.enabled === 'boolean')
      s.allowAI = cmd.enabled
    }
    if (action === 'policy') {
      stale(s.phase === 'preparation')
      s.allowAI ??= s.full === true
      s.full = cmd.full === true
    }
    if (action === 'start') {
      stale(s.phase === 'preparation')
      check(!s.nextEdition || cmd.report?.edition >= s.nextEdition, 'O número da edição já foi utilizado.')
      s.frozen = false
      delete s.halftime
      s.phase = 'running'
      s.full = false
      s.allowAI = false
      s.run = randomUUID()
      report(s, cmd.report)
      check(
        s.report.games.length && !s.report.games.some((g) => g.score),
        'Inicie antes da primeira partida.',
      )
    }
    if (['report','finish','abandon'].includes(action)) {
      stale(s.phase === 'running' && cmd.run === s.run)
      if (action === 'abandon') {
        check(!cmd.evolution && !cmd.report && s.report.games.some(g=>!g.score), 'Só é possível interromper uma edição incompleta.')
        s.report = {...s.report, champion:null, championId:null, abandoned:true}
      } else {
        report(s, cmd.report)
        if (action === 'finish') checkChampion(s)
      }
      if (action !== 'report' || s.halftime && s.report.games[s.halftime.index]?.score) delete s.halftime
      if (action !== 'report') {
        delete s.channel
        archive = { clubs: structuredClone(s.clubs), report: s.report, run: s.run }
        const { edition, champion, championId } = s.report
        s.nextEdition = edition + 1
        s.archives.unshift({ id: s.run, edition, champion: champion || null })
        if (champion) s.titles.push({ edition, champion, championId })
        if (cmd.evolution) {
          const ratings = new Map(cmd.evolution.map((p) => [p.id, p.detail]))
          s.clubs = s.clubs.map((t) =>
            roster({ ...t, players: t.players.map((p) => ({ ...p, detail: ratings.get(p.id) })) }, t, 'admin'),
          )
        }
        s.phase = 'closed'
      }
    }
    if (action === 'reopen') {
      stale(s.phase === 'closed')
      s.phase = 'preparation'
      s.report = null
      s.run = null
      for (const t of s.clubs) t.confirmed = false
    }
  } else if (action !== 'seed') {
    check(s.phase === 'preparation', 'Edição e trocas bloqueadas pelo campeonato.', 409)
    stale(!s.frozen)
    deny(admin || !s.blocked?.includes(actor.club))
    if (action === 'edit') {
      const old = club(s, cmd.team?.id)
      deny(old && (admin || actor.club === old.id))
      stale(cmd.team.version === old.version)
      const updated = roster(cmd.team, old, admin ? 'admin' : s.full, admin ? [] : read)
      if (
        cmd.confirm &&
        JSON.stringify({ ...updated, version: old.version, confirmed: old.confirmed }) === JSON.stringify(old)
      )
        updated.version = old.version
      updated.confirmed = cmd.confirm === true
      s.clubs[s.clubs.indexOf(old)] = updated
    } else if (action === 'offer') proposal(s, cmd, actor)
    else {
      const o = s.offers.find((o) => o.id === cmd.id)
      stale(o?.status === 'pending')
      deny(admin || actor.club === o.to)
      const a = club(s, o.from),
        b = club(s, o.to)
      stale(a.version === o.a && b.version === o.b)
      if (action === 'accept') {
        const p = a.players.find((p) => p.id === o.out),
          q = b.players.find((p) => p.id === o.want)
        stale(p && q)
        swap(a, p, q)
        swap(b, q, p)
      } else if (action === 'counter') proposal(s, cmd, actor, o)
      else check(action === 'reject')
      o.status = action
      o.resolved = Date.now()
      o.admin = admin
    }
  }
  const resolved = []
  for (const o of s.offers) {
    if (
      o.status === 'pending' &&
      (s.phase !== 'preparation' || s.blocked?.includes(o.from) || s.blocked?.includes(o.to) || club(s, o.from).version !== o.a || club(s, o.to).version !== o.b)
    ) {
      o.status = 'expired'
      o.why = s.phase !== 'preparation' ? 'phase' : s.blocked?.includes(o.from) || s.blocked?.includes(o.to) ? 'blocked' : 'squad'
      o.resolved = Date.now()
    }
    if (o.status !== 'pending' && state.offers.some(old => old.id === o.id && old.status === 'pending'))
      resolved.push(o)
  }
  s.offers = s.offers.filter((o, i) => i < 100 || o.status === 'pending')
  s.version++
  validate(s)
  return { state: s, archive, resolved }
}
