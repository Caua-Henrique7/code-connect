/** Conteúdo mockado do seed (veja `seed.ts`). */

export const SEED_DOMAIN = 'codeconnect.dev'
export const SEED_PASSWORD = 'codeconnect'

export const seedUsers = [
  { key: 'julio', name: 'Júlio Ramos' },
  { key: 'marcia', name: 'Márcia Alves' },
  { key: 'gabriel.luz', name: 'Gabriel Luz' },
  { key: 'marcela.lins', name: 'Marcela Lins' },
  { key: 'ana', name: 'Ana Souza' },
  { key: 'pedro', name: 'Pedro Nunes' },
] as const

const snippets = {
  pluck: `const pluckDeep = key => obj => key.split('.').reduce((accum, key) => accum[key], obj)

const compose = (...fns) => res => fns.reduce((accum, next) => next(accum), res)

const unfold = (f, seed) => {
  const go = (f, seed, acc) => {
    const res = f(seed)
    return res ? go(f, res[1], acc.concat([res[0]])) : acc
  }
  return go(f, seed, [])
}`,
  debounce: `export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])

  return debounced
}`,
  button: `export function Button({ variant = 'primary', children, ...props }) {
  return (
    <button className={variants[variant]} {...props}>
      {children}
    </button>
  )
}`,
  grid: `.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}`,
  guard: `@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest()
    request.user = await this.jwt.verifyAsync(readToken(request))
    return true
  }
}`,
  query: `SELECT p.title, count(l.user_id) AS curtidas
FROM posts p
LEFT JOIN post_likes l ON l.post_id = p.id
GROUP BY p.id
ORDER BY curtidas DESC
LIMIT 10;`,
}

