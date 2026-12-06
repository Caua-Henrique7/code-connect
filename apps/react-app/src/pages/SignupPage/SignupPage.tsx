import { Heading } from '../../components/atoms/Heading'
import { Text } from '../../components/atoms/Text'
import { AuthSwitchPrompt } from '../../components/organisms/AuthSwitchPrompt'
import { AuthTemplate } from '../../components/templates/AuthTemplate'

// TODO: trocar pelo banner próprio do cadastro e adicionar o SignupForm.
const banner = {
  src: encodeURI('/IMG_1 - Mobile.png'),
  alt: 'Mulher sorrindo enquanto programa em um notebook, cercada por telas com código verde',
}

export function SignupPage() {
  return (
    <AuthTemplate banner={banner}>
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-6">
          <Heading>Cadastro</Heading>
          <Text variant="lead">Em breve você poderá criar sua conta por aqui.</Text>
        </header>
        <AuthSwitchPrompt question="Já tem conta?" linkLabel="Faça seu login!" to="/login" icon="arrow-right" />
      </div>
    </AuthTemplate>
  )
}
