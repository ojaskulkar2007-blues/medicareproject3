import { expect, test } from '@playwright/test'

const SCRATCH_DIR =
  'C:/Users/omvan/.gemini/antigravity/brain/6099e76c-5b6f-43bb-b24f-5f2fc103cc9a/scratch'

const VIEWPORTS = [
  { name: '4k-3840', width: 3840, height: 2160 },
  { name: 'qhd-2560', width: 2560, height: 1440 },
  { name: 'fhd-1920', width: 1920, height: 1080 },
  { name: 'laptop-1440', width: 1440, height: 900 },
  { name: 'laptop-1366', width: 1366, height: 768 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-390', width: 390, height: 844 },
]

test.describe('MediCare Full-Stack Integration & Visual QA', () => {
  test('navigates all major routes with zero console errors and zero horizontal overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    const pageErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => pageErrors.push(err.message))

    const routes = [
      '/',
      '/symptom-checker',
      '/diseases',
      '/diseases/asthma',
      '/analytics',
      '/insights',
      '/about',
      '/contact',
      '/login',
      '/register',
      '/settings',
      '/privacy',
    ]

    for (const route of routes) {
      await page.goto(route, { waitUntil: 'networkidle' })
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
      expect(overflow, `Horizontal overflow detected on ${route}`).toBe(false)
    }

    expect(consoleErrors, `Console errors: ${consoleErrors.join('; ')}`).toEqual([])
    expect(pageErrors, `Page errors: ${pageErrors.join('; ')}`).toEqual([])
  })

  test('renders Home, Symptom Checker, Results, Disease Library, and Analytics across key viewports', async ({
    page,
  }) => {
    // 1. Home page desktop screenshot
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(
      page.getByRole('heading', { name: /Your Symptoms Deserve Better Understanding/i }),
    ).toBeVisible()
    await page.screenshot({ path: `${SCRATCH_DIR}/home-1440.png`, fullPage: false })

    // 2. Real Symptom Checker -> Emergency Alert + Real ML Prediction -> Results
    await page.goto('/symptom-checker', { waitUntil: 'networkidle' })
    await expect(page.getByText(/328 validated features/i)).toBeVisible()

    const searchInput = page.getByPlaceholder(/Search symptoms/i)
    await searchInput.fill('headache')
    await page.getByRole('button', { name: /Headache/i }).first().click()

    await searchInput.fill('nausea')
    await page.getByRole('button', { name: /^Nausea/i }).first().click()

    await searchInput.fill('dizziness')
    await page.getByRole('button', { name: /^Dizziness/i }).first().click()

    await page.screenshot({ path: `${SCRATCH_DIR}/symptom-checker-1440.png`, fullPage: false })

    await page.getByRole('button', { name: /Analyze Symptoms/i }).click()
    await page.waitForURL(/\/results\//)
    await expect(page.getByRole('heading', { name: /Your Symptom Analysis/i })).toBeVisible()
    await expect(page.getByText('Bernoulli Naive Bayes', { exact: true })).toBeVisible()
    await expect(page.getByText(/Uncalibrated/i).first()).toBeVisible()
    await page.screenshot({ path: `${SCRATCH_DIR}/results-1440.png`, fullPage: false })

    // 3. Independent Emergency Red-Flag Test
    await page.goto('/symptom-checker', { waitUntil: 'networkidle' })
    await page.getByPlaceholder(/Search symptoms/i).fill('sharp chest pain')
    await page.getByRole('button', { name: /Sharp Chest Pain/i }).first().click()
    await expect(page.getByRole('alert')).toContainText('112')

    // 4. Analytics Page Real Metrics
    await page.goto('/analytics', { waitUntil: 'networkidle' })
    await expect(page.getByText(/84\.39%/)).toBeVisible()
    await expect(page.getByText(/81\.13%/)).toBeVisible()
    await page.screenshot({ path: `${SCRATCH_DIR}/analytics-1440.png`, fullPage: false })

    // 5. Responsive layout audit across all 7 required viewports
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/', { waitUntil: 'networkidle' })
      const overflowHome = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
      expect(overflowHome, `Overflow on / at ${vp.name}`).toBe(false)

      await page.goto('/symptom-checker', { waitUntil: 'networkidle' })
      const overflowChecker = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
      expect(overflowChecker, `Overflow on /symptom-checker at ${vp.name}`).toBe(false)

      if (vp.name === 'mobile-390' || vp.name === '4k-3840') {
        await page.screenshot({ path: `${SCRATCH_DIR}/home-${vp.name}.png`, fullPage: false })
      }
    }
  })

  test('completes optional account registration, prediction history persistence, and account deletion', async ({
    page,
  }) => {
    const uniqueEmail = `e2e-${Date.now()}@example.com`
    await page.goto('/register', { waitUntil: 'networkidle' })
    await page.getByLabel(/Display Name/i).fill('E2E Reviewer')
    await page.getByLabel(/Email Address/i).fill(uniqueEmail)
    await page.getByLabel(/Password/i).fill('SecurePass123')
    await page.getByRole('button', { name: /Create Account/i }).click()

    await page.waitForURL(/\/dashboard/)
    await expect(page.getByText(/Welcome back, E2E Reviewer/i)).toBeVisible()

    // Run prediction while signed in and check it saves in dashboard history
    await page.goto('/symptom-checker', { waitUntil: 'networkidle' })
    const search = page.getByPlaceholder(/Search symptoms/i)
    await search.fill('cough')
    await page.getByRole('button', { name: /^Cough/i }).first().click()
    await search.fill('fever')
    await page.getByRole('button', { name: /^Fever/i }).first().click()
    await page.getByRole('button', { name: /Analyze Symptoms/i }).click()
    await page.waitForURL(/\/results\//)

    await page.goto('/dashboard', { waitUntil: 'networkidle' })
    await expect(page.getByText(/Previous Symptom Analyses \(1\)/i)).toBeVisible()

    // Delete account cleanly from Privacy & Settings
    await page.goto('/settings', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /Delete Account Permanently/i }).click()
    await page.getByRole('button', { name: /Delete Permanently/i }).click()
    await page.waitForURL('/')
  })
})
