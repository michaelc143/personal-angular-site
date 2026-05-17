import { test, expect } from '@playwright/test';

test.describe('Portfolio E2E Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Attempt to clear any webpack-dev-server overlay before interactions
    await page.addInitScript(() => {
        window.addEventListener('load', () => {
            const overlay = document.getElementById('webpack-dev-server-client-overlay');
            if (overlay) overlay.style.display = 'none';
        });
    });
  });

  test('should load the home page and display the hybrid hero copy', async ({ page }) => {
    await page.goto('/');
    
    // Check for the updated professional title
    const title = page.locator('mat-card-title h1');
    await expect(title).toContainText('Michael Corbishley');
    
    // Check for the consultant-focused subtitle and architect title
    const subtitle = page.locator('.subtitle');
    await expect(subtitle).toContainText('Software Engineer | Consultant | AI Integrator');
    
    // Check for the bio content
    const bio = page.locator('.bio-text');
    await expect(bio).toContainText('I am a Software Development Consultant at Esker, specializing in bridging the gap between complex full-stack engineering and enterprise business strategy. I architect scalable solutions that optimize global O2C pipelines, integrating AI-driven automation into ERP ecosystems like SAP and Oracle.');
    await expect(bio).toContainText('SAP and Oracle');
  });

  test('should navigate to projects page and verify enterprise content', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to projects
    await page.getByRole('link', { name: 'View My Work' }).click();
    await expect(page).toHaveURL(/.*projects/);
    
    // Check for the renamed enterprise project
    const starterKitProjectTitle = page.locator('mat-card-title').filter({ hasText: 'Enterprise-Scale Architecture Kit' });
    await expect(starterKitProjectTitle).toBeVisible();
    
    // Check for impact-oriented tags (matching actual casing)
    const tags = page.locator('.tag');
    await expect(tags).toContainText(['React', 'TypeScript', 'Flask', 'Tailwind']);

    const euchreProjectTitle = page.locator('mat-card-title').filter({ hasText: 'Realtime Multiplayer Euchre Engine' });
    await expect(euchreProjectTitle).toBeVisible();
    await expect(euchreProjectTitle).toContainText('Realtime Multiplayer Euchre Engine');
    await expect(tags).toContainText(['Java', 'Spring Boot', 'WebSockets']);

    const bballProjectTitle = page.locator('mat-card-title').filter({ hasText: 'Automated Data Extraction Pipeline' });
    await expect(bballProjectTitle).toBeVisible();
    await expect(bballProjectTitle).toContainText('Automated Data Extraction Pipeline');
    await expect(tags).toContainText(['Python', 'ETL', 'PyPI']);

    const empApiProjectTitle = page.locator('mat-card-title').filter({ hasText: 'Full-Stack ERP Human Capital API' });
    await expect(empApiProjectTitle).toBeVisible();
    await expect(empApiProjectTitle).toContainText('Full-Stack ERP Human Capital API');
    await expect(tags).toContainText(['Angular', 'Spring Boot', 'REST API']);

    const roadMLProjectTitle = page.locator('mat-card-title').filter({ hasText: 'AI Road Condition Classifier' });
    await expect(roadMLProjectTitle).toBeVisible();
    await expect(roadMLProjectTitle).toContainText('AI Road Condition Classifier');
    await expect(tags).toContainText(['Python', 'Scikit-Learn', 'ML']);
  });

  test('should navigate to experience page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pages' }).click();
    await page.getByRole('menuitem', { name: 'Experience & Skills' }).click();
    await expect(page).toHaveURL(/.*experience/);
  });

  test('should show 404 on bad path', async ({ page }) => {
    await page.goto('/garbage-path');
    await expect(page.locator('h1')).toContainText('Page Not Found');
  });

  test('should navigate to individual blog post', async ({ page }) => {
    await page.goto('/blog');
    await page.getByRole('link', { name: /Why Local LLMs Are The Future/ }).click();
    await expect(page).toHaveURL(/.*blog\/why-local-llms-are-the-future/);
    await expect(page.locator('h1')).toContainText('Why Local LLMs Are The Future');
  });

  test('should navigate to blog page via menu', async ({ page }) => {
    await page.goto('/');
    const menuBtn = page.getByRole('button', { name: 'Pages' });
    await menuBtn.click();
    
    // Wait for menu overlay to appear in DOM
    const blogLink = page.getByRole('menuitem', { name: 'Blog' });
    await blogLink.waitFor({ state: 'visible' });
    await blogLink.click();
    
    await expect(page).toHaveURL(/.*blog/);
    await expect(page.locator('h1')).toContainText('Blog');
  });

  test('should navigate to projects page via menu', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pages' }).click();
    await page.getByRole('menuitem', { name: 'Projects' }).click();
    await expect(page).toHaveURL(/.*projects/);
  });

  test('should have valid resume link', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pages' }).click();
    const resumeLink = page.getByRole('link', { name: 'Resume' });
    await expect(resumeLink).toHaveAttribute('href', /drive.google.com/);
  });

  test('should have valid contact email link', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pages' }).click();
    const emailLink = page.getByRole('link', { name: 'Contact me here!' });
    await expect(emailLink).toHaveAttribute('href', /mailto:corbishleymichael1@gmail.com/);
  });

  test('should have valid social media links', async ({ page }) => {
    await page.goto('/');
    const linkedIn = page.locator('.toolbar a[href*="linkedin.com"]');
    const github = page.locator('.github-link a');
    await expect(linkedIn).toHaveAttribute('href', /linkedin.com/);
    await expect(github).toHaveAttribute('href', /github.com/);
  });

  test('should navigate home via footer button', async ({ page }) => {
    await page.goto('/projects');
    await page.locator('.homeBtn').click();
    await expect(page).toHaveURL('/');
  });

  test('should display main content container', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.main-container')).toBeVisible();
  });

  test('should default to dark mode and persist after toggle', async ({ page }) => {
    await page.goto('/');
    // Clear localStorage to test default
    await page.evaluate(() => localStorage.clear());
    // Reload to apply cleared state
    await page.reload();
    
    const body = page.locator('body');
    await expect(body).toHaveClass(/dark-mode/);
    
    // Toggle to light
    const toggle = page.locator('app-app-dark-mode-toggle button');
    await toggle.click();
    await expect(body).not.toHaveClass(/dark-mode/);
    
    // Check localStorage
    const darkModeValue = await page.evaluate(() => localStorage.getItem('darkMode'));
    expect(darkModeValue).toBe('false');
    
    // Refresh page
    await page.reload();
    
    // Check if persistence holds
    await expect(body).not.toHaveClass(/dark-mode/);
  });

  test('should be responsive on mobile viewports', async ({ page }) => {
    // Set viewport to mobile size
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Verify profile pic is visible
    const profilePic = page.locator('.profile-pic');
    await expect(profilePic).toBeVisible();
    
    // Verify header stack (flex-direction column in mobile)
    const headerContainer = page.locator('.header-container');
    await expect(headerContainer).toHaveCSS('flex-direction', 'column');
    
    // Verify CTA links center
    const ctaLinks = page.locator('.cta-links');
    await expect(ctaLinks).toHaveCSS('justify-content', 'normal');
  });

});
