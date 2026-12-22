import React from 'react'
import { icons } from '../tv/public/icons.js'

const make = name => function NeoIcon({ size = 24, className = '' }) {
  return <svg className={'neo-icon ' + className} viewBox="0 0 24 24" width={size} height={size} fill="currentColor"
    aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[name] }} />
}
export const Trophy = make('cup')
export const ChartNoAxesCombined = make('league')
export const Swords = make('swords')
export const Radio = make('live')
export const Users = make('players')
export const Shield = make('shield')
export const Shuffle = make('market')
export const Clock = make('history')
export const Book = make('book')
export const Activity = make('chart')
export const Newspaper = make('press')
export const Medal = make('medal')
export const Goal = make('goal')
export const Settings = make('gear')
export const Lineup = make('lineup')
export const Scan = make('scan')
export const Exit = make('exit')
export const Target = make('target')
