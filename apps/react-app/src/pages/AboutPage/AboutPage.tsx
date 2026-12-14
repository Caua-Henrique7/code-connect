import { Heading } from '../../components/atoms/Heading'
import { Text } from '../../components/atoms/Text'
import { TextLink } from '../../components/atoms/TextLink'

export function AboutPage() {
  return (
    <div className="flex flex-col items-start gap-6 rounded-lg bg-surface p-6 md:p-14">
      <title>Sobre nós | Code Connect</title>
      <Heading>Sobre nós</Heading>
      <Text variant="lead">O Code Connect é um espaço para pessoas desenvolvedoras compartilharem projetos.</Text>
      <Text variant="paragraph">
        Publique o que você construiu, mostre o código, receba comentários e descubra o trabalho de outras pessoas.
      </Text>
      <Text variant="paragraph">Qualquer pessoa pode navegar pelo feed. Para publicar, curtir e comentar, é preciso entrar na sua conta.</Text>
      <TextLink to="/feed">Ver o feed</TextLink>
    </div>
  )
}
