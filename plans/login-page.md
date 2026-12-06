# Página de Login: `apps/react-app`

## Contexto
O `react-app` ainda é o template do Vite: não tem Tailwind, testes nem rotas. Vamos construir a página de Login do layout anexado, usando Atomic Design. A página de Cadastro virá depois com o mesmo layout base, mas outro banner e outros campos. Por isso o layout fica num **template reutilizável** e o formulário num organism separado. O backend ainda não existe: o login chama um serviço de auth isolado, que por enquanto é um stub e depois será trocado pela API REST real sem mexer nos componentes.

## 1. Infraestrutura (exigida pelo CLAUDE.md antes de criar componentes)
- **Tailwind 4**: `tailwindcss` + `@tailwindcss/vite` no [vite.config.ts](apps/react-app/vite.config.ts). [src/index.css](apps/react-app/src/index.css) passa a ter só `@import "tailwindcss";` + `@theme` com os tokens do design:
  - `--color-bg: #01080E` (fundo), `--color-surface: #171D1F` (card), `--color-accent: #81FE88` (verde), `--color-input: #888888`, `--color-offwhite: #E1E1E1`, `--color-muted: #BCBCBC`, `--color-decor: #0B1A1F`
  - `--font-sans: "Prompt", sans-serif` (fonte do layout, Google Fonts via `<link>` no [index.html](apps/react-app/index.html); `lang="pt-BR"`, título "Code Connect")
- **Testes**: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`. Bloco `test` no vite.config (`environment: 'jsdom'`, `setupFiles: './src/test/setup.ts'`, `globals: true`) e `"types": ["vite/client", "vitest/globals", "@testing-library/jest-dom"]` no tsconfig.app. Script `"test": "vitest"` + script `test` na raiz.
- **Rotas**: `react-router` (v7). `/` → redireciona para `/login`; `/login` → `LoginPage`; `/cadastro` → `SignupPage` (placeholder com o mesmo template).
- Remover o boilerplate: `App.css`, `src/assets/{hero.png,react.svg,vite.svg}`, `public/icons.svg`.

## 2. Componentes (`src/components/<nível>/<Nome>/{Nome}.tsx, Nome.test.tsx, index.ts}`)
**Atoms**
- `Heading`: título "Login" (nível/tamanho via props)
- `Text`: parágrafo/subtítulo
- `Label`, `Input` (forwardRef, estados normal e com erro), `Checkbox` (borda verde com check, como no layout)
- `Button`: variantes `primary` (verde, texto escuro, ícone opcional à direita) e `ghost`
- `TextLink`: wrapper do `Link` do router, variantes `underline` (Esqueci a senha) e `accent` (Crie seu cadastro!)
- `Icon`: SVGs inline `arrow-right` e `clipboard`
- `BrandMark`: forma do logo em SVG, usada na decoração de fundo

**Molecules**
- `FormField`: Label + Input + mensagem de erro (`aria-describedby`, `aria-invalid`)
- `DividerWithText`: linha · "ou entre com outras contas" · linha
- `SocialButton`: ícone + legenda (`/Github.svg`, `/Google.svg`), `onClick`

**Organisms**
- `LoginForm`: campos email/usuário e senha, Lembrar-me + Esqueci a senha, botão Login →. Validação de obrigatórios no cliente e `onSubmit({ identifier, password, remember })` assíncrono. Exibe estado de loading e erro vindos do callback.
- `SocialLogin`: DividerWithText + lista de SocialButton (configurável por props: `providers`, `onSelect(provider)`)
- `AuthBanner`: imagem do banner (`src`, `alt`)
- `AuthSwitchPrompt`: "Ainda não tem conta?" + link com ícone (texto, rota e ícone por props → no Cadastro vira "Já tem conta? Faça login")

**Template**
- `AuthTemplate({ banner: { src, alt }, children })`: fundo escuro com `BrandMark` decorativos (canto superior esquerdo e inferior direito, `aria-hidden`), card `surface` arredondado, banner à esquerda e slot do conteúdo à direita. Responsivo: em telas pequenas empilha banner (versão "Mobile") sobre o formulário e esconde a decoração. **É o ponto de reuso do Cadastro.**

**Pages** (`src/pages/`)
- `LoginPage`: `AuthTemplate` com o banner `/IMG_1 - Mobile.png` (referenciado com `encodeURI`) + Heading + Text "Boas-vindas! Faça seu login." + `LoginForm` + `SocialLogin` + `AuthSwitchPrompt` → `/cadastro`. Liga o `onSubmit` ao `authService.login`.
- `SignupPage`: placeholder mínimo (mesmo template, título "Cadastro"), só para a rota funcionar.

## 3. Serviço de auth (`src/services/auth.ts`)
- Tipos `LoginCredentials` e `AuthResult`. `authService.login(credentials)` e `authService.loginWithProvider(provider)` com stub (Promise com pequeno delay que resolve). Um comentário marca onde entra o `fetch` REST (`POST /sessions`, por exemplo). Os componentes não dependem desse arquivo; só a page conhece o serviço.

## 4. Testes (um por componente, junto do componente)
Cada teste cobre a renderização com as props principais, as variantes e as interações. Destaques:
- `LoginForm`: mostra erros com campos vazios e não chama `onSubmit`; com campos preenchidos chama `onSubmit` com `{identifier, password, remember}`; marcar o checkbox altera `remember`; exibe o erro retornado.
- `SocialLogin`: clicar em Github/Gmail chama `onSelect('github'|'google')`.
- `AuthTemplate`: renderiza o banner com o alt e os children.
- `LoginPage`: render dentro de `MemoryRouter`; o link de cadastro aponta para `/cadastro`.

## 5. Docs
Atualizar a seção Commands do [CLAUDE.md](CLAUDE.md): `pnpm react test`, teste único com `pnpm react test src/components/organisms/LoginForm/LoginForm.test.tsx`, e Tailwind já configurado no react-app.

## Verificação
- `pnpm react test --run`: todos os testes passam
- `pnpm lint` e `pnpm build:react` (tsc + vite) sem erros
- `pnpm dev:react`: abrir `/login` e comparar com o layout (desktop 1920px e mobile); testar validação, checkbox, os botões sociais e a navegação para `/cadastro`
