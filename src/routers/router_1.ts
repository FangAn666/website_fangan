export type Route =
  | 'home'
  | 'profile'
  | 'portfolio'
  | 'thoughts'
  | 'portfolio-detail'
  | 'thought-detail'

export function getRoute(hash: string): Route {
  const page = hash.replace(/^#/, '').split('?')[0]

  if (page === 'profile') return 'profile'
  if (page === 'portfolio/detail') return 'portfolio-detail'
  if (page === 'portfolio') return 'portfolio'
  if (page === 'thoughts') return 'thoughts'
  if (page.startsWith('thoughts/')) return 'thought-detail'
  return 'home'
}