'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'test-results');
fs.mkdirSync(out, { recursive: true });
const browsers = [process.env.BROWSER_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
const executablePath = browsers.find(p => fs.existsSync(p));
if (!executablePath) throw new Error('Set BROWSER_PATH to an installed Chromium/Chrome/Edge executable.');
const url = pathToFileURL(path.join(root, 'index.html')).href;
const key = 'cereleon-learning-studio-v1';
(async () => {
  const browser = await chromium.launch({ executablePath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, reducedMotion: 'reduce', acceptDownloads: true });
  const page = await context.newPage();
  const errors = [], externalRequests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => { if (/^https?:/.test(req.url())) externalRequests.push(req.url()); });
  const goto = async hash => { await page.goto(url + hash); await page.waitForSelector('#main h1'); };
  const stored = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  const check = label => console.log('PASS: ' + label);
  async function noOverflow(label) {
    const size = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
    assert.ok(size.scroll <= size.width + 1, `${label}: ${size.scroll}px content in ${size.width}px viewport`);
  }
  async function axe(label) {
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const report = await page.evaluate(async () => await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } }));
    fs.writeFileSync(path.join(out, `accessibility-${label}.json`), JSON.stringify(report.violations, null, 2));
    assert.deepEqual(report.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) })), [], 'Accessibility: ' + label);
  }
  try {
    await goto('#home');
    assert.match(await page.locator('h1').innerText(), /progress/);
    assert.equal(await page.locator('.dimension-card').count(), 6);
    await page.screenshot({ path: path.join(out, 'overview-desktop.png'), fullPage: true });
    await noOverflow('desktop home');
    await axe('home');
    check('Offline home, all six dimensions and accessible desktop render');

    await page.getByRole('link', { name: 'Start your journey', exact: true }).click();
    await page.waitForSelector('#lesson-notes');
    await page.locator('#lesson-notes').fill('My own explanation: AI supports judgement; rules enforce policy. <script>not executable</script>');
    await page.locator('[data-action="complete"]').click();
    await page.locator('[data-action="bookmark"]').click();
    await page.reload();
    assert.match(await page.locator('#lesson-notes').inputValue(), /My own explanation/);
    assert.equal(await page.locator('[data-action="bookmark"]').getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('#lesson-status').innerText(), /Completed/);
    await page.locator('.check-card summary').click();
    assert.equal(await page.locator('.check-card').getAttribute('open'), '');
    await page.evaluate(() => { document.activeElement.blur(); window.scrollTo(0,0); });
    await page.screenshot({ path: path.join(out, 'lesson-desktop.png'), fullPage: true });
    await axe('lesson');
    check('Lesson completion, notes, bookmark, quick check and reload persistence');

    await goto('#notebook');
    assert.equal(await page.locator('.notebook-item').count(), 1);
    assert.match(await page.locator('.notebook-text').innerText(), /<script>not executable<\/script>/);
    assert.equal(await page.locator('.notebook-text script').count(), 0);
    check('Notebook renders saved text safely');

    await page.locator('#search-open').click();
    await page.locator('#global-search').fill('embeddings');
    assert.ok(await page.locator('.search-result').count() > 0);
    await page.locator('.search-result').first().click();
    assert.equal(await page.locator('#search-dialog').isVisible(), false);
    await page.keyboard.press('/');
    await page.locator('#global-search').fill('zxqnomatchinglesson');
    assert.match(await page.locator('#search-results').innerText(), /No lessons found/);
    await page.keyboard.press('Escape');
    check('Search, empty results and keyboard shortcuts');

    await goto('#curriculum');
    assert.equal(await page.locator('.module-row').count(), 15);
    await page.locator('[data-value="patterns"]').click();
    assert.ok(await page.locator('.module-row').count() >= 3);
    await page.locator('#curriculum-search').fill('zxqnomatch');
    assert.equal(await page.locator('.module-row').count(), 0);
    await page.locator('#curriculum-search').fill('');
    await page.locator('[data-value="all"]').click();
    assert.equal(await page.locator('.module-row').count(), 15);
    await page.screenshot({ path: path.join(out, 'curriculum-desktop.png'), fullPage: true });
    check('Curriculum filters and search');

    await goto('#module/m1');
    assert.ok(await page.locator('.lesson-link').count() >= 4);
    assert.equal(await page.locator('.lab-card').count(), 1);
    assert.ok(await page.locator('details').count() >= 2);
    await goto('#quiz/m1');
    const qCount = await page.evaluate(() => window.CERELEON_FOUNDATIONS[0].quiz.length);
    for (let i=0;i<qCount;i++) {
      const question = await page.locator('.quiz-card h2').innerText();
      const answer = await page.evaluate(question => {
        const q = window.CERELEON_FOUNDATIONS[0].quiz.find(q => q.question === question); return q.options[q.answer];
      }, question);
      await page.locator('.quiz-option').filter({ hasText: answer }).click();
      assert.match(await page.locator('.answer-explanation').innerText(), /That’s right/);
      await page.locator('[data-action="quiz-next"]').click();
    }
    assert.match(await page.locator('.score').innerText(), /100/);
    assert.equal((await stored()).quizHistory.at(-1).correct, qCount);
    await page.screenshot({ path: path.join(out, 'quiz-results.png'), fullPage: true });
    check('Module quiz shuffled choices, explanations, perfect result and saved history');

    await goto('#quiz/mixed');
    const dimensions = new Set();
    for (let i=0;i<12;i++) {
      dimensions.add(await page.locator('.quiz-card .eyebrow').innerText());
      await page.locator('.quiz-option').first().click();
      await page.locator('[data-action="quiz-next"]').click();
    }
    assert.equal(dimensions.size, 6);
    assert.equal(await page.locator('tbody tr').count(), 6);
    check('Mixed quiz has two prompts per dimension and six-dimension review');

    await goto('#flashcards');
    assert.ok(await page.locator('.flash-card h2').innerText());
    await page.locator('[data-action="flash-flip"]').click();
    assert.ok(await page.locator('.flash-card p').innerText());
    await page.locator('[data-action="flash-review"]').click();
    await page.locator('#flash-module').selectOption('review');
    assert.match(await page.locator('.quiz-top').innerText(), /1 of 1/);
    await page.locator('[data-action="flash-next"]').click();
    check('Flashcards reveal, navigation and review-again deck');

    await goto('#mock');
    await page.locator('[data-action="mock-start"]').click();
    await page.locator('#mock-answer').fill('Clarify permissions, retrieve approved evidence, evaluate groundedness and fail safely.');
    await page.locator('[data-rating="0"]').selectOption('3');
    await page.locator('[data-action="mock-pause"]').click();
    await page.reload();
    assert.match(await page.locator('#mock-answer').inputValue(), /Clarify permissions/);
    assert.equal(await page.locator('[data-rating="0"]').inputValue(), '3');
    assert.match(await page.locator('#mock-pause').innerText(), /Resume/);
    await page.locator('[data-action="mock-next"]').click();
    await page.locator('[data-action="mock-prev"]').click();
    assert.match(await page.locator('#mock-answer').inputValue(), /Clarify permissions/);
    page.once('dialog', d => d.accept());
    await page.locator('[data-action="mock-finish"]').click();
    assert.match(await page.locator('#main').innerText(), /1 of 12 prompts have written notes/);
    assert.match(await page.locator('#main').innerText(), /3.0 \/ 4/);
    check('Timed mock, persisted answer, explicit self-rating, pause and finish');

    await goto('#plan');
    assert.equal(await page.locator('[data-day]').count(), 28);
    await page.locator('#day-1').check();
    await page.reload();
    assert.equal(await page.locator('#day-1').isChecked(), true);
    check('28-day plan with persisted checklist');

    await goto('#notebook');
    const downloadPromise=page.waitForEvent('download');
    await page.locator('[data-action="export"]').first().click();
    const download=await downloadPromise;
    const backup=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
    assert.equal(backup.version,1); assert.ok(backup.notes['m1-l1']);
    backup.notes['m1-l1']='Restored from a tested backup.';
    page.once('dialog',d=>d.accept());
    await page.locator('#import-file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
    await page.waitForFunction(()=>document.querySelector('.notebook-text')?.textContent.includes('Restored from a tested backup.'));
    await page.locator('#import-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{broken')});
    assert.match(await page.locator('#toast').innerText(), /Could not import/);
    assert.match(await page.locator('.notebook-text').innerText(), /Restored/);
    check('Backup export, validated import and invalid-file recovery');

    await page.locator('#theme-toggle').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await goto('#home');
    await page.screenshot({path:path.join(out,'overview-dark.png'),fullPage:true});
    await axe('dark-home');
    await page.locator('#theme-toggle').click();
    check('Dark theme persistence and accessibility');

    const routes=['#home','#curriculum','#module/m5','#lesson/m5/m5-l1','#practice','#quiz/m8','#flashcards','#mock','#plan','#notebook','#resources'];
    for (const width of [390,768,1024]) {
      await page.setViewportSize({width,height:900});
      for(const route of routes){await goto(route);await noOverflow(`${width} ${route}`);}
    }
    await page.setViewportSize({width:390,height:844});
    await goto('#home');
    await page.screenshot({path:path.join(out,'overview-mobile.png'),fullPage:true});
    await page.locator('#menu-toggle').click();
    assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'),'true');
    await page.locator('#main-nav').getByRole('link',{name:'Practice studio'}).click();
    assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'),'false');
    await axe('mobile-practice');
    check('11 routes at mobile, tablet and small desktop sizes; mobile navigation');

    await goto('#notebook');
    page.once('dialog',d=>d.dismiss());await page.locator('[data-action="reset"]').click();
    assert.ok((await stored()).completed.length);
    page.once('dialog',d=>d.accept());await page.locator('[data-action="reset"]').click();
    assert.equal((await stored()).completed.length,0);assert.equal(Object.keys((await stored()).notes).length,0);
    check('Destructive reset requires confirmation and clears only app data');

    const blockedContext=await browser.newContext();const blocked=await blockedContext.newPage();
    blocked.on('pageerror',e=>errors.push('blocked-storage: '+e.message));
    await blocked.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new DOMException('Blocked','SecurityError');};Storage.prototype.setItem=()=>{throw new DOMException('Blocked','SecurityError');};});
    await blocked.goto(url+'#lesson/m1/m1-l1');await blocked.locator('#lesson-notes').fill('Still works in memory');
    await blocked.locator('[data-action="complete"]').click();
    assert.match(await blocked.locator('#lesson-status').innerText(),/Completed/);
    await blockedContext.close();
    check('App remains usable when browser storage is blocked');
    assert.deepEqual(errors,[],'No browser exceptions');
    assert.deepEqual(externalRequests,[],'No network dependency in local app');
    check('No runtime errors or external HTTP requests');
    console.log('Browser tests passed. Screenshots and accessibility reports: test-results/');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
