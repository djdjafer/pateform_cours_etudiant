import { test, expect, APIRequestContext } from '@playwright/test'

const API_BASE = 'http://localhost:8000/api'

async function createAndValidateStudent(request: APIRequestContext) {
  const email = `etudiant-${Date.now()}@test.com`
  const password = 'test123'
  const matricule = `E${Date.now()}`

  await request.post(`${API_BASE}/auth/register`, {
    data: {
      email,
      first_name: 'Test',
      full_name: 'Test Student',
      password,
      matricule,
      group: 'L3 EA 1',
    },
  })

  const adminLogin = await request.post(`${API_BASE}/auth/login`, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    form: { email: 'admin@test.com', password: 'admin123' },
  })
  const adminToken = (await adminLogin.json()).access_token

  await request.post(
    `${API_BASE}/admin/users/${matricule}/validate`,
    { headers: { Authorization: `Bearer ${adminToken}` } }
  )

  return { email, password }
}

test.describe('ML visualizations', () => {
  test.beforeEach(async ({ page, request }) => {
    const { email, password } = await createAndValidateStudent(request)
    ;(page as any)._testCredentials = { email, password }
    await page.goto('/login')
  })

  test('student can access ML visualizations page', async ({ page }) => {
    const { email, password } = (page as any)._testCredentials

    await page.fill('input#email', email)
    await page.fill('input#password', password)
    await page.click('button[type="submit"]')

    await page.click('a:has-text("ML Visualizations")')
    await expect(page).toHaveURL('/ml')
    await expect(page.locator('h1')).toContainText('ML / DL Visualizations')
  })

  test('K-Means tab shows chart', async ({ page }) => {
    const { email, password } = (page as any)._testCredentials

    await page.fill('input#email', email)
    await page.fill('input#password', password)
    await page.click('button[type="submit"]')

    await page.click('a:has-text("ML Visualizations")')
    await page.click('button:has-text("K-Means")')

    await expect(page.locator('canvas')).toHaveCount(1)
    await expect(page.locator('.ml-controls input[type="range"]')).toHaveCount(
      1
    )
  })

  test('SVM tab shows chart', async ({ page }) => {
    const { email, password } = (page as any)._testCredentials

    await page.fill('input#email', email)
    await page.fill('input#password', password)
    await page.click('button[type="submit"]')

    await page.click('a:has-text("ML Visualizations")')
    await page.click('button:has-text("SVM")')

    await expect(page.locator('canvas')).toHaveCount(1)
    await expect(
      page.locator('.ml-controls select')
    ).toHaveCount(1)
  })

  test('Neural Network tab shows output', async ({ page }) => {
    const { email, password } = (page as any)._testCredentials

    await page.fill('input#email', email)
    await page.fill('input#password', password)
    await page.click('button[type="submit"]')

    await page.click('a:has-text("ML Visualizations")')
    await page.click('button:has-text("Neural Network")')

    await expect(page.locator('.nn-output-value')).toBeVisible()
  })
})
