export const VIEW_ROUTES = {
  home: '/',
  ejemplo: '/ejemplo-aplicativo',
  teoria: '/algoritmo',
  about: '/quienes-somos',
  asignacion: '/pizarra/asignacion'
}

export const NAV_ITEMS = [
  { id: 'home', label: 'Inicio', route: VIEW_ROUTES.home },
  { id: 'ejemplo', label: 'Ejemplo aplicativo', route: VIEW_ROUTES.ejemplo },
  { id: 'teoria', label: 'Algoritmo', route: VIEW_ROUTES.teoria },
  { id: 'about', label: 'Quiénes Somos', route: VIEW_ROUTES.about }
]

export const getViewRoute = (view) => VIEW_ROUTES[view] || VIEW_ROUTES.home

export const parseAppRoute = (pathname = '/') => {
  const cleanPath = pathname.replace(/\/+$/, '') || '/'

  if (cleanPath === VIEW_ROUTES.asignacion) return 'canvas'

  return Object.entries(VIEW_ROUTES)
    .find(([, route]) => route === cleanPath)?.[0] || 'home'
}
