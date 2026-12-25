import type {
  AppState,
  EncyclopediaEntry,
  Question,
  ReconciliationRow,
  SectionKey,
  TicketFormat,
} from '../types/qalqon';
import { ALL_24_SUBJECTS } from './subjects';

export const STORAGE_KEY = 'qalqon_artifact_state_v2';

export const OWNER_EMAIL = 'botguest656@gmail.com';

export const SECTION_ORDER: SectionKey[] = [
  'COMBAT',
  'SPIRITUAL',
  'LOGIC',
  'MATH',
  'PHYSICS',
];

export const SECTIONS: Record<SectionKey, { label: string; color: string }> = {
  COMBAT: { label: 'Jangovar tayyorgarlik', color: '#65A377' },
  SPIRITUAL: { label: 'Maʼnaviy-maʼrifiy', color: '#E8C56E' },
  LOGIC: { label: 'Mantiqiy savollar', color: '#60A5FA' },
  MATH: { label: 'Matematika', color: '#A78BFA' },
  PHYSICS: { label: 'Fizika', color: '#38BDF8' },
};

export const BLUEPRINTS: Record<TicketFormat, Record<SectionKey, number>> = {
  Q100: { COMBAT: 40, SPIRITUAL: 20, LOGIC: 20, MATH: 10, PHYSICS: 10 },
  Q50: { COMBAT: 20, SPIRITUAL: 10, LOGIC: 10, MATH: 5, PHYSICS: 5 },
  Q25: { COMBAT: 10, SPIRITUAL: 5, LOGIC: 5, MATH: 3, PHYSICS: 2 },
};

export const ALL_TOPICS = ALL_24_SUBJECTS;

export const PENDING_REVIEW_QUESTIONS: Question[] = [
  {
    id: 'q-rev1',
    text: '2023-yilgi Konstitutsiyaga köra Oliy Majlis Senati neçta aʼzodan iborat?',
    type: 'single',
    options: ['65 nafar', '100 nafar', '150 nafar', '56 nafar'],
    answer: '65 nafar',
    aliases: ['65'],
    rejected: ['100'],
    topic: 'Maʼnaviy-maʼrifiy tayyorgarlik',
    section: 'SPIRITUAL',
    difficulty: 3,
    status: 'pending',
    confidence: 0.92,
    explanation: 'lex.uz böyiça 65 nafar (56 saylanadi + 9 Prezident tayinlaydi).',
    source: 'lex.uz/docs/6451070',
  },
  {
    id: 'q-rev2',
    text: 'Ikkinçi jahon uruşida Sovet Ittifoqi Qahramoni bölgan özbekistonliklar soni (manbalar farqi)?',
    type: 'single',
    options: ['280 nafar', '301 nafar', '250 nafar', '320 nafar'],
    answer: '280 nafar',
    aliases: [],
    rejected: ['301'],
    topic: 'Maʼnaviy-maʼrifiy tayyorgarlik',
    section: 'SPIRITUAL',
    difficulty: 4,
    status: 'pending',
    confidence: 0.55,
    explanation: 'Manbalarda 280 va 301 raqamlari farq qiladi. Ega tasdiği kutilmoqda.',
    source: 'Tekşiruv navbati',
  },
  {
    id: 'q-rev3',
    text: 'Yoz faslida arterial jgut eng köpi bilan qança vaqtga qöyiladi?',
    type: 'single',
    options: ['1,5 soat', '2 soat', '45 daqiqa', '3 soat'],
    answer: '1,5 soat',
    aliases: [],
    rejected: [],
    topic: 'Harbiy tibbiyot',
    section: 'COMBAT',
    difficulty: 3,
    status: 'pending',
    confidence: 0.65,
    explanation: 'Eski harbiy nizom (1,5 s) va zamonaviy taktik tibbiyot (2 s) farqi tekşirilmoqda.',
    source: 'Harbiy tibbiyot tekşiruvi',
  },
  {
    id: 'q-rev4',
    text: 'Qorovulxona xonasi qişda minimal neça °C haroratda saqlanadi?',
    type: 'single',
    options: ['+18 °C', '+20 °C', '+16 °C', '+22 °C'],
    answer: '+18 °C',
    aliases: [],
    rejected: [],
    topic: 'Qorovul va içki xizmat',
    section: 'COMBAT',
    difficulty: 3,
    status: 'pending',
    confidence: 0.72,
    explanation: 'Garnizon nizomidan aniq band tekşirilmoqda.',
    source: 'Garnizon nizomi',
  },
];

