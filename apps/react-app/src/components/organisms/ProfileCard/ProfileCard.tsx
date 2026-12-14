import { Avatar } from '../../atoms/Avatar'
import { Button } from '../../atoms/Button'
import { Heading } from '../../atoms/Heading'

export interface ProfileCardProps {
  name: string
  email: string
  /** Data de cadastro em ISO 8601, como a API devolve. */
  createdAt: string
  onLogout: () => void
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' })

/** Dados do usuário logado, com a ação de sair. */
export function ProfileCard({ name, email, createdAt, onLogout }: ProfileCardProps) {
  return (
    <section aria-labelledby="profile-card-title" className="flex flex-col gap-8 rounded-2xl bg-ink p-6 md:p-8">
      <div className="flex items-center gap-4">
        <Avatar name={name} size="lg" />
        <Heading level={2} id="profile-card-title">
          Seus dados
        </Heading>
      </div>

      <dl className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-muted">Nome</dt>
          <dd className="text-lg break-words text-offwhite">{name}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-muted">Email</dt>
          <dd className="text-lg break-all text-offwhite">{email}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-muted">Membro desde</dt>
          <dd className="text-lg text-offwhite">
            <time dateTime={createdAt}>{dateFormat.format(new Date(createdAt))}</time>
          </dd>
        </div>
      </dl>

      <Button variant="ghost" className="border border-offwhite" onClick={onLogout}>
        Sair
      </Button>
    </section>
  )
}
