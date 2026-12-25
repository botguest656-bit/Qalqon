import assert from 'node:assert/strict';
import test from 'node:test';
import { getCanonical10kQuestions, SECTION_COUNTS_10K } from '../data/questionBank.ts';
import { ALL_TOPICS, createInitialState } from '../data/seed.ts';
import {
  buildNumberedTicket100,
  computeDashboardStats,
  computeExamResults,
  formatTime,
  matchVoiceAnswer,
} from './qalqonLogic.ts';

test('Exactly 24 subjects exist (19 combat + Qurol-yarogʼ TTX + Spiritual + Logic + Math + Physics)', () => {
  assert.equal(ALL_TOPICS.length, 24);
  const combat = ALL_TOPICS.filter((t) => t.section === 'COMBAT');
  assert.equal(combat.length, 20);
  assert.ok(combat.some((t) => t.id === 'Qurol-yarogʼ TTX'));
  assert.equal(ALL_TOPICS.filter((t) => t.section === 'SPIRITUAL').length, 1);
  assert.equal(ALL_TOPICS.filter((t) => t.section === 'LOGIC').length, 1);
  assert.equal(ALL_TOPICS.filter((t) => t.section === 'MATH').length, 1);
  assert.equal(ALL_TOPICS.filter((t) => t.section === 'PHYSICS').length, 1);
});

test('Canonical question bank has EXACTLY 10,000 strictly unique single-fact approved questions', () => {
  const bank = getCanonical10kQuestions();
  assert.equal(bank.length, 10000);

  const uniqueTexts = new Set(bank.map((q) => q.text));
  assert.equal(uniqueTexts.size, 10000, 'Every question text must be strictly unique');

  const uniqueIds = new Set(bank.map((q) => q.id));
  assert.equal(uniqueIds.size, 10000, 'Every question ID must be unique');

  assert.equal(bank.filter((q) => q.section === 'COMBAT').length, SECTION_COUNTS_10K.COMBAT);
  assert.equal(bank.filter((q) => q.section === 'SPIRITUAL').length, SECTION_COUNTS_10K.SPIRITUAL);
  assert.equal(bank.filter((q) => q.section === 'LOGIC').length, SECTION_COUNTS_10K.LOGIC);
  assert.equal(bank.filter((q) => q.section === 'MATH').length, SECTION_COUNTS_10K.MATH);
  assert.equal(bank.filter((q) => q.section === 'PHYSICS').length, SECTION_COUNTS_10K.PHYSICS);

  // Verify every question has 4 options and answer is included in options
  for (const q of bank) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.answer), `Answer missing from options for ${q.id}`);
  }
});

test('100 tickets × 100 questions cover all 10,000 items with ZERO overlap', () => {
  const bank = getCanonical10kQuestions();
  const seen = new Set<string>();
  for (let t = 1; t <= 100; t++) {
    const ticket = buildNumberedTicket100(bank, t, 'full100', 1);
    assert.equal(ticket.length, 100);
    // Strict proportions per ticket
    assert.equal(ticket.filter((q) => q.section === 'COMBAT').length, 40);
    assert.equal(ticket.filter((q) => q.section === 'SPIRITUAL').length, 20);
    assert.equal(ticket.filter((q) => q.section === 'LOGIC').length, 20);
    assert.equal(ticket.filter((q) => q.section === 'MATH').length, 10);
    assert.equal(ticket.filter((q) => q.section === 'PHYSICS').length, 10);

    for (const q of ticket) {
      assert.ok(!seen.has(q.id), `Duplicate question ${q.id} found in ticket ${t}`);
      seen.add(q.id);
    }
  }
  assert.equal(seen.size, 10000);
});

test('Ticket splitting works cleanly for 2×50 and 4×25 modes', () => {
  const bank = getCanonical10kQuestions();
  const full = buildNumberedTicket100(bank, 5, 'full100', 1);
  const p50_1 = buildNumberedTicket100(bank, 5, 'split50', 1);
  const p50_2 = buildNumberedTicket100(bank, 5, 'split50', 2);
  assert.equal(p50_1.length, 50);
  assert.equal(p50_2.length, 50);
  assert.deepEqual([...p50_1, ...p50_2].map((q) => q.id), full.map((q) => q.id));

  const q25Parts = [1, 2, 3, 4].map((p) => buildNumberedTicket100(bank, 5, 'split25', p));
  assert.ok(q25Parts.every((arr) => arr.length === 25));
  assert.deepEqual(q25Parts.flat().map((q) => q.id), full.map((q) => q.id));
});

test('Default admin list starts strictly empty', () => {
  const state = createInitialState();
  assert.equal(state.admins.length, 0);
});

test('Dashboard stats build trendData and barData for Recharts', () => {
  const state = createInitialState();
  const stats = computeDashboardStats(state.history);
  assert.equal(stats.trendData.length, state.history.length);
  assert.equal(stats.barData.length, 5);
  assert.ok(stats.avgPct > 0);
});

test('Voice matcher recognizes letters, numbers, and option text', () => {
  const opts = ['5,45 mm', '7,62 mm', '9 mm', '12,7 mm'];
  assert.equal(matchVoiceAnswer('A', opts), '5,45 mm');
  assert.equal(matchVoiceAnswer('ikki', opts), '7,62 mm');
  assert.equal(matchVoiceAnswer('9 mm', opts), '9 mm');
  assert.equal(matchVoiceAnswer('unknown phrase', opts), null);
});

test('computeExamResults and formatTime behave accurately', () => {
  const bank = getCanonical10kQuestions();
  const sample = bank.slice(0, 4);
  const res = computeExamResults(sample, {
    0: sample[0].answer,
    1: sample[1].answer,
    2: sample[2].answer,
    3: 'wrong',
  });
  assert.equal(res.correct, 3);
  assert.equal(res.pct, 75);
  assert.equal(res.passed, true);
  assert.equal(formatTime(65), '01:05');
});
