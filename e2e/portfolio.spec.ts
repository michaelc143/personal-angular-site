import { test, expect, type Page } from '@playwright/test';

const openPagesMenu = async (page: Page) => {
  await page.getByRole('button', { name: 'Pages' }).click();
};

// Primary inline nav links are shown at desktop widths; the Pages
// dropdown only appears below 1025px (see app.component.scss).
const navigateViaNav = async (page: Page, urlPattern: RegExp, name: string | RegExp) => {
  await Promise.all([
    page.waitForURL(urlPattern),
    page.getByRole('link', { name }).click()
  ]);
};

const gotoPage = async (page: Page, path = '/') => {
  await page.goto(path, { waitUntil: 'domcontentloaded' });
};

const reloadPage = async (page: Page) => {
  await page.reload({ waitUntil: 'domcontentloaded' });
};

test.describe('Portfolio E2E Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.route('https://**/*', route => {
      if (route.request().resourceType() === 'image') {
        return route.abort();
      }

      return route.continue();
    });

    // Attempt to clear any webpack-dev-server overlay before interactions
    await page.addInitScript(() => {
        window.addEventListener('load', () => {
            const overlay = document.getElementById('webpack-dev-server-client-overlay');
            if (overlay) overlay.style.display = 'none';
        });
    });
  });

  test('should load the home page and display the hybrid hero copy', async ({ page }) => {
    await gotoPage(page);
    
    // Check for the updated professional title
    await expect(page.getByRole('heading', { level: 1, name: 'Michael Corbishley' })).toBeVisible();
    
    // Check for the consultant-focused subtitle and architect title
    const subtitle = page.locator('.subtitle');
    await expect(subtitle).toContainText('Software Engineer | Consultant | AI Integrator');
    
    // Check for the bio content
    const bio = page.locator('.bio-text');
    await expect(bio).toContainText('I am a Software Development Consultant at Esker, specializing in bridging the gap between complex full-stack engineering and enterprise business strategy. I architect scalable solutions that optimize global O2C pipelines, integrating AI-driven automation into ERP ecosystems like SAP and Oracle.');
    await expect(bio).toContainText('SAP and Oracle');
  });

  test('should navigate to projects page and verify enterprise content', async ({ page }) => {
    await gotoPage(page);
    
    // Navigate to projects
    await Promise.all([
      page.waitForURL(/.*projects/),
      page.getByRole('link', { name: 'View My Work' }).click()
    ]);
    
    for (const { title, tags } of [
      {
        title: 'Enterprise-Scale Architecture Kit',
        tags: ['React', 'TypeScript', 'Flask', 'Tailwind']
      },
      {
        title: 'Realtime Multiplayer Euchre Engine',
        tags: ['Java', 'Spring Boot', 'WebSockets']
      },
      {
        title: 'Automated Data Extraction Pipeline',
        tags: ['Python', 'ETL', 'PyPI']
      },
      {
        title: 'Full-Stack ERP Human Capital API',
        tags: ['Angular', 'Spring Boot', 'REST API']
      },
      {
        title: 'AI Road Condition Classifier',
        tags: ['Python', 'Scikit-Learn', 'ML']
      }
    ]) {
      const card = page.locator('.project-card').filter({ hasText: title });
      await expect(card).toContainText(title);
      await expect(card.locator('.tag')).toContainText(tags);
    }
  });

  test('should navigate to experience page', async ({ page }) => {
    await gotoPage(page);
    await navigateViaNav(page, /.*experience/, 'Experience');
  });

  test('should show 404 on bad path', async ({ page }) => {
    await gotoPage(page, '/garbage-path');
    await expect(page.locator('h1')).toContainText('Page Not Found');
  });

  test('should navigate to individual blog post', async ({ page }) => {
    await gotoPage(page, '/blog');
    await Promise.all([
      page.waitForURL(/.*blog\/why-local-llms-are-the-future/),
      page.getByRole('link', { name: /Why Local LLMs Are The Future/ }).click()
    ]);
    await expect(page.locator('h1')).toContainText('Why Local LLMs Are The Future');
  });

  test('should navigate to blog page via nav', async ({ page }) => {
    await gotoPage(page);
    await navigateViaNav(page, /.*blog/, 'Blog');
    await expect(page.locator('h1')).toContainText('Blog');
  });

  test('should navigate to projects page via nav', async ({ page }) => {
    await gotoPage(page);
    await navigateViaNav(page, /.*projects/, 'Projects');
  });

  test('should show the Pages menu only on mobile viewports', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoPage(page);

    // Inline nav is hidden on mobile; the dropdown trigger is visible
    await expect(page.locator('.toolbar-nav')).toBeHidden();
    await openPagesMenu(page);
    await Promise.all([
      page.waitForURL(/.*experience/),
      page.getByRole('menuitem', { name: 'Experience & Skills' }).click()
    ]);
  });

  test('should have valid resume link in nav', async ({ page }) => {
    await gotoPage(page);
    const resumeLink = page.locator('.toolbar-nav').getByRole('link', { name: 'Resume' });
    await expect(resumeLink).toHaveAttribute('href', '/resume.pdf');
    await expect(resumeLink).toHaveAttribute('target', '_blank');
    await expect(resumeLink).toHaveAttribute('rel', 'noopener');

    const response = await page.request.get('/resume.pdf');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
  });

  test('should have valid contact email link in nav', async ({ page }) => {
    await gotoPage(page);
    const emailLink = page.locator('.toolbar-nav').getByRole('link', { name: 'Contact' });
    await expect(emailLink).toHaveAttribute('href', /mailto:corbishleymichael1@gmail.com/);
  });

  test('should have valid social media links', async ({ page }) => {
    await gotoPage(page);
    const linkedIn = page.locator('.toolbar a[href*="linkedin.com"]');
    const github = page.locator('.toolbar a.github-link');
    await expect(linkedIn).toHaveAttribute('href', /linkedin.com/);
    await expect(github).toHaveAttribute('href', /github.com/);
  });

  test('should navigate home via footer link', async ({ page }) => {
    await gotoPage(page, '/projects');
    await page.locator('.footer-home').click();
    await expect(page).toHaveURL('/');
  });

  test('should display main content container', async ({ page }) => {
    await gotoPage(page);
    await expect(page.locator('.main-container')).toBeVisible();
  });

  test('should default to dark mode and persist after toggle', async ({ page }) => {
    await gotoPage(page);
    // Clear localStorage to test default
    await page.evaluate(() => localStorage.clear());
    // Reload to apply cleared state
    await reloadPage(page);
    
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
    await reloadPage(page);
    
    // Check if persistence holds
    await expect(body).not.toHaveClass(/dark-mode/);
  });

  test('should keep the selected theme while navigating between pages', async ({ page }) => {
    await gotoPage(page);

    const toggle = page.locator('app-app-dark-mode-toggle button');
    await toggle.click({ noWaitAfter: true });

    await expect(page.locator('body')).not.toHaveClass(/dark-mode/);
    await Promise.all([
      page.waitForURL(/.*projects/),
      page.getByRole('link', { name: 'View My Work' }).click()
    ]);
    await expect(page.locator('body')).not.toHaveClass(/dark-mode/);

    await navigateViaNav(page, /.*experience/, 'Experience');
    await expect(page.locator('body')).not.toHaveClass(/dark-mode/);
  });

  test('should let visitors return to the blog list from a blog post', async ({ page }) => {
    await gotoPage(page, '/blog/why-local-llms-are-the-future');

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Why Local LLMs Are The Future');
    await Promise.all([
      page.waitForURL(/.*\/blog$/),
      page.getByRole('link', { name: 'Back to Blog' }).click()
    ]);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Blog');
  });

  test('should show both outbound actions for projects with multiple links', async ({ page }) => {
    await gotoPage(page, '/projects');

    const dataPipelineCard = page.locator('.project-card').filter({
      hasText: 'Automated Data Extraction Pipeline'
    });
    await expect(dataPipelineCard.getByRole('link', { name: 'View on GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/michaelc143/BballRefWebScraper'
    );
    await expect(dataPipelineCard.getByRole('link', { name: 'View on PyPI' })).toHaveAttribute(
      'href',
      'https://pypi.org/project/bballRefWebScraper/'
    );

    const payrollCard = page.locator('.project-card').filter({
      hasText: 'Full-Stack ERP Human Capital API'
    });
    await expect(payrollCard.getByRole('link', { name: 'Frontend on GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/michaelc143/EmployeePayrollFrontend'
    );
    await expect(payrollCard.getByRole('link', { name: 'API on GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/michaelc143/EmployeePayrollApi'
    );
  });

  test('should be responsive on mobile viewports', async ({ page }) => {
    // Set viewport to mobile size
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoPage(page);
    
    // Verify profile pic is visible
    const profilePic = page.locator('.profile-pic');
    await expect(profilePic).toBeVisible();
    
    // Verify header stack (flex-direction column in mobile)
    const headerContainer = page.locator('.header-container');
    await expect(headerContainer).toHaveCSS('flex-direction', 'column');
    
    // Verify CTA links center
    const ctaLinks = page.locator('.cta-links');
    await expect(ctaLinks).toHaveCSS('justify-content', 'center');
  });

  test('should maintain WCAG AA contrast on skill chips in light and dark modes', async ({ page }) => {
    const checkChipContrast = async (mode: 'light' | 'dark') => {
      const results = await page.evaluate(() => {
        const parseRgb = (color: string): [number, number, number] => {
          const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
        };
        const luminance = ([r, g, b]: [number, number, number]) => {
          const lin = (c: number) => {
            const n = c / 255;
            return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
          };
          return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        };
        const ratio = (fg: string, bg: string) => {
          const l1 = luminance(parseRgb(fg));
          const l2 = luminance(parseRgb(bg));
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        };

        return Array.from(document.querySelectorAll('mat-chip')).map(chip => {
          const label = chip.querySelector('.mdc-evolution-chip__text-label') as HTMLElement | null;
          const text = label?.textContent?.trim() ?? '';
          const fg = label ? getComputedStyle(label).color : '';
          const bg = getComputedStyle(chip).backgroundColor;
          return { text, fg, bg, contrast: ratio(fg, bg) };
        });
      });

      expect(results.length).toBeGreaterThan(0);
      for (const chip of results) {
        expect(
          chip.contrast,
          `[${mode}] Skill chip "${chip.text}" failed WCAG AA contrast (fg=${chip.fg}, bg=${chip.bg})`
        ).toBeGreaterThanOrEqual(4.5);
      }
    };

    await gotoPage(page, '/experience');
    // Default theme is dark mode
    await expect(page.locator('body')).toHaveClass(/dark-mode/);
    await checkChipContrast('dark');

    // Toggle to light mode — guards against dark Material prebuilt theme white-on-light leak
    await page.locator('app-app-dark-mode-toggle button').click();
    await expect(page.locator('body')).not.toHaveClass(/dark-mode/);
    await page.waitForTimeout(300);
    await checkChipContrast('light');
  });

  test('should render readable Pages menu items in light mode on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoPage(page);

    // Switch to light mode
    await page.locator('app-app-dark-mode-toggle button').click();
    await expect(page.locator('body')).not.toHaveClass(/dark-mode/);
    await openPagesMenu(page);

    const menuItem = page.getByRole('menuitem', { name: 'Experience & Skills' });
    await expect(menuItem).toBeVisible();

    const contrast = await page.evaluate(() => {
      const parseRgb = (color: string): [number, number, number] => {
        const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
      };
      const luminance = ([r, g, b]: [number, number, number]) => {
        const lin = (c: number) => {
          const n = c / 255;
          return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      };
      const panel = document.querySelector('.mat-mdc-menu-panel') as HTMLElement | null;
      const item = document.querySelector('.mat-mdc-menu-item') as HTMLElement | null;
      if (!panel || !item) return 0;
      const l1 = luminance(parseRgb(getComputedStyle(item).color));
      const l2 = luminance(parseRgb(getComputedStyle(panel).backgroundColor));
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    });

    expect(contrast).toBeGreaterThanOrEqual(4.5);
  });

});
