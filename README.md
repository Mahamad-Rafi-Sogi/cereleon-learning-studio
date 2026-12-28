# Cereleon · AI Engineer Learning Studio

A complete, independent learning companion for a beginner preparing for the **AI Engineer** track of the Cereleon AIQ assessment described in the supplied announcement.

## Open the learning page

**Double-click `Cereleon-Learning.html`.** It is a self-contained HTML page: lessons, styling and application code are included. No installation, server, account, internet connection or API key is needed.

Alternatively, open `index.html` in Chrome, Edge or another modern browser. Keep `styles.css`, `app.js`, `curriculum-foundations.js` and `curriculum-applied.js` alongside it. This is the editable source version.

Use one version consistently. Browsers may give different local HTML files separate storage. Use **My notebook → Export study backup / Import backup** to move your learning record between versions, browsers or computers.

## What is included

- **15 modules, 61 lessons** covering all six assessment dimensions.
- Beginner-friendly explanations, mental models, technical breakdowns, worked examples, common traps and a self-check in every lesson.
- **15 practical labs** with deliverables and review criteria, using synthetic data.
- **60 multiple-choice questions** with explanations and targeted revision links.
- **30 original interview prompts**, spoken sample answers and follow-ups.
- Balanced, randomized 12-question mixed quizzes.
- Concept flashcards with an in-session review-again deck.
- A **45- or 60-minute interview rehearsal** with 12 prompts, local written answers and a transparent self-review rubric.
- A flexible **28-day study plan**, full-library search, bookmarks, notes and lesson completion.
- Light/dark themes, mobile navigation, keyboard support and a print-friendly lesson view.
- Local JSON backup export/import and confirmed data reset.

## Learning path

1. AI & GenAI foundations
2. Inside an LLM
3. Prompt fluency
4. Embeddings & search
5. RAG engineering
6. Agents & workflows
7. Tools & integration
8. Data tooling & automation
9. Evaluation & observability
10. AI platforms & low-code
11. Training, fine-tuning & model selection
12. Security, risk & governance
13. Enterprise architecture
14. Scenario interview workshop
15. Mock assessment & study strategy

Begin with **Start your journey**. Read a lesson, explain the quick-check answer aloud without looking, and write an example in your own words. Mark it complete when the idea makes sense. Finish the module lab and quiz, then rehearse its interview answers without reading the samples.

## What is official — and what is not

The supplied announcement states a **45–60 minute AI-led, proctored voice interview**, a **90/100 passing score**, six dimensions and role-specific baselines. Those statements are attributed to that supplied text; this project has not independently verified internal policies or materials.

This site is **not affiliated with or approved by Coforge or Cereleon**. The curriculum, quizzes, mock prompts, self-review rubric and 28-day schedule are original preparation material, not official exam content. Suggested study-effort percentages are **not official scoring weights**. There is no promise of a pass or a particular score. A completed lesson or quiz does not award a certificate.

Ask your training coordinator for the current Learning Hub, recordings, schedule, permitted resources, proctoring rules and reassessment policy. Vendor documentation links are included for deeper study; external pages need internet access and can change.

## Privacy and limitations

- There are **no analytics, network API calls, remote fonts, microphone requests or audio recordings** in the app.
- The mock is a prompt-and-timer rehearsal. It does **not** transcribe speech, grade answers with AI, or simulate the official proctoring/scoring engine.
- Notes, answers, progress and settings use browser `localStorage`. They are not synced or encrypted by the application. Storage can be blocked or cleared, especially in private windows or for local files.
- **Export a backup regularly.** Backups contain your written notes and mock answers; keep them private. Import replaces the existing record after confirmation.
- Never paste passwords, personal employee data, client documents or confidential information. Labs are intended for synthetic examples.
- Flashcard review queues and unfinished multiple-choice quizzes last only in the open page session. Completed quiz results persist; the most recent mock, its answers and timer state persist.
- All time estimates are flexible. Concepts and labs require more than reading time to master.

## Keyboard and print

- `/`: open library search (when not typing in a field).
- `Esc`: close search or mobile navigation.
- `Tab` / `Shift+Tab`: move through controls.
- `Enter` or `Space`: activate the focused button or flashcard.
- The print button in each lesson opens the browser’s print dialog; choose **Save as PDF** if desired.

## Development and verification

No build is required to run `index.html`. Development dependencies are only for testing:

```sh
npm install
npm test
npm run build:standalone
```

`npm test` checks content structure and reference integrity, then drives the real local-file app with Playwright and an installed Chrome/Edge/Chromium browser. It covers persistence, search, quizzes, flashcards, the mock, backup import/export, mobile layouts, no-network operation and selected WCAG accessibility checks using axe-core. Screenshots and reports are written to `test-results/`.

On another computer, set `BROWSER_PATH` to an installed browser executable if auto-detection does not find one. For example, in Git Bash:

```sh
BROWSER_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe' npm test
```

After changing the source files, run `npm run build:standalone` to refresh `Cereleon-Learning.html`. Do not edit the generated portable file directly.

### Source files

| File | Purpose |
| --- | --- |
| `Cereleon-Learning.html` | Ready-to-open, self-contained portable page |
| `index.html` | Editable app shell |
| `styles.css` | Responsive light/dark design and print styles |
| `app.js` | Navigation, search, learning tools and local storage |
| `curriculum-foundations.js` | Modules 1–7 |
| `curriculum-applied.js` | Modules 8–15 |
| `scripts/build-standalone.cjs` | Rebuilds the portable page |
| `tests/` | Content integrity and real-browser tests |
