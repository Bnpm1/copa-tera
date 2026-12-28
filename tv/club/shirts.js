import { squadNo } from './model.js'

export function assignShirt(team, id, number) {
  const shirts = Object.fromEntries(team.players.map((p,i) => [p.id, squadNo(team,p,i)]))
  if (!Object.hasOwn(shirts,id) || !Number.isInteger(number) || number < 1 || number > 99)
    throw Error('Jogador ou número inválido.')
  const owner = team.players.find(p => shirts[p.id] === number)
  if (owner) shirts[owner.id] = shirts[id]
  shirts[id] = number
  return shirts
}
