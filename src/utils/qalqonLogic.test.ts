import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { QUESTION_BANK, BANK_COUNTS } from '../data/questionBank';
import { ALL_24_SUBJECTS } from '../data/subjects';
import { ENC_ENTRIES, MILITARY_GLOSSARY } from '../data/seed';
import { normalizeUzSearch, toNewUzbekAlphabet, TRANSLATIONS } from '../data/i18n';
import {
  buildDailyChallenge10,
  buildDiagnostic20,
  buildNumberedTicket50,
  buildShuffledExam100,
  calculateExamScore,
  calculateMilitaryBonus50,
  canAddAdmin,
  computeDashboardStats,
  getAvailableTicketCount,
  getNextSrsInterval,
  isOfficerRank,
  resolveActualRole,
  validateQuestionForPublish,
} from './qalqonLogic';

describe('QALQON 5,000 Unique Bank, Official Simulation & Prompts 0–12 Suite', () => {
  it('contains exact 5,000 questions across all 5 sections and 24 subjects with ZERO duplicates', () => {
    assert.equal(QUESTION_BANK.length, 5000);
    assert.equal(BANK_COUNTS.COMBAT, 2000);
    assert.equal(BANK_COUNTS.SPIRITUAL, 1000);
    assert.equal(BANK_COUNTS.LOGIC, 1000);
    assert.equal(BANK_COUNTS.MATH, 500);
    assert.equal(BANK_COUNTS.PHYSICS, 500);
    assert.equal(ALL_24_SUBJECTS.length, 24);

    const seen = new Set<string>();
    const topics = new Set<string>();
    for (const q of QUESTION_BANK) {
      const k = normalizeUzSearch(q.text).replace(/[^a-z0-9\u0400-\u04ff]/g, '');
      assert.ok(!seen.has(k), `Duplicate detected: ${q.id} -> ${q.text}`);
      seen.add(k);
      topics.add(q.topic);
      assert.equal(q.options.length, 4, `Expected 4 options on ${q.id}`);
      const matches = q.options.filter((o) => o === q.answer);
      assert.equal(matches.length, 1, `Expected exactly 1 matching option on ${q.id}`);
      assert.ok(q.source && q.source.trim().length > 0, `Missing source on ${q.id}`);
    }
    assert.equal(topics.size, 24);
  });

  it('partitions ALL 5,000 questions into 100 sequential 50-question tickets with zero overlap', () => {
    const usedIds = new Set<string>();
    for (let t = 1; t <= 100; t++) {
      const ticket = buildNumberedTicket50(QUESTION_BANK, t, 'full50', 1);
      assert.equal(ticket.length, 50, `Ticket #${t} must have 50 questions`);
      for (const q of ticket) {
        assert.ok(!usedIds.has(q.id), `Question ${q.id} reused across tickets`);
        usedIds.add(q.id);
      }
      const sectionWeights: Record<string, number> = { COMBAT: 0, SPIRITUAL: 1, LOGIC: 2, MATH: 3, PHYSICS: 4 };
      for (let i = 1; i < ticket.length; i++) {
        assert.ok(
          sectionWeights[ticket[i].section] >= sectionWeights[ticket[i - 1].section],
          `Ticket #${t} is not sequentially ordered by section`,
        );
      }
    }
    assert.equal(usedIds.size, 5000);
    assert.equal(getAvailableTicketCount(QUESTION_BANK), 100);
    assert.equal(buildNumberedTicket50(QUESTION_BANK, 0).length, 0);
    assert.equal(buildNumberedTicket50(QUESTION_BANK, 101).length, 0);
    assert.equal(getAvailableTicketCount(QUESTION_BANK.slice(0, 10)), 0);
    assert.equal(buildNumberedTicket50(QUESTION_BANK.slice(0, 10), 1).length, 0);
  });

  it('splits a 50-question ticket cleanly into two 25-question halves', () => {
    const full = buildNumberedTicket50(QUESTION_BANK, 12, 'full50', 1);
    const p1 = buildNumberedTicket50(QUESTION_BANK, 12, 'split25', 1);
    const p2 = buildNumberedTicket50(QUESTION_BANK, 12, 'split25', 2);
    assert.equal(p1.length, 25);
    assert.equal(p2.length, 25);
    assert.deepEqual([...p1, ...p2].map((q) => q.id), full.map((q) => q.id));
  });

  it('builds exact 40/20/10/10/20 official 100-question simulation with shuffled intact answers', () => {
    const exam = buildShuffledExam100(QUESTION_BANK);
    assert.equal(exam.length, 100);
    const ids = new Set(exam.map((q) => q.id));
    assert.equal(ids.size, 100);

    const counts: Record<string, number> = { COMBAT: 0, SPIRITUAL: 0, MATH: 0, PHYSICS: 0, LOGIC: 0 };
    for (const q of exam) {
      counts[q.section] = (counts[q.section] ?? 0) + 1;
      assert.equal(q.options.filter((o) => o === q.answer).length, 1);
    }
    assert.deepEqual(counts, { COMBAT: 40, SPIRITUAL: 20, MATH: 10, PHYSICS: 10, LOGIC: 20 });

    const perfectAnswers: Record<number, string> = {};
    exam.forEach((q, idx) => {
      perfectAnswers[idx] = q.answer;
    });
    const score = calculateExamScore(exam, perfectAnswers);
    assert.equal(score.correct, 100);
    assert.equal(score.rawBall, 110);
    assert.deepEqual(score.ballBySection, {
      COMBAT: 48,
      SPIRITUAL: 22,
      LOGIC: 20,
      MATH: 10,
      PHYSICS: 10,
    });
    assert.equal(score.weightedScore, 110);
    assert.equal(score.maxWeightedScore, 110);
    assert.ok(score.weightedScore <= 110);
    assert.equal(calculateMilitaryBonus50(110), 55);
    assert.equal(calculateMilitaryBonus50(150), 55);
  });

  it('builds proportional 20-question diagnostic (8/4/2/2/4) and deterministic daily 10-question challenge', () => {
    const diag = buildDiagnostic20(QUESTION_BANK);
    assert.equal(diag.length, 20);
    const counts: Record<string, number> = { COMBAT: 0, SPIRITUAL: 0, MATH: 0, PHYSICS: 0, LOGIC: 0 };
    for (const q of diag) counts[q.section] += 1;
    assert.deepEqual(counts, { COMBAT: 8, SPIRITUAL: 4, MATH: 2, PHYSICS: 2, LOGIC: 4 });

    const d1 = buildDailyChallenge10(QUESTION_BANK, '2026-12-25');
    const d2 = buildDailyChallenge10(QUESTION_BANK, '2026-12-25');
    assert.equal(d1.length, 10);
    assert.deepEqual(d1.map((q) => q.id), d2.map((q) => q.id));
  });

  it('enforces SRS intervals (1 -> 3 -> 7 -> 14 -> 30) and question publish validation rules', () => {
    assert.equal(getNextSrsInterval(1, true), 3);
    assert.equal(getNextSrsInterval(3, true), 7);
    assert.equal(getNextSrsInterval(7, true), 14);
    assert.equal(getNextSrsInterval(14, true), 30);
    assert.equal(getNextSrsInterval(30, true), 30);
    assert.equal(getNextSrsInterval(14, false), 1);

    const badQ = {
      ...QUESTION_BANK[0],
      source: '',
      explanation: '',
      options: ['A', 'A', 'B', 'C'],
      answer: 'Z',
    };
    const res = validateQuestionForPublish(badQ);
    assert.equal(res.ok, false);
    assert.ok(res.errors.length >= 3);
    assert.equal(validateQuestionForPublish(QUESTION_BANK[0]).ok, true);
  });

  it('enforces max 2 Admins and strictly junior officer (Leytenant+) rank eligibility', () => {
    assert.equal(canAddAdmin([]), true);
    assert.equal(canAddAdmin([{ email: 'a@b.c', name: 'A', role: 'ADMIN' }]), true);
    assert.equal(
      canAddAdmin([
        { email: 'a@b.c', name: 'A', role: 'ADMIN' },
        { email: 'd@e.f', name: 'D', role: 'ADMIN' },
      ]),
      false,
    );

    assert.equal(isOfficerRank('Oddiy askar'), false);
    assert.equal(isOfficerRank('Katta serjant'), false);
    assert.equal(isOfficerRank('Leytenant'), true);
    assert.equal(isOfficerRank('Kapitan'), true);
    assert.equal(isOfficerRank('General-mayor'), true);

    assert.equal(resolveActualRole('botguest656@gmail.com', []), 'OWNER');
    assert.equal(resolveActualRole('other@example.com', []), 'GUEST');
  });

  it('computes 24-subject radarData, latestExam, and time-distribution cleanly for DashboardView', () => {
    const stats = computeDashboardStats([
      {
        date: '2026-12-25T10:00:00Z',
        mode: 'Imtihon 100',
        score: 80,
        total: 100,
        pct: 80,
        durationSec: 2000,
        avgSecPerQ: 20,
        sectionTime: { COMBAT: 800, SPIRITUAL: 400, LOGIC: 420, MATH: 180, PHYSICS: 200 },
        sections: {
          COMBAT: { c: 34, t: 40 },
          SPIRITUAL: { c: 16, t: 20 },
          LOGIC: { c: 15, t: 20 },
          MATH: { c: 8, t: 10 },
          PHYSICS: { c: 7, t: 10 },
        },
        topics: { 'Qurol-yarogʼ TTX': { c: 9, t: 10 } },
      },
    ]);
    assert.equal(stats.radarData.length, 24);
    const ttx = stats.radarData.find((d) => d.fullName === 'Qurol-yarogʼ TTX');
    assert.equal(ttx?.score, 90);
    assert.equal(stats.avgPct, 80);
    assert.equal(stats.latestExam?.score, 80);
    assert.equal(stats.totalDurationSec, 2000);
    assert.equal(stats.avgSecPerQ, 20);
    assert.equal(stats.fastestSection?.key, 'MATH');
    assert.equal(stats.slowestSection?.key, 'LOGIC');
  });

  it('ships rich 3D Encyclopedia entries with 100% unique subject-matched renders and 150+ glossary terms', () => {
    assert.ok(ENC_ENTRIES.length >= 10);
    const imgs = new Set(ENC_ENTRIES.map((e) => e.image).filter(Boolean));
    assert.equal(imgs.size, ENC_ENTRIES.length, 'Every Encyclopedia entry must use its own unique 3D render');
    assert.ok(MILITARY_GLOSSARY.length >= 150);
  });

  it('converts Uzbek Latin UI text to strict New Uzbek Latin (oʻ, gʻ, ʼ, sh, ch) without Turkish letters and cross-matches old/new search', () => {
    assert.equal(
      toNewUzbekAlphabet("Bosh sahifa · O'quv vositalari · To'g'ri · Chiqish · Ma'naviy"),
      'Bosh sahifa · Oʻquv vositalari · Toʻgʻri · Chiqish · Maʼnaviy',
    );
    assert.equal(
      toNewUzbekAlphabet('Boş sahifa · Öquv vositalari · Töğri · Çiqiş · İmtihon'),
      'Bosh sahifa · Oʻquv vositalari · Toʻgʻri · Chiqish · Imtihon',
    );
    assert.equal(
      toNewUzbekAlphabet('nullname385 admin0127 botguest656@gmail.com'),
      'nullname385 admin0127 botguest656@gmail.com',
    );
    assert.equal(normalizeUzSearch('otish tayyorgarligi'), normalizeUzSearch('otiş tayyorgarligi'));
    assert.equal(normalizeUzSearch("to'g'ri"), normalizeUzSearch('töğri'));
    assert.equal(normalizeUzSearch('boshqaruv'), normalizeUzSearch('boşqaruv'));
    assert.equal(normalizeUzSearch('chizma'), normalizeUzSearch('çizma'));
    assert.ok(!/[şçöğışŞÇÖĞİ]/.test(TRANSLATIONS['uz-latn'].navHome));
    assert.ok(TRANSLATIONS['uz-latn'].navHome.includes('sh'));
    assert.ok(TRANSLATIONS['uz-latn'].navStudy.includes('Oʻ'));
  });
});
