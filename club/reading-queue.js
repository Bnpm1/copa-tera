// Never retry a provider call after a network error. Only a confirmed queue
// response authorizes a new request, and only a ready head can send the JPEG.
export async function queuedReading(send, image, signal, display) {
  const ticket = crypto.randomUUID()
  let waiting = false
  try {
    signal.throwIfAborted()
    let reply = await send({ action: 'image', image, ticket })
    while (reply.queued) {
      waiting = true
      signal.throwIfAborted()
      display(reply)
      const delay = reply.position === 1 ? reply.waitMs + 250 : 10000
      await new Promise(resolve => {
        function done() {
          clearTimeout(timer)
          signal.removeEventListener('abort', done)
          resolve()
        }
        const timer = setTimeout(done, Math.max(100, delay))
        signal.addEventListener('abort', done, { once:true })
      })
      signal.throwIfAborted()
      if (reply.position === 1) {
        display(null)
        reply = await send({ action: 'image', image, ticket, resume:true })
      } else {
        reply = await send({ action: 'imageWait', ticket })
      }
    }
    waiting = false
    return reply
  } finally {
    if (waiting) await send({ action:'imageCancel', ticket }).catch(()=>{})
    display(null)
  }
}
