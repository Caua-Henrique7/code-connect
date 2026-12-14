import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { SideMenu } from '../../components/organisms/SideMenu'
import { AppTemplate } from '../../components/templates/AppTemplate'
import { authService } from '../../services/auth'
import { loginState } from '../shared/returnTo'
import { useSession } from '../shared/useSession'

/** Rota de layout do feed, do post, de publicar e do sobre: o menu fica, só o conteúdo troca. */
export function AppLayout() {
  const isAuthenticated = useSession()
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  // Caminho já exibido; `null` quando se chega navegando (ex.: voltando do login), e não abrindo a página.
  const shownPath = useRef(location.key === 'default' ? location.pathname : null)

  // As rotas públicas ignoram um token vencido; conferir a sessão faz o menu mostrar o estado real.
  useEffect(() => {
    if (isAuthenticated) authService.getCurrentUser().catch(() => {})
  }, [isAuthenticated])

  // Ao trocar de tela dentro da aplicação, o foco vai para o conteúdo, e não se perde no <body>.
  useEffect(() => {
    if (shownPath.current === location.pathname) return
    shownPath.current = location.pathname
    document.documentElement.scrollTop = 0
    mainRef.current?.focus({ preventScroll: true })
  }, [location.pathname])

  return (
    <AppTemplate
      mainRef={mainRef}
      menu={<SideMenu isAuthenticated={isAuthenticated} onLogout={authService.logout} loginState={loginState(location)} />}
    >
      <Outlet />
    </AppTemplate>
  )
}
