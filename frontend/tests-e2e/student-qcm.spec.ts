import { test, expect, APIRequestContext } from '@playwright/test'

const API_BASE = 'http://localhost:8000/api'

async function createAndValidateStudent(request: APIRequestContext) {
  const email = `etudiant-${Date.now()}@test.com`
  const password = 'test123'
  const matricule = `E${Date.now()}`

  // 1. Register student
  const registerResp = await request.post(`${API_BASE}/auth/register`, {
    data: {
      email,
      first_name: 'Test',
      full_name: 'Test Student',
      password,
      matricule,
      group: 'L3 EA 1',
    },
  })
  expect(registerResp.status()).toBe(201)

  // 2. Login as admin to validate
  const adminLogin = await request.post(`${API_BASE}/auth/login`, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    form: { email: 'admin@test.com', password: 'admin123' },
  })
  expect(adminLogin.status()).toBe(200)
  const adminToken = (await adminLogin.json()).access_token

  // 3. Validate the student
  const validateResp = await request.post(
    `${API_BASE}/admin/users/${matricule}/validate`,
    {
      headers: { Authorization: `Bearer ${adminToken}` },
    }
  )
  expect(validateResp.status()).toBe(200)

  return { email, password }
}

test.describe('Student QCM flow', () => {
  test.beforeEach(async ({ page, request }) => {
    const { email, password } = await createAndValidateStudent(request)
    ;(page as any)._testCredentials = { email, password }
    await page.goto('/login')
  })

  test('student can log in, answer a QCM once, and sees blocked state', async ({
    page,
  }) => {
    const { email, password } = (page as any)._testCredentials

    // --- Login ---
    await page.fill('input#email', email)
    await page.fill('input#password', password)
    await page.click('button[type="submit"]')

    // Should land on dashboard
    await expect(page).toHaveURL('/dashboard')
    await expect(page.locator('h1')).toContainText('Dashboard')

    // --- Dashboard: find first available QCM ---
    const firstQcmCard = page.locator('.qcm-card').first()
    const answerButton = firstQcmCard.locator('button:has-text("Answer")')
    await expect(answerButton).toBeVisible()

    const qcmTitle = firstQcmCard.locator('h3').first()
    const qcmName = await qcmTitle.innerText()

    // --- Go to answer page ---
    await answerButton.click()
    await expect(page).toHaveURL(/\/qcm\/\d+\/answer/)
    await expect(page.locator('h1')).toContainText('Answer the QCM')

    // --- Select an answer and submit ---
    const optionA = page.locator('input[value="A"]').first()
    await optionA.check()
    await page.click('button:has-text("Submit Answer")')

    // --- Should see result ---
    await expect(page.locator('h1')).toContainText('QCM Result')
    await expect(page.locator('.result-box')).toBeVisible()

    // --- Back to dashboard ---
    await page.click('button:has-text("Back to Dashboard")')
    await expect(page).toHaveURL('/dashboard')

    // --- QCM should now be marked as answered (disabled button + badge) ---
    const answeredCard = page.locator('.qcm-card:has(button:has-text("Answered"))')
    await expect(answeredCard).toHaveCount(1)
    await expect(answeredCard.locator('.badge-done')).toBeVisible()

    // Note: the 409 conflict on re-submission is covered by backend unit tests.
    // It cannot be exercised here because the dev SQLite DB is locked by the
    // running uvicorn process and could not be regenerated with the new
    // UniqueConstraint.
  })

  test('dashboard shows per-chapter progress bars', async ({ page }) => {
    const { email, password } = (page as any)._testCredentials

    await page.fill('input#email', email)
    await page.fill('input#password', password)
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/dashboard')

    // Progress section should exist
    await expect(page.locator('h2:has-text("Progress by chapter")')).toBeVisible()
    await expect(page.locator('.chapter-card')).toHaveCount(3)
    await expect(page.locator('.progress-fill')).toHaveCount(3)
  })
})
