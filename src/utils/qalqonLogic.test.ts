import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { QUESTION_BANK, BANK_COUNTS } from '../data/questionBank';
import { ALL_24_SUBJECTS } from '../data/subjects';
import { ENC_ENTRIES, MILITARY_GLOSSARY } from '../data/seed';
import { toNewUzbekAlphabet, TRANSLATIONS } from '../data/i18n';
import {
  buildNumberedTicket50,
  buildShuffledExam100,
  canAddAdmin,
  computeDashboardStats,
  isOfficerRank,
  resolveActualRole,
} from './qalqonLogic';

describe('QALQON 5,000 Unique Bank & 100×50 Ticket Suite', () => {
  it('contains exact 5,000 questions across all 5 sections and 24 subjects with ZERO duplicates', () => {
    assert.equal(QUESTION_BANK.length, 5000);
    assert.equal(BANK_COUNTS.COMBAT, 2000);
    assert.equal(BANK_COUNTS.SPIRITUAL, 1000);
    assert.equal(BANK_COUNTS.LOGIC, 1000);
    assert.equal(BANK_COUNTS.MATH, 500);
    assert.equal(BANK_COUNTS.PHYSICS, 500);
    assert.equal(ALL_24_SUBJECTS.length, 24);

    const norm = (s: string) =>
      s
        .toLowerCase()
        .replace(/ç/g, 'ch')
        .replace(/ş/g, 'sh')
        .replace(/ö/g, 'o')
        .replace(/ğ/g, 'g')
        .replace(/[^a-z0-9\u0400-\u04ff]/g, '');
    const seen = new Set<string>();
    const topics = new Set<string>();
    for (const q of QUESTION_BANK) {
      const k = norm(q.text);
      assert.ok(!seen.has(k), `Duplicate detected: ${q.id} -> ${q.text}`);
      seen.add(k);
      topics.add(q.topic);
      assert.ok(q.options.includes(q.answer), `Answer missing from options on ${q.id}`);
      assert.equal(q.options.length, 4, `Expected 4 options on ${q.id}`);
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
      // Verify sequential section ordering inside every ticket
      const sectionWeights: Record<string, number> = { COMBAT: 0, SPIRITUAL: 1, LOGIC: 2, MATH: 3, PHYSICS: 4 };
      for (let i = 1; i < ticket.length; i++) {
        assert.ok(
          sectionWeights[ticket[i].section] >= sectionWeights[ticket[i - 1].section],
          `Ticket #${t} is not sequentially ordered by section`,
        );
      }
    }
    assert.equal(usedIds.size, 5000);
  });

  it('splits a 50-question ticket cleanly into two 25-question halves', () => {
    const full = buildNumberedTicket50(QUESTION_BANK, 12, 'full50', 1);
    const p1 = buildNumberedTicket50(QUESTION_BANK, 12, 'split25', 1);
    const p2 = buildNumberedTicket50(QUESTION_BANK, 12, 'split25', 2);
    assert.equal(p1.length, 25);
    assert.equal(p2.length, 25);
    assert.deepEqual([...p1, ...p2].map((q) => q.id), full.map((q) => q.id));
  });

  it('builds a randomly shuffled 100-question exam with unique items and intact answers', () => {
    const exam = buildShuffledExam100(QUESTION_BANK);
    assert.equal(exam.length, 100);
    const ids = new Set(exam.map((q) => q.id));
    assert.equal(ids.size, 100);
    for (const q of exam) {
      assert.ok(q.options.includes(q.answer));
    }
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

  it('ships rich 3D Encyclopedia entries with 100% unique subject-matched renders and 60+ glossary terms', () => {
    assert.ok(ENC_ENTRIES.length >= 10);
    const imgs = new Set(ENC_ENTRIES.map((e) => e.image).filter(Boolean));
    assert.equal(imgs.size, ENC_ENTRIES.length, 'Every Encyclopedia entry must use its own unique 3D render');
    assert.ok(MILITARY_GLOSSARY.length >= 60);
  });

  it('converts Uzbek Latin UI text to the new alphabet (ō, ğ, ş, ç) while protecting logins and emails', () => {
    assert.equal(
      toNewUzbekAlphabet('Bosh sahifa · O‘quv vositalari · To‘g‘ri · Chiqish'),
      'Boş sahifa · Ōquv vositalari · Tōğri · Çiqiş',
    );
    assert.equal(
      toNewUzbekAlphabet('nullname385 admin0127 botguest656@gmail.com'),
      'nullname385 admin0127 botguest656@gmail.com',
    );
    assert.ok(TRANSLATIONS['uz-latn'].navHome.includes('ş'));
    assert.ok(TRANSLATIONS['uz-latn'].navStudy.includes('Ō'));
  });
});
