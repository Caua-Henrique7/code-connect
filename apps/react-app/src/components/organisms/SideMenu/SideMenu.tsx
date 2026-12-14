import { Link } from 'react-router'
import { Icon } from '../../atoms/Icon'
import { Logo } from '../../atoms/Logo'
import { MenuItem } from '../../molecules/MenuItem'

export interface SideMenuProps {
  isAuthenticated: boolean
  onLogout: () => void
  /** `state` dos links que podem levar ao login, para voltar à tela atual. */
  loginState?: unknown
}

/** Menu principal: coluna lateral em telas largas; em telas menores, cabeçalho e barra fixa no rodapé. */
export function SideMenu({ isAuthenticated, onLogout, loginState }: SideMenuProps) {
  return (
    <div className="flex flex-col items-center gap-6 lg:w-44 lg:shrink-0 lg:gap-20 lg:rounded-lg lg:bg-surface lg:px-4 lg:py-10">
      <Link to="/feed" className="rounded outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <Logo />
      </Link>

      <nav aria-label="Principal" className="flex w-full flex-col items-center gap-10">
        <Link
          to="/publicar"
          className="flex w-full max-w-36 items-center justify-center gap-2 rounded-lg border border-accent px-4 py-3 text-xl leading-normal text-accent transition outline-none hover:bg-accent/10 focus-visible:ring-2 focus-visible:ring-offwhite"
        >
          <Icon name="publish" className="size-5 lg:hidden" />
          Publicar
        </Link>

        <ul className="fixed inset-x-0 bottom-0 z-20 flex justify-around bg-surface p-2 lg:static lg:flex-col lg:items-center lg:gap-10 lg:p-0">
          <li>
            <MenuItem icon="feed" label="Feed" to="/feed" />
          </li>
          <li>
            <MenuItem icon="account" label="Perfil" to="/perfil" />
          </li>
          <li>
            <MenuItem icon="info" label="Sobre nós" to="/sobre" />
          </li>
          <li>
            {isAuthenticated ? (
              <MenuItem icon="logout" label="Sair" onClick={onLogout} />
            ) : (
              <MenuItem icon="login" label="Login" to="/login" state={loginState} />
            )}
          </li>
        </ul>
      </nav>
    </div>
  )
}
