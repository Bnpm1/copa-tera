import React, { useEffect, useState } from 'react'
import { tacticalLineup } from '../tv/club/model'

const Btn = ({ gold, ...props }) => <button type="button" className={gold ? 'tera-btn tera-gold' : 'tera-btn'} {...props} />
const sections = ['Contas da Tera TV', 'Clubes', 'Backups e auditoria']
const coins = (n) => n.toLocaleString('pt-BR') + ' TC'

function Accounts({ session, run, busy }) {
  const [list, show] = useState(null),
    [fresh, reveal] = useState(null)
  const load = () => run(async () => show((await session.send({ action: 'viewers' })).accounts))
  useEffect(() => void load(), [])
  if (!list) return <p role="status">Consultando contas…</p>
  return (
    <>
      <p>
        {list.length} de 15 contas usadas. Os prêmios caem sozinhos na conta de cada um quando o jogo termina. Aqui
        você só cuida do acesso.
      </p>
      {fresh && (
        <div className="org-password" role="status">
          <span>Senha nova de <b>{fresh.nick}</b></span>
          <code>{fresh.password}</code>
          <small>Anote e repasse agora. Ela não aparece de novo.</small>
        </div>
      )}
      {!list.length && <p>Ninguém criou conta ainda. Cada pessoa cria a sua na Tera TV, com nick e senha.</p>}
      <div className="org-list">
        {list.toSorted((a, b) => b.balance - a.balance).map((a) => (
          <article key={a.id}>
            <b>{a.nick}</b>
            <span>{coins(a.balance)}{a.open > 0 && ' · ' + a.open + ' em aberto'}</span>
            <Btn disabled={busy} onClick={() => {
              if (!confirm('Criar uma senha nova para ' + a.nick + '? A atual para de funcionar.')) return
              run(async () => reveal({ nick: a.nick, ...(await session.send({ action: 'viewerReset', id: a.id })) }))
            }}>Senha nova</Btn>
            <Btn disabled={busy} onClick={() => {
              if (!confirm('Excluir ' + a.nick + '? O saldo e os bilhetes somem e a vaga fica livre. Não dá para desfazer.')) return
              run(async () => {
                await session.send({ action: 'viewerRemove', id: a.id })
                show(list.filter((x) => x.id !== a.id))
              })
            }}>Excluir</Btn>
          </article>
        ))}
      </div>
      <Btn disabled={busy} onClick={load}>Atualizar lista</Btn>
    </>
  )
}
function Clubs({ session, act, busy }) {
  const { state: s, offline } = session
  const blocked = busy || offline || s.phase !== 'preparation'
  const pending = s.offers.filter((o) => o.status === 'pending')
  return (
    <>
      <div className="org-actions">
        <Btn disabled={blocked} onClick={() => act({ action: 'freeze', version: s.version })}>
          {s.frozen ? 'Descongelar preparação' : 'Congelar preparação'}
        </Btn>
        <Btn disabled={blocked || s.frozen}
          onClick={() => act({ action: 'aiPolicy', enabled: !(s.allowAI ?? s.full), version: s.version })}>
          {(s.allowAI ?? s.full) ? 'Bloquear leitura por IA' : 'Liberar leitura por IA'}
        </Btn>
        <Btn disabled={blocked} onClick={() => act({ action: 'policy', full: !s.full, version: s.version })}>
          {s.full ? 'Proteger nomes dos atletas' : 'Liberar nomes para presidentes'}
        </Btn>
      </div>
      <p>
        {s.phase !== 'preparation' ? 'Estes controles voltam na próxima preparação.'
          : 'Congelar impede qualquer mudança. Bloquear um clube impede só aquele presidente.'}
      </p>
      <div className="org-list">
        {s.clubs.map((t) => {
          const xi = tacticalLineup(t)
          const ok = xi.length === 11 && new Set(xi.map((z) => z.player?.id)).size === 11 &&
            xi.every((z) => z.player && (z.pos === 'GOL') === (z.player.pos === 'GOL'))
          const offers = pending.filter((o) => [o.from, o.to].includes(t.id)).length
          return (
            <article key={t.id}>
              <b>{t.name}</b>
              <span>
                {ok ? (t.confirmed ? 'Confirmada' : 'Aguardando confirmação') : 'Revisar jogadores'}
                {offers > 0 && ' · ' + offers + (offers === 1 ? ' proposta' : ' propostas')}
              </span>
              <Btn disabled={blocked || s.frozen} onClick={() => act({ action: 'permission', id: t.id, version: s.version })}>
                {s.blocked?.includes(t.id) ? 'Desbloquear' : 'Bloquear'}
              </Btn>
            </article>
          )
        })}
      </div>
    </>
  )
}
function Records({ session, run, busy }) {
  const { state: s, offline, audit, backup } = session
  const [rows, show] = useState([]),
    [source, set] = useState(null)
  const blocked = busy || offline || s.phase !== 'preparation' || s.frozen
  function download(data) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
    a.download = 'TeraClub-v' + data.version + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
  function restore(t, old) {
    if (!old || old.manualXI.ids.some((id) => !t.players.some((p) => p.id === id)))
      throw Error('O elenco mudou. Restauração cancelada.')
    if (confirm('Restaurar só as posições e a formação de ' + t.name + '? A confirmação e as propostas desse elenco podem expirar.'))
      return session.send({ action: 'edit', team: { ...t, formation: old.formation, manualXI: old.manualXI } })
  }
  return (
    <>
      <div className="org-actions">
        <Btn onClick={() => download(s)}>Baixar backup atual</Btn>
        <Btn disabled={busy} onClick={() => run(async () => show(await audit()))}>Consultar auditoria</Btn>
        <select aria-label="Backup de escalações" disabled={busy} onChange={(e) => {
          const k = e.target.value
          set(null)
          if (k) run(async () => set(await backup(k)))
        }}>
          <option value="">Recuperar escalação pré-Copa…</option>
          {s.archives.map((x) => <option key={x.id} value={x.id}>Copa #{x.edition}</option>)}
        </select>
        {source && <Btn onClick={() => download(source)}>Exportar cópia anterior</Btn>}
      </div>
      {source && (
        <div className="org-list">
          {s.clubs.map((t) => (
            <article key={t.id}>
              <b>{t.name}</b><span>Posições e formação daquela edição</span>
              <Btn disabled={blocked} onClick={() => run(() => restore(t, source.clubs.find((c) => c.id === t.id)))}>Restaurar</Btn>
            </article>
          ))}
        </div>
      )}
      {rows.map((r, i) => (
        <p key={i}>
          {new Date(r.at).toLocaleString('pt-BR')} · {r.role} · {r.club || 'Geral'} · {r.action} {r.version ? 'v' + r.version : ''}
        </p>
      ))}
      {rows.length > 0 && rows.length % 30 === 0 && (
        <Btn disabled={busy} onClick={() => run(async () => show([...rows, ...(await audit(rows.at(-1).cursor))]))}>Mais registros</Btn>
      )}
      <details>
        <summary>Presidente perdeu a senha do TeraClub</summary>
        <p>
          Confirme a identidade por outro canal e siga a recuperação de uma sigla descrita em TERACLUB.md. O servidor da
          TV não tem autorização para trocar senhas de presidentes.
        </p>
      </details>
    </>
  )
}
// Painel da organização na Copa Tera.
export default function Organization({ session }) {
  const [tab, open] = useState(0),
    [busy, wait] = useState(false),
    [message, notify] = useState('')
  async function run(fn) {
    if (busy) return
    wait(true)
    notify('')
    try {
      await fn()
    } catch (e) {
      notify(e.message || 'Confira sua conexão.')
    } finally {
      wait(false)
    }
  }
  const act = (cmd) => run(async () => {
    await session.send(cmd)
    notify('Operação registrada.')
  })
  const Section = [Accounts, Clubs, Records][tab]
  return (
    <div className="org">
      <div className="org-tabs" role="group" aria-label="Organização">
        {sections.map((name, i) => <Btn key={name} aria-pressed={tab === i} onClick={() => open(i)}>{name}</Btn>)}
      </div>
      {message && <p role="alert">{message}</p>}
      <Section {...{ session, run, act, busy }} />
    </div>
  )
}
