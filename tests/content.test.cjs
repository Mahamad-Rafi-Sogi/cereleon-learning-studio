'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const context = vm.createContext({ window: {} });
for (const file of ['curriculum-foundations.js', 'curriculum-applied.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}
const modules = [...context.window.CERELEON_FOUNDATIONS, ...context.window.CERELEON_APPLIED];
assert.equal(modules.length, 15, 'Expected all fifteen modules');
const ids = new Set();
const dimensions = new Set(['foundations', 'prompts', 'data', 'patterns', 'platforms', 'governance']);
let lessonCount = 0, questionCount = 0, interviewCount = 0;
function text(value, label) { assert.equal(typeof value, 'string', label); assert.ok(value.trim().length > 0, label + ' must not be empty'); }
for (const [index, m] of modules.entries()) {
  assert.equal(m.number, index + 1);
  assert.equal(m.id, `m${index + 1}`);
  assert.ok(dimensions.has(m.dimension), m.id + ' dimension');
  for (const key of ['title', 'subtitle', 'summary', 'level']) text(m[key], m.id + '.' + key);
  assert.ok(m.minutes > 0);
  assert.ok(m.outcomes.length >= 3);
  assert.ok(m.lessons.length >= 4, m.id + ' needs at least four lessons');
  for (const l of m.lessons) {
    assert.ok(!ids.has(l.id), 'Duplicate lesson ' + l.id); ids.add(l.id);
    assert.ok(l.id.startsWith(m.id + '-'));
    assert.ok(l.minutes > 0);
    text(l.title, 'Lesson title');
    assert.ok(l.explain.length >= 2, l.id + ' needs real explanation');
    l.explain.forEach(p => text(p, l.id + ' explanation'));
    assert.ok(l.points.length >= 3, l.id + ' key concepts');
    l.points.forEach(p => { text(p.term, l.id + ' term'); text(p.detail, l.id + ' detail'); });
    text(l.analogy, l.id + ' analogy'); text(l.example.title, l.id + ' example title'); text(l.example.body, l.id + ' example');
    text(l.pitfall, l.id + ' pitfall'); text(l.check.question, l.id + ' check'); text(l.check.answer, l.id + ' answer');
    lessonCount++;
  }
  for (const key of ['title', 'objective', 'deliverable']) text(m.lab[key], m.id + '.lab.' + key);
  assert.ok(m.lab.steps.length >= 3); assert.ok(m.lab.rubric.length >= 2);
  assert.ok(m.quiz.length >= 4);
  for (const q of m.quiz) {
    text(q.question, 'Quiz question'); text(q.explanation, 'Explanation');
    assert.equal(q.options.length, 4); assert.equal(new Set(q.options).size, 4);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
    assert.ok(m.lessons.some(l => l.id === q.lessonId), 'Broken quiz lesson reference: ' + q.lessonId);
    questionCount++;
  }
  assert.ok(m.interview.length >= 2);
  m.interview.forEach(q => { for (const key of ['question', 'answer', 'followUp', 'followUpAnswer']) text(q[key], 'Interview ' + key); interviewCount++; });
}
assert.deepEqual(new Set(modules.map(m => m.dimension)), dimensions);
const wordCount = JSON.stringify(modules).split(/\s+/).length;
assert.ok(wordCount > 15000, 'Expected substantive curriculum, not placeholder summaries');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const file of [...html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css))"/g)].map(m => m[1])) assert.ok(fs.existsSync(path.join(root, file)), 'Missing linked file ' + file);
assert.ok(!/https?:\/\/[^\s"']+\.(?:js|css)/.test(html), 'Runtime must not need a CDN');
console.log(`PASS: ${modules.length} modules, ${lessonCount} lessons, ${questionCount} quiz questions, ${interviewCount} interview prompts, 15 labs, ~${wordCount.toLocaleString()} content words.`);
