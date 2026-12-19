// A hidden document can stop receiving animation frames. A single worker
// services the studio, game clock and canvas while the tab remains runnable.
const jobs = new Set()
let worker, backup
function pulse() {
  if (document.hidden) for (const job of [...jobs]) job(performance.now())
}
function visibility() {
  if (!jobs.size || !document.hidden) {
    worker?.terminate()
    worker = null
    clearInterval(backup)
    return
  }
  if (worker) return
  try {
    worker = new Worker(new URL('./studio-clock.js', import.meta.url))
    worker.onmessage = pulse
    worker.onerror = () => {
      worker?.terminate()
      worker = null
      backup = setInterval(pulse, 40)
    }
  } catch {
    backup = setInterval(pulse, 40)
  }
}
export function hiddenTick(job) {
  jobs.add(job)
  if (jobs.size === 1) {
    document.addEventListener('visibilitychange', visibility)
    visibility()
  }
  return () => {
    jobs.delete(job)
    if (!jobs.size) {
      document.removeEventListener('visibilitychange', visibility)
      visibility()
    }
  }
}
export function gameDelay(callback, delay) {
  const due = performance.now() + delay
  let active = true
  const stop = hiddenTick((now) => {
    if (now >= due) finish()
  })
  const timer = setTimeout(finish, delay)
  function cancel() {
    active = false
    stop()
    clearTimeout(timer)
  }
  function finish() {
    if (active) {
      cancel()
      callback()
    }
  }
  return cancel
}
