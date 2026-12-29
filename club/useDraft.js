import { recoverPrintDraft } from './print.js'
import { useState, useMemo, useRef, useEffect } from 'react'
import { tacticalLineup } from '../tv/club/model'

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function parse(raw, current) {
  try {
    const value = JSON.parse(raw)
    if (
      value?.id === current.id &&
      Number.isSafeInteger(value.version) && value.version <= current.version &&
      Array.isArray(value.players) && value.players.length === 11 && value.players.every(p=>p?.id && Array.isArray(p.detail)) &&
      tacticalLineup(value).every((x) => x.player)
    )
      return recoverPrintDraft(value, current)
  } catch {}
  return null
}

// Serialize the compare/write pair across windows. Keep a losing edit in React
// until the author explicitly chooses which copy should remain on this device.
export function useDraft(uid, current, admin) {
  const key = 'tc:draft:' + uid + ':' + current.id
  const base = useMemo(() => ({ current: read(key) }), [key])
  const [draft, update] = useState(() => {
    base.current = read(key)
    return parse(base.current, current)
  })
  const [conflict, flag] = useState(false)
  const [storageError, failed] = useState(false)
  const active = useRef(key)
  useEffect(() => {
    if (active.current !== key) {
      active.current = key
      base.current = read(key)
      update(parse(base.current, current))
      flag(false)
    }
    function check() {
      if (read(key) !== base.current) flag(true)
    }
    window.addEventListener('storage', check)
    window.addEventListener('pageshow', check)
    check()
    return () => {
      window.removeEventListener('storage', check)
      window.removeEventListener('pageshow', check)
    }
  }, [key])
  function setDraft(value, replace = false) {
    const expected = replace ? read(key) : base.current
    update(value)
    const write = () => {
      if (active.current !== key && value) return
      if (read(key) !== (replace ? expected : base.current)) {
        if (active.current === key) flag(true)
        return
      }
      try {
        const raw = value ? JSON.stringify(value) : null
        if (admin && value) localStorage.setItem('tc:adminClub:' + uid, current.id)
        if (value) localStorage.setItem(key, raw)
        else localStorage.removeItem(key)
        base.current = raw
        if (active.current === key) {
          flag(false)
          failed(false)
        }
      } catch {
        failed(true)
      }
    }
    if (navigator.locks) navigator.locks.request(key, write).catch(() => failed(true))
    else write()
  }
  function load() {
    base.current = read(key)
    update(parse(base.current, current))
    flag(false)
  }
  function verify() {
    const same = read(key) === base.current
    if (!same) flag(true)
    return same
  }
  return { draft, setDraft, conflict, storageError, load, verify }
}