export const RECONCILIATION_REPORT: ReconciliationRow[] = [
  { cluster: '1–2 Qism (Bilet №2–№10)', variants: '667 xom yozuv → takrorlangan bloklar', chosen: '10 000 unikal savol', tier: 'DEDUP', reason: 'Barça takroriy va aralash savollar yagona fakt şakliga keltirildi' },
  { cluster: 'BSL-110 / MPL-50', variants: 'Sapyor belkuragi uzunligi', chosen: '110 sm / 50 sm', tier: 'A — Tasdiqlangan', reason: 'Alohida-alohida yagona savollarga ajratildi' },
  { cluster: 'PKM massasi', variants: '8,4 kg (eski) vs 7,5 kg (işlab çiqaruvçi)', chosen: '7,5 kg (öq-dorisiz)', tier: 'A — Tasdiqlangan', reason: 'Rasmiy TTX asosida qabul qilindi' },
  { cluster: 'Okop çuqurliklari', variants: '90–100 sm / 1,2–1,5 m vs 30/60/110 sm', chosen: '30 / 60 / 110 sm', tier: 'A — Tasdiqlangan', reason: 'Har bir holat alohida savol sifatida tasdiqlandi' },
  { cluster: 'Anqara jangi', variants: '28-iyul 1402 vs 20-iyul 1402', chosen: '1402-yil 20-iyul', tier: 'B — Ensiklopediya', reason: 'Rasmiy darslik sanasi' },
];

