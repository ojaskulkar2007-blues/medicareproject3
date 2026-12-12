import { expect, test } from '@playwright/test'

const SCRATCH_DIR =
  'C:/Users/omvan/.gemini/antigravity/brain/6099e76c-5b6f-43bb-b24f-5f2fc103cc9a/scratch'

const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-360', width: 360, height: 780 },
]

test.describe('MediCare Cinematic 3D & Full-Stack QA', () => {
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
      if (
        ['/login', '/symptom-checker', '/diseases', '/analytics', '/about', '/privacy', '/settings'].includes(
          route,
        )
      ) {
        const slug = route.replace('/', '') || 'home'
        await page.waitForTimeout(350)
        await page.screenshot({ path: `${SCRATCH_DIR}/route-${slug}-1440.png` })
      }
    }

    expect(consoleErrors, `Console errors: ${consoleErrors.join('; ')}`).toEqual([])
    expect(pageErrors, `Page errors: ${pageErrors.join('; ')}`).toEqual([])
  })

  test('executes preloader, 450vh scroll choreography stages 1-4 forward/backward, capability cards, and real ML workflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'networkidle' })

    // Preloader resolves and disappears cleanly
    await expect(page.getByText('INITIALIZING MEDICAL INTELLIGENCE')).toBeHidden({
      timeout: 6000,
    })
    await page.waitForTimeout(450)

    // Stage 1 active at top with real backend model status READY
    const stage1 = page.getByTestId('scroll-stage-1')
    const stage2 = page.getByTestId('scroll-stage-2')
    const stage3 = page.getByTestId('scroll-stage-3')

    await expect(
      page.getByRole('heading', { name: /Intelligence That Understands Health/i }),
    ).toBeVisible()
    await expect(page.getByText('READY', { exact: true })).toBeVisible()
    expect(Number(await stage1.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.85)
    await page.screenshot({ path: `${SCRATCH_DIR}/cinematic-stage1-1440.png` })

    // Scroll to Stage 2 (Assembly ~45% of 450vh track)
    const maxScroll = await page.evaluate(() => {
      const sec = document.querySelector('section')
      return sec ? sec.offsetHeight - window.innerHeight : 3000
    })

    await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * 0.45))
    await page.waitForTimeout(550)
    expect(Number(await stage2.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.75)
    expect(Number(await stage1.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(0.15)
    await page.screenshot({ path: `${SCRATCH_DIR}/cinematic-stage2-1440.png` })

    // Scroll to Stage 3 (Macro Detail ~76% of 450vh track)
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * 0.76))
    await page.waitForTimeout(550)
    expect(Number(await stage3.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.75)
    await page.screenshot({ path: `${SCRATCH_DIR}/cinematic-stage3-1440.png` })

    // Scroll to Stage 4 (Final Hero Frame ~96% of track -> all editorial overlays faded out)
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * 0.96))
    await page.waitForTimeout(550)
    expect(Number(await stage3.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(0.15)

    // Scroll backward reverses smoothly to Stage 1
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(550)
    expect(Number(await stage1.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.85)

    // Scroll down into Post-Scroll Capability Section
    await page.locator('#medicare-experience').scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)
    await expect(
      page.getByRole('heading', { name: /Insight That Helps You/i }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'INTELLIGENT SYMPTOM ANALYSIS' }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'UNDERSTANDABLE HEALTH INFORMATION' }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'RESPONSIBLE HEALTH GUIDANCE' }),
    ).toBeVisible()
    await page.screenshot({ path: `${SCRATCH_DIR}/cinematic-capabilities-1440.png` })

    // Verify existing Symptom Checker + Real ML Prediction workflow still works seamlessly
    await page.getByRole('link', { name: /CHECK YOUR SYMPTOMS/i }).click()
    await page.waitForURL(/\/symptom-checker/)
    await expect(page.getByText(/328 validated features/i)).toBeVisible()

    const searchInput = page.getByPlaceholder(/Search symptoms/i)
    await searchInput.fill('headache')
    await page.getByRole('button', { name: /Headache/i }).first().click()
    await searchInput.fill('nausea')
    await page.getByRole('button', { name: /^Nausea/i }).first().click()
    await page.getByRole('button', { name: /Analyze Symptoms/i }).click()

    await page.waitForURL(/\/results\//)
    await expect(page.getByRole('heading', { name: /Your Symptom Analysis/i })).toBeVisible()
    await expect(page.getByText('Bernoulli Naive Bayes', { exact: true })).toBeVisible()
    await page.waitForTimeout(450)
    await page.screenshot({ path: `${SCRATCH_DIR}/route-results-1440.png` })
  })

  test('verifies responsive layouts across 1440, 1280, 768, 390, and 360 viewports with zero horizontal overflow', async ({
    page,
  }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/', { waitUntil: 'networkidle' })
      await expect(page.getByText('INITIALIZING MEDICAL INTELLIGENCE')).toBeHidden({
        timeout: 6000,
      })
      await page.waitForTimeout(300)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
      expect(overflow, `Overflow on / at ${vp.name}`).toBe(false)
      if (vp.name === 'mobile-390') {
        await page.screenshot({ path: `${SCRATCH_DIR}/cinematic-mobile-390.png` })
      }
    }
  })

  test('supports reduced-motion fallback without getting stuck', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.getByText('INITIALIZING MEDICAL INTELLIGENCE')).toBeHidden({
      timeout: 3000,
    })
    await expect(
      page.getByRole('heading', { name: /Intelligence That Understands Health/i }),
    ).toBeVisible()
  })
})
