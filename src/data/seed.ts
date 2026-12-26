import type {
  AppState,
  EncyclopediaEntry,
  GlossaryTerm,
  Question,
  SectionKey,
  TicketFormat,
} from '../types/qalqon';
import { ALL_24_SUBJECTS } from './subjects';

export const STORAGE_KEY = 'qalqon_artifact_state_v3';

export const OWNER_EMAIL = 'botguest656@gmail.com';

export const MAX_ADMINS = 2;

export const SECTION_ORDER: SectionKey[] = [
  'COMBAT',
  'SPIRITUAL',
  'LOGIC',
  'MATH',
  'PHYSICS',
];

// Cohesive green-black, sand, gold, teal, and slate tactical section colors
export const SECTIONS: Record<SectionKey, { label: string; color: string }> = {
  COMBAT: { label: 'Jangovar tayyorgarlik', color: '#49A57D' },
  SPIRITUAL: { label: "Ma'naviy-ma'rifiy", color: '#D4A843' },
  MATH: { label: 'Matematika', color: '#D6C7A9' },
  PHYSICS: { label: 'Fizika', color: '#6AA7B8' },
  LOGIC: { label: 'Mantiqiy savollar', color: '#C28A5B' },
};

/**
 * Official test weights per direction (max 110 points across 100 questions):
 * Combat 40×1.2 = 48 | Spiritual 20×1.1 = 22 | Math 10×1 = 10 | Physics 10×1 = 10 | Logic 20×1 = 20.
 */
export const OFFICIAL_WEIGHTS: Record<SectionKey, number> = {
  COMBAT: 1.2,
  SPIRITUAL: 1.1,
  MATH: 1.0,
  PHYSICS: 1.0,
  LOGIC: 1.0,
};

export const OFFICIAL_MAX_TEST_SCORE = 110;
export const MILITARY_HEI_BONUS_RATE = 0.5; // PQ-3215: +50% of collected test score for military HEIs
export const UNIT_QUOTA_PCT = 40; // PQ-3215: up to 40% of conscripts in a unit may receive recommendation
export const RECOMMENDATION_VALID_YEARS = 3; // PQ-3215: valid for 3 years
export const PQ3215_SOURCE_URL = 'https://lex.uz/mact/-4723315';
export const OFFICIAL_SIM_DURATION_SEC = 180 * 60; // 3 hours (180 minutes)
export const TICKET_FULL_DURATION_MIN = 50;
export const TICKET_SPLIT_DURATION_MIN = 25;
export const ANSWER_SHEET_DURATION_SEC = 30 * 60; // 30 minutes
export const DIAGNOSTIC_DURATION_SEC = 15 * 60; // 15 minutes

/**
 * Non-official study weight breakdown (Prompt 5) — clearly labeled as study guidance, NOT official exam quota.
 */
export const STUDY_WEIGHT_MAP: { section: SectionKey; label: string; weight: number }[] = [
  { section: 'COMBAT', label: 'Umumharbiy nizomlar', weight: 8 },
  { section: 'COMBAT', label: 'Taktik tayyorgarlik', weight: 8 },
  { section: 'COMBAT', label: 'Otish tayyorgarligi', weight: 6 },
  { section: 'COMBAT', label: 'Saf tayyorgarligi', weight: 4 },
  { section: 'COMBAT', label: 'Harbiy topografiya', weight: 4 },
  { section: 'COMBAT', label: 'Muhandislik va aloqa', weight: 4 },
  { section: 'COMBAT', label: 'Tibbiy yordam va RCHBZ', weight: 3 },
  { section: 'COMBAT', label: 'Jismoniy tayyorgarlik va xavfsizlik', weight: 3 },
  { section: 'SPIRITUAL', label: 'Konstitutsiya va qonunlar', weight: 4 },
  { section: 'SPIRITUAL', label: 'Davlat ramzlari va qasamyod', weight: 3 },
  { section: 'SPIRITUAL', label: 'Tarix va sarkardalar', weight: 5 },
  { section: 'SPIRITUAL', label: 'Qurolli Kuchlar tuzilmasi', weight: 3 },
  { section: 'SPIRITUAL', label: 'Davlat siyosati va islohotlar', weight: 3 },
  { section: 'SPIRITUAL', label: 'Intizom va vatanparvarlik', weight: 2 },
  { section: 'MATH', label: 'Matematika (algebra, geometriya, foiz)', weight: 10 },
  { section: 'PHYSICS', label: 'Fizika (mexanika, elektr, optika)', weight: 10 },
  { section: 'LOGIC', label: 'Mantiqiy savollar (qator, matn, jadval)', weight: 20 },
];

export const SERVICE_TYPES = [
  { id: 'ALL', label: 'Umumiy' },
  { id: 'MOD', label: 'Mudofaa vazirligi' },
  { id: 'NG', label: 'Milliy gvardiya' },
  { id: 'MIA', label: 'Ichki ishlar vazirligi' },
  { id: 'MES', label: 'Favqulodda vaziyatlar vazirligi' },
  { id: 'SSS', label: 'Davlat xavfsizlik xizmati' },
] as const;

export const LEGAL_META = {
  updatedAt: '2026-12-25',
  disclaimer:
    "Bu platforma mustaqil oʻquv vositasi boʻlib, Oʻzbekiston Respublikasi Mudofaa vazirligi yoki boshqa rasmiy davlat organi emas.",
  secretWarning:
    "Harbiy qismning aniq joylashuvi, xizmat sirlari, hujjat suratlari yoki maxfiy ma'lumotlarni hech qachon yubormang!",
};

export const BLUEPRINTS: Record<TicketFormat, Record<SectionKey, number>> = {
  Q50: { COMBAT: 20, SPIRITUAL: 10, LOGIC: 10, MATH: 5, PHYSICS: 5 },
  Q100: { COMBAT: 40, SPIRITUAL: 20, LOGIC: 20, MATH: 10, PHYSICS: 10 },
  Q25: { COMBAT: 10, SPIRITUAL: 5, LOGIC: 5, MATH: 3, PHYSICS: 2 },
};

export const ALL_TOPICS = ALL_24_SUBJECTS;

/**
 * Complete Uzbekistan Armed Forces rank hierarchy for registration & admin gating.
 * Admin requests are strictly restricted to JUNIOR OFFICER ("Leytenant") and higher.
 */
export const ENLISTED_AND_NCO_RANKS = [
  'Oddiy askar',
  'Efreytor',
  'Kichik serjant',
  'Serjant',
  'Katta serjant',
];

export const OFFICER_RANKS = [
  'Leytenant',
  'Katta leytenant',
  'Kapitan',
  'Mayor',
  'Podpolkovnik',
  'Polkovnik',
  'General-mayor',
];

export const ALL_RANKS = [...ENLISTED_AND_NCO_RANKS, ...OFFICER_RANKS];

export const RANKS = [
  'Yangi askar',
  'Efreytor',
  'Kichik serjant',
  'Serjant',
  'Katta serjant',
  'Leytenant',
  'Kapitan',
  'Mayor',
];

export const PENDING_REVIEW_QUESTIONS: Question[] = [
  {
    id: 'q-rev1',
    text: '2023-yilgi Konstitutsiyaga ko‘ra Oliy Majlis Senati nechta a’zodan iborat?',
    type: 'single',
    options: ['65 nafar', '100 nafar', '150 nafar', '56 nafar'],
    answer: '65 nafar',
    aliases: ['65'],
    rejected: ['100'],
    topic: 'Maʼnaviy-maʼrifiy tayyorgarlik',
    section: 'SPIRITUAL',
    difficulty: 3,
    status: 'pending',
    confidence: 0.96,
    explanation: 'lex.uz bo‘yicha 65 nafar (56 saylanadi + 9 Prezident tayinlaydi).',
    source: 'lex.uz/docs/6451070',
  },
  {
    id: 'q-rev2',
    text: 'Ikkinchi jahon urushida Sovet Ittifoqi Qahramoni bo‘lgan o‘zbekistonliklar soni (yangi aniqlangan)?',
    type: 'single',
    options: ['301 nafar', '280 nafar', '250 nafar', '320 nafar'],
    answer: '301 nafar',
    aliases: [],
    rejected: ['280'],
    topic: 'Maʼnaviy-maʼrifiy tayyorgarlik',
    section: 'SPIRITUAL',
    difficulty: 4,
    status: 'pending',
    confidence: 0.88,
    explanation: 'Yangi arxiv tadqiqotlariga ko‘ra 301 nafar (avvalgi darsliklarda 280 deb ko‘rsatilgan).',
    source: 'G‘alaba bog‘i arxiv ma’lumotlari',
  },
  {
    id: 'q-rev3',
    text: 'PF-23-son (2025-yil 14-fevral) farmoni bilan nechta harbiy nizom tasdiqlangan?',
    type: 'single',
    options: ['3 ta (Saf nizomi alohida)', '4 ta', '2 ta', '5 ta'],
    answer: '3 ta (Saf nizomi alohida)',
    aliases: [],
    rejected: [],
    topic: 'Harbiy nizomlar va huquq',
    section: 'COMBAT',
    difficulty: 3,
    status: 'pending',
    confidence: 0.94,
    explanation: 'Ichki xizmat, Intizom va Garnizon-qorovullik nizomlari tasdiqlandi; Saf nizomi alohida.',
    source: 'PF-23-son Farmon (2025)',
  },
];