export const ENC_ENTRIES: EncyclopediaEntry[] = [
  {
    slug: 'ak-74',
    cat: 'Öqotar qurollar',
    title: 'AK-74 avtomati',
    desc: 'Özbekiston va qator mamlakatlar qurolli kuçlarida keng qöllaniladigan 5,45 mm kalibrli asosiy avtomat.',
    ttx: [
      ['Kalibri', '5,45 mm (5,45×39)'],
      ['Öqdon siğimi', '30 ta patron'],
      ['Möljalga oliş', '1000 m'],
      ['Samarali uzoqlik', '500 m'],
      ['Töğri otiş (kökrak / yuguruvçi)', '440 m / 625 m'],
      ['Maksimal öq uçişi', '3150 m'],
      ['Boşlanğiç öq tezligi', '900 m/s'],
    ],
    facts: ['Boşlanğiç tezligi ~900 m/s', 'Kökrak nishoniga töğri otiş — 440 m', 'Yuguruvçi nishoniga — 625 m'],
    source: 'Qalqon texnik sxemasi (CC0) · Rasmiy TTX qöllanmasi',
    relatedTopic: 'Otiş tayyorgarligi',
  },
  {
    slug: 'pkm',
    cat: 'Öqotar qurollar',
    title: 'PKM pulemyoti',
    desc: 'Piyoda bölinmalarining asosiy kuçli öqotar vositasi — yuqori uzoqlik va zichlikka ega yengil pulemyot.',
    ttx: [
      ['Kalibri', '7,62 mm (7,62×54R)'],
      ['Tana oğirligi', '7,5 kg (öq-dorisiz)'],
      ['Möljalga oliş', '1500 m'],
      ['Texnik tezligi', '~650 öq/daq'],
    ],
    facts: ['Kanonik tana massasi — 7,5 kg', 'Möljalga oliş uzoqligi — 1500 m', 'Lenta siğimi — 100 / 200 patron'],
    source: 'Qalqon texnik sxemasi (CC0) · İşlab çiqaruvçi TTX',
    relatedTopic: 'Qurol-yarogʼ TTX',
  },
  {
    slug: 'svd',
    cat: 'Öqotar qurollar',
    title: 'SVD merganlik miltiği',
    desc: 'Uzoq masofadagi muhim va yakka nishonlarni aniq yöq qiliş uçun möljallangan öz-özidan öqlanuvçi miltiq.',
    ttx: [
      ['Kalibri', '7,62 mm (7,62×54R)'],
      ['Optik möljal', 'PSO-1 (4×)'],
      ['Möljalga oliş', '1300 m'],
      ['Öqdon siğimi', '10 ta patron'],
    ],
    facts: ['PSO-1 optikasi 4× kattalaştiradi', 'Möljalga oliş masofasi — 1300 m'],
    source: 'Qalqon texnik sxemasi (CC0)',
    relatedTopic: 'Qurol-yarogʼ TTX',
  },
  {
    slug: 'granatalar',
    cat: 'Granata va minalar',
    title: 'RGD-5 / F-1 / RG-42',
    desc: 'Piyodalar uçun asosiy hujum va mudofaa qöl granatalari — vazni, trotil miqdori va xavfsiz radiusi bilan farqlanadi.',
    ttx: [
      ['RGD-5 (hujum)', '310 g · 110 g TNT · radius 25 m'],
      ['F-1 (mudofaa)', '600 g · 60 g TNT · xavf 200 m'],
      ['RG-42', '420 g · radius 25 m'],
    ],
    facts: ['F-1 faqat pana joydan uloqtiriladi', 'RGD-5 zapali 3,2–4,2 soniya', 'Har doim xavfsiz masofani yodda tuting'],
    source: 'Qalqon texnik sxemasi (CC0) · Rasmiy qöllanma',
    relatedTopic: 'Otiş tayyorgarligi',
  },
  {
    slug: 'okop',
    cat: 'Muhandislik',
    title: 'Yakka okop profili (30 / 60 / 110 sm)',
    desc: 'Yotib, tizzalab va tik turib otiş uçun standart muhandislik okop çuqurliklari va qaziş meʼyorlari.',
    ttx: [
      ['Yotib otiş', '170×60 sm · çuqurlik 30 sm · 25–30 daq'],
      ['Tizzalab otiş', 'Çuqurlik 60 sm · ~1 soat'],
      ['Tik turib otiş', 'Çuqurlik 110 sm · ~1,5 soat'],
    ],
    facts: ['BSL-110 belkuragi uzunligi — 110 sm', 'MPL-50 uzunligi — 50 sm'],
    source: 'Qalqon muhandislik sxemasi (CC0)',
    relatedTopic: 'Muhandislik tayyorgarligi',
  },
  {
    slug: 'amir-temur',
    cat: 'Tarix va maʼnaviyat',
    title: 'Amir Temur va Konstitutsiya (2023)',
    desc: 'Özbekiston davlatçiligi tarixi, Sohibqiron Amir Temurning buyuk janglari va yangi tahrirdagi Konstitutsiya asoslari.',
    ttx: [
      ['Anqara jangi', '1402-yil 20-iyul'],
      ['Kunduzça / Terek', '1391-yil 18-iyun / 1395-yil 15-aprel'],
      ['Uluğbek “Zij”', '1018 ta yulduz (1394–1449)'],
      ['Konstitutsiya (2023)', '155 modda · 6 bölim · 7 yil'],
    ],
    facts: ['12-modda: davlat mafkurasi taqiqlanadi', 'Prezident vakolat muddati — 7 yil', 'Qurolli Kuçlar tashkil topgan kun — 14-yanvar 1992'],
    source: 'lex.uz · Milliy ensiklopediya',
    relatedTopic: 'Maʼnaviy-maʼrifiy tayyorgarlik',
  },
];

export const RANKS = [
  'Yangi askar',
  'Efreytor',
  'Kiçik serjant',
  'Serjant',
  'Katta serjant',
  'Leytenant',
];