/** Do mais novo para o mais antigo. */
export const seedPosts: { author: (typeof seedUsers)[number]['key']; title: string; description: string; tags: string[]; code?: string }[] = [
  { author: 'julio', title: 'Kit de interface em tons pastel', description: 'Telas de login, pagamento e avaliação montadas com os mesmos componentes, pensadas para um app de serviços.', tags: ['react', 'front-end', 'design system'], code: snippets.pluck },
  { author: 'marcia', title: 'Painel de upload com notificações', description: 'Componentes para enviar fotos, acompanhar o progresso e avisar quando a operação termina, em tema escuro.', tags: ['react', 'front-end'], code: snippets.button },
  { author: 'gabriel.luz', title: 'Botões de jogo com estados', description: 'Conjunto de botões redondos para um jogo casual, com estados de foco, pressionado e desabilitado.', tags: ['css', 'jogos'], code: snippets.grid },
  { author: 'marcela.lins', title: 'App de agendamento para barbearia', description: 'Protótipo mobile para escolher o serviço, o dia e o horário, com confirmação em poucos toques.', tags: ['mobile', 'ui'] },
  { author: 'ana', title: 'Controles deslizantes acessíveis', description: 'Sliders que funcionam com teclado e leitor de tela, com o valor anunciado a cada mudança.', tags: ['acessibilidade', 'react', 'front-end'], code: snippets.debounce },
  { author: 'pedro', title: 'Componentes neumórficos', description: 'Experimento com sombras suaves em botões, seletores e calendário. Cuidado com o contraste!', tags: ['css', 'ui'] },
  { author: 'julio', title: 'Hook de debounce para buscas', description: 'Um hook pequeno que evita uma requisição a cada tecla digitada no campo de busca.', tags: ['react', 'hooks'], code: snippets.debounce },
  { author: 'ana', title: 'Guia de contraste para temas escuros', description: 'Como escolher cores que passam no nível AA das WCAG sem perder a identidade do projeto.', tags: ['acessibilidade', 'design system'] },
  { author: 'gabriel.luz', title: 'Autenticação com JWT no NestJS', description: 'Guard enxuto para proteger rotas, com mensagens de erro claras para quem consome a API.', tags: ['node', 'back-end'], code: snippets.guard },
  { author: 'marcia', title: 'Grade de cards responsiva sem media query', description: 'Com auto-fill e minmax a grade se ajusta sozinha, do celular ao monitor largo.', tags: ['css', 'front-end'], code: snippets.grid },
  { author: 'pedro', title: 'Ranking de posts em SQL', description: 'Consulta que lista os posts mais curtidos com agregação, sem precisar guardar um contador.', tags: ['sql', 'back-end'], code: snippets.query },
  { author: 'marcela.lins', title: 'Meu primeiro projeto em React', description: 'Uma lista de tarefas com filtros e persistência no navegador. Sugestões são bem-vindas!', tags: ['react', 'iniciante'], code: snippets.button },
  { author: 'julio', title: 'Design system em monorepo', description: 'Tokens, componentes e documentação compartilhados entre duas aplicações com pnpm workspaces.', tags: ['design system', 'front-end'] },
  { author: 'ana', title: 'Formulários que ajudam a corrigir', description: 'Mensagens de erro ligadas aos campos, foco no primeiro problema e nada de depender só da cor.', tags: ['acessibilidade', 'front-end'], code: snippets.button },
  { author: 'gabriel.luz', title: 'Busca textual no Postgres', description: 'Full text search com dicionário em português, pesos por coluna e índice GIN.', tags: ['sql', 'back-end'], code: snippets.query },
  { author: 'pedro', title: 'Animações de microinteração', description: 'Pequenos movimentos que dão retorno ao clique e respeitam a preferência por menos animação.', tags: ['css', 'ui'] },
  { author: 'marcia', title: 'API REST de catálogo de livros', description: 'Recursos, códigos de status e paginação documentados com Swagger.', tags: ['node', 'back-end'], code: snippets.guard },
  { author: 'marcela.lins', title: 'Clima em tempo real', description: 'Aplicativo que consome uma API pública e mostra a previsão da semana com gráficos simples.', tags: ['mobile', 'iniciante'] },
  { author: 'julio', title: 'Programação funcional no dia a dia', description: 'compose, pipe e unfold explicados com exemplos curtos em JavaScript.', tags: ['javascript'], code: snippets.pluck },
  { author: 'ana', title: 'Navegação por teclado em menus', description: 'Padrão de menu lateral com foco visível, ordem previsível e atalho para o conteúdo.', tags: ['acessibilidade', 'react'] },
  { author: 'pedro', title: 'Testes de componentes com Testing Library', description: 'Testando o que a pessoa vê e faz, em vez de detalhes de implementação.', tags: ['react', 'testes'], code: snippets.button },
  { author: 'gabriel.luz', title: 'Deploy com Docker Compose', description: 'Banco, API e volumes nomeados para subir o ambiente inteiro com um comando.', tags: ['devops', 'back-end'] },
  { author: 'marcia', title: 'Portfólio em Next.js', description: 'Site pessoal com páginas estáticas, imagens otimizadas e tema escuro.', tags: ['next.js', 'front-end'] },
  { author: 'marcela.lins', title: 'Calculadora com histórico', description: 'Exercício para praticar estado e eventos, guardando as últimas operações.', tags: ['javascript', 'iniciante'], code: snippets.pluck },
]

export const seedComments = [
  'Achei muito bom seu código, parabéns!',
  'Quanto tempo você levou para finalizar esse projeto?',
  'Espero chegar um dia nesse nível! Muito bom!',
  'Ficou muito limpo, vou usar como referência.',
  'Já pensou em publicar isso como biblioteca?',
  'Testei com o leitor de tela e funcionou bem.',
  'Qual foi a parte mais difícil?',
]

export const seedReplies = [
  'Obrigado! Foi feito com bastante carinho.',
  'Até que foi rápido, uns 3 dias!',
  'Se precisar de ajuda é só chamar.',
  'Oba! Vou mandar uma mensagem!',
  'A parte dos estados, sem dúvida.',
]