// ============================================================================
// 3D VISUAL MILITARY ENCYCLOPEDIA — ALL 24 SUBJECTS COVERED
// Uses the 10 unique photorealistic 3D studio renders in /src/assets/images/
// ============================================================================
const IMG_AK74 = '/src/assets/images/enc_3d_ak74_family_1798196668578.jpg';
const IMG_SVD_PM = '/src/assets/images/enc_3d_svd_pm_1798196667331.jpg';
const IMG_GRENADES = '/src/assets/images/enc_3d_grenades_cutaway_1798196666957.jpg';
const IMG_MINES = '/src/assets/images/enc_3d_mines_collection_1798196669115.jpg';
const IMG_VEHICLES = '/src/assets/images/enc_3d_armored_vehicles_1798196668951.jpg';
const IMG_ARTILLERY = '/src/assets/images/enc_3d_artillery_cbrn_1798196670006.jpg';
const IMG_NIZOM_TOPO = '/src/assets/images/enc_3d_nizomlar_topo_1798199972030.jpg';
const IMG_MED_COMMS = '/src/assets/images/enc_3d_med_comms_recon_1798199974955.jpg';
const IMG_HISTORY_CONST = '/src/assets/images/enc_3d_history_constitution_1798199975055.jpg';
const IMG_STEM = '/src/assets/images/enc_3d_logic_math_physics_1798199975289.jpg';