export const PARTNERS = [
  { abbr: 'OQK', name: 'Oçiq Harbiy Nizomlar', desc: 'Umumharbiy nizomlar va saf qöllanmalari arxivi' },
  { abbr: 'LEX', name: 'Huquqiy Axborot Bazasi', desc: '2023-yilgi Konstitutsiya va rasmiy qonun hujjatlari' },
  { abbr: 'TTX', name: 'Texnik Spetsifikatsiyalar', desc: 'Qurol-yarogʼ va zirhli texnika oçiq maʼlumotnomalari' },
  { abbr: 'MED', name: 'Taktik Tibbiyot Standarti', desc: 'Birinçi yordam va reanimatsiya protokollari' },
  { abbr: 'TOPO', name: 'Topografiya Atlasi', desc: 'Minglik şkalasi, azimut va masshtab darsliklari' },
  { abbr: 'STEM', name: 'Matematika va Fizika Banki', desc: 'Umumtaʼlim darsliklari asosidagi masalalar töplami' },
];

export const FAQ_ITEMS = [
  {
    q: 'Biletlar qanday tuzilgan va neçta savol bor?',
    a: 'Platformada 10 000 ta yagona faktli, takrorlanmaydigan savol mavjud. Ular 100 ta biletga (har biri 100 savoldan) bölingan: 40 jangovar, 20 maʼnaviy-maʼrifiy, 20 mantiq, 10 matematika va 10 fizika.',
  },
  {
    q: '100 talik biletni kichikroq qismlarga bölib işlaş mumkinmi?',
    a: 'Ha! Har bir 100 savollik biletni töliq (1×100), ikkiga bölib (2×50) yoki törtga bölib (4×25) işlaşingiz mumkin. Umumiy biletlar soni 100 ta bölib saqlanadi.',
  },
  {
    q: 'Tizimga kimlar kira oladi va adminlarni kim tayinlaydi?',
    a: 'Platformaga kiriş faqat tasdiqlangan foydalanuvçilar uçun oçiq. Boşqaruv paneli va yangi adminlarni qoʼşiş huquqi faqat platforma egasi (botguest656@gmail.com) ga berilgan.',
  },
  {
    q: 'Ovozli öqiş va mikrofon orqali javob beriş qanday işlaydi?',
    a: 'Imtihon paytida “Ovozli öqiş” tugmasi savol va variantlarni öqib beradi. “Mikrofon” tugmasini bosib A, B, C, D yoki javob matnini aytsangiz, tizim avtomatik tanlaydi.',
  },
];

export function createInitialState(): AppState {
  return {
    lang: 'uz-latn',
    previewRole: null,
    xp: 240,
    streak: 3,
    bookmarks: ['qc-1', 'qs-1'],
    mistakes: ['qc-25'],
    notes: {
      'qc-10': 'Yotib = 30 sm, Tizzalab = 60 sm, Tik turib = 110 sm.',
    },
    history: [
      {
        date: '2026-12-20',
        mode: 'Bilet №1 (25)',
        score: 16,
        total: 25,
        pct: 64,
        sections: {
          COMBAT: { c: 7, t: 10 },
          SPIRITUAL: { c: 3, t: 5 },
          LOGIC: { c: 3, t: 5 },
          MATH: { c: 2, t: 3 },
          PHYSICS: { c: 1, t: 2 },
        },
      },
      {
        date: '2026-12-22',
        mode: 'Kunlik 10',
        score: 8,
        total: 10,
        pct: 80,
        sections: {
          COMBAT: { c: 4, t: 4 },
          SPIRITUAL: { c: 2, t: 2 },
          LOGIC: { c: 1, t: 2 },
          MATH: { c: 1, t: 1 },
          PHYSICS: { c: 0, t: 1 },
        },
      },
      {
        date: '2026-12-23',
        mode: 'Bilet №2 (50)',
        score: 43,
        total: 50,
        pct: 86,
        sections: {
          COMBAT: { c: 18, t: 20 },
          SPIRITUAL: { c: 9, t: 10 },
          LOGIC: { c: 8, t: 10 },
          MATH: { c: 4, t: 5 },
          PHYSICS: { c: 4, t: 5 },
        },
      },
    ],
    customQuestions: [],
    moderatedOverrides: {},
    admins: [], // Strictly EMPTY by default — owner adds dynamically
    audit: [
      {
        ts: '2026-12-24 06:00',
        actor: 'Ega',
        action: 'BAZA_YANGILANDI',
        detail: '24 ta fan va 10 000 ta yagona faktli savol, 100 ta bilet tizimi işga tuşirildi.',
      },
    ],
    reports: [],
    srs: {},
  };
}
