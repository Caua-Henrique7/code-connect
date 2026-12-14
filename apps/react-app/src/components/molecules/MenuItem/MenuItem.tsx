import { NavLink } from 'react-router'
import { cn } from '../../../lib/cn'
import { Icon, type IconName } from '../../atoms/Icon'

const base =
  'flex cursor-pointer flex-col items-center gap-1 rounded px-2 py-1 text-center text-xs leading-normal outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent lg:gap-2 lg:px-4 lg:py-2 lg:text-xl'

interface CommonProps {
  icon: IconName
  label: string
}

export type MenuItemProps = CommonProps &
  ({ to: string; state?: unknown; onClick?: never } | { onClick: () => void; to?: never; state?: never })

/** Item do menu: um link de navegação ou, com `onClick`, uma ação. */
export function MenuItem({ icon, label, to, state, onClick }: MenuItemProps) {
  const content = (
    <>
      <Icon name={icon} className="size-6 lg:size-8" />
      {label}
    </>
  )

  if (to === undefined) {
    return (
      <button type="button" onClick={onClick} className={cn(base, 'text-field')}>
        {content}
      </button>
    )
  }

  return (
    <NavLink to={to} state={state} className={({ isActive }) => cn(base, isActive ? 'text-offwhite' : 'text-field')}>
      {content}
    </NavLink>
  )
}