export const ENC_ENTRIES: EncyclopediaEntry[] = [
  {
    slug: 'ak-family',
    cat: 'O‘qotar qurollar',
    title: 'AKM, AK-74M va RPK-74 oilasi (3D)',
    subtitle: 'Asosiy piyoda avtomatlari va qo‘l pulemyoti',
    image: IMG_AK74,
    imageAlt: 'AKM, AK-74M va RPK-74 qurollarining 3D studiya ko‘rinishi',
    desc: 'O‘zbekiston Qurolli Kuchlarida keng qo‘llaniladigan Kalashnikov tizimidagi asosiy o‘qotar qurollar. Porox gazlarining stvol kanalidan ajratib olinishi tamoyilida ishlaydi.',
    ttx: [
      ['AK-74 / AK-74M kalibri', '5,45×39 mm · 30 patron'],
      ['AKM kalibri', '7,62×39 mm · 30 patron'],
      ['RPK-74 kalibri', '5,45×39 mm · 45 patron'],
      ['AK-74 boshlang‘ich tezligi', '900 m/s · prisel 1000 m'],
      ['To‘g‘ri otish (ko‘krak / yuguruvchi)', '440 m / 625 m'],
      ['AK-74 massasi (o‘q-dorisiz)', '3,3 kg (uzunligi 943 mm)'],
      ['Stvol uzunligi / miltiq o‘yiqlari', '415 mm / 4 ta (o‘ngga)'],
      ['Jangovar tezligi (yakka / avto)', '40 / 100 o‘q/daq (nazariy 600)'],
    ],
    parts: [
      'Stvol va stvol qutisi',
      'Stvol qutisi qopqog‘i',
      'Zatvor ramasi va gaz porsheni',
      'Zatvor va qaytarish mexanizmi',
      'Gaz trubkasi va stvol qoplamasi',
      'Zarb-ishga tushirish mexanizmi (USM)',
      'Dulo tormozi-kompensatori',
      'Qo‘ndoq, tutqich va magazin',
    ],
    facts: [
      'Xavfsizlik-tarjimon eng yuqorida — bloklangan, o‘rtada — avtomatik, eng pastda — yakkalab.',
      'To‘liq bo‘lmagan qismlarga ajratish: magazin → patron yo‘qligini tekshirish → penal → shompol → qopqoq → qaytarish → zatvor ramasi → zatvor → gaz trubkasi.',
      'RPK-74 ning boshlang‘ich o‘q tezligi ~960 m/s, samarali otish masofasi ~600 m.',
    ],
    source: 'Rasmiy TTX qo‘llanmasi · Tayyorgarlik 900 savol.pdf',
    relatedTopic: 'Qurol-yarogʼ TTX',
  },
  {
    slug: 'svd-pm',
    cat: 'O‘qotar qurollar',
    title: 'SVD Dragunov va Makarov PM (3D)',
    subtitle: 'Merganlik miltig‘i va shaxsiy ofitser to‘pponchasi',
    image: IMG_SVD_PM,
    imageAlt: 'SVD Dragunov snayper miltig‘i PSO-1 optikasi bilan va Makarov PM to‘pponchasi 3D render',
    desc: 'SVD muhim yakka nishonlarni uzoq masofada yo‘q qilish uchun yarim avtomatik snayper miltig‘i. PM esa yaqin masofada o‘zini himoya qilish uchun ixcham shaxsiy to‘pponcha.',
    ttx: [
      ['SVD kalibri va patroni', '7,62×54R mm (R — hoshiya)'],
      ['SVD optik mo‘ljali', 'PSO-1 (4× kattalashtiradi)'],
      ['SVD mo‘ljalga olish / uzunligi', '1300 m / 1225 mm (stvol 620 mm)'],
      ['SVD magazini / boshlang‘ich tezlik', '10 patron / 830 m/s'],
      ['PM kalibri va patroni', '9×18 mm · 8 patron'],
      ['PM uzunligi / stvoli / massasi', '161 mm / 93,5 mm / 0,73 kg'],
      ['PM samarali masofasi / tezligi', '50 m / 315 m/s'],
      ['Qabul qilingan yillari', 'SVD — 1963 · PM — 1951'],
    ],
    parts: [
      'PSO-1 optik ko‘rish moslamasi (4×)',
      'SVD gaz porshenli yarim avtomatik tizimi',
      'PM erkin orqaga qaytuvchi zatvor-g‘ilof (blowback)',
      'O‘q uchlari: yashil — izlovchi, qora — zirh teshuvchi, qora+qizil — zirh teshuvchi-o‘t qo‘yuvchi',
    ],
    facts: [
      'PKM pulemyoti ham SVD bilan bir xil 7,62×54R mm patronidan foydalanadi (massasi 7,5 kg, prisel 1500 m).',
      'O‘qning kinetik energiyasi E = mv²/2: tezlik 2 marta oshsa, energiya 4 marta ortadi.',
      'PM to‘pponchasi konstruktori — Nikolay Makarov; SVD — Yevgeniy Dragunov.',
    ],
    source: 'Rasmiy TTX qo‘llanmasi · Tayyorgarlik 900 savol.pdf',
    relatedTopic: 'Otish tayyorgarligi',
  },
  {
    slug: 'grenades-cutaway',
    cat: 'Granatalar va o‘q-dorilar',
    title: 'RGD-5, F-1 va UZRGM zapali (3D kesma)',
    subtitle: 'Hujum va mudofaa qo‘l granatalari ichki tuzilishi',
    image: IMG_GRENADES,
    imageAlt: 'RGD-5, F-1 qo‘l granatalari va UZRGM zapali kesma 3D modeli',
    desc: 'Piyoda bo‘linmalarining yaqin jangda ishlatiladigan asosiy qo‘l granatalari. RGD-5 hujumkor (ochiq joyda tashlash mumkin), F-1 esa mudofaa granatasi (faqat pana joydan uloqtiriladi).',
    ttx: [
      ['RGD-5 massasi / trotil', '310 g / 110 g TNT (po‘lat korpus)'],
      ['RGD-5 radiusi / tashlash', '25 m / 35–45 m (114×58 mm)'],
      ['F-1 massasi / trotil', '600 g / 60 g TNT (quyma cho‘yan)'],
      ['F-1 radiusi / tashlash', '200 m / 30–40 m (117×55 mm)'],
      ['UZRGM kechikish vaqti', '3,2–4,2 soniya'],
      ['RG-42 massasi / radiusi', '420 g / 25 m'],
      ['GP-25 podstvol kalibri', '40 mm · 1,5 kg · 400 m'],
      ['RPG-7V / PG-7V', '40 mm / 85 mm · zirh 260 mm'],
    ],
    parts: [
      'UZRGM korpusi va zarb mexanizmi (zarbchi)',
      'O‘t oldirgich kapsul va sekinlatuvchi tarkib',
      'Kapsul-detonator',
      'Tutqich (richag) va xavfsizlik chekasi (halqa)',
      'Granata korpusi (po‘lat yoki quyma cho‘yan)',
      'Portlovchi zaryad (trotil)',
    ],
    facts: [
      'Cheka sug‘urilganda tutqich qo‘lda ushlab turiladi; granata uloqtirilgach richag ajralib, zapal ishga tushadi.',
      'RGD-5 qabul qilingan — 1954-yil, F-1 — 1939-yil, GP-25 — 1978-yil, RPG-7 — 1961-yil.',
      'O‘q otilmay qolsa, qurolni nishon tomonga qaratgan holda kamida 10 soniya kutiladi.',
    ],
    source: 'Rasmiy TTX qo‘llanmasi · Tayyorgarlik 900 savol.pdf',
    relatedTopic: 'Otish tayyorgarligi',
  },
  {
    slug: 'mines-engineering',
    cat: 'Muhandislik va minalar',
    title: 'Minalar to‘plami va MPL-50 (3D)',
    subtitle: 'Tankka qarshi, piyodaga qarshi minalar va sapyor asboblari',
    image: IMG_MINES,
    imageAlt: 'TM-62M, OZM-72, MON-50, PMN minalari va MPL-50 belkuragining 3D ko‘rinishi',
    desc: 'Portlovchi va portlamaydigan muhandislik to‘siqlari, minalarni aniqlash, yakka okop qazish me’yorlari va portlatish ishlari asoslari.',
    ttx: [
      ['TM-62M (tankka qarshi)', '10 kg · 7,5 kg TNT · Ø320 mm'],
      ['OZM-72 (sakrovchi)', '4,5–5 kg · radius 25 m (360°)'],
      ['MON-50 (yo‘naltirilgan)', '485 po‘lat sharcha · 50 m · 54°'],
      ['POMZ-2M (qoziqli)', '1,8 kg · 75 g TNT · 4 m'],
      ['PMN (bosimli)', 'Ø112×56 mm · bakelit korpus'],
      ['Yakka okop chuqurligi', 'Yotib 30 · Tizzalab 60 · Tik 110 sm'],
      ['MPL-50 / BSL-110', '50 sm / 110 sm sapyor belkuraklari'],
      ['Trotil detonatsiya tezligi', '6900 m/s · zichligi 1,6 g/sm³'],
    ],
    parts: [
      'Mina korpusi (metall, bakelit plastmassa yoki yog‘och)',
      'Portlovchi zaryad (TNT, geksogen, plastit)',
      'Detonator va o‘t oldirish (bosimli/tortuvchi/magnit) mexanizmi',
      'Sapyor shchupi (past burchakda tekshirish)',
      'Pilik shnur (1 sm/s ≈ 100 s/m)',
    ],
    facts: [
      'Mina maydoniga tushib qolganingizda: to‘xtang, qimirlamang, o‘z izingizdan boshqa joyga qadam tashlamang va boshliqqa xabar bering.',
      'Mina o‘tish yo‘lagi (proxod): piyodalar uchun 6–8 m, texnika uchun 8–10 m.',
      'Portlovchi moddalar 3 guruhga bo‘linadi: initsiirlovchi, brizant (TNT) va metatuvchi (porox).',
    ],
    source: 'Muhandislik tayyorgarligi qo‘llanmasi',
    relatedTopic: 'Muhandislik tayyorgarligi',
  },
  {
    slug: 'armored-vehicles',
    cat: 'Harbiy texnika va taktika',
    title: 'T-72, BMP-2 va BTR-80 (3D diorama)',
    subtitle: 'Zirhli jangovar texnika va bo‘linmalar taktik me’yorlari',
    image: IMG_VEHICLES,
    imageAlt: 'T-72 tanki, BMP-2 va BTR-80 zirhli texnikalarining izometrik 3D dioramasi',
    desc: 'Motookchi va tank bo‘linmalarining asosiy jangovar mashinalari, ularning qurollanishi, ekipaj tarkibi va hujum/mudofaa taktik me’yorlari.',
    ttx: [
      ['T-72 asosiy quroli / ekipaji', '125 mm silliq stvolli to‘p / 3 nafar'],
      ['BMP-2 asosiy quroli / desanti', '30 mm 2A42 + PKT / 3 + 7 nafar'],
      ['BTR-80 g‘ildirak formulasi', '8×8 · 14,5 mm KPVT + PKT'],
      ['Otryad mudofaa fronti', '100 m gacha'],
      ['Vzvod mudofaa fronti / chuqurligi', '400 m / 300 m gacha'],
      ['Rota tayanch punkti fronti', '1000–1500 m'],
      ['Batalyon hujum fronti', '2000 m gacha'],
      ['Hujumda askarlar oralig‘i', '6–8 m (8–12 qadam)'],
    ],
    parts: [
      'Tank asosiy to‘pi, stabilizator va o‘qlash avtomati',
      'Dinamik himoya va zirhli korpus',
      'BMP-2 suvda suzish va desant bo‘linmasi',
      'Aloqa va kuzatuv tungi asboblari',
    ],
    facts: [
      'Jangning asosiy turlari: hujum va mudofaa (shuningdek qarshi hujum va uchrashuv jangi).',
      'Dushmanning yon va ortdan ushlashga qaratilgan harakat — qamrab olish (oxvat).',
      'Kolonnada mashinalar oralig‘i odatda 25–50 m saqlanadi.',
    ],
    source: 'Taktika va texnika TTX qo‘llanmasi',
    relatedTopic: 'Harbiy texnika va transport',
  },
  {
    slug: 'artillery-cbrn',
    cat: 'Artilleriya, HHM va OQQH',
    title: 'D-30, RPG-7, Gazniqob va DP-5V (3D)',
    subtitle: 'Artilleriya, tankka qarshi vositalar va OQQdan himoya',
    image: IMG_ARTILLERY,
    imageAlt: 'D-30 gaubitsasi, RPG-7V granatomyoti, gazniqob va DP-5V dozimetri 3D kompozitsiyasi',
    desc: 'Yadroviy, kimyoviy va biologik qurollardan himoya vositalari, radiatsiya razvedkasi asboblari hamda dala artilleriyasi va HHM tizimlari.',
    ttx: [
      ['D-30 gaubitsasi kalibri / masofasi', '122 mm / 15,4 km (7–8 nafar)'],
      ['BM-21 Grad', '122 mm · 40 yo‘naltiruvchi · 20,4 km'],
      ['ZSU-23-4 Shilka / ZU-23-2', '4×23 mm / 2×23 mm'],
      ['9K38 Igla PZRK', '72 mm · IQ boshlik · 5,2 km'],
      ['Yadro portlashi zararlovchi omillari', '5 ta (zarba, yorug‘lik, radiatsiya, iz, EMI)'],
      ['Zarin, Zoman, VX', 'Asab-falajlovchi zaharlovchi moddalar'],
      ['Iprit / Fosgen / Sianid', 'Teri-yara / Bo‘g‘uvchi / Umumzaharli'],
      ['DP-5V / VPXR', 'Gamma-nurlanish (R/soat) / Kimyoviy razvedka'],
    ],
    parts: [
      'OZK: himoya plashi, paypoqlari va qo‘lqoplari',
      'Gazniqob: niqob, filtrlovchi-yutuvchi quti va sumka',
      'AI-2 shaxsiy dori qutichasi va IPP kimyoviy qarshi paketi',
      'PGO-7 optik mo‘ljal (2,7× kattalashtirish)',
    ],
    facts: [
      'Kimyoviy xavf berilganda: nafasni to‘xtatish → ko‘zni yumish → gazniqob kiyish → nafas chiqarish → ko‘zni ochib nafas olish.',
      'Dezaktivatsiya — radioaktiv changni olish; Degazatsiya — ZMni zararsizlantirish; Dezinfeksiya — mikroblarni yo‘q qilish.',
      'Kimyoviy hududdan shamol yo‘nalishiga ko‘ndalang (perpendikulyar) chiqiladi.',
    ],
    source: 'OQQH va Artilleriya qo‘llanmasi',
    relatedTopic: 'OQQH',
  },
  {
    slug: 'pf23-nizomlar-topo',
    cat: 'Nizomlar va topografiya',
    title: 'PF-23 (2025) Yangi Nizomlar va Topografiya',
    subtitle: 'Umumharbiy nizomlar, saf, qorovul, azimut va xarita o‘qish',
    image: IMG_NIZOM_TOPO,
    imageAlt: 'Harbiy nizom kitoblari, Adrianov kompasi, topografik xarita va durbin 3D ko‘rinishi',
    keywords: ['PF-23', 'Nizom', 'Azimut', 'Xarita', 'Saf', 'Qorovul', 'CHQBT', 'Minglik'],
    desc: 'O‘zbekiston Prezidentining 2025-yil 14-fevraldagi PF-23-son farmoni mazmuni (17-fevraldan kuchga kirgan) hamda topografik xarita masshtablari, minglik va azimut hisoblari.',
    ttx: [
      ['PF-23-son Farmon (2025)', 'Ichki xizmat, Intizom, Garnizon-qorovul'],
      ['Eski farmon (bekor qilingan)', '1996-yilgi PF-1571-son'],
      ['CHQBT / Jasorat maktablari', '2025-yil 3-noyabrdagi 688-son qaror'],
      ['Umumiy harbiy majburiyat qonuni', '2002-yil 12-dekabr, 436-II-son'],
      ['Muddatli xizmat muddati', '12 taqvim oyi (18–27 yosh)'],
      ['Xarita masshtablari (1 sm)', '1:25k=250 m · 1:50k=500 m · 1:100k=1 km'],
      ['To‘liq aylana / Minglik', '360° = 6000 minglik · D=(B×1000)/U'],
      ['Saf qadami', '70–80 sm · 110–120 qadam/daq'],
    ],
    facts: [
      'Soqchi (chasovoy) — daxlsiz shaxs; uning postini tark etishi, uxlashi, chekishi yoki ruxsatsiz gaplashishi qat’iyan man etiladi.',
      'Teskari azimut: agar to‘g‘ri azimut < 180° bo‘lsa +180°, aks holda −180°.',
      'Xaritada o‘rmon — yashil, suv — ko‘k, gorizontallar (relyef) — jigarrang.',
    ],
    source: 'lex.uz · PF-23-son Farmon (2025)',
    relatedTopic: 'Harbiy nizomlar va huquq',
  },
  {
    slug: 'med-comms-recon-safety',
    cat: 'Tibbiyot, aloqa va razvedka',
    title: 'Taktik tibbiyot, aloqa, razvedka va xavfsizlik',
    subtitle: 'Birinchi yordam, radioaloqa, jismoniy normativlar va logistika',
    image: IMG_MED_COMMS,
    imageAlt: 'Harbiy tibbiy to‘plam, jgut, radiostansiya va tungi ko‘rish moslamasi 3D ko‘rinishi',
    keywords: ['Jgut', 'Tibbiyot', 'AI-2', 'Aloqa', 'Razvedka', 'UKV', 'Reanimatsiya'],
    desc: 'Jang maydonida hayotni saqlab qolish protokollari, radioaloqa chastotalari, razvedka qoidalari, jismoniy tayyorgarlik va logistika standartlari.',
    ttx: [
      ['Yurak-o‘pka reanimatsiyasi', '30 bosish : 2 sun’iy nafas'],
      ['Arterial jgut muddati', 'Yozda 1–1,5 s · qishda 30–40 daq'],
      ['Ochiq pnevmotoraks', 'Okklyuzion (havo o‘tkazmaydigan) bog‘lam'],
      ['Kuyish darajalari', 'I qizarish · II pufak · III/IV nekroz'],
      ['UKV (VHF) / UHF diapazon', '30–300 MGs / 300–3000 MGs'],
      ['To‘siqlar yo‘lagi / Ertalabki', '200 m / 30–50 daqiqa'],
      ['Harbiy qismda suv me’yori', 'Qishda 2–3 l · yozda 4–5 l/sutka'],
      ['Poligon xavfsizligi', 'Qizil bayroq — otish davom etmoqda'],
    ],
    facts: [
      'Jgut qo‘yilganda uning ostiga aniq soat va daqiqa yozilgan qog‘oz qistirilishi shart.',
      'Jangovar hujjatlarda o‘z qo‘shinlari ko‘k/qora, dushman qizil rangda chiziladi.',
      'Tog‘da har 1000 m ko‘tarilganda harorat o‘rtacha 6 °C pasayadi.',
    ],
    source: 'Taktik tibbiyot, aloqa va xavfsizlik qo‘llanmalari',
    relatedTopic: 'Harbiy tibbiyot',
  },
  {
    slug: 'history-spirituality-pq134',
    cat: 'Tarix, Konstitutsiya va PQ-134',
    title: 'O‘zbekiston tarixi, Konstitutsiya (2023) va PQ-134 (2026)',
    subtitle: 'Allomalar, Amir Temur, II jahon urushi, 1991–2026 yillar nomlari',
    image: IMG_HISTORY_CONST,
    imageAlt: 'O‘zbekiston Konstitutsiyasi kitobi, davlat bayrog‘i lentasi, astrolab va tarixiy qo‘lyozma 3D ko‘rinishi',
    keywords: ['Konstitutsiya', 'Tarix', 'PQ-134', 'Amir Temur', 'Renessans', 'Bayroq', 'Senat'],
    desc: 'Ma’naviy-ma’rifiy tayyorgarlik fanining to‘liq bazasi: Birinchi va Ikkinchi Renessans, Amir Temur va Jaloliddin Manguberdi, 2023-yilgi Konstitutsiya, 2026-yilgi PQ-134 imtiyozlari va kiberxavfsizlik.',
    ttx: [
      ['Mustaqillik / Qurolli Kuchlar', '1991-yil 31-avgust / 1992-yil 14-yanvar'],
      ['Konstitutsiya (2023)', '155 modda · 6 bo‘lim · Senat 65 nafar'],
      ['Prezident vakolati / Referendum', '7 yil / 2023-yil 30-aprel'],
      ['Davlat ramzlari', 'Bayroq 18.11.91 · Gerb 02.07.92 · Madhiya 10.12.92'],
      ['Anqara / Qunduzcha / Terek', '20.07.1402 / 18.06.1391 / 15.04.1395'],
      ['II jahon urushi qahramonlari', '301 nafar (yangi aniqlangan) · 70+ Slava'],
      ['PQ-134 (2026-yil 7-aprel)', '100 askar imtihonsiz · 10% davlat ishiga'],
      ['2025 / 2026 yil nomlari', '“Yashil” iqtisodiyot / Mahallani rivojlantirish'],
    ],
    facts: [
      'Birinchi Renessans (IX–XII asr): Al-Xorazmiy, Beruniy, Ibn Sino, Forobiy, Farg‘oniy, Buxoriy, Termiziy, Moturidiy.',
      'Ikkinchi Renessans (XIV–XVI asr): Amir Temur, Mirzo Ulug‘bek (Zij — 1018 yulduz), Navoiy (Xamsa), Bobur (Boburnoma), Koshiy.',
      'PQ-134 (2026): “Bitta askar — bitta kasb” 3–6 oylik kurslar, kontrakt kredit imtiyozi, xorijiy til sertifikat xarajati qoplanadi.',
    ],
    source: 'lex.uz · president.uz · PQ-134-son qaror',
    relatedTopic: 'Maʼnaviy-maʼrifiy tayyorgarlik',
  },
  {
    slug: 'logic-math-physics-formulas',
    cat: 'Mantiq, matematika va fizika',
    title: 'Mantiq, matematika va fizika formula banki',
    subtitle: 'Imtihonlarda eng ko‘p tushadigan qonuniyat va formulalar',
    image: IMG_STEM,
    imageAlt: 'Shisha prizma, geometrik ko‘pyoqlar, soat mexanizmi va fizika mayatnigi 3D ko‘rinishi',
    keywords: ['Formula', 'Fizika', 'Matematika', 'Mantiq', 'Diskriminant', 'Energiya', 'Prizma'],
    desc: 'Tavsiyanoma imtihonlarida uchraydigan barcha mantiqiy qator qoidalari, algebraik-geometrik formulalar va asosiy fizika qonunlarining ixcham jamlanmasi.',
    ttx: [
      ['Soat millari burchagi', 'θ = |30H − 5,5M| (kichigini oling)'],
      ['Arifmetik / Geometrik', 'aₙ = a₁+(n−1)d · bₙ = b₁·qⁿ⁻¹'],
      ['Kombinatorika', 'C(n,k) = n!/[k!(n−k)!] · A(n,k) = n!/(n−k)!'],
      ['Kvadrat diskriminant', 'D = b² − 4ac'],
      ['Ko‘pburchak diagonali', 'd = n(n − 3) / 2'],
      ['Kinematika / Energiya', 'v = v₀+at · Eₖ = mv²/2 · P = A/t'],
      ['Elektr / Optika', 'I = U/R · P = UI · q = It · v = c/n'],
      ['Bosim / Tebranish', 'P = ρgh · F = μmg · T = 2π√(m/k)'],
    ],
    facts: [
      'Dirixle prinsipi: K xil rangdan M ta bir xil chiqishi uchun eng kam son = K·(M − 1) + 1.',
      'To‘plamlar (Venn): Hech birini = Jami − (A + B − Ikkalasi).',
      '1:1 o‘zaro tik ikki kuch teng ta’sir etuvchisi: R = √(F₁² + F₂²).',
    ],
    source: 'Umumta’lim va oliy o‘quv darsliklari',
    relatedTopic: 'Fizika',
  },
];

