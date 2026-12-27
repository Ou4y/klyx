import { projects } from '../data/projects'
import { vertex } from './vertex'

export const work = [vertex, projects[2], projects[5], projects[0], projects[3], projects[4], projects[1]]
export const stores = work.slice(1)
export const order = [4, 0, 1, 2, 3]
export const sequence = [
  'top',
  'work',
  'reel',
  'partners',
  'services',
  'builds',
  'how-we-work',
  'faq',
  'contact',
  'signature',
]
