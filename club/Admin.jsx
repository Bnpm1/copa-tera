import React, { useState } from 'react'
import { tacticalLineup } from '../tv/club/model'
export default function Admin({ session, act, run, busy, visit }) {
  const { state: s, offline, audit, backup } = session
  const [rows, show] = useState([]),
    [source, set] = useState(null)
  const pending = s.offers.filter((o) => o.status === 'pending')
  const blocked = busy || offline || s.phase !== 'preparation'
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
    if (
      confirm(
        'Restaurar apenas as posições e formação de ' +
          t.id +
          '? A confirmação e propostas desse elenco podem expirar.',
      )
    )
      return session.send({
        action: 'edit',
        team: { ...t, formation: old.formation, manualXI: old.manualXI },
      })
  }
  return (
    <details className="control">
      <summary>
        Organização · {s.clubs.filter((t) => t.confirmed).length}/13 confirmações · {pending.length} propostas
      </summary>
      <div className="actions">
        <button disabled={blocked} onClick={() => act({ action: 'freeze', version: s.version })}>
          {s.frozen ? 'Descongelar preparação' : 'Congelar preparação'}
        </button>
        <button disabled={blocked || s.frozen} onClick={() => act({
          action: 'aiPolicy', enabled: !(s.allowAI ?? s.full), version: s.version,
        })}>
          {(s.allowAI ?? s.full) ? 'Bloquear leitura por IA' : 'Liberar leitura por IA'}
        </button>
        <button onClick={() => download(s)}>Baixar backup atual</button>
        <button onClick={() => run(async () => show(await audit()))}>Consultar auditoria</button>
      </div>
      <p>
        A leitura por IA permite montar a escalação. A edição de nomes e notas é independente e está {s.full ? "liberada" : "protegida"}. Cada início de Copa salva uma cópia automática. O congelamento manual também bloqueia as trocas. Use
        Abrir Copa para iniciar o campeonato.
      </p>
      <select
        aria-label="Backup de escalações"
        onChange={(e) => {
          const k = e.target.value
          set(null)
          if (k) run(async () => set(await backup(k)))
        }}
        disabled={busy}
      >
        <option value="">Recuperar escalação pré-Copa…</option>
        {s.archives.map((x) => (
          <option key={x.id} value={x.id}>
            Copa #{x.edition}
          </option>
        ))}
      </select>
      {source && <button onClick={() => download(source)}>Exportar cópia anterior</button>}
      {s.clubs.map((t) => {
        const xi = tacticalLineup(t)
        const ok =
          xi.length === 11 &&
          new Set(xi.map((z) => z.player?.id)).size === 11 &&
          xi.every((z) => z.player && (z.pos === 'GOL') === (z.player.pos === 'GOL'))
        return (
          <article key={t.id} className="actions">
            <strong>{t.id}</strong>
            <span>
              {ok ? '11/11' : 'Revisar jogadores'} · {t.confirmed ? 'Confirmada' : 'Pendente'} ·{' '}
              {pending.filter((o) => [o.from, o.to].includes(t.id)).length} proposta(s)
            </span>
            <button disabled={busy} onClick={() => visit(t.id)}>
              Abrir {t.id}
            </button>
            <button
              disabled={blocked || s.frozen}
              onClick={() => act({ action: 'permission', id: t.id, version: s.version })}
            >
              {s.blocked?.includes(t.id) ? 'Liberar' : 'Bloquear'} {t.id}
            </button>
            {source && (
              <button
                disabled={blocked || s.frozen}
                onClick={() =>
                  run(() =>
                    restore(
                      t,
                      source.clubs.find((c) => c.id === t.id),
                    ),
                  )
                }
              >
                Restaurar {t.id}
              </button>
            )}
          </article>
        )
      })}
      <details>
        <summary>Recuperar acesso com segurança</summary>
        <p>
          Administrador, use Recuperar acesso na entrada. Para presidentes, confirme a identidade por outro
          canal. Execute a recuperação assistida de uma única sigla pelo procedimento de TERACLUB.md. O
          servidor da TV não tem autorização para redefinir senhas.
        </p>
      </details>
      {rows.map((r, i) => (
        <p key={i}>
          {new Date(r.at).toLocaleString('pt-BR')} · {r.role} · {r.club || 'Geral'} · {r.action}{' '}
          {r.version ? 'v' + r.version : ''}
        </p>
      ))}
      {rows.length > 0 && rows.length % 30 === 0 && (
        <button
          disabled={busy}
          onClick={() => run(async () => show([...rows, ...(await audit(rows.at(-1).cursor))]))}
        >
          Mais registros
        </button>
      )}
    </details>
  )
}
