import { test, expect } from '@playwright/test'

const BACKEND = 'http://localhost:8000'

// Fresh user per run to avoid collisions with existing accounts
const suffix = Date.now().toString()
const student = {
  email: `etudiant.e2e.${suffix}@test.com`,
  first_name: 'Jean',
  full_name: 'Jean E2E',
  password: 'Test1234!',
  matricule: `E2E${suffix.slice(-6)}`,
  group: 'L3 EA 1',
}

async function registerStudent(page: any) {
  await page.goto('/register')
  await page.getByLabel('Email').fill(student.email)
  await page.getByLabel('First name').fill(student.first_name)
  await page.getByLabel('Full name').fill(student.full_name)
  await page.getByLabel('Student matricule').fill(student.matricule)
  await page.getByLabel('Group / Class').fill(student.group)
  await page.getByLabel('Password').fill(student.password)
  await page.getByRole('button', { name: 'Sign up' }).click()
  // Wait for the request to complete: success or an error message appears
  await expect(
    page.locator('.success, .error').first()
  ).toBeVisible({ timeout: 15000 })
}

test('home page displays the visual identity', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Plateforme P\u00e9dagogique IA/)
  await expect(
    page.getByRole('heading', {
      name: 'Elements of Applied Artificial Intelligence',
    })
  ).toBeVisible()
  await expect(page.getByAltText('University logo')).toBeVisible()
  await expect(
    page.getByAltText('Mr. Djelloul Djafer, pedagogical manager')
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Create my account' })
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible()
})

test('student can register', async ({ page }) => {
  await registerStudent(page)
  await expect(
    page.getByText(/Your registration has been recorded/)
  ).toBeVisible()
})

test('an unvalidated student cannot log in', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill(student.email)
  await page.getByLabel('Password').fill(student.password)
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(
    page.getByText(/not yet validated by the administrator/)
  ).toBeVisible()
})

test('admin validates the pending registration', async ({ page }) => {
  // Ensure the student is registered (harmless if already done by a prior test)
  await registerStudent(page)

  // Log in as admin
  await page.goto('/login')
  await page.getByLabel('Email').fill('admin@e2e.test')
  await page.getByLabel('Password').fill('admin123')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page).toHaveURL('/admin')

  // Validate the student's registration (accept the confirm dialog)
  page.on('dialog', (dialog) => dialog.accept())
  const row = page
    .getByRole('table')
    .locator('tr')
    .filter({ hasText: student.email })
  await expect(row).toBeVisible()
  await row.getByRole('button', { name: 'Validate' }).click()
  await expect(row).toBeHidden({ timeout: 15000 })

  // Return to a clean state
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await page.getByRole('button', { name: 'Logout' }).click()
})

test('student logs in, answers a QCM and sees the result', async ({
  page,
  request,
}) => {
  // Log in as the registered student
  await page.goto('/login')
  await page.getByLabel('Email').fill(student.email)
  await page.getByLabel('Password').fill(student.password)
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page).toHaveURL('/dashboard')
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()

  // Log in via the API to obtain a token for authenticated endpoints
  const loginResp = await request.post(`${BACKEND}/api/auth/login`, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    data: new URLSearchParams({
      email: 'admin@e2e.test',
      password: 'admin123',
    }).toString(),
  })
  expect(loginResp.ok()).toBeTruthy()
  const token = (await loginResp.json()).access_token

  // Pick a QCM whose correct answer we know from the API
  const qcmsResponse = await request.get(`${BACKEND}/api/qcms/`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  expect(qcmsResponse.ok()).toBeTruthy()
  const qcms = await qcmsResponse.json()
  expect(qcms.length).toBeGreaterThan(0)
  const qcm = qcms[0]

  await page.goto(`/qcm/${qcm.id}/answer`)
  await expect(page).toHaveURL(`/qcm/${qcm.id}/answer`)
  await expect(page.getByRole('heading', { name: 'Answer the QCM' })).toBeVisible()

  await page.check(`input[name="answer"][value="${qcm.bonne_reponse}"]`)
  await page.getByRole('button', { name: 'Submit Answer' }).click()

  await expect(page.getByText('Correct! Well done.')).toBeVisible()
  await expect(page.getByText('Score: 100%')).toBeVisible()

  await page.getByRole('button', { name: 'Back to Dashboard' }).click()
  await expect(page).toHaveURL('/dashboard')

  // Results page shows the answer in history
  await page.getByRole('link', { name: 'Results' }).click()
  await expect(page.getByRole('heading', { name: 'My Results' })).toBeVisible()
  const resultRow = page
    .getByRole('table')
    .locator('tr')
    .filter({ hasText: qcm.libelle_question })
  await expect(resultRow).toBeVisible()
  await expect(resultRow).toContainText('100%')
})
