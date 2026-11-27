import { test, expect } from '@playwright/test'

// Teste de fumaça do ambiente: garante que o navegador sobe e renderiza.
// Será substituído pelos fluxos reais da loja.
test('navegador do ambiente renderiza HTML', async ({ page }) => {
  await page.setContent('<main><h1>Pantanal Supermercado</h1></main>')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pantanal Supermercado')
})
