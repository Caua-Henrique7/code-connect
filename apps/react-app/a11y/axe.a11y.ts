import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { scenarios } from './scenarios'

/** Regras do axe que correspondem aos níveis A e AA das WCAG 2.0, 2.1 e 2.2. */
const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

for (const scenario of scenarios) {
  test(`axe WCAG AA — ${scenario.name}`, async ({ page }, testInfo) => {
    await scenario.open(page)
    // Evita medir contraste no meio de uma transição de cor.
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' })

    const results = await new AxeBuilder({ page }).withTags(WCAG_AA_TAGS).analyze()

    await testInfo.attach('axe-results.json', {
      body: JSON.stringify(results, null, 2),
      contentType: 'application/json',
    })
    // "incomplete": o axe não conseguiu decidir; exige revisão manual.
    for (const item of results.incomplete) {
      testInfo.annotations.push({
        type: 'revisão manual',
        description: `${item.id}: ${item.nodes.map((node) => node.target.join(' ')).join(', ')}`,
      })
    }

    const violations = results.violations.map((violation) => ({
      rule: violation.id,
      impact: violation.impact,
      help: violation.help,
      elements: violation.nodes.map((node) => node.target.join(' ')),
    }))

    expect(violations).toEqual([])
  })
}