// ============================================================================
// SEARCHABLE MILITARY GLOSSARY (60+ authentic terms from PDFs & manuals)
// ============================================================================
export const MILITARY_GLOSSARY: GlossaryTerm[] = [
  { term: 'AK / AKM / AK-74', abbr: 'AK', category: 'Qurollar', definition: 'Avtomat Kalashnikova (modernizatsiyalangan / 5,45 mm — 1974-yil).' },
  { term: 'AGS-17 / AGS-30', abbr: 'AGS', category: 'Qurollar', definition: '30 mm li avtomatik stanoqli granatomyot (Plamya).' },
  { term: 'Azimut', category: 'Topografiya', definition: 'Shimol yo‘nalishidan ob’ekt yo‘nalishigacha soat strelkasi bo‘ylab o‘lchangan burchak (0°–360°).' },
  { term: 'AI-2', abbr: 'AI-2', category: 'Tibbiyot', definition: 'Aptechka individualnaya — radiatsiya, kimyoviy va shok holatiga qarshi shaxsiy dori qutichasi.' },
  { term: 'Ballistika (ichki)', category: 'Otish', definition: 'Porox yonishidan o‘q stvoldan chiqqunicha bo‘lgan jarayonlarni o‘rganuvchi bo‘lim.' },
  { term: 'Ballistika (tashqi)', category: 'Otish', definition: 'O‘q stvoldan chiqqandan keyin havodagi harakati va traektoriyasini o‘rganuvchi bo‘lim.' },
  { term: 'BK (jangovar komplekt)', abbr: 'BK', category: 'Logistika', definition: 'Bir qurol yoki bo‘linma uchun belgilangan o‘q-dori ta’minot me’yori.' },
  { term: 'Blindaj', category: 'Muhandislik', definition: 'Shaxsiy tarkibni artilleriya, minomyot o‘qlari va ob-havodan himoya qiluvchi yopiq inshoot.' },
  { term: 'BMP-2', abbr: 'BMP', category: 'Texnika', definition: 'Boyevaya mashina pexoti — 30 mm 2A42 to‘pli, 3 ekipaj + 7 desantli jangovar mashina.' },
  { term: 'BRD', abbr: 'BRD', category: 'Taktika', definition: 'Boyevoy razvedyvatelniy dozor — dushman va joy haqida ma’lumot yig‘uvchi bo‘linma.' },
  { term: 'BSL-110', abbr: 'BSL', category: 'Muhandislik', definition: 'Bolshaya sapernaya lopata — umumiy uzunligi 110 sm bo‘lgan katta sapyor belkuragi.' },
  { term: 'BTR-80', abbr: 'BTR', category: 'Texnika', definition: 'Bronetransportyor — 8×8 g‘ildirak formulali, KPVT 14,5 mm li zirhli transportyor.' },
  { term: 'Chas “Ch”', category: 'Taktika', definition: 'Bo‘linmalarning hujum oldi chegarasini kesib o‘tish vaqti.' },
  { term: 'Chaqiruv signali (Pozivnoy)', category: 'Aloqa', definition: 'Radioaloqada abonentlar va bo‘linmalarni yashirin nomlash uchun shartli nom.' },
  { term: 'CHQBT', abbr: 'CHQBT', category: 'Nizomlar', definition: 'Chaqiruvga qadar boshlang‘ich tayyorgarlik (688-son qaror, 2025-yil).' },
  { term: 'Degazatsiya', category: 'OQQH', definition: 'Zaharlovchi moddalarni kimyoviy, mexanik yoki fizik usulda zararsizlantirish.' },
  { term: 'Derivatsiya', category: 'Otish', definition: 'Aylanuvchi o‘qning otish tekisligidan yon tomonga og‘ishi (o‘ngga burilgan o‘yiqda — o‘ngga).' },
  { term: 'Dezaktivatsiya', category: 'OQQH', definition: 'Radioaktiv chang va moddalarni qurol, texnika, kiyim va joydan olib tashlash.' },
  { term: 'Dezinfeksiya', category: 'OQQH', definition: 'Yuqumli kasallik qo‘zg‘atuvchilari (mikroblar)ni yo‘q qilish jarayoni.' },
  { term: 'Distansiya', category: 'Saf', definition: 'Oldinma-ketin turgan harbiy xizmatchilar yoki texnikalar orasidagi chuqurlik bo‘yicha masofa.' },
  { term: 'DOT', abbr: 'DOT', category: 'Muhandislik', definition: 'Dolgovremennaya ognevaya tochka — temir-beton uzoq muddatli olov nuqtasi.' },
  { term: 'DP-5V', abbr: 'DP-5V', category: 'OQQH', definition: 'Gamma-nurlanish darajasini (R/soat va mR/soat) o‘lchovchi dozimetrik asbob.' },
  { term: 'Dulo tormozi-kompensatori', category: 'Qurollar', definition: 'Porox gazlaridan foydalanib, qaytarish va stvol ko‘tarilishini kamaytiruvchi moslama.' },
  { term: 'EDP', abbr: 'EDP', category: 'Muhandislik', definition: 'Elektr detonator — zaryadni masofadan elektr toki bilan sinxron portlatish vositasi.' },
  { term: 'EMI (EMP)', abbr: 'EMI', category: 'OQQH', definition: 'Yadro portlashining elektromagnit impulsi — radioelektron apparatlarni ishdan chiqaradi.' },
  { term: 'Flang (qanot)', category: 'Saf', definition: 'Safning o‘ng va chap chetki tomonlari.' },
  { term: 'Fronta (old)', category: 'Saf', definition: 'Safning harbiy xizmatchilar qarab turgan oldingi tomoni.' },
  { term: 'Gorizontallar (izogipslar)', category: 'Topografiya', definition: 'Xaritada dengiz sathidan bir xil balandlikdagi nuqtalarni birlashtiruvchi jigarrang chiziqlar.' },
  { term: 'GP-25', abbr: 'GP-25', category: 'Qurollar', definition: 'Granatomyot podstvolniy — avtomat stvoli ostiga o‘rnatiladigan 40 mm granatomyot.' },
  { term: 'Grey (Gy)', abbr: 'Gy', category: 'OQQH', definition: 'Yutilgan ionlashtiruvchi nurlanish dozasining SI birligi (1 J/kg).' },
  { term: 'Interval', category: 'Saf', definition: 'Yonma-yon turgan harbiy xizmatchilar orasidagi front bo‘yicha oraliq.' },
  { term: 'Iprit', category: 'OQQH', definition: 'Teri-yara hosil qiluvchi, xantal/sarimsoq hidli zaharlovchi modda.' },
  { term: 'IPP', abbr: 'IPP', category: 'OQQH', definition: 'Individualniy protivoximicheskiy paket — teri va kiyimni kimyoviy tozalash paketi.' },
  { term: 'Jangovar tartib', category: 'Taktika', definition: 'Bo‘linmalarning jang olib borish uchun joylashuvi va tuzilishi.' },
  { term: 'Jgut', category: 'Tibbiyot', definition: 'Arterial qon ketishni to‘xtatish uchun yaradan yuqoriga bog‘lanadigan siquvchi tasma.' },
  { term: 'Kalibr', category: 'Qurollar', definition: 'Stvol kanalining ichki diametri (millimetrda o‘lchanadi).' },
  { term: 'Kiberxavfsizlik', category: 'Ma’naviyat', definition: '2022-yil 15-apreldagi Qonunga ko‘ra axborot tizimlarini ruxsatsiz hujumlardan himoyalash.' },
  { term: 'Klinik o‘lim', category: 'Tibbiyot', definition: 'Hushsizlik, nafas va yurak urishining to‘xtashi, ko‘z qorachig‘i kengayishi.' },
  { term: 'Kolonna', category: 'Saf', definition: 'Harbiy xizmatchilar yoki texnikalar oldinma-ketin joylashgan saf turi.' },
  { term: 'Magnit og‘ish (deklinatsiya)', category: 'Topografiya', definition: 'Magnit va haqiqiy (geografik) meridian orasidagi burchak.' },
  { term: 'Maskirovka', category: 'Muhandislik', definition: 'Dushmanni bo‘linmalar joylashuvi va harakatlari haqida chalg‘itish choralari.' },
  { term: 'Minglik (tyasyachnaya)', category: 'Topografiya', definition: 'Aylananing 1/6000 qismiga teng burchak birligi (D = B×1000 / U).' },
  { term: 'MON-50', abbr: 'MON-50', category: 'Muhandislik', definition: '485 ta po‘lat sharcha sochadigan yo‘naltirilgan parchalanuvchi mina (50 m, 54°).' },
  { term: 'MPL-50', abbr: 'MPL-50', category: 'Muhandislik', definition: 'Malaya pexotnaya lopata — umumiy uzunligi ~50 sm kichik piyoda belkuragi.' },
  { term: 'Okklyuzion bog‘lam', category: 'Tibbiyot', definition: 'Ochiq pnevmotoraksda ko‘krak bo‘shlig‘iga havo kirmasligi uchun qo‘yiladigan germetik bog‘lam.' },
  { term: 'OQQ', abbr: 'OQQ', category: 'OQQH', definition: 'Ommaviy qirg‘in qurollari: yadroviy, kimyoviy va biologik qurollar.' },
  { term: 'OZK', abbr: 'OZK', category: 'OQQH', definition: 'Obshchevoyskovoy zashchitniy komplekt — plash, paypoq va qo‘lqop.' },
  { term: 'OZM-72', abbr: 'OZM-72', category: 'Muhandislik', definition: 'Yerdan sakrab havoda portlaydigan aylana parchalanuvchi mina (25 m).' },
  { term: 'Parol va otziv', category: 'Nizomlar', definition: 'Tunda o‘z harbiy xizmatchilarini dushmandan ajratib olish uchun maxfiy so‘zlar.' },
  { term: 'PF-23 (2025)', abbr: 'PF-23', category: 'Nizomlar', definition: '2025-yil 14-fevraldagi Prezident farmoni — yangi harbiy nizomlar to‘plami.' },
  { term: 'PKM', abbr: 'PKM', category: 'Qurollar', definition: 'Pulemyot Kalashnikova modernizatsiyalangan (7,62×54R mm, 7,5 kg).' },
  { term: 'PM', abbr: 'PM', category: 'Qurollar', definition: 'Pistolet Makarova (9×18 mm, 8 patron, 1951-yil).' },
  { term: 'PMN', abbr: 'PMN', category: 'Muhandislik', definition: 'Bosimli piyodaga qarshi mina (bakelit korpus, metall detektor uchun qiyin).' },
  { term: 'PQ-134 (2026)', abbr: 'PQ-134', category: 'Ma’naviyat', definition: '2026-yil 7-aprel qarori — muddatli xizmatchilar uchun ta’lim va bandlik imtiyozlari.' },
  { term: 'PSO-1', abbr: 'PSO-1', category: 'Qurollar', definition: 'SVD snayper miltig‘ining 4× kattalashtiruvchi optik ko‘rish moslamasi.' },
  { term: 'RGD-5', abbr: 'RGD-5', category: 'Qurollar', definition: 'Hujumkor qo‘l granatasi (310 g, 110 g TNT, radius 25 m).' },
  { term: 'RPG-7V', abbr: 'RPG-7', category: 'Qurollar', definition: '40 mm tankka qarshi qo‘l granatomyoti (PG-7V 85 mm, 260 mm zirh teshadi).' },
  { term: 'Shchup', category: 'Muhandislik', definition: 'Minalarni past burchak ostida ehtiyotkorona izlash uchun ishlatiladigan tayoq.' },
  { term: 'Soatbon (chasovoy)', category: 'Nizomlar', definition: 'O‘ziga topshirilgan postni qo‘riqlayotgan qurolli daxlsiz qorovul.' },
  { term: 'Subordinatsiya', category: 'Nizomlar', definition: 'Kichik unvon/lavozimdagi shaxsning kattasiga qat’iy bo‘ysunish tartibi.' },
  { term: 'SVD', abbr: 'SVD', category: 'Qurollar', definition: 'Snayperskaya vintovka Dragunova (7,62×54R mm, 1963-yil, 10 patron).' },
  { term: 'TM-62M', abbr: 'TM-62', category: 'Muhandislik', definition: 'Tankka qarshi metall mina (10 kg, 7,5 kg TNT, Ø320 mm).' },
  { term: 'Traektoriya', category: 'Otish', definition: 'O‘qning havoda uchishida massa markazi chizadigan egri chiziq.' },
  { term: 'TTX', abbr: 'TTX', category: 'Qurollar', definition: 'Taktik-texnik xususiyatlar — qurol/texnikaning kalibr, massa, tezlik va uzoqlik ko‘rsatkichlari.' },
  { term: 'UZRGM', abbr: 'UZRGM', category: 'Qurollar', definition: 'Qo‘l granatalari uchun birlashtirilgan modernizatsiyalangan zapal (3,2–4,2 s).' },
  { term: 'VPXR', abbr: 'VPXR', category: 'OQQH', definition: 'Voyskovoy pribor ximicheskoy razvedki — kimyoviy razvedka asbobi.' },
  { term: 'Yakkaboshchilik', category: 'Nizomlar', definition: 'Komandirning shaxsan qaror qabul qilish, buyruq berish va javob berish huquqi.' },
  { term: 'Zivert (Sv)', abbr: 'Sv', category: 'OQQH', definition: 'Nurlanishning biologik (ekvivalent va samarali) dozasini oʻlchovchi SI birligi.', source: 'Umumiy fizika / OQQH qoʻllanmasi' },
  { term: 'AK-74M', abbr: 'AK-74M', category: 'Qurollar', definition: 'Bukiluvchi plastik qoʻndoqli, 5,45×39 mm kalibrli modernizatsiyalangan Kalashnikov avtomati (1991-yil).', source: 'Rasmiy TTX maʼlumotnomasi' },
  { term: 'AKM', abbr: 'AKM', category: 'Qurollar', definition: '7,62×39 mm patron bilan otadigan, 30 patronli modernizatsiyalangan Kalashnikov avtomati (1959-yil).', source: 'Rasmiy TTX maʼlumotnomasi' },
  { term: 'AKS-74U', abbr: 'AKS-74U', category: 'Qurollar', definition: 'Stvoli 206,5 mm gacha qisqartirilgan 5,45×39 mm avtomat (ekipaj va desant uchun).', source: 'Rasmiy TTX maʼlumotnomasi' },
  { term: 'APS (Stechkin)', abbr: 'APS', category: 'Qurollar', definition: '9×18 mm kalibrli, 20 patronli avtomatik otish rejimiga ega pistolet (1951-yil).', source: 'Rasmiy TTX maʼlumotnomasi' },
  { term: 'RPK-74', abbr: 'RPK-74', category: 'Qurollar', definition: '5,45×39 mm kalibrli, 45 patronli boʻlinma yengil qoʻl pulemyoti (1974-yil).', source: 'Rasmiy TTX maʼlumotnomasi' },
  { term: 'NSV “Utyos”', abbr: 'NSV', category: 'Qurollar', definition: '12,7×108 mm yirik kalibrli pulemyot, zirhi yengil texnika va havo nishonlari uchun.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'F-1 granatasi', abbr: 'F-1', category: 'Qurollar', definition: 'Quyma choʻyan korpusli mudofaa qoʻl granatasi (600 g, 60 g trotil, parchalanish radiusi 200 m).', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'PG-7V', abbr: 'PG-7V', category: 'Qurollar', definition: 'RPG-7 granatomyoti uchun 85 mm kumulyativ tankka qarshi granata (260 mm zirh teshadi).', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'PGO-7', abbr: 'PGO-7', category: 'Qurollar', definition: 'RPG-7 granatomyotining 2,7× kattalashtiruvchi optik koʻrish moslamasi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Toʻgʻri otish masofasi', category: 'Otish', definition: 'Traektoriyaning eng yuqori nuqtasi nishon balandligidan oshmaydigan eng katta otish masofasi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Moʻljallash chizigʻi', category: 'Otish', definition: 'Otuvchining koʻzidan orqa koʻrgich kesimi va old koʻrgich uchi orqali nishonga oʻtkazilgan toʻgʻri chiziq.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Otish chizigʻi', category: 'Otish', definition: 'Otish paytida stvol kanali oʻqining davomi boʻyicha oʻtgan toʻgʻri chiziq.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Tarqalish (razbros)', category: 'Otish', definition: 'Bir xil sharoitda otilgan oʻqlarning turli traektoriya boʻylab uchib nishon atrofida sochilishi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Koʻtarilish burchagi', category: 'Otish', definition: 'Otish chizigʻi bilan ufq (gorizont) chizigʻi orasidagi burchak.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Tushish burchagi', category: 'Otish', definition: 'Traektoriyaning tushish nuqtasiga oʻtkazilgan urinma bilan ufq chizigʻi orasidagi burchak.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Izlovchi oʻq', category: 'Otish', definition: 'Uchi yashil rangga boʻyalgan, uchish yoʻlini koʻrsatuvchi va nishonni belgilovchi oʻq.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Zirh teshuvchi oʻq', category: 'Otish', definition: 'Uchi qora rangga boʻyalgan, qattiq poʻlat oʻzakli zirh teshuvchi oʻq.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Hujum jangi', category: 'Taktika', definition: 'Dushmanni tor-mor etish va belgilangan marrani egallash uchun olib boriladigan asosiy jang turi.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Mudofaa jangi', category: 'Taktika', definition: 'Dushman hujumini qaytarish, unga talafot yetkazish va marrani saqlab qolishga qaratilgan jang.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Uchrashuv jangi', category: 'Taktika', definition: 'Ikkala tomon ham harakatda boʻlib toʻqnashganda yuzaga keladigan jang turi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Qarshi hujum', category: 'Taktika', definition: 'Mudofaaga yorib kirgan dushman guruhini yoʻq qilish va holatni tiklash uchun beriladigan zarba.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Qamrab olish', category: 'Taktika', definition: 'Dushmanni yon va ortdan ushlashga qaratilgan taktik hujum harakati.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Chekinish', category: 'Taktika', definition: 'Qoʻshinlarni dushman zarbasidan chiqarib yangi chiziqqa oʻtkazish boʻyicha tartibli harakat.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Kuzatuv posti', category: 'Taktika', definition: 'Odatda 2–3 harbiy xizmatchidan iborat boʻlib, dushman va joyni uzluksiz kuzatuvchi post.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'BM-21 “Grad”', abbr: 'BM-21', category: 'Artilleriya', definition: '40 ta yoʻnaltiruvchili 122 mm reaktiv zalp oʻt ochish tizimi.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'D-30 gaubitsasi', abbr: 'D-30', category: 'Artilleriya', definition: '122 mm li tortiluvchi dala gaubitsasi (360° doiraviy otish sektori).', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'ZSU-23-4 “Shilka”', abbr: 'ZSU', category: 'Havo mudofaasi', definition: '4 ta 23 mm avtomatik toʻpga ega oʻziyurar zenit qurilmasi.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'T-72 tanki', abbr: 'T-72', category: 'Texnika', definition: '125 mm silliq stvolli toʻp bilan qurollangan, 3 kishilik ekipajga ega asosiy jangovar tank.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Relyef kesimi balandligi', category: 'Topografiya', definition: 'Topografik xaritada qoʻshni gorizontallar orasidagi vertikal balandlik farqi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Teskari azimut', category: 'Topografiya', definition: 'Toʻgʻri azimut 180° dan kichik boʻlsa +180°, katta boʻlsa −180° qilib topiladigan yoʻnalish.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Adrianov kompasi', category: 'Topografiya', definition: 'Magnit azimutini aniqlash uchun ishlatiladigan harbiy choʻntak kompasi.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Shartli belgilar (xarita)', category: 'Topografiya', definition: 'Masshtabli, masshtabsiz va chiziqli turlarga boʻlinuvchi topografik belgilar tizimi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Yurak-oʻpka reanimatsiyasi', abbr: 'YUR', category: 'Tibbiyot', definition: 'Kattalarda 30 ta koʻkrak bosimi va 2 ta sunʼiy nafas nisbatida bajariladigan tiklash usuli.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Pnevmotoraks (ochiq)', category: 'Tibbiyot', definition: 'Koʻkrak qafasi yaralanishida havo kirishi; okklyuzion (germetik) bogʻlam qoʻyiladi.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Shina (immobilizatsiya)', category: 'Tibbiyot', definition: 'Suyak singanda sinish joyidan yuqori va pastki kamida ikkita boʻgʻimni harakatsizlantirish vositasi.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Arterial qon ketish', category: 'Tibbiyot', definition: 'Och qizil qonning pulsatsiyalanib otilib chiqishi; jgut yaradan yuqoriga qoʻyiladi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Venoz qon ketish', category: 'Tibbiyot', definition: 'Toʻq qizil qonning tekis oqib chiqishi; bosuvchi bogʻlam qoʻllaniladi.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Kuyish (II daraja)', category: 'Tibbiyot', definition: 'Teri qizarishi bilan birga suyuqlikli pufakchalar paydo boʻlishi bilan kechadigan kuyish.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Transheya', category: 'Muhandislik', definition: 'Boʻlinmalarning jang olib borishi va yashirin harakatlanishi uchun qazilgan uzun xandaq.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Okop (yakka)', category: 'Muhandislik', definition: 'Yotib 30 sm, tizzalab 60 sm, tik turib otish uchun 110 sm chuqurlikdagi yakka pana.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'POMZ-2M', abbr: 'POMZ-2M', category: 'Muhandislik', definition: 'Qoziqqa oʻrnatilib tortuvchi sim bilan ishga tushadigan piyodaga qarshi mina (75 g TNT, 4 m).', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Trotil (TNT)', abbr: 'TNT', category: 'Muhandislik', definition: 'Brizant portlovchi modda: zichligi ~1,6 g/sm³, detonatsiya tezligi ~6900 m/s.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Pilik shnuri', category: 'Muhandislik', definition: 'Taxminan 1 sm/s tezlikda yonuvchi oʻt oʻtkazuvchi shnur (1 m ≈ 100 soniya).', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Mina maydoni yoʻlagi', category: 'Muhandislik', definition: 'Piyodalar uchun kamida 6–8 m, texnika uchun 8–10 m kenglikda ochiladigan xavfsiz oʻtish yoʻlagi.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Portlamaydigan toʻsiqlar', category: 'Muhandislik', definition: 'Tikanli sim, tankka qarshi ariq, daraxt va yoʻl toʻsiqlari.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Alfa-nurlanish', category: 'OQQH', definition: 'Eng kam kirib boruvchi ionlashtiruvchi nurlanish; qogʻoz varagʻi yoki kiyim bilan toʻsiladi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Beta-nurlanish', category: 'OQQH', definition: 'Yupqa metall (masalan, alyuminiy) plastinka yordamida toʻsiladigan zarrachalar oqimi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Gamma-nurlanish', category: 'OQQH', definition: 'Eng yuqori kirib boruvchi nurlanish; qalin beton, tuproq yoki qoʻrgʻoshin bilan himoyalaniladi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Zarin va Zoman', category: 'OQQH', definition: 'Asab-falaj qiluvchi (koʻz qorachigʻini toraytiruvchi, tirishish keltirib chiqaruvchi) zaharlovchi moddalar.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Fosgen', category: 'OQQH', definition: 'Chirigan pichan yoki olma hidli, boʻgʻuvchi guruhga kiruvchi zaharlovchi modda.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Sianid kislotasi', category: 'OQQH', definition: 'Achchiq bodom hidli, umumzaharli guruhga mansub zaharlovchi modda.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Karantin', category: 'OQQH', definition: 'Yuqumli kasallik tarqalishining oldini olish uchun oʻchoqni toʻliq ajratib qoʻyish tartibi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Sanitariya ishlovi', category: 'OQQH', definition: 'Odamlar terisi va kiyimini radioaktiv, kimyoviy va biologik moddalardan qisman yoki toʻliq tozalash.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Indikator naycha', category: 'OQQH', definition: 'Zaharlovchi modda turini rangi oʻzgarishi orqali aniqlaydigan VPXR elementi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'UKV (VHF) diapazoni', abbr: 'VHF', category: 'Aloqa', definition: '30–300 MGs chastota oraligʻidagi harbiy dala radioaloqa toʻlqin diapazoni.', source: 'Radioaloqa qoʻllanmasi' },
  { term: 'Qoʻshin razvedkasi', category: 'Razvedka', definition: 'Dushman, joy va ob-havo haqida maʼlumot yigʻuvchi asosiy razvedka turlaridan biri.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Harbiy sir', category: 'Xavfsizlik', definition: 'Oshkor etilishi davlat mudofaa qobiliyatiga zarar yetkazadigan maxfiy harbiy maʼlumotlar.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Fishing (phishing)', category: 'Xavfsizlik', definition: 'Yolgʻon havola yoki xabar orqali parol va shaxsiy maʼlumotlarni oʻgʻirlash usuli.', source: 'Kiberxavfsizlik qonuni (2022)' },
  { term: 'Ichki xizmat nizomi', category: 'Nizomlar', definition: 'PF-23 (14.02.2025) bilan tasdiqlangan, kunlik tartib va huquq-majburiyatlarni belgilovchi nizom.', source: 'PF-23 (14.02.2025)' },
  { term: 'Intizom nizomi', category: 'Nizomlar', definition: 'PF-23 (14.02.2025) bilan tasdiqlangan, ragʻbatlantirish va intizomiy choralarni tartibga soluvchi nizom.', source: 'PF-23 (14.02.2025)' },
  { term: 'Garnizon va qorovullik nizomi', category: 'Nizomlar', definition: 'PF-23 (3-ilova) bilan tasdiqlangan, qorovullik va garnizon tadbirlarini belgilovchi nizom.', source: 'PF-23 (14.02.2025)' },
  { term: 'Saf nizomi', category: 'Saf', definition: 'Saf amallari, front, flang, interval, distansiya va kolonna qoidalarini belgilovchi nizom.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Harbiy qasamyod', category: 'Nizomlar', definition: 'Harbiy xizmatchining Vatanga sadoqat, qonun va nizomlarga rioya qilish haqidagi tantanali vaʼdasi.', source: '436-II Qonuni (12.12.2002)' },
  { term: 'Sutkalik naryad', category: 'Nizomlar', definition: '24 soat davomida ichki tartib va qoʻriqlashni taʼminlovchi navbatchi tarkib.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: '436-II-son Qonun', abbr: '436-II', category: 'Nizomlar', definition: '“Umumiy harbiy majburiyat va harbiy xizmat toʻgʻrisida”gi Qonun (12.12.2002, kuchga kirishi 11.02.2003).', source: 'lex.uz · 436-II' },
  { term: 'PQ-3215 (2020)', abbr: 'PQ-3215', category: 'Nizomlar', definition: 'Tavsiyanoma testi Nizomi (31.01.2020): 100 savol, 110 ball, 3 soat; harbiy OTMga +50% imtiyoz.', source: 'https://lex.uz/mact/-4723315' },
  { term: 'Oliy Bosh Qoʻmondon', category: 'Maʼnaviyat', definition: 'Konstitutsiyaga koʻra Oʻzbekiston Respublikasi Prezidenti Qurolli Kuchlar Oliy Bosh Qoʻmondonidir.', source: 'Konstitutsiya (2023)' },
  { term: 'Konstitutsiya (2023)', category: 'Maʼnaviyat', definition: '2023-yil 30-aprel referendumida qabul qilingan yangi tahrir: 155 modda, 6 boʻlim, 65 senator.', source: 'lex.uz/docs/6451070' },
  { term: 'Temurbeklar maktabi', category: 'Maʼnaviyat', definition: 'Harbiy-akademik litsey turidagi ixtisoslashtirilgan oʻquv muassasasi.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Sohibqiron', category: 'Maʼnaviyat', definition: 'Amir Temur unvoni — “omadli yulduz ostida tugʻilgan, baxt egasi hukmdor”.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Birinchi Renessans', category: 'Maʼnaviyat', definition: 'IX–XII asrlarda Markaziy Osiyoda ilm-fan va maʼrifat yuksalish davri (Xorazmiy, Ibn Sino, Beruniy).', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Ikkinchi Renessans', category: 'Maʼnaviyat', definition: 'XIV–XVI asrlarda Temuriylar davri yuksalishi (Ulugʻbek, Navoiy, Bobur, Koshiy).', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Bagʻrikenglik (tolerantiya)', category: 'Maʼnaviyat', definition: 'Turli millat va din vakillariga hurmat va sabr-toqat bilan munosabatda boʻlish tamoyili.', source: 'Tayyorgarlik 900 savol.pdf' },
  { term: 'Xavfsizlik kvotasi (40%)', abbr: '40%', category: 'Nizomlar', definition: 'PQ-3215 ga koʻra harbiy qism shaxsiy tarkibining 40% igacha tavsiyanoma berilishi mumkin.', source: 'https://lex.uz/mact/-4723315' },
  { term: 'Logistika (taʼminot)', category: 'Logistika', definition: 'Boʻlinmalarni oʻq-dori, oziq-ovqat, suv, yoqilgʻi va kiyim-kechak bilan uzluksiz taʼminlash tizimi.', source: 'Harbiy oʻquv normativlari' },
  { term: 'Chidamlilik (3000 m)', category: 'Jismoniy', definition: '3000 metrga kross yugurish harbiy xizmatchining umumiy jismoniy chidamliligini baholaydi.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Toʻsiqlar yoʻlagi', category: 'Jismoniy', definition: 'Tabiiy va sunʼiy toʻsiqlarni jangovar sharoitda tezkor yengib oʻtish koʻnikmasini shakllantiruvchi maydon.', source: 'Harbiy Tayyorgarlik 1–3 qism.pdf' },
  { term: 'Dirixle prinsipi', category: 'Mantiq', definition: 'K xil rangdan kamida M ta bir xil chiqishi uchun eng kam olish soni: K·(M − 1) + 1.', source: 'Mantiqiy masalalar toʻplami' },
  { term: 'Venn (toʻplamlar) qoidasi', category: 'Mantiq', definition: 'Hech birini tanlamaganlar soni = Jami − (A + B − ikkalasi).', source: 'Mantiqiy masalalar toʻplami' },
  { term: 'Kombinatsiya C(n,k)', abbr: 'C(n,k)', category: 'Matematika', definition: 'Tartib muhim boʻlmagan tanlovlar soni: n! / [k!(n − k)!].', source: 'Algebra asoslari (maktab kursi)' },
  { term: 'Oʻrinlashtirish A(n,k)', abbr: 'A(n,k)', category: 'Matematika', definition: 'Tartib muhim boʻlgan tanlovlar soni: n! / (n − k)!.', source: 'Algebra asoslari (maktab kursi)' },
  { term: 'Diskriminant (D)', abbr: 'D', category: 'Matematika', definition: 'ax² + bx + c = 0 kvadrat tenglama ildizlari sonini belgilovchi ifoda: D = b² − 4ac.', source: 'Algebra asoslari (maktab kursi)' },
  { term: 'Pifagor teoremasi', category: 'Matematika', definition: 'Toʻgʻri burchakli uchburchakda gipotenuza kvadrati katetlar kvadratlari yigʻindisiga teng: c² = a² + b².', source: 'Geometriya kursi' },
  { term: 'Arifmetik progressiya', category: 'Matematika', definition: 'Qoʻshni hadlari farqi oʻzgarmas d boʻlgan ketma-ketlik: aₙ = a₁ + (n − 1)d.', source: 'Algebra asoslari (maktab kursi)' },
  { term: 'Geometrik progressiya', category: 'Matematika', definition: 'Qoʻshni hadlari nisbati oʻzgarmas q boʻlgan ketma-ketlik: bₙ = b₁·qⁿ⁻¹.', source: 'Algebra asoslari (maktab kursi)' },
  { term: 'Kinetik energiya', abbr: 'Eₖ', category: 'Fizika', definition: 'Harakatlanayotgan jism energiyasi: Eₖ = mv² / 2 (birligi — joul, J).', source: 'Klassik mexanika kursi' },
  { term: 'Gidrostatik bosim', abbr: 'P', category: 'Fizika', definition: 'Suyuqlik ustuni hosil qiluvchi bosim: P = ρgh (birligi — paskal, Pa).', source: 'Gidrostatika kursi' },
  { term: 'Mexanik quvvat', abbr: 'P', category: 'Fizika', definition: 'Vaqt birligida bajarilgan ish: P = A / t (birligi — vatt, W).', source: 'Klassik mexanika kursi' },
  { term: 'Foydali ish koeffitsienti', abbr: 'FIK', category: 'Fizika', definition: 'Foydali ishning sarflangan toʻliq ishga nisbati: η = (A_f / A_s) × 100%.', source: 'Klassik mexanika kursi' },
];

export const PARTNERS = [
  { abbr: 'OQK', name: 'Ochiq Harbiy Nizomlar', desc: 'PF-23 (2025) va umumharbiy nizomlar arxivi' },
  { abbr: 'LEX', name: 'Huquqiy Axborot Bazasi', desc: '2023-yilgi Konstitutsiya va PQ-134 (2026) qarori' },
  { abbr: 'TTX', name: 'Texnik Spetsifikatsiyalar', desc: 'Qurol-yarog‘ va zirhli texnika 3D ma’lumotnomalari' },
  { abbr: 'MED', name: 'Taktik Tibbiyot Standarti', desc: 'Birinchi yordam va reanimatsiya protokollari' },
  { abbr: 'TOPO', name: 'Topografiya Atlasi', desc: 'Minglik shkalasi, azimut va masshtab darsliklari' },
  { abbr: 'STEM', name: 'Matematika va Fizika Banki', desc: 'Imtihon uchun aniq masala va formula to‘plami' },
];

export const FAQ_ITEMS = [
  {
    q: 'Biletlar qanday tuzilgan va nechta savol bor?',
    a: 'Platformada 4 ta PDF fayl to‘liq solishtirilib, takrorlangan savollar olib tashlangan holda jami 5 000 ta yagona savol jamlangan. Ular 100 ta biletga (har birida 50 savoldan) ketma-ket bo‘lingan: 20 jangovar, 10 ma’naviy-ma’rifiy, 10 mantiq, 5 matematika va 5 fizika.',
  },
  {
    q: 'Imtihon rejimi biletlardan nimasi bilan farq qiladi?',
    a: 'Biletlarda savollar bo‘limlar bo‘yicha ketma-ket joylashgan (1×50 yoki 2×25). PQ-3215 (31.01.2020) ga muvofiq rasmiy imtihon simulyatorida 100 ta aralash savol uchun 3 soat (180 daqiqa) beriladi; maks. 110 ball (40×1.2 + 20×1.1 + 20×1 + 10×1 + 10×1). Savol taymeri ixtiyoriy ravishda yoqiladi.',
  },
  {
    q: 'Adminlikka kimlar so‘rov yuborishi mumkin?',
    a: 'Platformada ko‘pi bilan 2 ta admin tayinlanadi va adminlikka faqat kichik ofitser (Leytenant) va undan yuqori unvondagi harbiy xizmatchilar da’vogarlik qilishi mumkin. Tasdiqlash huquqi faqat platforma egasida (botguest656@gmail.com).',
  },
  {
    q: '3D harbiy ensiklopediya nimalarni qamrab oladi?',
    a: 'Ensiklopediya barcha 24 ta fan boʻyicha maʼlumotlarni, 10 ta noyob fotorealistik 3D studiya renderlarini (AK-74 oilasi, SVD va PM, granatalar, minalar, zirhli texnika, artilleriya/OQQH, nizom va topografiya, tibbiyot va aloqa, tarix va Konstitutsiya, mantiq/matematika/fizika) hamda 150 dan ortiq manbali harbiy terminlar lugʻatini oʻz ichiga oladi.',
  },
];

export function createInitialState(): AppState {
  return {
    lang: 'uz-latn',
    previewRole: null,
    xp: 240,
    streak: 3,
    bookmarks: ['pdf4-1', 'pdf4-47'],
    mistakes: [],
    notes: {
      'pdf4-150': 'RGD-5: 310 g umumiy, 110 g trotil, radius 25 m.',
    },
    history: [],
    customQuestions: [],
    moderatedOverrides: {},
    admins: [], // Empty by default — Owner adds up to 2 officer-rank admins
    audit: [],
    reports: [],
    srs: {},
    soundEnabled: true,
  };
}
