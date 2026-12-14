/**
 * Critérios WCAG que o axe não verifica (ou verifica só em parte).
 * O nome de cada teste começa com o número do critério.
 */
import { expect, test, type Page } from '@playwright/test'
import { mockAuthApi } from './mockApi'
import { scenarios } from './scenarios'

const routes = [
  { path: '/login', title: /login/i },
  { path: '/cadastro', title: /cadastro/i },
  { path: '/feed', title: /feed/i },
  { path: '/sobre', title: /sobre/i },
]

/** Elementos visíveis que passam das bordas laterais da tela (conteúdo cortado ou com rolagem). */
function overflowingElements(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth
    return [...document.querySelectorAll<HTMLElement>('main, main *')]
      .filter((el) => {
        // `sr-only` é texto só para leitor de tela: fica recortado de propósito.
        if (el.closest('[aria-hidden="true"], .sr-only')) return false
        const rect = el.getBoundingClientRect()
        const outOfViewport = rect.width > 0 && (rect.left < -1 || rect.right > width + 1)
        const clippedText = el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 && el.matches('p, a, button, label, span, h1')
        return outOfViewport || clippedText
      })
      .map((el) => `${el.tagName.toLowerCase()} "${el.textContent?.trim().slice(0, 40)}"`)
  })
}

/** Percorre a página com Tab e informa o que cada parada de foco mostra. */
async function tabThrough(page: Page) {
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' })
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

  const total = await page
    .locator('a[href]:visible, button:enabled:visible, input:enabled:visible, textarea:enabled:visible, pre[tabindex="0"]:visible')
    .count()
  const stops: { element: string; indicator: boolean }[] = []

  // Recarrega o ponto de partida da navegação sequencial no topo do documento.
  await page.mouse.click(1, 1)

  for (let i = 0; i < total; i++) {
    await page.keyboard.press('Tab')
    stops.push(
      await page.evaluate(() => {
        const el = document.activeElement as HTMLElement
        const snapshot = () => {
          const style = getComputedStyle(el)
          const outline = style.outlineStyle === 'none' ? 'none' : `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`
          return [outline, style.boxShadow, style.borderColor, style.backgroundColor, style.textDecorationLine].join('|')
        }
        const focused = snapshot()
        el.blur()
        const blurred = snapshot()
        el.focus({ focusVisible: true } as FocusOptions)
        // Vários cartões têm botões com o mesmo texto: o número distingue um elemento do outro.
        el.dataset.tabStop ??= String(document.querySelectorAll('[data-tab-stop]').length)
        const name = el.getAttribute('name') ?? el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''
        return { element: `${el.tagName.toLowerCase()} #${el.dataset.tabStop} "${name}"`, indicator: focused !== blurred }
      }),
    )
  }
  return { total, stops }
}

for (const route of routes) {
  test(`2.4.2 título da página descreve a tela — ${route.path}`, async ({ page }) => {
    await page.goto(route.path)
    await expect(page).toHaveTitle(route.title, { timeout: 1000 })
  })
}

for (const scenario of scenarios) {
  test(`1.4.10 sem corte ou rolagem horizontal — ${scenario.name}`, async ({ page }) => {
    await scenario.open(page)
    expect(await overflowingElements(page)).toEqual([])
  })

  test(`1.4.12 suporta espaçamento de texto ampliado — ${scenario.name}`, async ({ page }) => {
    await scenario.open(page)
    await page.addStyleTag({
      content: `
        * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
        p { margin-bottom: 2em !important; }
      `,
    })
    expect(await overflowingElements(page)).toEqual([])
  })

  test(`2.1.1 e 2.4.7 teclado alcança tudo com foco visível — ${scenario.name}`, async ({ page }) => {
    await scenario.open(page)
    const { total, stops } = await tabThrough(page)

    expect(new Set(stops.map((stop) => stop.element)).size, 'elementos distintos alcançados com Tab').toBe(total)
    expect(
      stops.filter((stop) => !stop.indicator).map((stop) => stop.element),
      'elementos sem mudança visual ao receber foco',
    ).toEqual([])
  })
}

const forms = [
  { path: '/login', submit: 'Login' },
  { path: '/cadastro', submit: 'Cadastrar' },
]

for (const form of forms) {
  test(`3.3.1 campos com erro são marcados e descritos — ${form.path}`, async ({ page }) => {
    await page.goto(form.path)
    await page.getByRole('button', { name: form.submit }).click()

    const fields = page.locator('input:not([type="checkbox"])')
    for (const field of await fields.all()) {
      await expect(field).toHaveAttribute('aria-invalid', 'true')
      await expect(field).toHaveAccessibleDescription(/informe/i)
    }
  })

  test(`4.1.3 erros de validação são anunciados — ${form.path}`, async ({ page }) => {
    await page.goto(form.path)
    await page.getByRole('button', { name: form.submit }).click()
    await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible()

    // Aceita qualquer uma das duas soluções: foco no campo inválido ou mensagem em região viva.
    const announced = await page.evaluate(
      () =>
        document.activeElement?.getAttribute('aria-invalid') === 'true' ||
        document.querySelector('[role="alert"], [aria-live]:not([aria-live="off"])') !== null,
    )
    expect(announced, 'foco no campo inválido ou erro em role="alert"/aria-live').toBe(true)
  })

  test(`4.1.3 região de status existe antes da mensagem — ${form.path}`, async ({ page }) => {
    await page.goto(form.path)
    // Região viva criada já com o texto dentro pode não ser lida por leitores de tela.
    await expect(page.getByRole('status')).toBeAttached({ timeout: 1000 })
  })
}

const successfulSubmits = [
  { path: '/login', submit: 'Login', fields: { 'Email ou usuário': 'usuario123', Senha: 'segredo' } },
  { path: '/cadastro', submit: 'Cadastrar', fields: { Nome: 'Maria Silva', Email: 'maria@exemplo.com', Senha: 'segredo' } },
]

for (const { path, submit, fields } of successfulSubmits) {
  test(`2.4.3 foco não se perde após enviar pelo teclado — ${path}`, async ({ page }) => {
    await mockAuthApi(page)
    await page.goto(path)
    for (const [label, value] of Object.entries(fields)) await page.getByLabel(label).fill(value)
    await page.getByRole('button', { name: submit }).press('Enter')
    // O envio abre o perfil; o foco deve ir para o título da nova tela, e não se perder no <body>.
    await expect(page.getByRole('heading', { level: 1, name: 'Olá, Maria!' })).toBeFocused()
  })
}
