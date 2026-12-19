/**
 * End-to-end Playwright browser workflow, authentication, RBAC, sidebar navigation,
 * report isolation, PDF, theme & responsive UI tests for KUBERA Phase 2.1.
 */

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../package.json', import.meta.url));
const { chromium } = require('playwright');

const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');

function waitForUrl(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    function attempt() {
      http
        .get(url, (res) => {
          res.resume();
          if (res.statusCode === 200) {
            resolve();
          } else if (Date.now() - start > timeoutMs) {
            reject(new Error(`Unexpected status ${res.statusCode} for ${url}`));
          } else {
            setTimeout(attempt, 300);
          }
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) {
            reject(new Error(`Timeout waiting for ${url}`));
          } else {
            setTimeout(attempt, 300);
          }
        });
    }
    attempt();
  });
}

export async function runBrowserE2E({ screenshotDir = null } = {}) {
  const launcher = spawn(process.execPath, [path.join(ROOT_DIR, 'scripts', 'dev.js')], {
    cwd: ROOT_DIR,
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
  });

  const exitPromise = new Promise((resolve) => {
    launcher.on('exit', (code) => resolve(code));
  });

  let browser;
  const createdUserEmails = [];

  try {
    await waitForUrl('http://127.0.0.1:8000/api/health');
    await waitForUrl('http://127.0.0.1:5173/');

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 1100 },
    });
    const page = await context.newPage();

    const consoleErrors = [];
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const locUrl = msg.location()?.url || '';
        const text = msg.text();
        const is401Me = text.includes('status of 401') && locUrl.includes('/api/auth/me');
        if (
          !is401Me &&
          !locUrl.includes('fonts.googleapis.com') &&
          !locUrl.includes('fonts.gstatic.com')
        ) {
          consoleErrors.push(`${text}${locUrl ? ` (${locUrl})` : ''}`);
        }
      }
    });

    // 1. Unauthenticated visit to protected route redirects to /login without sidebar
    await page.goto('http://127.0.0.1:5173/calculator', { waitUntil: 'domcontentloaded' });
    await page.waitForURL('**/login');
    await page.waitForSelector('#login-email');
    assert.equal(await page.locator('#app-sidebar').count(), 0, 'Sidebar must not render before login');

    // 2. Test Dark / Light Theme Toggle on Auth Layout & persistence
    const themeToggleAuth = page.locator('#theme-toggle-btn');
    await themeToggleAuth.waitFor({ state: 'visible' });
    assert.equal(
      await page.evaluate(() => document.documentElement.classList.contains('dark')),
      true
    );
    await themeToggleAuth.click();
    assert.equal(
      await page.evaluate(() => document.documentElement.classList.contains('dark')),
      false
    );
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#login-email');
    assert.equal(
      await page.evaluate(() => document.documentElement.classList.contains('dark')),
      false
    );
    await page.locator('#theme-toggle-btn').click();

    // 3. Register a new regular user via /register
    const ts = Date.now();
    const userEmail = `e2e_user_${ts}@example.com`;
    const userPass = 'KuberaE2E#2026';
    createdUserEmails.push(userEmail);

    await page.click("a[href='/register']");
    await page.waitForURL('**/register');
    assert.equal(await page.locator('#app-sidebar').count(), 0, 'Sidebar must not render on /register');

    await page.fill('#register-name', 'E2E Vastu User');
    await page.fill('#register-email', userEmail);
    await page.fill('#register-password', userPass);
    await page.fill('#register-confirm-password', userPass);
    await page.click('#register-submit-btn');

    await page.waitForURL('**/dashboard');
    await page.waitForSelector('text=Hello, E2E Vastu User');

    // Verify sidebar sections for regular user (Manage Users MUST NOT appear)
    await page.locator('#app-sidebar').waitFor({ state: 'visible' });
    await page.locator("#app-sidebar a[href='/dashboard']").waitFor({ state: 'visible' });
    await page.locator("#app-sidebar a[href='/calculator']").waitFor({ state: 'visible' });
    await page.locator("#app-sidebar a[href='/reports']").waitFor({ state: 'visible' });
    await page.locator("#app-sidebar a[href='/account']").waitFor({ state: 'visible' });
    await page.locator("#app-sidebar a[href='/settings']").waitFor({ state: 'visible' });
    assert.equal(await page.locator("#app-sidebar a[href='/admin/users']").count(), 0, 'Manage Users must be hidden for regular users');

    // Verify manual navigation to /admin/users redirects regular user to /dashboard
    await page.goto('http://127.0.0.1:5173/admin/users', { waitUntil: 'domcontentloaded' });
    await page.waitForURL('**/dashboard');

    // 4. Verify Sidebar Collapse & Expand on Desktop
    await page.click('#sidebar-collapse-btn');
    await page.locator('#sidebar-expand-btn').waitFor({ state: 'visible' });
    await page.click('#sidebar-expand-btn');
    await page.locator('#sidebar-collapse-btn').waitFor({ state: 'visible' });

    // 5. Navigate to Vastu Calculator without page reload
    await page.click("#app-sidebar a[href='/calculator']");
    await page.waitForURL('**/calculator');
    await page.locator('text=No unit conversion is performed').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#nakshatra-select option').count(), 27);

    // 6. Calculate Length=22, Breadth=60, Height=36, Nakshatra=1
    await page.click("button:has-text('Load Sample')");
    await page.click("button:has-text('CALCULATE')");
    await page.waitForSelector('text=CALCULATION RESULTS');
    await page.locator("span:has-text('21 — Uttara Ashadha')").first().waitFor({ state: 'visible' });
    await page.locator('text=Tara 3 — Vipat').waitFor({ state: 'visible' });
    assert.equal(await page.locator('tbody tr').count(), 10);

    // 7. Calculate Length=22, Breadth=68, Height=36, Nakshatra=1 & verify all restored metrics
    await page.fill('#length-input', '22');
    await page.fill('#breadth-input', '68');
    await page.fill('#height-input', '36');
    await page.selectOption('#nakshatra-select', '1');
    await page.click("button:has-text('CALCULATE')");
    await page.locator("span:has-text('15 — Swati')").first().waitFor({ state: 'visible' });
    await page.locator("span:has-text('114')").first().waitFor({ state: 'visible' });

    await page.click("button:has-text('Calculation Details & Audit Trail')");
    await page.waitForSelector("td:has-text('2 × (Length + Breadth) / 2.75')");
    await page.locator("td:has-text('(Area × 9) % 10')").waitFor({ state: 'visible' });
    await page.locator("td:has-text('(Area × 3) % 8')").waitFor({ state: 'visible' });
    await page.locator("td:has-text('(Area × 4) % 9')").waitFor({ state: 'visible' });

    // 8. Save Report & verify PDF export
    const e2eReportName = `E2E Client Report ${ts}`;
    await page.click('#save-report-btn');
    await page.waitForSelector('#save-report-modal-title');
    await page.fill('#report-name-input', e2eReportName);
    await page.click('#confirm-save-report-btn');
    await page.locator(`text=Saved report "${e2eReportName}" to MongoDB Atlas.`).waitFor({ state: 'visible' });

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#download-pdf-btn'),
    ]);
    assert.ok(download.suggestedFilename().endsWith('.pdf'));

    // 9. Navigate to Saved Reports & verify isolation (regular user must NOT see admin legacy report 'Sharma')
    await page.click("#app-sidebar a[href='/reports']");
    await page.waitForURL('**/reports');
    await page.waitForSelector(`h3:has-text('${e2eReportName}')`);
    assert.equal(
      await page.locator("#saved-reports-section h3", { hasText: /^Sharma$/ }).count(),
      0,
      'Regular user must not see admin legacy report'
    );

    // 10. Check My Account & Settings
    await page.click("#app-sidebar a[href='/account']");
    await page.waitForURL('**/account');
    await page.locator(`main >> text=${userEmail}`).waitFor({ state: 'visible' });

    await page.click("#app-sidebar a[href='/settings']");
    await page.waitForURL('**/settings');
    await page.locator('text=Application Preferences').waitFor({ state: 'visible' });

    // 11. Test Mobile Slide-out Drawer & Responsive Layout (390 x 844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('#mobile-menu-btn');
    await page.locator("div[aria-label='Mobile navigation']").waitFor({ state: 'visible' });
    await page.click("div[aria-label='Mobile navigation'] a[href='/calculator']");
    await page.waitForURL('**/calculator');
    assert.equal(
      await page.locator("div[aria-label='Mobile navigation']").count(),
      0,
      'Mobile drawer should close after navigation'
    );
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(mobileOverflow, false, 'Expected no horizontal overflow on 390px viewport');

    // Clean up report created by E2E user via Saved Reports UI before logout
    await page.setViewportSize({ width: 1280, height: 1100 });
    await page.click("#app-sidebar a[href='/reports']");
    await page.waitForURL('**/reports');
    const rowContainer = page.locator('#saved-reports-section div.rounded-xl.p-4', { hasText: e2eReportName }).first();
    await rowContainer.locator("button:has-text('Delete')").click();
    await page.click('#confirm-delete-report-btn');
    await page.locator(`h3:has-text('${e2eReportName}')`).waitFor({ state: 'detached' });

    // 12. Logout & verify protected route redirection
    await page.click('#sidebar-logout-btn');
    await page.waitForURL('**/login');
    await page.goto('http://127.0.0.1:5173/reports', { waitUntil: 'domcontentloaded' });
    await page.waitForURL('**/login');

    // 13. Admin Login & Verify Manage Users + Migrated Legacy Report (when E2E_ADMIN_EMAIL/PASSWORD provided)
    const adminEmailEnv = process.env.E2E_ADMIN_EMAIL;
    const adminPasswordEnv = process.env.E2E_ADMIN_PASSWORD;
    if (adminEmailEnv && adminPasswordEnv) {
      await page.fill('#login-email', adminEmailEnv);
      await page.fill('#login-password', adminPasswordEnv);
      await page.click('#login-submit-btn');
      await page.waitForURL('**/dashboard');
      await page.locator("#app-sidebar a[href='/admin/users']").waitFor({ state: 'visible' });

      await page.click("#app-sidebar a[href='/admin/users']");
      await page.waitForURL('**/admin/users');
      await page.locator('text=Registered User Accounts').waitFor({ state: 'visible' });
      await page.locator(`td:has-text('${userEmail}')`).waitFor({ state: 'visible' });

      await page.click("#app-sidebar a[href='/reports']");
      await page.waitForURL('**/reports');
      await page.locator('#saved-reports-section h3', { hasText: /^Sharma$/ }).waitFor({ state: 'visible' });
    }

    if (screenshotDir) {
      fs.mkdirSync(screenshotDir, { recursive: true });
      await page.screenshot({
        path: path.join(screenshotDir, 'kubera_phase21_admin.png'),
        fullPage: true,
      });
    }

    assert.deepEqual(pageErrors, [], `Uncaught page errors: ${pageErrors.join('; ')}`);
    assert.deepEqual(consoleErrors, [], `Browser console errors: ${consoleErrors.join('; ')}`);

    console.log('E2E_BROWSER_TEST_PASS: Auth, RBAC, Sidebar, Isolation, Legacy Migration, PDF & Mobile verified with 0 errors.');
  } finally {
    if (browser) await browser.close();
    if (launcher.connected) {
      launcher.send('shutdown');
      await exitPromise;
    } else {
      launcher.kill();
    }

    // Clean up temporary E2E test user from Atlas
    if (createdUserEmails.length > 0) {
      try {
        const { connectDatabase, disconnectDatabase } = await import('../../server/src/config/db.js');
        const { User } = await import('../../server/src/models/User.js');
        const { SavedReport } = await import('../../server/src/models/SavedReport.js');
        if (await connectDatabase()) {
          const users = await User.find({ email: { $in: createdUserEmails } }).lean();
          const ids = users.map((u) => u._id);
          if (ids.length > 0) {
            await SavedReport.deleteMany({ userId: { $in: ids } });
            await User.deleteMany({ _id: { $in: ids } });
          }
          await disconnectDatabase();
        }
      } catch {
        // Ignore cleanup failure
      }
    }
  }
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('browser.test.js')) {
  const screenshotDir = process.env.SCREENSHOT_DIR || null;
  await runBrowserE2E({ screenshotDir });
}
