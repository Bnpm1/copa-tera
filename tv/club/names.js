// Compara nomes sem maiúsculas, acentos ou pontuação.
export const nameKey = (text) =>
  String(text ?? '')
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .toLowerCase()

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}
// A leitura pode errar letras. Corrigir é livre, trocar por outro nome não.
export function cameFromPrint(name, read) {
  const key = nameKey(name)
  return !!key && read.some((other) => {
    const source = nameKey(other)
    return !!source && distance(key, source) <= Math.min(4, Math.floor(source.length / 3))
  })
}
