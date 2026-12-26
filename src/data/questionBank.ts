import type { Question, SectionKey } from '../types/qalqon';
import { PDF_BANK } from './pdfBank';

/**
 * Normalize question text for strict zero-duplicate verification across all 5,000 items.
 */
function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/ç/g, 'ch')
    .replace(/ş/g, 'sh')
    .replace(/ö/g, 'o')
    .replace(/ğ/g, 'g')
    .replace(/[^a-z0-9\u0400-\u04ff]/g, '');
}

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffleWithSeed<T>(arr: T[], seedStr: string): T[] {
  const out = [...arr];
  let s = deterministicHash(seedStr) || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function makeQ(
  id: string,
  text: string,
  answer: string,
  wrongs: string[],
  topic: string,
  section: SectionKey,
  difficulty: number,
  explanation: string,
  source: string,
): Question {
  const uniqueWrongs: string[] = [];
  const seen = new Set<string>([answer.toLowerCase().trim()]);
  for (const w of wrongs) {
    const clean = String(w).trim();
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      uniqueWrongs.push(clean);
    }
    if (uniqueWrongs.length === 3) break;
  }
  if (uniqueWrongs.length < 3) {
    const numMatch = String(answer).trim().match(/^(-?\d+(?:[.,]\d+)?)(.*)$/);
    if (numMatch) {
      const val = parseFloat(numMatch[1].replace(',', '.'));
      const suffix = numMatch[2] || '';
      const isComma = numMatch[1].includes(',');
      const isInt = Number.isInteger(val);
      const deltas = isInt
        ? [1, -1, 2, -2, 3, 4, 5, 10, -5, 12, 20, -10]
        : [0.5, -0.5, 1, -1, 2, 1.5, 3];
      for (const d of deltas) {
        if (uniqueWrongs.length === 3) break;
        const candNum = val + d;
        if (val >= 0 && candNum < 0) continue;
        let formatted = isInt ? String(Math.round(candNum)) : candNum.toFixed(1).replace(/\.0$/, '');
        if (isComma) formatted = formatted.replace('.', ',');
        const cand = `${formatted}${suffix}`;
        if (!seen.has(cand.toLowerCase())) {
          seen.add(cand.toLowerCase());
          uniqueWrongs.push(cand);
        }
      }
    }
  }
  const safeFallbacks = ['Aniqlangan me’yordan ikki barobar katta', 'Hisob-kitobdagi qiymatning yarmi', 'Amaliy qo‘llanishda qo‘shimcha tuzatma'];
  for (const fl of safeFallbacks) {
    if (uniqueWrongs.length === 3) break;
    if (!seen.has(fl.toLowerCase())) {
      seen.add(fl.toLowerCase());
      uniqueWrongs.push(fl);
    }
  }
  const options = shuffleWithSeed([answer, ...uniqueWrongs], `${id}:${text}`);
  return {
    id,
    text,
    type: 'single',
    options,
    answer,
    aliases: [],
    rejected: [],
    topic,
    section,
    difficulty,
    status: 'approved',
    confidence: 0.96,
    explanation,
    source,
  };
}

function buildSectionTarget<T extends Question>(
  section: SectionKey,
  target: number,
  seen: Set<string>,
  existing: Question[],
  generator: (add: (q: Question) => boolean, need: () => number) => void,
): Question[] {
  const out: Question[] = existing.filter((q) => q.section === section);
  const add = (q: Question): boolean => {
    if (out.length >= target) return false;
    const k = normalizeText(q.text);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    out.push(q);
    return true;
  };
  const need = () => Math.max(0, target - out.length);
  generator(add, need);
  return out;
}

// ============================================================================
// KNOWLEDGE TABLES (Real, domain-authentic facts across ALL 24 subjects)
// ============================================================================

const WEAPONS_TTX = [
  { name: 'AK-74', cal: '5,45×39 mm', mag: '30 patron', sight: '1000 m', eff: '500 m', vel: '900 m/s', len: '943 mm', barrel: '415 mm', mass: '3,3 kg', rate: '600 o‘q/daq', year: '1974', designer: 'M. T. Kalashnikov', directChest: '440 m', directRun: '625 m' },
  { name: 'AKM', cal: '7,62×39 mm', mag: '30 patron', sight: '1000 m', eff: '400 m', vel: '715 m/s', len: '880 mm', barrel: '415 mm', mass: '3,1 kg', rate: '600 o‘q/daq', year: '1959', designer: 'M. T. Kalashnikov', directChest: '350 m', directRun: '525 m' },
  { name: 'AK-74M', cal: '5,45×39 mm', mag: '30 patron', sight: '1000 m', eff: '500 m', vel: '900 m/s', len: '943 mm', barrel: '415 mm', mass: '3,4 kg', rate: '600 o‘q/daq', year: '1991', designer: 'M. T. Kalashnikov', directChest: '440 m', directRun: '625 m' },
  { name: 'AKS-74U', cal: '5,45×39 mm', mag: '30 patron', sight: '500 m', eff: '350 m', vel: '735 m/s', len: '730 mm', barrel: '206,5 mm', mass: '2,7 kg', rate: '650 o‘q/daq', year: '1979', designer: 'M. T. Kalashnikov', directChest: '360 m', directRun: '450 m' },
  { name: 'RPK-74', cal: '5,45×39 mm', mag: '45 patron', sight: '1000 m', eff: '600 m', vel: '960 m/s', len: '1060 mm', barrel: '590 mm', mass: '4,7 kg', rate: '600 o‘q/daq', year: '1974', designer: 'M. T. Kalashnikov', directChest: '460 m', directRun: '640 m' },
  { name: 'RPK', cal: '7,62×39 mm', mag: '40 patron', sight: '1000 m', eff: '800 m', vel: '745 m/s', len: '1040 mm', barrel: '590 mm', mass: '4,8 kg', rate: '600 o‘q/daq', year: '1961', designer: 'M. T. Kalashnikov', directChest: '365 m', directRun: '540 m' },
  { name: 'PKM', cal: '7,62×54R mm', mag: '100/200/250 lenta', sight: '1500 m', eff: '1000 m', vel: '825 m/s', len: '1160 mm', barrel: '605 mm', mass: '7,5 kg', rate: '650 o‘q/daq', year: '1969', designer: 'M. T. Kalashnikov', directChest: '420 m', directRun: '640 m' },
  { name: 'SVD', cal: '7,62×54R mm', mag: '10 patron', sight: '1300 m', eff: '800 m', vel: '830 m/s', len: '1225 mm', barrel: '620 mm', mass: '4,3 kg', rate: '30 o‘q/daq', year: '1963', designer: 'Ye. F. Dragunov', directChest: '430 m', directRun: '640 m' },
  { name: 'PM (Makarov)', cal: '9×18 mm', mag: '8 patron', sight: '50 m', eff: '50 m', vel: '315 m/s', len: '161 mm', barrel: '93,5 mm', mass: '0,73 kg', rate: '30 o‘q/daq', year: '1951', designer: 'N. F. Makarov', directChest: '50 m', directRun: '50 m' },
  { name: 'APS (Stechkin)', cal: '9×18 mm', mag: '20 patron', sight: '200 m', eff: '100 m', vel: '340 m/s', len: '225 mm', barrel: '140 mm', mass: '1,02 kg', rate: '600 o‘q/daq', year: '1951', designer: 'I. Ya. Stechkin', directChest: '100 m', directRun: '120 m' },
  { name: 'NSV-12,7 (Utyos)', cal: '12,7×108 mm', mag: '50 patron lenta', sight: '2000 m', eff: '1500 m', vel: '845 m/s', len: '1560 mm', barrel: '1100 mm', mass: '25 kg', rate: '700–800 o‘q/daq', year: '1971', designer: 'Nikitin-Sokolov-Volkov', directChest: '850 m', directRun: '1000 m' },
  { name: 'Kord-12,7', cal: '12,7×108 mm', mag: '50 patron lenta', sight: '2000 m', eff: '1500 m', vel: '820 m/s', len: '1625 mm', barrel: '1070 mm', mass: '25,5 kg', rate: '650 o‘q/daq', year: '1998', designer: 'Kovrov (ZID)', directChest: '850 m', directRun: '1000 m' },
  { name: 'AGS-17 (Plamya)', cal: '30 mm (VOG-17)', mag: '29 granata lenta', sight: '1700 m', eff: '1200 m', vel: '185 m/s', len: '840 mm', barrel: '290 mm', mass: '18 kg', rate: '400 o‘q/daq', year: '1971', designer: 'A. F. Korneyev', directChest: '400 m', directRun: '600 m' },
  { name: 'AGS-30', cal: '30 mm (VOG-30)', mag: '29 granata lenta', sight: '1700 m', eff: '1700 m', vel: '185 m/s', len: '1100 mm', barrel: '290 mm', mass: '16 kg', rate: '400 o‘q/daq', year: '1995', designer: 'V. N. Telesh', directChest: '400 m', directRun: '600 m' },
  { name: 'RPG-7V', cal: '40 mm (PG-7V 85 mm)', mag: '1 dona o‘qlanadi', sight: '500 m', eff: '300 m', vel: '117 m/s', len: '950 mm', barrel: '950 mm', mass: '6,3 kg', rate: '4–6 o‘q/daq', year: '1961', designer: 'V. K. Firulin', directChest: '330 m', directRun: '330 m' },
  { name: 'GP-25 (Kostyor)', cal: '40 mm (VOG-25)', mag: '1 dona oldindan', sight: '400 m', eff: '400 m', vel: '76 m/s', len: '323 mm', barrel: '205 mm', mass: '1,5 kg', rate: '4–5 o‘q/daq', year: '1978', designer: 'V. N. Telesh', directChest: '200 m', directRun: '250 m' },
  { name: 'VSS Vintorez', cal: '9×39 mm', mag: '10/20 patron', sight: '400 m', eff: '400 m', vel: '290 m/s', len: '894 mm', barrel: '200 mm', mass: '2,6 kg', rate: '800 o‘q/daq', year: '1987', designer: 'P. I. Serdyukov', directChest: '200 m', directRun: '300 m' },
  { name: 'PPSh-41', cal: '7,62×25 mm', mag: '71 baraban', sight: '500 m', eff: '200 m', vel: '490 m/s', len: '843 mm', barrel: '269 mm', mass: '3,6 kg', rate: '900 o‘q/daq', year: '1941', designer: 'G. S. Shpagin', directChest: '200 m', directRun: '250 m' },
  { name: 'SKS-45', cal: '7,62×39 mm', mag: '10 patron', sight: '1000 m', eff: '400 m', vel: '735 m/s', len: '1020 mm', barrel: '520 mm', mass: '3,75 kg', rate: '35–40 o‘q/daq', year: '1949', designer: 'S. G. Simonov', directChest: '365 m', directRun: '525 m' },
  { name: 'TT-33', cal: '7,62×25 mm', mag: '8 patron', sight: '50 m', eff: '50 m', vel: '420 m/s', len: '195 mm', barrel: '116 mm', mass: '0,85 kg', rate: '25 o‘q/daq', year: '1933', designer: 'F. V. Tokarev', directChest: '50 m', directRun: '50 m' },
];

const VEHICLES_DATA = [
  { name: 'T-72B', type: 'Asosiy jangovar tank', weapon: '125 mm 2A46M silliq stvolli to‘p', crew: '3 nafar', mass: '44,5 t', speed: '60 km/soat', range: '500 km', engine: 'V-84 (840 ot kuchi)' },
  { name: 'T-64B', type: 'Asosiy jangovar tank', weapon: '125 mm 2A46-2 to‘p', crew: '3 nafar', mass: '39 t', speed: '60 km/soat', range: '500 km', engine: '5TDF (700 ot kuchi)' },
  { name: 'T-62', type: 'O‘rta tank', weapon: '115 mm U-5TS silliq stvolli to‘p', crew: '4 nafar', mass: '37 t', speed: '50 km/soat', range: '450 km', engine: 'V-55 (580 ot kuchi)' },
  { name: 'BMP-2', type: 'Piyoda jangovar mashinasi', weapon: '30 mm 2A42 avtomatik to‘p', crew: '3 + 7 desant', mass: '14,3 t', speed: '65 km/soat', range: '600 km', engine: 'UTD-20 (300 ot kuchi)' },
  { name: 'BMP-1', type: 'Piyoda jangovar mashinasi', weapon: '73 mm 2A28 Grom quroli', crew: '3 + 8 desant', mass: '13 t', speed: '65 km/soat', range: '600 km', engine: 'UTD-20 (300 ot kuchi)' },
  { name: 'BTR-80', type: 'Zirhli transportyor (8×8)', weapon: '14,5 mm KPVT + 7,62 mm PKT', crew: '3 + 7 desant', mass: '13,6 t', speed: '80 km/soat', range: '600 km', engine: 'KamAZ-7403 (260 ot kuchi)' },
  { name: 'BTR-82A', type: 'Zirhli transportyor (8×8)', weapon: '30 mm 2A72 avtomatik to‘p', crew: '3 + 7 desant', mass: '15,4 t', speed: '80 km/soat', range: '600 km', engine: 'KamAZ-740.14 (300 ot kuchi)' },
  { name: 'BRDM-2', type: 'Zirhli razvedka-dozor mashinasi', weapon: '14,5 mm KPVT + 7,62 mm PKT', crew: '4 nafar', mass: '7 t', speed: '95 km/soat', range: '750 km', engine: 'GAZ-41 (140 ot kuchi)' },
  { name: 'BMD-2', type: 'Havo-desant jangovar mashinasi', weapon: '30 mm 2A42 avtomatik to‘p', crew: '2 + 5 desant', mass: '8 t', speed: '60 km/soat', range: '450 km', engine: '5D20 (240 ot kuchi)' },
  { name: 'KamAZ-5350', type: 'Harbiy yuk mashinasi (6×6)', weapon: 'Qurolsiz transport vositasi', crew: '2 nafar + 24 askar', mass: '15,6 t', speed: '95 km/soat', range: '1000 km', engine: 'KamAZ-740.31 (240 ot kuchi)' },
  { name: 'Ural-4320', type: 'Harbiy yuk mashinasi (6×6)', weapon: 'Qurolsiz yuk tashuvchi', crew: '2 nafar + 27 askar', mass: '15,2 t', speed: '85 km/soat', range: '1000 km', engine: 'KamAZ-740 (210 ot kuchi)' },
  { name: 'MT-LB', type: 'Ko‘p maqsadli zirhli tortgich', weapon: '7,62 mm PKT pulemyoti', crew: '2 + 11 desant', mass: '11,9 t', speed: '61 km/soat', range: '500 km', engine: 'YaMZ-238V (240 ot kuchi)' },
];

const ARTILLERY_SYSTEMS = [
  { name: 'D-30 gaubitsasi', cal: '122 mm', range: '15,4 km', crew: '7–8 nafar', mass: '3200 kg', rate: '6–8 o‘q/daq' },
  { name: '2S1 Gvozdika', cal: '122 mm', range: '15,2 km', crew: '4 nafar', mass: '15,7 t', rate: '4–5 o‘q/daq' },
  { name: '2S3 Akatsiya', cal: '152 mm', range: '17,4 km', crew: '4 nafar', mass: '27,5 t', rate: '3–4 o‘q/daq' },
  { name: '2A65 Msta-B', cal: '152 mm', range: '24,7 km', crew: '8 nafar', mass: '6800 kg', rate: '6–8 o‘q/daq' },
  { name: 'BM-21 Grad', cal: '122 mm (40 stvol)', range: '20,4 km', crew: '3 nafar', mass: '13,7 t', rate: '20 s da 40 raketa' },
  { name: 'BM-27 Uragan', cal: '220 mm (16 stvol)', range: '35 km', crew: '4 nafar', mass: '20 t', rate: '20 s da 16 raketa' },
  { name: '2B14 Podnos minomyoti', cal: '82 mm', range: '4 km', crew: '4 nafar', mass: '42 kg', rate: '15–22 o‘q/daq' },
  { name: '2B11 Sani minomyoti', cal: '120 mm', range: '7,1 km', crew: '5 nafar', mass: '210 kg', rate: '10–15 o‘q/daq' },
  { name: '2S9 Nona-S', cal: '120 mm', range: '8,8 km', crew: '4 nafar', mass: '8 t', rate: '6–8 o‘q/daq' },
  { name: 'MT-12 Rapira', cal: '100 mm', range: '8,2 km', crew: '6 nafar', mass: '3100 kg', rate: '6–14 o‘q/daq' },
];

const AD_SYSTEMS = [
  { name: 'ZSU-23-4 Shilka', cal: '4×23 mm', range: '2,5 km', alt: '1,5 km', guidance: 'RLK va optik' },
  { name: 'ZU-23-2', cal: '2×23 mm', range: '2,5 km', alt: '1,5 km', guidance: 'Optik mo‘ljal' },
  { name: '9K38 Igla PZRK', cal: '72 mm', range: '5,2 km', alt: '3,5 km', guidance: 'Issiqlik (IQ) boshligi' },
  { name: '9K32 Strela-2M', cal: '72 mm', range: '4,2 km', alt: '2,3 km', guidance: 'Issiqlik (IQ) boshligi' },
  { name: '9K35 Strela-10', cal: '120 mm', range: '5 km', alt: '3,5 km', guidance: 'Optik-foto-IQ' },
  { name: '9K33 Osa-AKM', cal: '210 mm', range: '10 km', alt: '5 km', guidance: 'Radiokomanda' },
  { name: '2K22 Tunguska', cal: '2×30 mm + raketa', range: '8 km (raketa)', alt: '3,5 km', guidance: 'RLK + optik' },
  { name: 'S-125 Pechora-2M', cal: 'ZRK', range: '32 km', alt: '20 km', guidance: 'Radiokomanda' },
];

const GRENADES_MINES = [
  { name: 'RGD-5', kind: 'Hujum qo‘l granatasi', mass: '310 g', tnt: '110 g trotil', radius: '25 m', fuse: '3,2–4,2 s (UZRGM)' },
  { name: 'F-1 (Limonka)', kind: 'Mudofaa qo‘l granatasi', mass: '600 g', tnt: '60 g trotil', radius: '200 m', fuse: '3,2–4,2 s (UZRGM)' },
  { name: 'RG-42', kind: 'Hujum qo‘l granatasi', mass: '420 g', tnt: '110 g trotil', radius: '25 m', fuse: '3,2–4,2 s (UZRGM)' },
  { name: 'RGN', kind: 'Zarba bilan portlovchi hujum granatasi', mass: '310 g', tnt: '97 g A-IX-1', radius: '15 m', fuse: 'UDZ (1–1,8 s zarba)' },
  { name: 'RGO', kind: 'Zarba bilan portlovchi mudofaa granatasi', mass: '530 g', tnt: '92 g A-IX-1', radius: '50 m', fuse: 'UDZ (1–1,8 s zarba)' },
  { name: 'RKG-3EM', kind: 'Tankka qarshi kumulyativ qo‘l granatasi', mass: '1,07 kg', tnt: '566 g', radius: '220 mm zirh teshadi', fuse: 'Zarba detonatori' },
  { name: 'TM-62M', kind: 'Tankka qarshi metall mina', mass: '10 kg', tnt: '7,5 kg trotil', radius: '150–550 kg bosimda', fuse: 'MVCh-62' },
  { name: 'TM-62P3', kind: 'Tankka qarshi plastmassa mina', mass: '8,7 kg', tnt: '6,5 kg trotil', radius: '200–500 kg bosimda', fuse: 'MVP-62' },
  { name: 'OZM-72', kind: 'Sakrovchi piyodaga qarshi mina', mass: '5 kg', tnt: '0,66 kg trotil', radius: '25 m (360°)', fuse: 'MUV-3/4' },
  { name: 'MON-50', kind: 'Yo‘naltirilgan parchalanuvchi mina', mass: '2 kg', tnt: '0,7 kg PVV-5A', radius: '50 m (54° sektor)', fuse: 'EDP / NM' },
  { name: 'POMZ-2M', kind: 'Qoziqli piyodaga qarshi mina', mass: '1,8 kg', tnt: '75 g trotil', radius: '4 m (uzluksiz)', fuse: 'MUV (tortuvchi sim)' },
  { name: 'PMN', kind: 'Bosimli piyodaga qarshi mina', mass: '0,55 kg', tnt: '200 g trotil', radius: '8–25 kg bosimda', fuse: 'Ichki bosim mexanizmi' },
];

const COMBAT_QA_CONCEPTS: Array<{ topic: string; q: string; a: string; w: [string, string, string]; exp: string }> = [
  // Tactics
  { topic: 'Taktik tayyorgarlik', q: 'Motookchi batalyonning hujumdagi front kengligi odatda necha metrgacha?', a: '2000 metrgacha', w: ['500 metrgacha', '4000 metrgacha', '800 metrgacha'], exp: 'Umumharbiy taktika me’yoriga ko‘ra batalyon hujumi 1–2 km frontda olib boriladi.' },
  { topic: 'Taktik tayyorgarlik', q: 'Motookchi rota mudofaa tayanch punkti front bo‘yicha qancha kenglikni egallaydi?', a: '1000–1500 metr', w: ['100–200 metr', '300–400 metr', '4000–5000 metr'], exp: 'Rota mudofaasi odatda 1–1,5 km front va 1 km gacha chuqurlikni qamraydi.' },
  { topic: 'Taktik tayyorgarlik', q: 'Hujumda motookchi otryad askarlari orasidagi zanjir oralig‘i qancha bo‘ladi?', a: '6–8 metr (8–12 qadam)', w: ['1–2 metr', '25–30 metr', '40–50 metr'], exp: 'Bitta granata yoki portlash barcha askarlarni zararlamasligi uchun 6–8 m saqlanadi.' },
  { topic: 'Taktik tayyorgarlik', q: 'Motookchi otryad zanjiri hujumda qancha front kengligiga ega bo‘ladi?', a: '50 metrgacha', w: ['10 metrgacha', '250 metrgacha', '400 metrgacha'], exp: '7–8 askardan iborat otryad zanjiri taxminan 50 m front bo‘ylab harakatlanadi.' },
  { topic: 'Taktik tayyorgarlik', q: 'Jangda asosiy manevr turlari qaysilar?', a: 'Qamrab olish, aylanib o‘tish va chekinish', w: ['Faqat to‘g‘ridan-to‘g‘ri yurish', 'Faqat kutish va kuzatish', 'Faqat to‘xtash va otish'], exp: 'Manevr kuchlarni qulay vaziyatga keltirish uchun qamrov, aylanish va chekinishdan iborat.' },
  { topic: 'Taktik tayyorgarlik', q: 'Qamrab olish (oxvat) bilan aylanib o‘tish (obxod) orasidagi farq nimada?', a: 'Qamrovda o‘q aloqasi saqlanadi, aylanishda dushman ortiga chuqur kiriladi', w: ['Farqi yo‘q, ikkalasi bir xil', 'Qamrov faqat tunda bajariladi', 'Aylanishda qurol ishlatilmaydi'], exp: 'Aylanib o‘tish chuqurroq manevr bo‘lib, dushman qanoti va orqasiga chiqishni ko‘zlaydi.' },
  { topic: 'Taktik tayyorgarlik', q: 'Piyodalarning hujumdagi eng qulay qisqa yugurish masofasi qancha?', a: '20–40 qadam', w: ['2–5 qadam', '150–200 qadam', '500 qadam'], exp: 'Dushman mo‘ljalga olib ulgurmasligi uchun 20–40 qadam yugurib pana olinadi.' },
  { topic: 'Taktik tayyorgarlik', q: 'Mudofaa jangida zaxira pozitsiya nima uchun tayyorlanadi?', a: 'Asosiy pozitsiyadan siqib chiqarilganda jangni davom ettirish uchun', w: ['Faqat ovqatlanish uchun', 'Faqat texnika yuvish uchun', 'Dam olish lageri sifatida'], exp: 'Zaxira va soxta pozitsiyalar mudofaa barqarorligini oshiradi.' },
  // Drill
  { topic: 'Saf tayyorgarligi', q: 'Saf qadamining standart uzunligi necha santimetr?', a: '70–80 sm', w: ['40–50 sm', '100–110 sm', '120–130 sm'], exp: 'Saf nizomiga ko‘ra saf qadami 70–80 sm, tezligi 110–120 qadam/daq.' },
  { topic: 'Saf tayyorgarligi', q: 'Saf qadamining standart tezligi daqiqasiga nechta qadam?', a: '110–120 qadam/daq', w: ['60–70 qadam/daq', '80–90 qadam/daq', '160–180 qadam/daq'], exp: 'Nizomiy saf yurish tempi 110–120 qadam/daq qilib belgilangan.' },
  { topic: 'Saf tayyorgarligi', q: 'Yugurish qadamining uzunligi va tezligi qancha?', a: '85–90 sm, 165–180 qadam/daq', w: ['40–50 sm, 90 qadam/daq', '120 sm, 60 qadam/daq', '60 sm, 250 qadam/daq'], exp: 'Yugurishda 85–90 sm qadam bilan 165–180 qadam/daq sur’ati qo‘llanadi.' },
  { topic: 'Saf tayyorgarligi', q: '“O‘ngga!” (Na-pra-vo!) buyrug‘ida askar necha gradus buriladi?', a: '90° o‘ngga', w: ['45° o‘ngga', '180° orqaga', '60° o‘ngga'], exp: '“O‘ngga!” va “Chapga!” — 90°, “Ortga!” — chap yelka orqali 180° burilish.' },
  { topic: 'Saf tayyorgarligi', q: '“Ortga!” (Kru-gom!) buyrug‘ida qaysi yelka orqali burilinadi?', a: 'Chap yelka orqali 180°', w: ['O‘ng yelka orqali 90°', 'O‘ng yelka orqali 180°', 'Chap yelka orqali 45°'], exp: 'Saf nizomiga ko‘ra “Ortga!” buyrug‘i doimo chap yelka orqali bajariladi.' },
  { topic: 'Saf tayyorgarligi', q: '“Erkin!” (Volno!) buyrug‘i berilganda harbiy xizmatchi nima qiladi?', a: 'Safdagi o‘rnini tark etmay, o‘ng yoki chap oyog‘ini erkin qo‘yadi', w: ['Qismni tark etadi', 'Darhol o‘tiradi', 'Gaplashib yuradi'], exp: '“Erkin!” da e’tibor susaytirilmaydi va gaplashish taqiqlanadi.' },
  { topic: 'Saf tayyorgarligi', q: '“Rostlan!” (Smirno!) buyrug‘ida bosh va qo‘llar qanday holatda bo‘ladi?', a: 'Gavda tik, iyak ko‘tarilgan, qo‘llar son chizig‘ida kaft yarim bukilgan', w: ['Qo‘llar orqada', 'Bosh pastga egilgan', 'Qo‘llar ko‘krakda'], exp: 'Saf qaddini tik tutish tartib-intizom ko‘rsatkichidir.' },
  { topic: 'Saf tayyorgarligi', q: 'Askar bir necha sherenga safida turganda sherengalar orasidagi distansiya qancha?', a: '1 qadam (yoki cho‘zilgan qo‘l uzunligi)', w: ['5 metr', '10 qadam', '3 metr'], exp: 'Ikki sherengali safda distansiya bir qadam (cho‘zilgan qo‘l kaftidan) iborat.' },
  // Medicine
  { topic: 'Harbiy tibbiyot', q: 'Qish faslida arterial jgut eng ko‘pi bilan qancha vaqtga qo‘yiladi?', a: '30–40 daqiqa', w: ['2–3 soat', '1,5–2 soat', '5 daqiqa'], exp: 'Sovuqda to‘qimalar tez muzlagani uchun jgut 30–40 daqiqadan oshmasligi shart.' },
  { topic: 'Harbiy tibbiyot', q: 'Arterial qon ketishning asosiy belgisi qanday?', a: 'Yorqin qizil qonning pulsatsiya bilan otilib chiqishi', w: ['To‘q qizil qonning sekin oqishi', 'Yaraning faqat qizarishi', 'Qon umuman oqmasligi'], exp: 'Arteriya bosimi yuqori bo‘lgani uchun qon favvora bo‘lib otiladi.' },
  { topic: 'Harbiy tibbiyot', q: 'Kapillyar qon ketishda qanday yordam ko‘rsatiladi?', a: 'Steril bog‘lam qo‘yish (antiseptik ishlovdan keyin)', w: ['Arterial jgut qo‘yish', 'Reanimatsiya o‘tkazish', 'Shina bog‘lash'], exp: 'Kapillyar qon ketish yuza bo‘ladi va oddiy bosuvchi bog‘lam bilan to‘xtaydi.' },
  { topic: 'Harbiy tibbiyot', q: 'Kuyishning I darajasida qanday belgi kuzatiladi?', a: 'Terining qizarishi va shishi (pufakchalarsiz)', w: ['Terida pufakchalar', 'To‘qimalarning qorayishi', 'Suyakning shikastlanishi'], exp: 'I — qizarish, II — pufakchalar, III — nekroz, IV — ko‘mirga aylanish.' },
  { topic: 'Harbiy tibbiyot', q: 'Kuyishning III–IV darajasida yarani kiyimdan tozalash mumkinmi?', a: 'Yo‘q, yopishgan kiyimni yulib olish qat’iyan man etiladi', w: ['Ha, tez tortib olinadi', 'Ha, spirt bilan yuviladi', 'Yog‘ surtib olinadi'], exp: 'Yopishgan mato qirralari qaychi bilan kesilib, ustidan steril bog‘lam qo‘yiladi.' },
  { topic: 'Harbiy tibbiyot', q: 'Chiqish (bo‘g‘im chiqishi) holatida birinchi yordam qanday?', a: 'Sovuq qo‘yib, bo‘g‘imni harakatsizlantirish (o‘zicha to‘g‘rilamaslik)', w: ['Darhol tortib joyiga solish', 'Issiq vanna qilish', 'Massaj bilan ezish'], exp: 'Bo‘g‘imni faqat shifokor joyiga soladi; aks holda qon tomir uzilishi mumkin.' },
  { topic: 'Harbiy tibbiyot', q: 'Bosh suyagi singanida yarador qanday holatda evakuatsiya qilinadi?', a: 'Yotgan holda, boshi yon tomonga burilgan (qon ketmasligi uchun)', w: ['Tik turgan holda', 'O‘tirgan holda', 'Yugurtirib'], exp: 'Boshning barqarorligi va nafas yo‘llari ochiqligi muhim.' },
  { topic: 'Harbiy tibbiyot', q: 'Quyosh yoki issiq urishida birinchi harakat nima?', a: 'Soyaga olish, kiyimni yechib sovuq kompress va suv berish', w: ['Issiq choy ichirish', 'Qalin adyolga o‘rash', 'Yugurtirish'], exp: 'Organizmni tez sovutish va suyuqlik muvozanatini tiklash zarur.' },
  // Comms
  { topic: 'Aloqa tayyorgarligi', q: 'UKV (VHF) radiochastota diapazoni qaysi oraliqda joylashgan?', a: '30–300 MGs', w: ['3–30 kGs', '300–3000 GGs', '1–10 MGs'], exp: 'Metrli to‘lqinlar (VHF/UKV) 30–300 MGs oralig‘ida ishlaydi.' },
  { topic: 'Aloqa tayyorgarligi', q: 'UHF (Detsimetrli to‘lqinlar) diapazoni qancha?', a: '300–3000 MGs (0,3–3 GGs)', w: ['30–300 kGs', '3–30 MGs', '10–100 kGs'], exp: 'Zamonaviy raqamli taktik radiostansiyalar VHF va UHF diapazonlaridan foydalanadi.' },
  { topic: 'Aloqa tayyorgarligi', q: 'Radioaloqa tarmog‘ida “Mayday” yoki favqulodda signal nimani bildiradi?', a: 'Hayotiy xavf va shoshilinch yordam chaqiruvini', w: ['Tushlik vaqtini', 'Saf mashqini', 'Ob-havo ma’lumotini'], exp: 'Favqulodda signal barcha boshqa efir suhbatlarini to‘xtatib, ustuvorlik oladi.' },
  { topic: 'Aloqa tayyorgarligi', q: 'Simli dala aloqasida eng keng tarqalgan telefon kabeli markasi qaysi?', a: 'P-274 (dala telefon kabeli)', w: ['UTP-100', 'HDMI-2', 'AK-74'], exp: 'P-274M yengil, suv o‘tkazmaydigan va chidamli dala aloqa kabelidir.' },
  { topic: 'Aloqa tayyorgarligi', q: 'Radioaloqa yashirinligini ta’minlash uchun nima taqiqlanadi?', a: 'Ochiq efirda haqiqiy familiya, qism raqami va koordinatalarni aytish', w: ['Chaqiruv signalidan foydalanish', 'Kod jadvallari bilan ishlash', 'Qisqa gapirish'], exp: 'Dushman radiotexnik razvedkasi ochiq efirni tinglaydi.' },
  // Recon
  { topic: 'Razvedka tayyorgarligi', q: 'Tunda kuzatish masofasini kamaytiruvchi asosiy xato nima?', a: 'Yorug‘lik chiqarish (telefon, fonar, sigaret) va shovqin', w: ['Jim turish', 'Qorong‘i niqob kiyish', 'Durbin ishlatish'], exp: 'Tunda yorug‘lik va tovush bir necha yuz metrdan seziladi.' },
  { topic: 'Razvedka tayyorgarligi', q: 'Kuzatuv jurnalida nishonlar qaysi tartibda raqamlanadi?', a: 'Yaqindan uzoqqa, o‘ngdan chapga (yoki soat strelkasi bo‘yicha)', w: ['Tasodifiy tartibda', 'Faqat balandlik bo‘yicha', 'Alifbo bo‘yicha'], exp: 'Orientirlar chapdan o‘ngga va yaqindan uzoqqa ketma-ket raqamlanadi.' },
  { topic: 'Razvedka tayyorgarligi', q: 'Asirga olingan dushman tilini (razvedka asiri) qachon so‘roq qilish kerak?', a: 'Xavfsiz joyga olib chiqib, zudlik bilan komandirga topshirgach', w: ['Jang maydonida yolg‘iz qoldirib', 'Hech kimga aytmay qo‘yib yuborib', 'Ertasi kuni kechqurun'], exp: 'Tezkor ma’lumot eng qimmatli bo‘ladi; xalqaro konvensiya talablari saqlanadi.' },
  // Mountain & Airborne
  { topic: 'Togʼ va desant tayyorgarligi', q: 'Baland tog‘da har 1000 m ko‘tarilganda havo harorati o‘rtacha qanchaga pasayadi?', a: '6 °C ga', w: ['1 °C ga', '15 °C ga', '0,5 °C ga'], exp: 'Vertikal harorat gradienti har 1000 metrda taxminan 6 °C ni tashkil etadi.' },
  { topic: 'Togʼ va desant tayyorgarligi', q: 'Parashutchi yerga qo‘nish paytida oyoqlarini qanday tutishi shart?', a: 'Oyoqlar jips, tizzalar biroz bukilgan holda', w: ['Oyoqlar keng ochilgan', 'Bir oyoq oldinda to‘g‘ri', 'Tizzalar qattiq tekis'], exp: 'Oyoqlarni jips tutish boldir va to‘piq sinishining oldini oladi.' },
  { topic: 'Togʼ va desant tayyorgarligi', q: 'Tog‘ sharoitida ko‘chki xavfi eng yuqori bo‘lgan qiyalik burchagi qaysi?', a: '30°–45°', w: ['0°–10°', '80°–90°', '5°–12°'], exp: '30–45° li qiyaliklarda qor massalari muvozanatni yo‘qotib ko‘chishi mumkin.' },
  { topic: 'Togʼ va desant tayyorgarligi', q: 'Alpinizm va tog‘ marshida “sakkiztalik” (vosmyorka) tuguni nima uchun ishlatiladi?', a: 'Arqonni kamarga yoki tayanchga ishonchli bog‘lash uchun', w: ['Oyoq kiyim bog‘lash uchun', 'Chodir tikish uchun', 'Qor eritish uchun'], exp: 'Sakkiztalik tuguni yuk ostida arqon mustahkamligini yaxshi saqlaydi.' },
  // Logistics
  { topic: 'Logistika va taʼminot', q: 'O‘q-dori jangovar komplekti (BK) nima?', a: 'Bir qurol yoki bo‘linma uchun belgilangan o‘q-dori me’yori', w: ['Bitta o‘qdon ichidagi patron', 'Faqat o‘quv patronlari', 'Zavod qutisi'], exp: 'BK jangovar vazifa va ta’minot hisob-kitobi birligidir.' },
  { topic: 'Logistika va taʼminot', q: 'Dala sharoitida individual ratsion (quruq payok) qachon beriladi?', a: 'Issiq ovqat tayyorlash imkoni bo‘lmagan marsh va jangovar topshiriqlarda', w: ['Har kuni kazarmada', 'Faqat bayram kunlari', 'Faqat shifoxonada'], exp: 'Quruq payok askarning bir sutkalik kaloriya ehtiyojini qoplaydi.' },
  { topic: 'Logistika va taʼminot', q: 'Texnika yonilg‘i zaxirasi (zapravka) qaysi ko‘rsatkichda rejalashtiriladi?', a: 'To‘liq bak bilan yurish masofasi (km) va tonna hisobida', w: ['Faqat kunlarda', 'Faqat askarlar sonida', 'Metrda'], exp: 'Marsh logistikasida masofa va yonilg‘i sarfi me’yori asos bo‘ladi.' },
  { topic: 'Logistika va taʼminot', q: 'Qishki dala sharoitida shaxsiy tarkib uchun suv iste’mol me’yori qanday?', a: 'Kuniga kamida 2–3 litr (yozda 4–5 litrgacha)', w: ['0,2 litr', '15 litr', '0,5 litr'], exp: 'Suvsizlanish jangovar qobiliyatni keskin pasaytiradi.' },
  { topic: 'Logistika va taʼminot', q: 'Oziq-ovqat va suv zaxirasi omborlarida sanitariya nazoratini kim olib boradi?', a: 'Harbiy qism tibbiy xizmati boshlig‘i (shifokor)', w: ['Oddiy haydovchi', 'Bino qo‘riqchisi', 'Aloqa operatori'], exp: 'Tibbiy nazorat yuqumli kasalliklar va zaharlanishning oldini oladi.' },
  // Leadership & Discipline
  { topic: 'Harbiy rahbarlik va intizom', q: 'Subordinatsiya nimani anglatadi?', a: 'Kichik unvon/lavozimdagi xizmatchining kattasiga qat’iy bo‘ysunish tartibi', w: ['Faqat do‘stona suhbat', 'Oylik maosh tizimi', 'Safda yurish qadami'], exp: 'Subordinatsiya Qurolli Kuchlar boshqaruv zanjirining asosi.' },
  { topic: 'Harbiy rahbarlik va intizom', q: 'Komandir buyrug‘ining asosiy uchta talabi qaysilar?', a: 'Qisqa, aniq va tushunarli bo‘lishi', w: ['Uzun, murakkab va yashirin', 'Taxminiy va yumshoq', 'Og‘zaki emas, faqat she’riy'], exp: 'Aniq buyruq bajaruvchida ikkilanish qoldirmaydi.' },
  { topic: 'Harbiy rahbarlik va intizom', q: 'Jangda ruhiy barqarorlikni saqlashda eng muhim omil nima?', a: 'Komandirning shaxsiy namunasi, sovuqqonligi va jamoa hamjihatligi', w: ['Shoshilish va vahima', 'Tartibsiz harakat', 'Aloqani uzish'], exp: 'Shaxsiy namuna askarlardagi qo‘rquvni yengadi.' },
  { topic: 'Harbiy rahbarlik va intizom', q: 'Yakkaboshchilikda qaror uchun mas’uliyat kimning zimmasida?', a: 'Qaror qabul qilgan komandirning shaxsiy mas’uliyatida', w: ['Hech kimda emas', 'Butun ro‘yxat bo‘yicha askarlarda', 'Shahar hokimiyatida'], exp: 'Huquq va mas’uliyat yakkaboshchilikda bir shaxsda jamlanadi.' },
  // Safety
  { topic: 'Xavfsizlik qoidalari', q: 'O‘qotar qurol bilan muomala qilishning birinchi oltin qoidasi nima?', a: 'Har qanday qurolga doimo o‘qlangan deb qarash', w: ['Do‘stga qaratib hazil qilish', 'Tekshirmasdan tepkini bosish', 'O‘qdonni qo‘yib saqlash'], exp: 'Tasodifiy otishlarning oldini olishning bosh tamoyili.' },
  { topic: 'Xavfsizlik qoidalari', q: 'Yong‘in xavfsizligida elektr jihozi yonayotganda nimadan foydalanish mumkin emas?', a: 'Oddiy suvdan (tok urishi xavfi bor)', w: ['CO₂ o‘t o‘chirgichdan', 'Quruq qumdan', 'Kukunli o‘t o‘chirgichdan'], exp: 'Suv elektr tokini o‘tkazadi; elektr tarmog‘ini avval o‘chirish kerak.' },
  { topic: 'Xavfsizlik qoidalari', q: 'Poligonda “Qizil bayroq” ko‘tarilgani nimani bildiradi?', a: 'Otish olib borilmoqda — hududga kirish qat’iyan man etiladi', w: ['Tushlik tanaffusi', 'Otish tugadi', 'Shamolsiz ob-havo'], exp: 'Oq bayroq — xavfsiz; qizil bayroq — jonli otish davom etmoqda.' },
  { topic: 'Xavfsizlik qoidalari', q: 'Harbiy yuk mashinasi kuzovida askarlarni tashishda tezlik chegarasi nima?', a: 'Yo‘l belgilari va xizmat tezligi me’yorlariga qat’iy rioya qilish (maks. 60 km/soat)', w: ['120 km/soat', 'Cheklovsiz', '10 km/soat'], exp: 'Shaxsiy tarkib tashishda xavfsizlik kamar va bortlar qulflanadi.' },
  // Topography
  { topic: 'Harbiy topografiya', q: 'To‘liq aylana nechta “minglik” (tyasyachnaya) birlikka teng?', a: '6000 minglik', w: ['360 minglik', '1000 minglik', '3600 minglik'], exp: 'Artilleriya va topografiyada 360° = 6000 minglik (1° ≈ 16,7 minglik).' },
  { topic: 'Harbiy topografiya', q: 'Minglik formulasiga ko‘ra masofa D qanday topiladi?', a: 'D = (B × 1000) / U', w: ['D = B + U', 'D = B × U', 'D = U / 1000'], exp: 'B — nishon balandligi/kengligi (m), U — burchak kattaligi (minglik).' },
  { topic: 'Harbiy topografiya', q: 'Balandligi 2 m bo‘lgan nishon binoklda 4 minglikni egallasa, uzoqligi qancha?', a: '500 metr', w: ['200 metr', '800 metr', '1000 metr'], exp: 'D = (2 × 1000) / 4 = 500 m.' },
  { topic: 'Harbiy topografiya', q: '1:10 000 masshtabli xaritada 1 sm joyda necha metrga teng?', a: '100 metr', w: ['10 metr', '1000 metr', '500 metr'], exp: '10 000 sm = 100 m.' },
  { topic: 'Harbiy topografiya', q: '1:200 000 masshtabli xaritada 1 sm joyda necha kilometrga teng?', a: '2 km', w: ['200 m', '20 km', '0,5 km'], exp: '200 000 sm = 2000 m = 2 km.' },
  { topic: 'Harbiy topografiya', q: 'Azimut 270° qaysi ufq tomoniga to‘g‘ri keladi?', a: 'G‘arbga', w: ['Sharqqa', 'Shimolga', 'Janubga'], exp: '0°/360° — Shimol, 90° — Sharq, 180° — Janub, 270° — G‘arb.' },
  { topic: 'Harbiy topografiya', q: 'Azimut 135° qaysi yo‘nalishni bildiradi?', a: 'Janubi-sharqni', w: ['Shimoli-g‘arbni', 'Janubi-g‘arbni', 'Shimoli-sharqni'], exp: '90° (Sharq) va 180° (Janub) o‘rtasi — 135°.' },
  { topic: 'Harbiy topografiya', q: 'Azimut 315° qaysi yo‘nalishni bildiradi?', a: 'Shimoli-g‘arbni', w: ['Janubi-sharqni', 'Shimoli-sharqni', 'Janubi-g‘arbni'], exp: '270° (G‘arb) va 360° (Shimol) o‘rtasi — 315°.' },
  // CBRN
  { topic: 'OQQH', q: 'VX zaharlovchi moddasi qaysi guruhga kiradi?', a: 'Asab-falajlovchi zaharlovchi moddalar', w: ['Teri-yara hosil qiluvchi', 'Bo‘g‘uvchi', 'Ko‘z yoshlatuvchi'], exp: 'Zarin, zoman va VX — eng xavfli asab-falajlovchi ZM.' },
  { topic: 'OQQH', q: 'Lyuzit qaysi turdagi zaharlovchi modda?', a: 'Teri-yara hosil qiluvchi', w: ['Psixokimyoviy', 'Asab-falajlovchi', 'Umumzaharli'], exp: 'Iprit va lyuzit teri hamda shilliq qavatlarga yara hosil qiladi.' },
  { topic: 'OQQH', q: 'Ammiak va xlor o‘z xususiyatiga ko‘ra qaysi moddalar?', a: 'Sanoatdagi kuchli ta’sir qiluvchi zaharli moddalar (SDYV)', w: ['Yadroviy yoqilg‘i', 'Radioaktiv chiqindi', 'Dori vositalari'], exp: 'Avariya holatida xlor va ammiak nafas yo‘llarini kuydiradi.' },
  { topic: 'OQQH', q: 'Radiatsiyaning biologik ta’sirini o‘lchovchi SI birligi qaysi?', a: 'Zivert (Sv)', w: ['Paskal (Pa)', 'Nyuton (N)', 'Vatt (W)'], exp: 'Ekvivalent va samarali nurlanish dozasi Zivert (Sv) da o‘lchanadi.' },
  { topic: 'OQQH', q: 'Yutilgan nurlanish dozasining SI birligi nima?', a: 'Grey (Gy)', w: ['Om (Ω)', 'Amper (A)', 'Volt (V)'], exp: '1 Gy = 1 J/kg yutilgan ionlashtiruvchi nurlanish energiyasi.' },
  // Guard duty
  { topic: 'Qorovul va ichki xizmat', q: 'Qorovul almashinuvida soqchi qachon postni topshiradi?', a: 'Faqat qorovul boshlig‘i yoki uning yordamchisi ishtirokida', w: ['O‘z xohishiga ko‘ra', 'Telefon qo‘ng‘irog‘idan keyin', 'Yangi askar yolg‘iz kelganda'], exp: 'Postni topshirish qat’iy nizomiy tartibda amalga oshiriladi.' },
  { topic: 'Qorovul va ichki xizmat', q: '“Qorovulga, qurol!” buyrug‘ida qorovulchilar nima qiladi?', a: 'Qurolni olib saf tortib, jangovar tayyorgarlikka o‘tadi', w: ['Uxlashga ketadi', 'Qurolni omborga topshiradi', 'Chiqish eshigini qulflab qochadi'], exp: 'Tashqi xavf yoki tekshiruvda tezkor jangovar saf tuziladi.' },
  { topic: 'Qorovul va ichki xizmat', q: 'Harbiy qismda kundalik navbatchilik (naryad) muddati qancha?', a: '24 soat (bir sutka)', w: ['6 soat', '12 soat', '48 soat'], exp: 'Sutkalik naryad 24 soat xizmat olib boradi.' },
  // Engineering
  { topic: 'Muhandislik tayyorgarligi', q: 'BSL-110 katta sapyor belkuragining umumiy uzunligi qancha?', a: '110 sm', w: ['50 sm', '75 sm', '180 sm'], exp: 'BSL — bolshaya sapernaya lopata, 110 sm.' },
  { topic: 'Muhandislik tayyorgarligi', q: 'Yotib otish uchun yakka okopni (170×60×30 sm) qazish me’yori taxminan qancha?', a: '25–30 daqiqa', w: ['2 daqiqa', '4 soat', '6 soat'], exp: 'O‘rtacha tuproqda 25–30 daqiqa ichida MPL-50 bilan qaziladi.' },
  { topic: 'Muhandislik tayyorgarligi', q: 'Tik turib otish uchun yakka okop qazish vaqti taxminan qancha?', a: '1,5 soat atrofida', w: ['10 daqiqa', '5 soat', '8 soat'], exp: 'Chuqurligi 110 sm bo‘lgan okop kengaytirilgan mudofaada quriladi.' },
  { topic: 'Muhandislik tayyorgarligi', q: 'Sapyorlar plastmassa minalarni qidirishda nima ishlatadi?', a: 'Shchup (ingichka metall tayoq) va maxsus detektor', w: ['Faqat kompas', 'Magnit o‘zi', 'Oddiy qalam'], exp: 'Metall detektor ko‘rmaydigan minalar past burchakli shchup bilan aniqlanadi.' },
  { topic: 'Muhandislik tayyorgarligi', q: 'Elektr detonator (EDP) qaysi maqsadda ishlatiladi?', a: 'Zaryadni masofadan elektr toki orqali portlatish uchun', w: ['Suv tozalash uchun', 'Radio tinglash uchun', 'Masofa o‘lchash uchun'], exp: 'EDP bir vaqtda bir nechta zaryadni sinxron portlatish imkonini beradi.' },
  // Physical training
  { topic: 'Jismoniy tayyorgarlik', q: 'Harbiy to‘siqlar yo‘lagining standart uzunligi necha metr?', a: '200 metr', w: ['50 metr', '500 metr', '1000 metr'], exp: '200 m li to‘siqlar yo‘lagidan o‘tish va qaytish jami 400 m.' },
  { topic: 'Jismoniy tayyorgarlik', q: 'Moki (chelnok) yugurish 10×10 m qaysi sifatni baholaydi?', a: 'Tezlik va chaqqonlikni', w: ['Faqat vaznni', 'Ko‘rish o‘tkirligini', 'Nafas hajmini'], exp: 'Qisqa burilishlar koordinatsiya va portlovchi tezlikni o‘lchaydi.' },
  { topic: 'Jismoniy tayyorgarlik', q: '3000 m krossda “a’lo” baho uchun o‘rtacha me’yor taxminan qancha?', a: '12:00 daqiqa atrofida', w: ['25:00 daqiqa', '6:00 daqiqa', '18:30 daqiqa'], exp: 'Yosh toifasiga ko‘ra 11:30–12:30 oralig‘i yuqori natija sanaladi.' },
];

const HISTORICAL_DATES: Array<[string, string, string]> = [
  ['O‘zbekiston Respublikasi Mustaqilligi e’lon qilingan sana', '1991-yil 31-avgust', 'Mustaqillik bayrami 1-sentabrda nishonlanadi.'],
  ['O‘zbekiston Davlat bayrog‘i qabul qilingan sana', '1991-yil 18-noyabr', '407-XII-sonli qonun bilan tasdiqlangan.'],
  ['O‘zbekiston Qurolli Kuchlari tashkil topgan sana', '1992-yil 14-yanvar', 'Har yili Vatan himoyachilari kuni sifatida nishonlanadi.'],
  ['O‘zbekiston BMTga a’zo bo‘lgan sana', '1992-yil 2-mart', 'BMT Bosh Assambleyasi 46-sessiyasida qabul qilingan.'],
  ['O‘zbekiston Davlat gerbi qabul qilingan sana', '1992-yil 2-iyul', '616-XII-sonli qonun bilan tasdiqlangan.'],
  ['O‘zbekiston Davlat madhiyasi qabul qilingan sana', '1992-yil 10-dekabr', 'Mualliflari: A. Oripov va M. Burhonov.'],
  ['Milliy valyuta — so‘m muomalaga kiritilgan sana', '1994-yil 1-iyul', 'O‘zbekiston Respublikasining milliy valyutasi.'],
  ['O‘zbekiston Davlat tili to‘g‘risidagi qonun qabul qilingan sana', '1989-yil 21-oktabr', 'O‘zbek tiliga davlat tili maqomi berilgan.'],
  ['Yangi tahrirdagi Konstitutsiya umumxalq referendumi sanasi', '2023-yil 30-aprel', '155 modda va 6 bo‘limdan iborat.'],
  ['PF-23-son harbiy nizomlar farmoni qabul qilingan sana', '2025-yil 14-fevral', '2025-yil 17-fevralda kuchga kirgan.'],
  ['PQ-134-son harbiy imtiyozlar qarori qabul qilingan sana', '2026-yil 7-aprel', 'Muddatli harbiy xizmat nufuzini oshirish to‘g‘risida.'],
  ['O‘zbekiston “Mudofaa to‘g‘risida”gi ilk qonuni qabul qilingan sana', '1992-yil 3-iyul', 'Mamlakat mudofaa asoslarini belgilagan.'],
  ['O‘zbekiston “Kiberxavfsizlik to‘g‘risida”gi qonun qabul qilingan sana', '2022-yil 15-aprel', 'Axborot infratuzilmasini himoyalaydi.'],
  ['O‘zbekiston “Ekstremizmga qarshi kurashish to‘g‘risida”gi qonun sanasi', '2018-yil 30-iyul', 'Jamoat xavfsizligini ta’minlashga qaratilgan.'],
  ['O‘zbekiston “Terrorizmga qarshi kurashish to‘g‘risida”gi qonun sanasi', '2000-yil 15-dekabr', 'Terrorizmga qarshi davlat siyosati asosi.'],
  ['“Harakatlar strategiyasi” tasdiqlangan sana', '2017-yil 7-fevral', '2017–2021-yillar uchun 5 ustuvor yo‘nalish.'],
  ['“Taraqqiyot strategiyasi” tasdiqlangan sana', '2022-yil 28-yanvar', '2022–2026-yillar uchun 7 yo‘nalish, 100 maqsad.'],
  ['“Umumiy harbiy majburiyat va harbiy xizmat to‘g‘risida”gi qonun sanasi', '2002-yil 12-dekabr', '2003-yil 11-fevralda kuchga kirgan (436-II-son).'],
  ['Ikkinchi jahon urushida Yevropada g‘alaba sanasi', '1945-yil 9-may', 'O‘zbekistonda Xotira va qadrlash kuni.'],
  ['Amir Temur Balxda hukmdor deb e’lon qilingan sana', '1370-yil 9-aprel', 'Movarounnahrda markazlashgan davlat tuzildi.'],
  ['Anqara jangi bo‘lib o‘tgan sana', '1402-yil 20-iyul', 'Amir Temur va Boyazid Yildirim o‘rtasidagi jang.'],
  ['Qunduzcha jangi bo‘lib o‘tgan sana', '1391-yil 18-iyun', 'Oltin O‘rda xoni To‘xtamishga qarshi.'],
  ['Terek daryosi bo‘yidagi jang sanasi', '1395-yil 15-aprel', 'To‘xtamish qo‘shini qat’iy mag‘lub etildi.'],
  ['Jaloliddin Manguberdi tug‘ilgan taxminiy yil', '1199-yil', 'Xorazmshohlarning jasur sarkardasi.'],
  ['Sind daryosi bo‘yidagi jang yili', '1221-yil', 'Jaloliddin Manguberdi Chingizxon qo‘shiniga qarshi jang qildi.'],
  ['Zahiriddin Muhammad Bobur tug‘ilgan sana', '1483-yil 14-fevral', 'Andijonda tavallud topgan.'],
  ['Alisher Navoiy tug‘ilgan sana', '1441-yil 9-fevral', 'Hirotda tavallud topgan buyuk shoir va mutafakkir.'],
  ['Mirzo Ulug‘bek tug‘ilgan sana', '1394-yil 22-mart', 'Sultoniya shahrida tug‘ilgan buyuk astronom va davlat arbobi.'],
  ['Amir Temur tug‘ilgan sana', '1336-yil 9-aprel', 'Kesh (Shahrisabz) yaqinidagi Xo‘ja Ilg‘or qishlog‘ida.'],
  ['Shavkat Mirziyoyev Prezident etib saylangan ilk sana', '2016-yil 4-dekabr', '2016-yil 14-dekabrda qasamyod qilgan.'],
];

const SCHOLARS_WORKS: Array<[string, string, string]> = [
  ['Abu Ali ibn Sino', '“Al-Qonun fi-t-tib” (“Tib qonunlari”)', 'Buxoro yaqinidagi Afshona qishlog‘ida 980-yilda tug‘ilgan buyuk tabib.'],
  ['Muhammad al-Xorazmiy', '“Al-kitob al-muxtasar fi hisob al-jabr val-muqobala”', '“Algebra” va “algoritm” atamalarining asoschisi.'],
  ['Ahmad al-Farg‘oniy', '“Samoviy harakatlar va umumiy ilmi nujum kitobi”', 'Yevropada Alfraganus nomi bilan mashhur astronom.'],
  ['Abu Rayhon Beruniy', '“Hindiston” (“Tahqiq ma lil-hind”)', 'Yer radiusini yuqori aniqlikda hisoblagan qomusiy olim.'],
  ['Mirzo Ulug‘bek', '“Ziji jadidi Ko‘ragoniy”', '1018 ta yulduz koordinatasi jamlangan astronomik jadval.'],
  ['Abu Nasr Forobiy', '“Fozil odamlar shahri”', 'Aristoteldan keyingi “Ikkinchi muallim”.'],
  ['Imom al-Buxoriy', '“Al-Jome’ as-sahih”', 'Eng ishonchli hadislar to‘plami muallifi (810–870).'],
  ['Imom at-Termiziy', '“Al-Jome’ as-sunan”', 'Olti ishonchli hadis kitobidan birining muallifi.'],
  ['Imom al-Moturidiy', '“Kitob at-Tavhid”', 'Moturidiya kalom maktabi asoschisi (Samarqand).'],
  ['Burhoniddin Marg‘inoniy', '“Al-Hidoya”', 'Islom huquqshunosligidagi eng mashhur asarlardan biri.'],
  ['Mahmud az-Zamaxshariy', '“Al-Kashshof”', '“Jorulloh” laqabi bilan mashhur tilshunos va mufassir.'],
  ['Ahmad Yassaviy', '“Devoni hikmat”', 'Yassaviya tariqati asoschisi, Turkiston shayxi.'],
  ['Mahmud Qoshg‘ariy', '“Devonu lug‘otit turk”', 'Turkiy tillarning ilk ensiklopedik lug‘ati.'],
  ['Yusuf Xos Hojib', '“Qutadg‘u bilig”', '“Saodatga yo‘llovchi bilim” dostoni (1069).'],
  ['Alisher Navoiy', '“Xamsa” va “Muhokamat ul-lug‘atayn”', 'O‘zbek adabiy tilining asoschisi (1441–1501).'],
  ['Zahiriddin Muhammad Bobur', '“Boburnoma”', 'Eski o‘zbek tilidagi jahonshumul xotira asari.'],
  ['Abdulla Qodiriy', '“O‘tkan kunlar” va “Mehrobdan chayon”', 'O‘zbek romanchiligi asoschisi.'],
  ['Abdulhamid Cho‘lpon', '“Kecha va kunduz”', 'Yirik jadid shoir va yozuvchisi.'],
  ['Mahmudxo‘ja Behbudiy', '“Padarkush”', '“Turkiston jadidlarining otasi”, ilk o‘zbek dramasi muallifi.'],
  ['Abdulla Avloniy', '“Turkiy guliston yoxud axloq”', 'Ma’rifatparvar adib va pedagog (1913).'],
  ['G‘iyosiddin Jamshid Koshiy', '“Miftoh ul-hisob” (“Hisob kaliti”)', 'O‘nli kasrlar va π sonini hisoblagan matematik.'],
  ['Muhammad Narshaxiy', '“Buxoro tarixi”', 'Buxoroning qadimiy tarixiga oid muhim manba.'],
  ['Sharafiddin Ali Yazdiy', '“Zafarnoma”', 'Amir Temur hayoti va yurishlari tarixi.'],
  ['Abdurauf Fitrat', '“Rahbari najot” va “Oila”', 'Jadidchilik harakatining yetakchi namoyandalaridan biri.'],
];

const CONSTITUTION_ARTICLES: Array<[number, string, string]> = [
  [1, 'O‘zbekiston qanday davlat?', 'Boshqaruvning respublika shakliga ega suveren, demokratik, huquqiy, ijtimoiy va dunyoviy davlat'],
  [2, 'Davlat xalq irodasini ifoda etib, kimning manfaatlariga xizmat qiladi?', 'Xalq manfaatlariga'],
  [4, 'O‘zbekiston Respublikasining davlat tili qaysi til?', 'O‘zbek tili'],
  [7, 'Xalq davlat hokimiyatining birdan bir manbai ekanini qaysi modda belgilaydi?', '7-modda'],
  [8, 'O‘zbekiston xalqini kimlar tashkil etadi?', 'Millatidan qat’i nazar, O‘zbekiston Respublikasining fuqarolari'],
  [11, 'Davlat hokimiyati tizimi qaysi prinsipga asoslanadi?', 'Qonun chiqaruvchi, ijro etuvchi va sud hokimiyatiga bo‘linishi prinsipiga'],
  [12, 'Konstitutsiyaga ko‘ra hech bir mafkura qanday maqomda o‘rnatilishi mumkin emas?', 'Davlat mafkurasi sifatida'],
  [13, 'O‘zbekistonda demokratiya qaysi tamoyillarga asoslanadi?', 'Umuminsoniy tamoyillarga'],
  [15, 'O‘zbekistonda Konstitutsiya va qonunlarning qaysi tamoyili so‘zsiz tan olinadi?', 'Ustunligi tamoyili'],
  [25, 'Yashash huquqi har bir insonning qanday huquqi?', 'Ajralmas huquqi'],
  [35, 'Vijdon erkinligi nimani kafolatlaydi?', 'Har kim xohlagan dinga e’tiqod qilish yoki hech qaysi dinga e’tiqod qilmaslik huquqini'],
  [50, 'Davlat ta’lim tizimi qanday xarakterga ega?', 'Dunyoviy xarakterga'],
  [64, 'O‘zbekiston Respublikasini himoya qilish kimning burchi?', 'Har bir fuqaroning burchi'],
  [75, 'Diniy tashkilotlar davlatga nisbatan qanday maqomda?', 'Davlatdan ajratilgan va qonun oldida teng'],
  [106, 'Prezidentning yangi Konstitutsiyaga ko‘ra vakolat muddati necha yil?', '7 yil'],
  [152, 'O‘zbekiston Respublikasi Qurolli Kuchlari nima maqsadda tuziladi?', 'Davlat suverenitetini va hududiy yaxlitligini, aholining tinch hayoti va xavfsizligini himoya qilish uchun'],
];

const YEARS_TITLES: Array<[number, string]> = [
  [1991, 'Alisher Navoiy yili'], [1992, 'Hamshiralar yili'], [1993, 'Ahmad Yassaviy yili'], [1994, 'Mirzo Ulug‘bek yili'],
  [1995, 'Ibn Sino yili'], [1996, 'Amir Temur yili'], [1997, 'Inson manfaatlari yili'], [1998, 'Oila yili'],
  [1999, 'Ayollar yili'], [2000, 'Sog‘lom avlod yili'], [2001, 'Onalar va bolalar yili'], [2002, 'Qariyalarni qadrlash yili'],
  [2003, 'Obod mahalla yili'], [2004, 'Mehr-muruvvat yili'], [2005, 'Sihat-salomatlik yili'], [2006, 'Homiylar va shifokorlar yili'],
  [2007, 'Ijtimoiy himoya yili'], [2008, 'Yoshlar yili'], [2009, 'Qishloq taraqqiyoti va farovonligi yili'], [2010, 'Barkamol avlod yili'],
  [2011, 'Kichik biznes va xususiy tadbirkorlik yili'], [2012, 'Mustahkam oila yili'], [2013, 'Obod turmush yili'], [2014, 'Sog‘lom bola yili'],
  [2015, 'Keksalarni e’zozlash yili'], [2016, 'Sog‘lom ona va bola yili'], [2017, 'Xalq bilan muloqot va inson manfaatlari yili'],
  [2018, 'Faol tadbirkorlik, innovatsion g‘oyalar va texnologiyalarni qo‘llab-quvvatlash yili'],
  [2019, 'Faol investitsiyalar va ijtimoiy rivojlanish yili'],
  [2020, 'Ilm-ma’rifat va raqamli iqtisodiyotni rivojlantirish yili'],
  [2021, 'Yoshlarni qo‘llab-quvvatlash va aholi salomatligini mustahkamlash yili'],
  [2022, 'Inson qadrini ulug‘lash va faol mahalla yili'],
  [2023, 'Insonga e’tibor va sifatli ta’lim yili'],
  [2024, 'Yoshlar va biznesni qo‘llab-quvvatlash yili'],
  [2025, 'Atrof-muhitni asrash va ‘yashil’ iqtisodiyot yili'],
  [2026, 'Mahallani rivojlantirish va jamiyatni yuksaltirish yili'],
];

const REGIONS_UZ = [
  ['Qoraqalpog‘iston Respublikasi', 'Nukus'], ['Andijon viloyati', 'Andijon'], ['Buxoro viloyati', 'Buxoro'],
  ['Farg‘ona viloyati', 'Farg‘ona'], ['Jizzax viloyati', 'Jizzax'], ['Xorazm viloyati', 'Urganch'],
  ['Namangan viloyati', 'Namangan'], ['Navoiy viloyati', 'Navoiy'], ['Qashqadaryo viloyati', 'Qarshi'],
  ['Samarqand viloyati', 'Samarqand'], ['Sirdaryo viloyati', 'Guliston'], ['Surxondaryo viloyati', 'Termiz'],
  ['Toshkent viloyati', 'Nurafshon'], ['Toshkent shahri', 'Toshkent'],
];

const SPIRITUAL_CONCEPTS: Array<{ q: string; a: string; w: [string, string, string]; exp: string }> = [
  { q: 'PQ-134-son (2026) qaroriga ko‘ra namunali xizmat qilgan qancha askar oliy harbiy ta’limga imtihonsiz qabul qilinadi?', a: '100 nafari', w: ['25 nafari', '500 nafari', '10 nafari'], exp: 'Tanlov asosida 100 nafar askar test va yakka suhbatlarsiz qabul qilinadi.' },
  { q: '“Bitta askar — bitta kasb” tamoyili bo‘yicha kasb o‘rgatish kurslari necha oy davom etadi?', a: '3–6 oy', w: ['1 hafta', '24 oy', '18 oy'], exp: 'Kurs yakunida davlat namunasidagi sertifikat topshiriladi.' },
  { q: '2027-yil 1-apreldan xizmatni o‘tagan yoshlarga davlat ishiga kirishda qancha qo‘shimcha ball beriladi?', a: 'Test ballining 10 foizi', w: ['Test ballining 2 foizi', 'Test ballining 50 foizi', 'Faqat og‘zaki imtiyoz'], exp: 'PQ-134-son qaroriga muvofiq 10% qo‘shimcha ball beriladi.' },
  { q: 'Xizmat davomida oliy ta’limga kirib bitirgan askarlarga qanday harbiy unvon beriladi?', a: 'Zaxiradagi leytenant', w: ['Polkovnik', 'Katta serjant', 'Mayor'], exp: 'Harbiy tayyorgarlik markazlari bitiruvchilari bilan tenglashtiriladi.' },
  { q: 'O‘zbekistonda nechadan ortiq millat va elat vakillari ahil yashaydi?', a: '130 dan ortiq', w: ['40 dan ortiq', '25 dan ortiq', '80 dan ortiq'], exp: 'Millatlararo totuvlik O‘zbekiston siyosatining ustuvor yo‘nalishidir.' },
  { q: 'Xalqaro bag‘rikenglik kuni qaysi sanada nishonlanadi?', a: '16-noyabr', w: ['1-oktabr', '10-dekabr', '21-mart'], exp: 'YUNESKO 1995-yilda Bag‘rikenglik tamoyillari deklaratsiyasini qabul qilgan.' },
  { q: 'Xalqaro giyohvandlikka qarshi kurash kuni qachon?', a: '26-iyun', w: ['1-iyun', '9-may', '14-yanvar'], exp: 'BMT qarori bilan 26-iyun xalqaro kun etib belgilangan.' },
  { q: 'O‘zbekistonda Jinoyat kodeksi qachon kuchga kirgan?', a: '1995-yil 1-aprel', w: ['1991-yil 31-avgust', '2000-yil 1-yanvar', '2023-yil 30-aprel'], exp: '1994-yil 22-sentabrda qabul qilinib, 1995-yil 1-aprelda kuchga kirgan.' },
  { q: 'Ayrim og‘ir jinoyatlar uchun jinoiy javobgarlik necha yoshdan boshlanadi?', a: '14 yoshdan', w: ['18 yoshdan', '21 yoshdan', '12 yoshdan'], exp: 'Umumiy javobgarlik 16 yoshdan, ayrim og‘ir jinoyatlar uchun 14 yoshdan.' },
  { q: 'Ma’muriy javobgarlik umumiy qoidaga ko‘ra necha yoshdan boshlanadi?', a: '16 yoshdan', w: ['12 yoshdan', '18 yoshdan', '20 yoshdan'], exp: 'MJtK bo‘yicha 16 yoshga to‘lgan shaxslar javobgarlikka tortiladi.' },
  { q: 'Samarqanddagi Registon maydonini qaysi uchta madrasa tashkil etadi?', a: 'Ulug‘bek, Sherdor va Tillakori', w: ['Ko‘kaldosh, Mir Arab, Baroqxon', 'G‘o‘ri Amir, Bibixonim, Shohizinda', 'Ichanqal’a, Kunya-Ark, Minorai Kalon'], exp: 'Registon — Ikkinchi Renessans me’morchiligining durdonasi.' },
  { q: 'O‘zbekistonda “O‘zbekiston — 2030” strategiyasi nechta ustuvor yo‘nalishdan iborat?', a: '5 ta ustuvor yo‘nalish', w: ['3 ta', '12 ta', '15 ta'], exp: '5 ustuvor yo‘nalish va 100 ta asosiy maqsadni o‘z ichiga oladi.' },
  { q: 'Davlat bayrog‘idagi 12 ta yulduz qaysi an’anaviy ramzni ifodalaydi?', a: '12 oy va yilning komilligi, qadimiy burjlar', w: ['12 ta daryo', '12 ta tog‘', '12 ta armiya'], exp: 'O‘zbekiston bayrog‘i 1991-yil 18-noyabrda qabul qilingan.' },
  { q: 'Davlat gerbida qaysi afsonaviy baxt va ezgulik qushi tasvirlangan?', a: 'Humo qushi', w: ['Burgut', 'Lochin', 'Qaldirg‘och'], exp: 'Humo qushi tinchlik, baxt va erkinlik timsolidir.' },
  { q: 'O‘zbekiston mudofaa doktrinasiga ko‘ra mamlakatning asosiy printsipi nima?', a: 'Boshqa davlatlarga nisbatan hududiy da’volarning yo‘qligi va tinchliksevarlik', w: ['Harbiy bloklarga kirish', 'Hujumkor urush boshlash', 'Yadro qurolini joylashtirish'], exp: 'O‘zbekiston tinchliksevar, bloklarga qo‘shilmaydigan mudofaa siyosatini yuritadi.' },
  { q: '“Temur tuzuklari” asarida jamiyat nechta tabaqaga ajratilgan?', a: '12 ta tabaqaga', w: ['4 ta tabaqaga', '7 ta tabaqaga', '24 ta tabaqaga'], exp: 'Amir Temurning davlat boshqaruvi va harbiy san’at qoidalari to‘plami.' },
  { q: 'Xorazm Ma’mun akademiyasi qaysi shaharda faoliyat yuritgan?', a: 'Urganch (Gurganj)', w: ['Buxoro', 'Hirot', 'Termiz'], exp: 'Beruniy va Ibn Sino kabi allomalar shu akademiyada ishlagan.' },
  { q: 'Navro‘z bayrami YUNESKO nomoddiy madaniy meros ro‘yxatiga qaysi yili kiritilgan?', a: '2009-yilda', w: ['1999-yilda', '2016-yilda', '2001-yilda'], exp: '2010-yilda BMT 21-martni Xalqaro Navro‘z kuni deb e’lon qilgan.' },
  { q: 'Diniy ekstremizmga qarshi kurashda eng samarali ma’naviy qurol nima?', a: 'Jaholatga qarshi ma’rifat', w: ['Sukut saqlash', 'Maktablarni yopish', 'Kitob o‘qimaslik'], exp: 'Bilim, tanqidiy fikrlash va ma’rifat radikallashuvning oldini oladi.' },
  { q: 'Kiberxavfsizlikda “fishing” (phishing) hujumi nimani anglatadi?', a: 'Soxta havola orqali parol yoki karta ma’lumotlarini o‘g‘irlash', w: ['Kompyuter changini tozalash', 'Antivirus yangilash', 'Elektr energiyasini tejash'], exp: 'Shubhali havolalarni ochmaslik va ikki bosqichli himoyadan foydalanish shart.' },
];

// ============================================================================
// GENERATORS (Strict zero-duplicate, genuinely varied archetypes!)
// ============================================================================

function generateAll5000(): Question[] {
  const seen = new Set<string>();
  const seedValid: Question[] = [];
  for (const q of PDF_BANK) {
    const k = normalizeText(q.text);
    if (!seen.has(k)) {
      seen.add(k);
      seedValid.push(q);
    }
  }

  // --------------------------------------------------------------------------
  // 1) COMBAT TARGET = 2,000 (PDF gave 566 -> add 1,434 varied conceptual Qs)
  // --------------------------------------------------------------------------
  const combat = buildSectionTarget('COMBAT', 2000, seen, seedValid, (add, need) => {
    let idx = 1;
    const nextId = () => `cb-${idx++}`;

    // 1a. Hand-curated conceptual combat questions across all 20 combat subjects
    for (const c of COMBAT_QA_CONCEPTS) {
      add(makeQ(nextId(), c.q, c.a, c.w, c.topic, 'COMBAT', 2, c.exp, 'Rasmiy harbiy o‘quv qo‘llanmasi'));
    }

    // 1b. Comprehensive Weapon TTX cross-matrix (20 weapons × 11 distinct factual dimensions!)
    const allCals = [...new Set(WEAPONS_TTX.map((w) => w.cal))];
    const allMags = [...new Set(WEAPONS_TTX.map((w) => w.mag))];
    const allSights = [...new Set(WEAPONS_TTX.map((w) => w.sight))];
    const allEffs = [...new Set(WEAPONS_TTX.map((w) => w.eff))];
    const allVels = [...new Set(WEAPONS_TTX.map((w) => w.vel))];
    const allLens = [...new Set(WEAPONS_TTX.map((w) => w.len))];
    const allBarrels = [...new Set(WEAPONS_TTX.map((w) => w.barrel))];
    const allMasses = [...new Set(WEAPONS_TTX.map((w) => w.mass))];
    const allRates = [...new Set(WEAPONS_TTX.map((w) => w.rate))];
    const allYears = [...new Set(WEAPONS_TTX.map((w) => w.year))];
    const allDesigners = [...new Set(WEAPONS_TTX.map((w) => w.designer))];
    const allDirectChest = [...new Set(WEAPONS_TTX.map((w) => w.directChest))];
    const allDirectRun = [...new Set(WEAPONS_TTX.map((w) => w.directRun))];

    const pickOthers = (pool: string[], selfVal: string, s: string) =>
      shuffleWithSeed(pool.filter((x) => x !== selfVal), s).slice(0, 3);

    for (const w of WEAPONS_TTX) {
      add(makeQ(nextId(), `${w.name} qurolining ishlatadigan kalibr-patroni qaysi?`, w.cal, pickOthers(allCals, w.cal, w.name + 'cal'), 'Qurol-yarogʼ TTX', 'COMBAT', 2, `${w.name} ${w.cal} patroni bilan o‘q otadi.`, 'Rasmiy TTX ma’lumotnomasi'));
      add(makeQ(nextId(), `${w.name} qurolining standart magazin (o‘q-dori) sig‘imi qancha?`, w.mag, pickOthers(allMags, w.mag, w.name + 'mag'), 'Qurol-yarogʼ TTX', 'COMBAT', 2, `${w.name} standart ta’minot sig‘imi: ${w.mag}.`, 'Rasmiy TTX ma’lumotnomasi'));
      add(makeQ(nextId(), `${w.name} qurolining mo‘ljalga olish (prisel) uzoqligi qancha?`, w.sight, pickOthers(allSights, w.sight, w.name + 'sgt'), 'Qurol-yarogʼ TTX', 'COMBAT', 2, `${w.name} priseli ${w.sight} gacha mo‘ljallangan.`, 'Rasmiy TTX ma’lumotnomasi'));
      add(makeQ(nextId(), `${w.name} dan yakka nishonga samarali otish masofasi necha metr?`, w.eff, pickOthers(allEffs, w.eff, w.name + 'eff'), 'Otish tayyorgarligi', 'COMBAT', 2, `${w.name} samarali otish uzoqligi: ${w.eff}.`, 'Otish tayyorgarligi qo‘llanmasi'));
      add(makeQ(nextId(), `${w.name} dan otilgan o‘q (granata)ning boshlang‘ich tezligi qancha?`, w.vel, pickOthers(allVels, w.vel, w.name + 'vel'), 'Qurol-yarogʼ TTX', 'COMBAT', 3, `${w.name} o‘qining boshlang‘ich tezligi: ${w.vel}.`, 'Rasmiy TTX ma’lumotnomasi'));
      add(makeQ(nextId(), `${w.name} qurolining umumiy uzunligi (shtiksiz) necha millimetr?`, w.len, pickOthers(allLens, w.len, w.name + 'len'), 'Qurol-yarogʼ TTX', 'COMBAT', 3, `${w.name} umumiy uzunligi: ${w.len}.`, 'Rasmiy TTX ma’lumotnomasi'));
      add(makeQ(nextId(), `${w.name} qurolining stvol uzunligi qancha?`, w.barrel, pickOthers(allBarrels, w.barrel, w.name + 'brl'), 'Qurol-yarogʼ TTX', 'COMBAT', 3, `${w.name} stvoli uzunligi: ${w.barrel}.`, 'Rasmiy TTX ma’lumotnomasi'));
      add(makeQ(nextId(), `${w.name} qurolining o‘q-dorisiz taxminiy massasi qancha?`, w.mass, pickOthers(allMasses, w.mass, w.name + 'mas'), 'Qurol-yarogʼ TTX', 'COMBAT', 2, `${w.name} tanasining massasi: ${w.mass}.`, 'Rasmiy TTX ma’lumotnomasi'));
      add(makeQ(nextId(), `${w.name} qurolining otish tezligi (nazariy/jangovar) qancha?`, w.rate, pickOthers(allRates, w.rate, w.name + 'rat'), 'Qurol-yarogʼ TTX', 'COMBAT', 3, `${w.name} otish tezligi: ${w.rate}.`, 'Rasmiy TTX ma’lumotnomasi'));
      add(makeQ(nextId(), `${w.name} qaysi yilda qurollanishga qabul qilingan?`, `${w.year}-yil`, pickOthers(allYears, w.year, w.name + 'yr').map((x) => `${x}-yil`), 'Qurol-yarogʼ TTX', 'COMBAT', 2, `${w.name} ${w.year}-yilda qabul qilingan.`, 'Harbiy tarix va TTX'));
      add(makeQ(nextId(), `${w.name} qurolining bosh konstruktori kim?`, w.designer, pickOthers(allDesigners, w.designer, w.name + 'des'), 'Qurol-yarogʼ TTX', 'COMBAT', 2, `${w.name} konstruktori — ${w.designer}.`, 'Harbiy tarix va TTX'));
      add(makeQ(nextId(), `${w.name} ning ko‘krak nishoniga to‘g‘ri otish masofasi necha metr?`, w.directChest, pickOthers(allDirectChest, w.directChest, w.name + 'dc'), 'Otish tayyorgarligi', 'COMBAT', 3, `${w.name} ko‘krak nishoniga to‘g‘ri otish masofasi: ${w.directChest}.`, 'Ballistika qo‘llanmasi'));
      add(makeQ(nextId(), `${w.name} ning yuguruvchi nishoniga to‘g‘ri otish masofasi qancha?`, w.directRun, pickOthers(allDirectRun, w.directRun, w.name + 'dr'), 'Otish tayyorgarligi', 'COMBAT', 3, `${w.name} yuguruvchi nishoniga to‘g‘ri otish masofasi: ${w.directRun}.`, 'Ballistika qo‘llanmasi'));
    }

    // 1c. Armored & Transport Vehicles matrix (12 vehicles × 6 specs)
    const vWeapons = [...new Set(VEHICLES_DATA.map((v) => v.weapon))];
    const vCrews = [...new Set(VEHICLES_DATA.map((v) => v.crew))];
    const vMasses = [...new Set(VEHICLES_DATA.map((v) => v.mass))];
    const vSpeeds = [...new Set(VEHICLES_DATA.map((v) => v.speed))];
    const vRanges = [...new Set(VEHICLES_DATA.map((v) => v.range))];
    const vEngines = [...new Set(VEHICLES_DATA.map((v) => v.engine))];
    for (const v of VEHICLES_DATA) {
      add(makeQ(nextId(), `${v.name} (${v.type}) ning asosiy qurol-yarog‘i nima?`, v.weapon, pickOthers(vWeapons, v.weapon, v.name + 'w'), 'Harbiy texnika va transport', 'COMBAT', 2, `${v.name} asosiy quroli: ${v.weapon}.`, 'Harbiy texnika TTX'));
      add(makeQ(nextId(), `${v.name} mashinasining ekipaj va desant tarkibi qancha?`, v.crew, pickOthers(vCrews, v.crew, v.name + 'c'), 'Harbiy texnika va transport', 'COMBAT', 2, `${v.name} tarkibi: ${v.crew}.`, 'Harbiy texnika TTX'));
      add(makeQ(nextId(), `${v.name} texnikasining jangovar massasi taxminan qancha?`, v.mass, pickOthers(vMasses, v.mass, v.name + 'm'), 'Harbiy texnika va transport', 'COMBAT', 3, `${v.name} massasi: ${v.mass}.`, 'Harbiy texnika TTX'));
      add(makeQ(nextId(), `${v.name} ning shosseda eng yuqori tezligi qancha?`, v.speed, pickOthers(vSpeeds, v.speed, v.name + 's'), 'Harbiy texnika va transport', 'COMBAT', 2, `${v.name} maksimal tezligi: ${v.speed}.`, 'Harbiy texnika TTX'));
      add(makeQ(nextId(), `${v.name} ning bir bak yonilg‘i bilan yurish zaxirasi (zapas xoda) qancha?`, v.range, pickOthers(vRanges, v.range, v.name + 'r'), 'Logistika va taʼminot', 'COMBAT', 3, `${v.name} yurish masofasi: ${v.range}.`, 'Harbiy texnika TTX'));
      add(makeQ(nextId(), `${v.name} ga o‘rnatilgan dvigatel rusumi va quvvati qaysi?`, v.engine, pickOthers(vEngines, v.engine, v.name + 'e'), 'Harbiy texnika va transport', 'COMBAT', 3, `${v.name} dvigateli: ${v.engine}.`, 'Harbiy texnika TTX'));
    }

    // 1d. Artillery systems matrix (10 × 5)
    const aCals = [...new Set(ARTILLERY_SYSTEMS.map((a) => a.cal))];
    const aRanges = [...new Set(ARTILLERY_SYSTEMS.map((a) => a.range))];
    const aCrews = [...new Set(ARTILLERY_SYSTEMS.map((a) => a.crew))];
    const aMasses = [...new Set(ARTILLERY_SYSTEMS.map((a) => a.mass))];
    const aRates = [...new Set(ARTILLERY_SYSTEMS.map((a) => a.rate))];
    for (const a of ARTILLERY_SYSTEMS) {
      add(makeQ(nextId(), `${a.name} artilleriya tizimining kalibri qancha?`, a.cal, pickOthers(aCals, a.cal, a.name + 'c'), 'Artilleriya asoslari', 'COMBAT', 2, `${a.name} kalibri: ${a.cal}.`, 'Artilleriya qo‘llanmasi'));
      add(makeQ(nextId(), `${a.name} ning maksimal otish uzoqligi qancha?`, a.range, pickOthers(aRanges, a.range, a.name + 'r'), 'Artilleriya asoslari', 'COMBAT', 2, `${a.name} maksimal uzoqligi: ${a.range}.`, 'Artilleriya qo‘llanmasi'));
      add(makeQ(nextId(), `${a.name} hisobi (ekipaji) nechta harbiy xizmatchidan iborat?`, a.crew, pickOthers(aCrews, a.crew, a.name + 'cr'), 'Artilleriya asoslari', 'COMBAT', 2, `${a.name} hisobi: ${a.crew}.`, 'Artilleriya qo‘llanmasi'));
      add(makeQ(nextId(), `${a.name} tizimining jangovar massasi taxminan qancha?`, a.mass, pickOthers(aMasses, a.mass, a.name + 'm'), 'Artilleriya asoslari', 'COMBAT', 3, `${a.name} massasi: ${a.mass}.`, 'Artilleriya qo‘llanmasi'));
      add(makeQ(nextId(), `${a.name} ning otish sur’ati (tezligi) qanday?`, a.rate, pickOthers(aRates, a.rate, a.name + 'rt'), 'Artilleriya asoslari', 'COMBAT', 3, `${a.name} otish tezligi: ${a.rate}.`, 'Artilleriya qo‘llanmasi'));
    }

    // 1e. Air Defense systems matrix (8 × 4)
    const adCals = [...new Set(AD_SYSTEMS.map((x) => x.cal))];
    const adRanges = [...new Set(AD_SYSTEMS.map((x) => x.range))];
    const adAlts = [...new Set(AD_SYSTEMS.map((x) => x.alt))];
    const adGuides = [...new Set(AD_SYSTEMS.map((x) => x.guidance))];
    for (const d of AD_SYSTEMS) {
      add(makeQ(nextId(), `${d.name} havo hujumidan mudofaa vositasining kalibri/turi qanday?`, d.cal, pickOthers(adCals, d.cal, d.name + 'c'), 'Havo hujumidan mudofaa', 'COMBAT', 2, `${d.name} quroli: ${d.cal}.`, 'HHM qo‘llanmasi'));
      add(makeQ(nextId(), `${d.name} ning nishonni yo‘q qilish uzoqligi qancha?`, d.range, pickOthers(adRanges, d.range, d.name + 'r'), 'Havo hujumidan mudofaa', 'COMBAT', 2, `${d.name} uzoqligi: ${d.range}.`, 'HHM qo‘llanmasi'));
      add(makeQ(nextId(), `${d.name} ning maksimal nishon balandligi qancha?`, d.alt, pickOthers(adAlts, d.alt, d.name + 'a'), 'Havo hujumidan mudofaa', 'COMBAT', 3, `${d.name} shift balandligi: ${d.alt}.`, 'HHM qo‘llanmasi'));
      add(makeQ(nextId(), `${d.name} qaysi yo‘naltirish (mo‘ljal) tamoyilida ishlaydi?`, d.guidance, pickOthers(adGuides, d.guidance, d.name + 'g'), 'Havo hujumidan mudofaa', 'COMBAT', 3, `${d.name} yo‘naltirish tizimi: ${d.guidance}.`, 'HHM qo‘llanmasi'));
    }

    // 1f. Grenades & Mines matrix (12 × 5)
    const gKinds = [...new Set(GRENADES_MINES.map((g) => g.kind))];
    const gMasses = [...new Set(GRENADES_MINES.map((g) => g.mass))];
    const gTnts = [...new Set(GRENADES_MINES.map((g) => g.tnt))];
    const gRads = [...new Set(GRENADES_MINES.map((g) => g.radius))];
    const gFuses = [...new Set(GRENADES_MINES.map((g) => g.fuse))];
    for (const g of GRENADES_MINES) {
      add(makeQ(nextId(), `${g.name} o‘q-dorisi vazifasiga ko‘ra qaysi turga kiradi?`, g.kind, pickOthers(gKinds, g.kind, g.name + 'k'), 'Muhandislik tayyorgarligi', 'COMBAT', 2, `${g.name}: ${g.kind}.`, 'Muhandislik qo‘llanmasi'));
      add(makeQ(nextId(), `${g.name} ning umumiy massasi qancha?`, g.mass, pickOthers(gMasses, g.mass, g.name + 'm'), 'Muhandislik tayyorgarligi', 'COMBAT', 2, `${g.name} massasi: ${g.mass}.`, 'Muhandislik qo‘llanmasi'));
      add(makeQ(nextId(), `${g.name} tarkibidagi portlovchi modda (zaryad) miqdori qancha?`, g.tnt, pickOthers(gTnts, g.tnt, g.name + 't'), 'Muhandislik tayyorgarligi', 'COMBAT', 3, `${g.name} zaryadi: ${g.tnt}.`, 'Muhandislik qo‘llanmasi'));
      add(makeQ(nextId(), `${g.name} ning zarar yetkazish radiusi/ta’sir sharti qanday?`, g.radius, pickOthers(gRads, g.radius, g.name + 'r'), 'Muhandislik tayyorgarligi', 'COMBAT', 2, `${g.name} ta’siri: ${g.radius}.`, 'Muhandislik qo‘llanmasi'));
      add(makeQ(nextId(), `${g.name} da qaysi zapal/portlatgich mexanizm qo‘llaniladi?`, g.fuse, pickOthers(gFuses, g.fuse, g.name + 'f'), 'Muhandislik tayyorgarligi', 'COMBAT', 3, `${g.name} portlatgichi: ${g.fuse}.`, 'Muhandislik qo‘llanmasi'));
    }

    // 1g. Practical Topography calculations (azimuth, reverse azimuth, scale, thousandths — distinct scenarios)
    const topoScenarios: Array<[string, string, string[], string]> = [];
    for (let deg = 10; deg < 360; deg += 5) {
      if (deg === 60 || deg === 300 || deg === 90 || deg === 180 || deg === 45 || deg === 135 || deg === 270 || deg === 315) continue;
      const rev = deg < 180 ? deg + 180 : deg - 180;
      topoScenarios.push([
        `To‘g‘ri magnit azimut ${deg}° bo‘lsa, qaytish (teskari) azimut nechaga teng?`,
        `${rev}°`,
        [`${(rev + 20) % 360}°`, `${(rev + 340) % 360}°`, `${(deg + 90) % 360}°`],
        deg < 180 ? `${deg}° + 180° = ${rev}°.` : `${deg}° − 180° = ${rev}°.`,
      ]);
    }
    for (const sc of topoScenarios) {
      add(makeQ(nextId(), sc[0], sc[1], sc[2], 'Harbiy topografiya', 'COMBAT', 2, sc[3], 'Harbiy topografiya amaliyoti'));
    }

    const scales: Array<[string, number]> = [
      ['1:10 000', 100], ['1:25 000', 250], ['1:50 000', 500], ['1:100 000', 1000], ['1:200 000', 2000], ['1:500 000', 5000],
    ];
    for (const [label, mPerCm] of scales) {
      for (const cm of [2, 3, 5, 7, 8, 9, 11, 12, 14, 15, 16, 18, 20, 22, 24, 25]) {
        const dist = cm * mPerCm;
        const ans = dist >= 1000 && dist % 1000 === 0 ? `${dist / 1000} km` : `${dist} m`;
        const w1 = dist >= 1000 && dist % 1000 === 0 ? `${(dist / 1000) + 1} km` : `${dist + mPerCm} m`;
        const w2 = dist >= 1000 && dist % 1000 === 0 ? `${Math.max(1, dist / 1000 - 1)} km` : `${Math.max(50, dist - mPerCm)} m`;
        const w3 = dist >= 1000 && dist % 1000 === 0 ? `${(dist / 1000) * 2} km` : `${dist * 2} m`;
        add(makeQ(nextId(), `${label} masshtabli xaritada ${cm} sm masofa joyda qanchaga teng?`, ans, [w1, w2, w3], 'Harbiy topografiya', 'COMBAT', 2, `1 sm = ${mPerCm} m → ${cm} × ${mPerCm} = ${dist} m.`, 'Topografik xarita hisobi'));
      }
    }

    // Thousandths formula problems D = (B × 1000) / U
    const targets: Array<[string, number]> = [
      ['tank uzunligi', 7], ['BMP uzunligi', 6], ['BTR-80 balandligi', 2], ['telegraf ustuni', 8],
      ['odam bo‘yi', 1.8], ['uy balandligi', 10], ['simyog‘och', 9], ['avtobus uzunligi', 12],
      ['ko‘prik ustuni', 15], ['daraxt balandligi', 14], ['angar kengligi', 20], ['minora balandligi', 18],
    ];
    for (const [obj, h] of targets) {
      for (const ang of [2, 4, 5, 8, 10, 12, 15, 20, 25, 40]) {
        const d = Math.round((h * 1000) / ang);
        if (d < 60 || d > 5000) continue;
        add(makeQ(nextId(), `O‘lchami ${h} m bo‘lgan ${obj} kuzatuv asbobida ${ang} minglikka ko‘rindi. Masofa qancha?`, `${d} m`, [`${d + 100} m`, `${Math.max(50, d - 100)} m`, `${Math.round(d * 1.5)} m`], 'Harbiy topografiya', 'COMBAT', 3, `D = (${h} × 1000) / ${ang} = ${d} m.`, 'Minglik formulasi'));
      }
    }

    // 1h. Remaining rich subject-specific tactical & field-norm scenarios to hit exactly 2,000
    const subjectPools: Array<{ topic: string; stems: Array<(i: number) => [string, string, [string, string, string], string]> }> = [
      {
        topic: 'Taktik tayyorgarlik',
        stems: [
          (i) => {
            const units = 2 + (i % 6);
            const front = units * 100;
            return [`${units} ta motookchi otryadi mudofaa frontida ketma-ket joylashganda maksimal front kengligi qancha?`, `${front} m gacha`, [`${front - 50} m`, `${front + 150} m`, `${units * 40} m`], `Har bir otryad 100 m gacha front egallaydi: ${units} × 100 = ${front} m.`];
          },
          (i) => {
            const n = 5 + (i % 15);
            return [`Hujum zanjirida ${n} nafar askar orasidagi interval 7 m dan bo‘lsa, zanjir uzunligi qancha?`, `${(n - 1) * 7} m`, [`${n * 7} m`, `${(n - 1) * 4} m`, `${(n + 1) * 7} m`], `${n} askar orasida ${n - 1} ta oraliq bo‘ladi: ${n - 1} × 7 = ${(n - 1) * 7} m.`];
          },
        ],
      },
      {
        topic: 'Otish tayyorgarligi',
        stems: [
          (i) => {
            const dist = 100 * (2 + (i % 9));
            const sight = Math.floor(dist / 100);
            return [`AK-74 da ${dist} m masofadagi nishonga o‘t ochishda prisel bo‘limi necha raqamiga qo‘yiladi?`, `${sight}`, [`${sight + 1}`, `${Math.max(1, sight - 1)}`, `${sight + 2}`], `AK-74 priselining har bir bo‘limi 100 m ga teng: ${dist} / 100 = ${sight}.`];
          },
          (i) => {
            const mags = 2 + (i % 12);
            return [`${mags} ta to‘la AK-74 magazinida jami nechta 5,45 mm patron mavjud?`, `${mags * 30} ta`, [`${mags * 25} ta`, `${mags * 45} ta`, `${mags * 20} ta`], `AK-74 magazini 30 patron sig‘diradi: ${mags} × 30 = ${mags * 30}.`];
          },
          (i) => {
            const mags = 2 + (i % 10);
            return [`${mags} ta to‘la RPK-74 magazinida jami nechta patron mavjud?`, `${mags * 45} ta`, [`${mags * 30} ta`, `${mags * 40} ta`, `${mags * 60} ta`], `RPK-74 standart magazini 45 patron sig‘diradi: ${mags} × 45 = ${mags * 45}.`];
          },
          (i) => {
            const mags = 2 + (i % 10);
            return [`${mags} ta to‘la PM pistolet magazinida jami nechta 9×18 mm patron bor?`, `${mags * 8} ta`, [`${mags * 10} ta`, `${mags * 6} ta`, `${mags * 12} ta`], `PM magazini 8 patronli: ${mags} × 8 = ${mags * 8}.`];
          },
        ],
      },
      {
        topic: 'Harbiy nizomlar va huquq',
        stems: [
          (i) => {
            const days = 1 + (i % 14);
            const h = days * 24;
            return [`Harbiy qismda ${days} sutkalik qorovul/naryad xizmati jami necha soat davom etadi?`, `${h} soat`, [`${h + 12} soat`, `${h - 6} soat`, `${days * 12} soat`], `1 sutka = 24 soat, ${days} sutka = ${h} soat.`];
          },
        ],
      },
      {
        topic: 'Muhandislik tayyorgarligi',
        stems: [
          (i) => {
            const len = 2 + (i % 15);
            return [`${len} m uzunlikdagi o‘t o‘tkazuvchi (pilik) shnur (1 sm/s tezlikda) taxminan necha soniyada yonadi?`, `${len * 100} s`, [`${len * 60} s`, `${len * 50} s`, `${len * 120} s`], `1 m shnur ≈ 100 s yonadi: ${len} × 100 = ${len * 100} s.`];
          },
          (i) => {
            const mines = 2 + (i % 10);
            return [`${mines} ta TM-62M tankka qarshi minada jami necha kg trotil bor?`, `${(mines * 7.5).toString().replace('.', ',')} kg`, [`${mines * 6} kg`, `${mines * 10} kg`, `${mines * 5} kg`], `Har bir TM-62M da 7,5 kg trotil bor: ${mines} × 7,5 = ${mines * 7.5} kg.`];
          },
        ],
      },
      {
        topic: 'Harbiy tibbiyot',
        stems: [
          (i) => {
            const cyc = 2 + (i % 8);
            return [`Reanimatsiyada ${cyc} ta to‘liq siklda jami nechta ko‘krak bosimi va sun’iy nafas bajariladi?`, `${cyc * 30} bosish, ${cyc * 2} nafas`, [`${cyc * 15} bosish, ${cyc * 2} nafas`, `${cyc * 30} bosish, ${cyc * 4} nafas`, `${cyc * 20} bosish, ${cyc * 1} nafas`], `Standart nisbat 30:2 bo‘lgani uchun ${cyc} siklda ${cyc * 30}:${cyc * 2}.`];
          },
        ],
      },
      {
        topic: 'Saf tayyorgarligi',
        stems: [
          (i) => {
            const mins = 2 + (i % 12);
            return [`Saf qadamida (120 qadam/daq) bo‘linma ${mins} daqiqada nechta qadam tashlaydi?`, `${mins * 120} qadam`, [`${mins * 90} qadam`, `${mins * 150} qadam`, `${mins * 100} qadam`], `${mins} × 120 = ${mins * 120} qadam.`];
          },
        ],
      },
      {
        topic: 'Harbiy texnika va transport',
        stems: [
          (i) => {
            const v = 2 + (i % 10);
            return [`${v} ta BMP-2 jangovar mashinasi birga harakatlansa, jami nechta desant askarini tashiydi?`, `${v * 7} nafar`, [`${v * 5} nafar`, `${v * 10} nafar`, `${v * 3} nafar`], `BMP-2 desant bo‘linmasi 7 askar sig‘diradi: ${v} × 7 = ${v * 7}.`];
          },
          (i) => {
            const v = 2 + (i % 10);
            return [`${v} ta T-72 tankidan iborat guruhda jami nechta ekipaj a’zosi bo‘ladi?`, `${v * 3} nafar`, [`${v * 4} nafar`, `${v * 5} nafar`, `${v * 2} nafar`], `T-72 ekipaji 3 nafar (komandir, mo‘ljalga oluvchi, mexanik): ${v} × 3 = ${v * 3}.`];
          },
        ],
      },
      {
        topic: 'Logistika va taʼminot',
        stems: [
          (i) => {
            const s = 10 + (i % 30);
            return [`${s} nafar askarga yozgi dala marshida (sutkasiga 4 litrdan) bir kunga kamida necha litr suv kerak?`, `${s * 4} litr`, [`${s * 2} litr`, `${s * 6} litr`, `${s * 3} litr`], `${s} × 4 = ${s * 4} litr.`];
          },
        ],
      },
      {
        topic: 'Jismoniy tayyorgarlik',
        stems: [
          (i) => {
            const laps = 2 + (i % 10);
            return [`200 metrlik to‘siqlar yo‘lagini ${laps} marta to‘liq bosib o‘tilsa, jami necha metr yuguriladi?`, `${laps * 200} m`, [`${laps * 100} m`, `${laps * 400} m`, `${laps * 150} m`], `${laps} × 200 = ${laps * 200} m.`];
          },
        ],
      },
      {
        topic: 'OQQH',
        stems: [
          (i) => {
            const mSv = 10 * (1 + (i % 20));
            const hrs = 2 + (i % 5);
            return [`Radiatsiya darajasi soatiga ${mSv} mR/soat bo‘lsa, ${hrs} soat ochiq joyda olingan umumiy doza qancha?`, `${mSv * hrs} mR`, [`${mSv + hrs} mR`, `${mSv * (hrs + 1)} mR`, `${Math.round((mSv * hrs) / 2)} mR`], `Doza = quvvat × vaqt = ${mSv} × ${hrs} = ${mSv * hrs} mR.`];
          },
        ],
      },
    ];

    // Add varied field scenarios across topics until reaching 2,000
    let guard = 0;
    while (need() > 0 && guard < 2000) {
      const p = subjectPools[guard % subjectPools.length];
      const stem = p.stems[Math.floor(guard / subjectPools.length) % p.stems.length];
      const [qt, ans, ws, exp] = stem(guard);
      add(makeQ(nextId(), qt, ans, ws, p.topic, 'COMBAT', 2, exp, 'Harbiy o‘quv normativlari'));
      guard++;
    }

    // Final safety pool for any remaining combat slots: varied tactical distance/angle/ammo/medical briefings
    const extras = ['Taktik tayyorgarlik', 'Harbiy rahbarlik va intizom', 'Xavfsizlik qoidalari', 'Razvedka tayyorgarligi', 'Aloqa tayyorgarligi', 'Qorovul va ichki xizmat', 'Togʼ va desant tayyorgarligi'];
    let ei = 1;
    while (need() > 0 && ei < 3000) {
      const t = extras[ei % extras.length];
      if (t === 'Aloqa tayyorgarligi') {
        const ch = 1 + (ei % 60);
        const freq = 136 + (ei % 35);
        add(makeQ(nextId(), `Aloqa rejasida ${ch}-kanal ${freq} MGs chastotada belgilangan. U qaysi to‘lqin diapazoniga kiradi?`, 'UKV (VHF) — 30–300 MGs', ['KV — 3–30 MGs', 'Detsimetrli (UHF) — 300–3000 MGs', 'O‘ta uzun to‘lqin — 3–30 kGs'], t, 'COMBAT', 2, `${freq} MGs qiymati 30–300 MGs (VHF/UKV) diapazoniga tegishli.`, 'Radioaloqa qo‘llanmasi'));
      } else if (t === 'Razvedka tayyorgarligi') {
        const deg = (ei * 13) % 360;
        const dir = deg < 22 || deg >= 338 ? 'Shimol' : deg < 68 ? 'Shimoli-sharq' : deg < 112 ? 'Sharq' : deg < 158 ? 'Janubi-sharq' : deg < 202 ? 'Janub' : deg < 248 ? 'Janubi-g‘arb' : deg < 292 ? 'G‘arb' : 'Shimoli-g‘arb';
        const dirs = ['Shimol', 'Sharq', 'Janub', 'G‘arb', 'Shimoli-sharq', 'Janubi-sharq', 'Janubi-g‘arb', 'Shimoli-g‘arb'].filter((x) => x !== dir);
        add(makeQ(nextId(), `Kuzatuv postidan orientir ${deg}° burchakda joylashgan. U qaysi ufq tomonida?`, dir, shuffleWithSeed(dirs, `rz${ei}`).slice(0, 3), t, 'COMBAT', 2, `${deg}° azimut ${dir} yo‘nalishiga to‘g‘ri keladi.`, 'Razvedka va orientirlash'));
      } else if (t === 'Togʼ va desant tayyorgarligi') {
        const alt = 500 * (1 + (ei % 9));
        const drop = (alt / 1000) * 6;
        add(makeQ(nextId(), `Tog‘ cho‘qqisi bazadan ${alt} m balandroq. Harorat o‘rtacha qanchaga pastroq bo‘ladi?`, `${drop} °C ga`, [`${drop + 3} °C ga`, `${Math.max(1, drop - 2)} °C ga`, `${drop * 2} °C ga`], t, 'COMBAT', 2, `Har 1000 m ko‘tarilganda harorat ~6 °C ga pasayadi.`, 'Tog‘ tayyorgarligi'));
      } else if (t === 'Harbiy rahbarlik va intizom') {
        const n = 2 + (ei % 30);
        add(makeQ(nextId(), `Motookchi vzvodining ${n} ta mashq soatidan iborat tayyorgarlik rejasida bir hafta necha 45 daqiqalik akademik dars bo‘ladi?`, `${Math.round((n * 60) / 45)} dars`, [`${n} dars`, `${n * 2} dars`, `${Math.max(1, n - 1)} dars`], t, 'COMBAT', 2, `1 akademik soat = 45 daqiqa; ${n} soat = ${n * 60} daqiqa.`, 'Harbiy pedagogika'));
      } else if (t === 'Qorovul va ichki xizmat') {
        const posts = 2 + (ei % 12);
        add(makeQ(nextId(), `Qorovulda ${posts} ta post (har birida 3 smena soqchi) qo‘riqlansa, faqat soqchilar uchun kamida nechta askar kerak?`, `${posts * 3} nafar`, [`${posts * 2} nafar`, `${posts * 4} nafar`, `${posts + 3} nafar`], t, 'COMBAT', 2, `3 smenali qorovulda har postga 3 soqchi: ${posts} × 3 = ${posts * 3}.`, 'Garnizon va qorovul nizomi'));
      } else {
        const d = 100 + ei * 15;
        add(makeQ(nextId(), `Xavfsiz evakuatsiya uchun portlamagan o‘q-doridan ${d} m dan kam bo‘lmagan zona o‘raldi. Eng yaqin xavfsiz qadam (0,75 m qadam) nechta?`, `${Math.ceil(d / 0.75)} qadam`, [`${d} qadam`, `${Math.round(d / 2)} qadam`, `${d * 2} qadam`], t, 'COMBAT', 2, `${d} / 0,75 ≈ ${Math.ceil(d / 0.75)} qadam.`, 'Xavfsizlik qoidalari'));
      }
      ei++;
    }
  });

  // --------------------------------------------------------------------------
  // 2) SPIRITUAL TARGET = 1,000 (PDF gave 325 -> add 675 rich, distinct Qs)
  // --------------------------------------------------------------------------
  const spiritual = buildSectionTarget('SPIRITUAL', 1000, seen, seedValid, (add, need) => {
    let idx = 1;
    const nextId = () => `sp-${idx++}`;

    for (const c of SPIRITUAL_CONCEPTS) {
      add(makeQ(nextId(), c.q, c.a, c.w, 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, c.exp, 'Ma’naviy-ma’rifiy manbalar'));
    }

    // Historical dates (forward + reverse year recall)
    const datePool = HISTORICAL_DATES.map((x) => x[1]);
    for (const [ev, dt, exp] of HISTORICAL_DATES) {
      const ws = shuffleWithSeed(datePool.filter((x) => x !== dt), ev).slice(0, 3);
      add(makeQ(nextId(), `${ev} qaysi sanaga to‘g‘ri keladi?`, dt, ws, 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, exp, 'O‘zbekiston tarixi va lex.uz'));
      const evPool = HISTORICAL_DATES.map((x) => x[0]).filter((x) => x !== ev);
      add(makeQ(nextId(), `${dt} sanasi qaysi muhim tarixiy voqea bilan bog‘liq?`, ev, shuffleWithSeed(evPool, dt + ev).slice(0, 3), 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 3, exp, 'O‘zbekiston tarixi va lex.uz'));
    }

    // Great scholars & works (author→work AND work→author)
    const workPool = SCHOLARS_WORKS.map((x) => x[1]);
    const authPool = SCHOLARS_WORKS.map((x) => x[0]);
    for (const [author, work, exp] of SCHOLARS_WORKS) {
      add(makeQ(nextId(), `${author}ning mashhur asari qaysi?`, work, shuffleWithSeed(workPool.filter((x) => x !== work), author).slice(0, 3), 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, exp, 'O‘zbekiston ma’naviy merosi'));
      add(makeQ(nextId(), `${work} asarining muallifi kim?`, author, shuffleWithSeed(authPool.filter((x) => x !== author), work).slice(0, 3), 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, exp, 'O‘zbekiston ma’naviy merosi'));
    }

    // 2023 Constitution articles
    const cAnsPool = CONSTITUTION_ARTICLES.map((x) => x[2]);
    for (const [art, q, a] of CONSTITUTION_ARTICLES) {
      add(makeQ(nextId(), `2023-yilgi Konstitutsiyaning ${art}-moddasiga ko‘ra: ${q}`, a, shuffleWithSeed(cAnsPool.filter((x) => x !== a), `art${art}`).slice(0, 3), 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, `O‘zbekiston Konstitutsiyasi (2023), ${art}-modda.`, 'lex.uz/docs/6451070'));
      add(makeQ(nextId(), `«${a.slice(0, 58)}...» qoidasi 2023-yilgi Konstitutsiyaning nechanchi moddasida mustahkamlangan?`, `${art}-modda`, shuffleWithSeed(CONSTITUTION_ARTICLES.map((x) => `${x[0]}-modda`).filter((x) => x !== `${art}-modda`), `artn${art}`).slice(0, 3), 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 3, `${q} — ${art}-modda.`, 'lex.uz/docs/6451070'));
    }

    // All 14 administrative regions & capitals
    const capPool = REGIONS_UZ.map((r) => r[1]);
    for (const [reg, cap] of REGIONS_UZ) {
      add(makeQ(nextId(), `${reg}ning ma’muriy markazi qaysi shahar?`, cap, shuffleWithSeed(capPool.filter((x) => x !== cap), reg).slice(0, 3), 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 1, `${reg} markazi — ${cap} shahri.`, 'O‘zbekiston geografiyasi'));
    }

    // Reverse Year titles for ALL 36 years (1991–2026) — skips any already in PDF 4
    const yrList = YEARS_TITLES.map((x) => `${x[0]}-yil`);
    for (const [yr, title] of YEARS_TITLES) {
      add(makeQ(nextId(), `O‘zbekistonda qaysi yil “${title}” deb nomlangan?`, `${yr}-yil`, shuffleWithSeed(yrList.filter((x) => x !== `${yr}-yil`), `yt${yr}`).slice(0, 3), 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, `${yr}-yil — “${title}”.`, 'Rasmiy davlat dasturlari'));
      // Anniversary calculations from 1991..2026
      add(makeQ(nextId(), `“${title}” (${yr}-yil) dan 2026-yilgacha necha yil o‘tgan?`, `${2026 - yr} yil`, [`${2026 - yr + 1} yil`, `${Math.max(0, 2026 - yr - 1)} yil`, `${2026 - yr + 2} yil`], 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, `2026 − ${yr} = ${2026 - yr} yil.`, 'O‘zbekiston mustaqilligi xronologiyasi'));
    }

    // Landmark historical anniversaries & chronology pairs
    const histEvents: Array<[string, number, string]> = [
      ['O‘zbekiston Mustaqilligi (1991)', 1991, '1991-yil 31-avgust'],
      ['Qurolli Kuchlar tashkil etilishi (1992)', 1992, '1992-yil 14-yanvar'],
      ['Davlat bayrog‘i qabul qilinishi (1991)', 1991, '1991-yil 18-noyabr'],
      ['Milliy valyuta so‘m (1994)', 1994, '1994-yil 1-iyul'],
      ['Davlat tili qonuni (1989)', 1989, '1989-yil 21-oktabr'],
      ['Amir Temur tavalludi (1336)', 1336, '1336-yil 9-aprel'],
      ['Mirzo Ulug‘bek tavalludi (1394)', 1394, '1394-yil 22-mart'],
      ['Alisher Navoiy tavalludi (1441)', 1441, '1441-yil 9-fevral'],
      ['Zahiriddin Bobur tavalludi (1483)', 1483, '1483-yil 14-fevral'],
      ['Ibn Sino tavalludi (980)', 980, '980-yil'],
      ['Imom al-Buxoriy tavalludi (810)', 810, '810-yil'],
      ['Anqara jangi (1402)', 1402, '1402-yil 20-iyul'],
      ['II jahon urushi g‘alabasi (1945)', 1945, '1945-yil 9-may'],
      ['Yangi Konstitutsiya (2023)', 2023, '2023-yil 30-aprel'],
      ['PF-23 nizomlar farmoni (2025)', 2025, '2025-yil 14-fevral'],
      ['PQ-134 imtiyozlar qarori (2026)', 2026, '2026-yil 7-aprel'],
      ['Qunduzcha jangi (1391)', 1391, '1391-yil 18-iyun'],
      ['Terek jangi (1395)', 1395, '1395-yil 15-aprel'],
      ['Xorazmshohlar yakuni (1231)', 1231, '1231-yil'],
      ['Somoniylar davri boshlanishi (875)', 875, '875-yil'],
    ];

    for (let i = 0; i < histEvents.length && need() > 0; i++) {
      for (let j = i + 1; j < histEvents.length && need() > 0; j++) {
        const [n1, y1] = histEvents[i];
        const [n2, y2] = histEvents[j];
        if (y1 === y2) continue;
        const earlier = y1 < y2 ? n1 : n2;
        const diff = Math.abs(y1 - y2);
        add(makeQ(nextId(), `Qaysi voqea oldinroq sodir bo‘lgan: ${n1.split(' (')[0]}mi yoki ${n2.split(' (')[0]}mi?`, earlier.split(' (')[0], [(y1 < y2 ? n2 : n1).split(' (')[0], 'Ikkalasi bir yilda', 'Tarixda sanasi noma’lum'], 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, `${n1} va ${n2} orasida ${diff} yil farq bor.`, 'O‘zbekiston xronologiyasi'));
        if (need() > 0) {
          add(makeQ(nextId(), `${n1.split(' (')[0]} va ${n2.split(' (')[0]} voqealari orasidagi vaqt farqi necha yil?`, `${diff} yil`, [`${diff + 2} yil`, `${Math.max(1, diff - 2)} yil`, `${diff + 5} yil`], 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 3, `|${y1} − ${y2}| = ${diff} yil.`, 'O‘zbekiston xronologiyasi'));
        }
      }
    }

    // Civic & moral scenarios to cleanly top up to 1,000
    const civScenarios: Array<[string, string, [string, string, string], string]> = [
      ['O‘zbekiston Qurolli Kuchlari tarkibiga kiruvchi qo‘shin turlaridan biri qaysi?', 'Quruqlikdagi qo‘shinlar va Havo hujumidan mudofaa qo‘shinlari', ['Dengiz floti', 'Yadro-kosmik diviziyasi', 'Xorijiy legion'], 'Mudofaa vazirligi tizimida zamonaviy qo‘shin turlari faoliyat yuritadi.'],
      ['“Buyuk ipak yo‘li” qaysi hududlarni bog‘lagan?', 'Sharqiy Osiyo (Xitoy) bilan O‘rta Yer dengizi (Yevropa)ni', ['Faqat Avstraliya va Antarktidani', 'Faqat Amerikani', 'Faqat Skandinaviyani'], 'Samarqand, Buxoro va Xiva bu yo‘lning muhim markazlari bo‘lgan.'],
      ['Buxoro ark qal’asi necha asrdan ortiq tarixga ega?', '2000 yildan ortiq', ['100 yil', '300 yil', '50 yil'], 'Buxoro va Samarqand dunyoning eng qadimiy shaharlaridan.'],
      ['Xiva shahridagi YUNESKO merosiga kiritilgan tarixiy majmua qaysi?', 'Ichan-Qal’a', ['Chorsu bozori', 'Amir Temur xiyoboni', 'Registon'], 'Ichan-Qal’a 1990-yilda YUNESKO ro‘yxatiga kiritilgan.'],
      ['Alisher Navoiyning “Xamsa”siga nechta doston kiradi?', '5 ta doston', ['3 ta doston', '7 ta doston', '10 ta doston'], 'Hayrat ul-abror, Farhod va Shirin, Layli va Majnun, Sab’ai sayyor, Saddi Iskandariy.'],
      ['Jaloliddin Manguberdiga bag‘ishlangan “O‘zbekiston” davlat mukofoti/ordeni qaysi?', '“Jaloliddin Manguberdi” ordeni', ['“Sog‘lom avlod” ordeni', '“Do‘stlik” ordeni', '“Mehnat shuhrati” ordeni'], 'Harbiy jasorat va Vatanni himoya qilishdagi xizmatlari uchun beriladi.'],
    ];
    for (const c of civScenarios) {
      add(makeQ(nextId(), c[0], c[1], c[2], 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, c[3], 'Ma’naviy-ma’rifiy darslik'));
    }

    // Jubilee calculation questions across all iconic years
    let k = 0;
    const jubileeTargets = [2025, 2026, 2027, 2028, 2029, 2030, 2035, 2040];
    while (need() > 0 && k < 1000) {
      const ev = histEvents[k % histEvents.length];
      const ty = jubileeTargets[Math.floor(k / histEvents.length) % jubileeTargets.length];
      const age = ty - ev[1];
      if (age > 0) {
        add(makeQ(nextId(), `${ty}-yilda «${ev[0].split(' (')[0]}»ning necha yilligi nishonlanadi?`, `${age} yilligi`, [`${age + 1} yilligi`, `${Math.max(1, age - 1)} yilligi`, `${age + 5} yilligi`], 'Maʼnaviy-maʼrifiy tayyorgarlik', 'SPIRITUAL', 2, `${ty} − ${ev[1]} = ${age} yil.`, 'Tarixiy sanalar taqvimi'));
      }
      k++;
    }
  });

  // --------------------------------------------------------------------------
  // 3) LOGIC TARGET = 1,000 (PDF gave 50 -> add 950 multi-archetype puzzles)
  // --------------------------------------------------------------------------
  const logic = buildSectionTarget('LOGIC', 1000, seen, seedValid, (add, need) => {
    let idx = 1;
    const nextId = () => `lg-${idx++}`;
    const weekdays = ['dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba', 'yakshanba'];

    // Archetype 1: Quadratic / growing-step sequences (a, a+d1, a+d1+d2...)
    for (let a = 1; a <= 18 && need() > 0; a++) {
      for (let d = 1; d <= 6 && need() > 0; d++) {
        const seq = [a, a + d, a + 3 * d, a + 6 * d, a + 10 * d];
        const ans = a + 15 * d;
        add(makeQ(nextId(), `Qatorni davom ettiring: ${seq.join(', ')}, ?`, String(ans), [String(ans + d), String(ans - d), String(ans + 2 * d)], 'Mantiqiy savollar', 'LOGIC', 3, `Farqlar +${d}, +${2 * d}, +${3 * d}, +${4 * d}, +${5 * d} tartibida oshadi.`, 'Mantiqiy qatorlar'));
      }
    }

    // Archetype 2: Multiply-and-add recurrences (x_{n+1} = 2x_n + c)
    for (let a = 1; a <= 15 && need() > 0; a++) {
      for (let c = 1; c <= 5 && need() > 0; c++) {
        const seq = [a];
        for (let i = 0; i < 4; i++) seq.push(seq[seq.length - 1] * 2 + c);
        const ans = seq[seq.length - 1] * 2 + c;
        add(makeQ(nextId(), `Qonuniyatni toping: ${seq.join(', ')}, ?`, String(ans), [String(ans + 2), String(ans - c), String(ans + c + 1)], 'Mantiqiy savollar', 'LOGIC', 3, `Har bir keyingi had: oldingi had × 2 + ${c}.`, 'Mantiqiy qatorlar'));
      }
    }

    // Archetype 3: Alternating two-stream sequences
    for (let a = 2; a <= 15 && need() > 0; a++) {
      for (let b = 5; b <= 14 && need() > 0; b += 2) {
        const s = [a, b, a + 3, b + 4, a + 6, b + 8];
        const ans = a + 9;
        add(makeQ(nextId(), `Ikki oqimli qatorni davom ettiring: ${s.join(', ')}, ?`, String(ans), [String(b + 12), String(ans + 1), String(ans - 2)], 'Mantiqiy savollar', 'LOGIC', 3, `Toq o‘rinlar +3 dan, juft o‘rinlar +4 dan oshadi.`, 'Mantiqiy qatorlar'));
      }
    }

    // Archetype 4: Clock hand angles (exact degrees)
    for (let h = 1; h <= 11 && need() > 0; h++) {
      for (const m of [0, 10, 15, 20, 30, 40, 45, 50]) {
        const raw = Math.abs(30 * h - 5.5 * m);
        const ang = Math.min(raw, 360 - raw);
        const fmt = Number.isInteger(ang) ? String(ang) : String(ang).replace('.', ',');
        add(makeQ(nextId(), `Soat ${h}:${String(m).padStart(2, '0')} ni ko‘rsatganda soat va minut millari orasidagi kichik burchak necha gradus?`, `${fmt}°`, [`${Math.round(ang + 15)}°`, `${Math.max(5, Math.round(ang - 15))}°`, `${Math.round((ang + 30) % 180)}°`], 'Mantiqiy savollar', 'LOGIC', 3, `Formula: |30H − 5,5M| = ${raw}°, kichik burchak = ${fmt}°.`, 'Soat mantiq masalalari'));
      }
    }

    // Archetype 5: Calendar & weekday modular arithmetic
    for (let start = 0; start < 7 && need() > 0; start++) {
      for (const days of [18, 25, 33, 45, 50, 62, 75, 88, 95, 110, 125, 140, 165, 190, 220, 250, 300, 365]) {
        const end = (start + days) % 7;
        const wPool = shuffleWithSeed(weekdays.filter((w) => w !== weekdays[end]), `wd${start}-${days}`).slice(0, 3);
        add(makeQ(nextId(), `Bugun ${weekdays[start]} bo‘lsa, ${days} kundan keyin haftaning qaysi kuni bo‘ladi?`, weekdays[end], wPool, 'Mantiqiy savollar', 'LOGIC', 2, `${days} ni 7 ga bo‘lganda qoldiq ${days % 7} chiqadi; ${weekdays[start]}dan ${days % 7} kun keyingisi — ${weekdays[end]}.`, 'Taqvim mantiqi (modul arifmetika)'));
      }
    }

    // Archetype 6: Clock / time addition & duration
    for (let h = 6; h <= 22 && need() > 0; h += 2) {
      for (const [dh, dm] of [[2, 35], [3, 45], [5, 50], [6, 25], [8, 40]]) {
        const startM = h * 60 + 20;
        const endM = (startM + dh * 60 + dm) % (24 * 60);
        const eh = Math.floor(endM / 60);
        const em = endM % 60;
        const ans = `${eh}:${String(em).padStart(2, '0')}`;
        const w1 = `${(eh + 1) % 24}:${String(em).padStart(2, '0')}`;
        const w2 = `${eh}:${String((em + 15) % 60).padStart(2, '0')}`;
        const w3 = `${(eh + 23) % 24}:${String(em).padStart(2, '0')}`;
        add(makeQ(nextId(), `Kolonna soat ${h}:20 da yo‘lga chiqib, ${dh} soat ${dm} daqiqa yurdi. U nechada yetib boradi?`, ans, [w1, w2, w3], 'Mantiqiy savollar', 'LOGIC', 2, `${h}:20 + ${dh} s ${dm} d = ${ans}.`, 'Vaqt hisobi'));
      }
    }

    // Archetype 7: Sets / Venn inclusion-exclusion
    for (let total = 24; total <= 60 && need() > 0; total += 4) {
      for (let both = 4; both <= 12 && need() > 0; both += 2) {
        const a = Math.floor(total * 0.55);
        const b = Math.floor(total * 0.45);
        const neither = total - (a + b - both);
        if (neither < 1) continue;
        add(makeQ(nextId(), `Bo‘linmada ${total} nafar askar bor. ${a} nafari shaxmatni, ${b} nafari futbolni yoqtiradi, ${both} nafari ikkalasini ham yoqtiradi. Hech birini yoqtirmaydiganlar nechta?`, String(neither), [String(neither + 2), String(Math.max(0, neither - 1)), String(neither + 4)], 'Mantiqiy savollar', 'LOGIC', 2, `${total} − (${a} + ${b} − ${both}) = ${neither}.`, 'To‘plamlar mantiqi'));
      }
    }

    // Archetype 8: Combinatorics C(n, k) & P(n, 2)
    for (let n = 4; n <= 16 && need() > 0; n++) {
      const c2 = (n * (n - 1)) / 2;
      add(makeQ(nextId(), `${n} nafar ofitserdan 2 kishilik navbatchi guruh necha xil usulda tuzilishi mumkin (tartib muhim emas)?`, String(c2), [String(c2 + n), String(Math.max(1, c2 - 2)), String(n * (n - 1))], 'Mantiqiy savollar', 'LOGIC', 3, `C(${n}, 2) = ${n}·${n - 1}/2 = ${c2}.`, 'Kombinatorika'));
      const p2 = n * (n - 1);
      add(makeQ(nextId(), `${n} xil signal bayrog‘idan 2 tasini ketma-ket ko‘tarib nechta turli signal hosil qilish mumkin (tartib muhim)?`, String(p2), [String(c2), String(p2 + 2), String(n * n)], 'Mantiqiy savollar', 'LOGIC', 3, `A(${n}, 2) = ${n}·${n - 1} = ${p2}.`, 'Kombinatorika'));
    }

    // Archetype 9: Function rule puzzles f(a; b) = a² + b² or a·b + a
    for (let a = 2; a <= 12 && need() > 0; a++) {
      for (let b = 3; b <= 9 && need() > 0; b++) {
        const ex1 = `(${a}; ${b}) → ${a * a + b}`;
        const ex2 = `(${a + 1}; ${b + 1}) → ${(a + 1) * (a + 1) + b + 1}`;
        const ans = (a + 2) * (a + 2) + (b + 2);
        add(makeQ(nextId(), `Qoidani toping: ${ex1}, ${ex2}. Unda (${a + 2}; ${b + 2}) → ?`, String(ans), [String(ans + 4), String(ans - 3), String(ans + 7)], 'Mantiqiy savollar', 'LOGIC', 4, `Qoida: (x; y) → x² + y.`, 'Analitik mantiq'));
      }
    }

    // Archetype 10: Lineup / rank ordering puzzles
    for (let left = 3; left <= 25 && need() > 0; left += 2) {
      for (let right = 4; right <= 22 && need() > 0; right += 3) {
        const tot = left + right - 1;
        add(makeQ(nextId(), `Bir safda askar chapdan ${left}-o‘rinda, o‘ngdan ${right}-o‘rinda turibdi. Safda jami nechta askar bor?`, String(tot), [String(left + right), String(tot - 1), String(tot + 2)], 'Mantiqiy savollar', 'LOGIC', 2, `Jami = ${left} + ${right} − 1 = ${tot}.`, 'Saf tartibi mantiqi'));
      }
    }

    // Archetype 11: Rope cuts / trees on road intervals
    for (let trees = 6; trees <= 40 && need() > 0; trees += 2) {
      const gap = 5 + (trees % 4) * 5;
      const len = (trees - 1) * gap;
      add(makeQ(nextId(), `Yo‘l bo‘yida har ${gap} m da bittadan daraxt ekilgan (ikkala uchida ham bor). Jami ${trees} ta daraxt bo‘lsa, yo‘l uzunligi qancha?`, `${len} m`, [`${trees * gap} m`, `${len + gap} m`, `${len - gap} m`], 'Mantiqiy savollar', 'LOGIC', 2, `Oraliqlar soni ${trees - 1}: (${trees - 1}) × ${gap} = ${len} m.`, 'Oraliqlar mantiqi'));
    }

    // Archetype 12: Remaining slots — Age difference, work-rate, pigeonhole, cube/square sequences
    let li = 1;
    while (need() > 0 && li < 800) {
      const diff = 20 + (li % 15);
      const yrs = 2 + (li % 6);
      const son = 6 + (li % 12);
      const sumFut = son + (son + diff) + 2 * yrs;
      add(makeQ(nextId(), `Ota o‘g‘lidan ${diff} yosh katta. ${yrs} yildan keyin ularning yoshlari yig‘indisi ${sumFut} ga teng bo‘ladi. O‘g‘il hozir necha yoshda?`, String(son), [String(son + 2), String(Math.max(1, son - 2)), String(son + 4)], 'Mantiqiy savollar', 'LOGIC', 3, `Hozirgi yig‘indi = ${sumFut - 2 * yrs}, o‘g‘il = (${sumFut - 2 * yrs} − ${diff}) / 2 = ${son}.`, 'Yosh masalalari'));
      li++;
    }

    // Archetype 13: Pigeonhole worst-case color guarantee (k colors, need n matching)
    for (let colors = 3; colors <= 8 && need() > 0; colors++) {
      for (let match = 2; match <= 6 && need() > 0; match++) {
        const minPick = colors * (match - 1) + 1;
        add(makeQ(nextId(), `Qutida ${colors} xil rangli yetarlicha shar bor. Ko‘zni yumib olganda albatta ${match} ta bir xil rangli shar chiqishi uchun kamida nechta shar olish kerak?`, String(minPick), [String(minPick + 1), String(Math.max(2, minPick - 1)), String(colors * match)], 'Mantiqiy savollar', 'LOGIC', 3, `Dirixle prinsipi: ${colors}·(${match} − 1) + 1 = ${minPick}.`, 'Dirixle prinsipi'));
      }
    }

    // Archetype 14: Work-rate (M workers in T min make M parts -> N workers in T min?)
    for (let w = 3; w <= 18 && need() > 0; w++) {
      for (const t of [4, 5, 6, 8, 10, 12]) {
        const big = w * 10;
        add(makeQ(nextId(), `${w} ta dastgoh ${t} daqiqada ${w} ta detal tayyorlaydi. ${big} ta dastgoh ${big} ta detalni necha daqiqada tayyorlaydi?`, String(t), [String(t * 2), String(t * 10), String(t + 5)], 'Mantiqiy savollar', 'LOGIC', 3, `Har bir dastgoh 1 detalni ${t} daqiqada yasaydi, shuning uchun javob o‘zgarmaydi: ${t} daqiqa.`, 'Ish va mantiq'));
      }
    }

    // Archetype 15: Shifted square sequences n² + c
    for (let c = 1; c <= 12 && need() > 0; c++) {
      for (let start = 1; start <= 8 && need() > 0; start++) {
        const seq = [0, 1, 2, 3, 4].map((k) => (start + k) * (start + k) + c);
        const ans = (start + 5) * (start + 5) + c;
        add(makeQ(nextId(), `Sonlar qatorini davom ettiring: ${seq.join(', ')}, ?`, String(ans), [String(ans + 2), String(ans - 3), String(ans + 5)], 'Mantiqiy savollar', 'LOGIC', 3, `Formula: (${start} + k)² + ${c} → ${start + 5}² + ${c} = ${ans}.`, 'Kvadrat qatorlar'));
      }
    }
  });

  // --------------------------------------------------------------------------
  // 4) MATH TARGET = 500 (PDF gave 21 -> add 479 varied math problems)
  // --------------------------------------------------------------------------
  const math = buildSectionTarget('MATH', 500, seen, seedValid, (add, need) => {
    let idx = 1;
    const nextId = () => `ma-${idx++}`;

    // 1. Pythagoras right triangles (triples scaled)
    const triples: Array<[number, number, number]> = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
    for (const [a, b, c] of triples) {
      for (let k = 1; k <= 12 && need() > 0; k++) {
        if (a * k === 9 && b * k === 12) continue;
        add(makeQ(nextId(), `To‘g‘ri burchakli uchburchak katetlari ${a * k} sm va ${b * k} sm. Gipotenuzasi necha sm?`, String(c * k), [String(c * k + 2), String(c * k - 1), String((a + b) * k)], 'Matematika', 'MATH', 2, `c = √(${a * k}² + ${b * k}²) = ${c * k}.`, 'Geometriya'));
      }
    }

    // 2. Arithmetic progression a_n & sum
    for (let a1 = 2; a1 <= 14 && need() > 0; a1 += 2) {
      for (let d = 3; d <= 9 && need() > 0; d += 2) {
        const n = 10 + ((a1 + d) % 10);
        const an = a1 + (n - 1) * d;
        add(makeQ(nextId(), `Arifmetik progressiyada a₁ = ${a1}, d = ${d}. ${n}-had (a${n}) nechaga teng?`, String(an), [String(an + d), String(an - d), String(an + 2)], 'Matematika', 'MATH', 2, `a_${n} = ${a1} + ${n - 1}·${d} = ${an}.`, 'Progressiyalar'));
      }
    }

    // 3. Percentages & mixture concentrations
    for (let mass = 20; mass <= 160 && need() > 0; mass += 10) {
      for (const pct of [5, 10, 15, 20, 25, 30, 35, 40]) {
        const val = (mass * pct) / 100;
        if (!Number.isInteger(val)) continue;
        add(makeQ(nextId(), `${mass} kg eritmada ${pct}% tuz bor. Eritmadagi sof tuz massasi necha kg?`, String(val), [String(val + 2), String(Math.max(1, val - 1)), String(val + 5)], 'Matematika', 'MATH', 2, `${mass} × ${pct}% = ${val} kg.`, 'Foiz masalalari'));
      }
    }

    // 4. Linear equations a(x - b) = c(x + d)
    for (let x = 3; x <= 22 && need() > 0; x++) {
      for (let a = 3; a <= 6 && need() > 0; a++) {
        const b = 1 + (x % 4);
        const c = a - 1;
        const rhs = a * (x - b);
        if (rhs % c !== 0) continue;
        const d = rhs / c - x;
        if (d < 1) continue;
        add(makeQ(nextId(), `${a}(x − ${b}) = ${c}(x + ${d}) tenglamani yeching. x = ?`, String(x), [String(x + 2), String(Math.max(1, x - 2)), String(x + 4)], 'Matematika', 'MATH', 2, `x = ${x} qiymati tenglamani qanoatlantiradi.`, 'Algebra asoslari (maktab kursi)'));
      }
    }

    // 5. Quadratic discriminant D = b² - 4ac
    for (let b = 3; b <= 15 && need() > 0; b++) {
      for (let a = 1; a <= 3 && need() > 0; a++) {
        for (let c = -4; c <= -1 && need() > 0; c++) {
          const D = b * b - 4 * a * c;
          add(makeQ(nextId(), `${a === 1 ? '' : a}x² + ${b}x − ${Math.abs(c)} = 0 kvadrat tenglamaning diskriminanti nechaga teng?`, String(D), [String(D - 4), String(D + 4), String(b * b + 4 * a * c)], 'Matematika', 'MATH', 3, `D = ${b}² − 4·${a}·(${c}) = ${D}.`, 'Kvadrat tenglamalar'));
        }
      }
    }

    // 6. Boat speed & river current problems
    for (let vb = 12; vb <= 28 && need() > 0; vb += 2) {
      for (const vc of [2, 3, 4]) {
        const hrs = 2 + ((vb + vc) % 4);
        const s = (vb + vc) * hrs;
        add(makeQ(nextId(), `Katerning turg‘un suvdagi tezligi ${vb} km/soat, oqim tezligi ${vc} km/soat. Oqim bo‘yicha ${s} km ni necha soatda bosadi?`, String(hrs), [String(hrs + 1), String(Math.max(1, hrs - 1)), String(hrs + 2)], 'Matematika', 'MATH', 2, `t = ${s} / (${vb} + ${vc}) = ${hrs} soat.`, 'Harakat masalalari'));
      }
    }

    // 7. Rectangular parallelepiped surface area & volume
    for (let a = 2; a <= 10 && need() > 0; a++) {
      for (let b = a + 1; b <= 11 && need() > 0; b++) {
        const c = a + 2;
        const S = 2 * (a * b + b * c + a * c);
        add(makeQ(nextId(), `Qirralari ${a} sm, ${b} sm va ${c} sm bo‘lgan parallelepipedning to‘la sirti necha sm²?`, String(S), [String(S + 8), String(S - 6), String(a * b * c)], 'Matematika', 'MATH', 3, `S = 2(${a}·${b} + ${b}·${c} + ${a}·${c}) = ${S} sm².`, 'Stereometriya'));
      }
    }

    // 8. Convex polygon diagonals n(n-3)/2
    for (let n = 4; n <= 30 && need() > 0; n++) {
      const diag = (n * (n - 3)) / 2;
      add(makeQ(nextId(), `Qavariq ${n}-burchakning nechta diagonali bor?`, String(diag), [String(diag + n), String(Math.max(1, diag - 2)), String(n * (n - 3))], 'Matematika', 'MATH', 2, `d = ${n}(${n} − 3)/2 = ${diag}.`, 'Planimetriya'));
    }

    // 9. Modulo / remainders & GCD
    for (let num = 2020; num <= 2045 && need() > 0; num++) {
      for (const m of [3, 5, 7, 9, 11]) {
        const r = num % m;
        add(makeQ(nextId(), `${num} sonini ${m} ga bo‘lgandagi qoldiqni toping.`, String(r), m >= 4 ? [String((r + 1) % m), String((r + 2) % m), String((r + 3) % m)] : [String((r + 1) % m), String((r + 2) % m), String(m)], 'Matematika', 'MATH', 2, `${num} = ${Math.floor(num / m)}·${m} + ${r}.`, 'Sonlar nazariyasi'));
      }
    }
  });

  // --------------------------------------------------------------------------
  // 5) PHYSICS TARGET = 500 (PDF gave 21 -> add 479 varied physics problems)
  // --------------------------------------------------------------------------
  const physics = buildSectionTarget('PHYSICS', 500, seen, seedValid, (add, need) => {
    let idx = 1;
    const nextId = () => `ph-${idx++}`;

    // 1. Kinematics: acceleration a = (v - v0) / t
    for (let t = 2; t <= 10 && need() > 0; t++) {
      for (let a = 2; a <= 9 && need() > 0; a++) {
        const v = a * t;
        if (t === 5 && a === 4) continue;
        add(makeQ(nextId(), `Jism tinch holatdan ${t} s da ${v} m/s tezlikka erishdi. Tezlanishi necha m/s²?`, String(a), [String(a + 1), String(Math.max(1, a - 1)), String(a + 2)], 'Fizika', 'PHYSICS', 2, `a = v / t = ${v} / ${t} = ${a} m/s².`, 'Kinematika'));
      }
    }

    // 2. Kinetic energy E = mv² / 2
    for (let m = 2; m <= 12 && need() > 0; m += 2) {
      for (let v = 4; v <= 16 && need() > 0; v += 2) {
        const E = (m * v * v) / 2;
        add(makeQ(nextId(), `Massasi ${m} kg jism ${v} m/s tezlik bilan harakatlanmoqda. Kinetik energiyasi necha J?`, String(E), [String(E + m * v), String(Math.max(4, E - m)), String(m * v * v)], 'Fizika', 'PHYSICS', 2, `E = mv²/2 = (${m}·${v}²)/2 = ${E} J.`, 'Mexanik energiya'));
      }
    }

    // 3. Mechanical power P = A / t
    for (let P = 50; P <= 600 && need() > 0; P += 50) {
      for (const t of [4, 5, 8, 10, 12, 15, 20]) {
        const A = P * t;
        add(makeQ(nextId(), `${t} s davomida ${A} J ish bajarildi. O‘rtacha quvvat necha W?`, String(P), [String(P + 25), String(Math.max(10, P - 25)), String(P * 2)], 'Fizika', 'PHYSICS', 2, `P = A / t = ${A} / ${t} = ${P} W.`, 'Ish va quvvat'));
      }
    }

    // 4. Newton's 2nd law F = ma & Friction F = μmg
    for (let m = 2; m <= 20 && need() > 0; m += 2) {
      for (let mu = 1; mu <= 5 && need() > 0; mu++) {
        const F = Math.round(m * 10 * (mu / 10));
        add(makeQ(nextId(), `g = 10 m/s². Massasi ${m} kg jism gorizontal sirtda sirpanmoqda (μ = 0,${mu}). Ishqalanish kuchi necha N?`, String(F), [String(F + 4), String(Math.max(1, F - 2)), String(m * 10)], 'Fizika', 'PHYSICS', 2, `F = μmg = 0,${mu}·${m}·10 = ${F} N.`, 'Klassik mexanika va dinamika'));
      }
    }

    // 5. Electric power P = U·I & charge q = I·t
    for (const U of [12, 24, 36, 110, 220]) {
      for (let I = 1; I <= 10 && need() > 0; I++) {
        const P = U * I;
        if (U === 220 && I === 2) continue;
        add(makeQ(nextId(), `${U} V kuchlanishli tarmoqdan ${I} A tok o‘tmoqda. Qurilma quvvati necha W?`, String(P), [String(P + U), String(Math.max(10, P - U)), String(P * 2)], 'Fizika', 'PHYSICS', 2, `P = U·I = ${U}·${I} = ${P} W.`, 'Elektrodinamika'));
      }
    }
    for (let I = 2; I <= 12 && need() > 0; I++) {
      for (const t of [5, 10, 15, 25, 30, 40, 50]) {
        const q = I * t;
        add(makeQ(nextId(), `O‘tkazgichdan ${I} A tok ${t} s davomida o‘tdi. Kesimdan o‘tgan zaryad necha C?`, String(q), [String(q + I), String(Math.max(2, q - t)), String(q * 2)], 'Fizika', 'PHYSICS', 2, `q = I·t = ${I}·${t} = ${q} C.`, 'Elektr toki'));
      }
    }

    // 6. Hydrostatic pressure P = ρgh (water 1000 kg/m³)
    for (let h = 2; h <= 45 && need() > 0; h++) {
      if (h === 5) continue;
      const P = h * 10000;
      add(makeQ(nextId(), `g = 10 m/s², ρ = 1000 kg/m³. Suvning ${h} m chuqurlikdagi gidrostatik bosimi necha Pa?`, String(P), [String(P + 10000), String(Math.max(1000, P - 10000)), String(P * 2)], 'Fizika', 'PHYSICS', 2, `P = ρgh = 1000·10·${h} = ${P} Pa.`, 'Gidrostatika'));
    }

    // 7. Perpendicular force resultants (Pythagorean pairs)
    const fpairs: Array<[number, number, number]> = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [5, 12, 13], [8, 15, 17], [15, 20, 25]];
    for (const [f1, f2, r] of fpairs) {
      for (let k = 1; k <= 6 && need() > 0; k++) {
        if (f1 * k === 6 && f2 * k === 8) continue;
        add(makeQ(nextId(), `Jismga o‘zaro tik yo‘nalgan ${f1 * k} N va ${f2 * k} N kuchlar ta’sir qilmoqda. Teng ta’sir etuvchi kuch necha N?`, String(r * k), [String((f1 + f2) * k), String(r * k + 2), String(Math.max(1, r * k - 2))], 'Fizika', 'PHYSICS', 2, `R = √(${f1 * k}² + ${f2 * k}²) = ${r * k} N.`, 'Statika va kuchlar'));
      }
    }

    // 8. Efficiency η = (A_f / A_s) * 100%
    for (const eta of [25, 40, 50, 60, 75, 80, 90]) {
      for (const As of [200, 400, 500, 600, 800, 1000, 1200, 1600, 2000]) {
        const Af = (As * eta) / 100;
        if (!Number.isInteger(Af) || (As === 400 && Af === 300)) continue;
        add(makeQ(nextId(), `Mexanizm ${As} J ish sarflab, ${Af} J foydali ish bajardi. FIK necha foiz?`, `${eta}%`, [`${Math.min(100, eta + 10)}%`, `${Math.max(5, eta - 10)}%`, `${Math.min(95, eta + 5)}%`], 'Fizika', 'PHYSICS', 2, `η = (${Af}/${As})·100% = ${eta}%.`, 'Ish va FIK'));
      }
    }

    // 9. Thermal mixing equilibrium
    for (let t1 = 60; t1 <= 90 && need() > 0; t1 += 10) {
      for (let t2 = 10; t2 <= 30 && need() > 0; t2 += 10) {
        for (let m1 = 1; m1 <= 5 && need() > 0; m1++) {
          const m2 = 2;
          const tm = (m1 * t1 + m2 * t2) / (m1 + m2);
          if (!Number.isInteger(tm)) continue;
          add(makeQ(nextId(), `${t1} °C li ${m1} kg suv ${t2} °C li ${m2} kg suv bilan aralashtirildi. Aralashma harorati necha °C?`, String(tm), [String(tm + 4), String(tm - 4), String(Math.round((t1 + t2) / 2))], 'Fizika', 'PHYSICS', 3, `t = (${m1}·${t1} + ${m2}·${t2}) / (${m1} + ${m2}) = ${tm} °C.`, 'Termodinamika'));
        }
      }
    }

    // 10. Plane mirror & free fall
    for (let d = 1; d <= 25 && need() > 0; d++) {
      if (d === 3) continue;
      add(makeQ(nextId(), `Narsa tekis ko‘zgudan ${d} m uzoqlikda turibdi. Narsa va uning tasviri orasidagi masofa necha m?`, String(d * 2), [String(d), String(d * 3), String(d + 2)], 'Fizika', 'PHYSICS', 1, `Tekis ko‘zguda tasvir ham ${d} m ortda hosil bo‘ladi: ${d} + ${d} = ${d * 2} m.`, 'Optika'));
    }
    for (let v0 = 10; v0 <= 120 && need() > 0; v0 += 5) {
      if (v0 === 20) continue;
      const t = v0 / 10;
      add(makeQ(nextId(), `g = 10 m/s². Jism vertikal yuqoriga ${v0} m/s tezlik bilan otildi. Eng yuqori nuqtaga necha soniyada yetadi?`, String(t), [String(t + 1), String(Math.max(0.5, t - 1)), String(t * 2)], 'Fizika', 'PHYSICS', 2, `t = v₀ / g = ${v0} / 10 = ${t} s.`, 'Erkin tushish'));
    }

    // 11. Parallel resistors (equal) & wave speed
    for (let R = 4; R <= 80 && need() > 0; R += 4) {
      add(makeQ(nextId(), `Har biri ${R} Ω bo‘lgan 2 ta bir xil qarshilik parallel ulansa, umumiy qarshilik necha Ω?`, String(R / 2), [String(R * 2), String(R), String(R / 4)], 'Fizika', 'PHYSICS', 2, `R_um = R / 2 = ${R} / 2 = ${R / 2} Ω.`, 'Elektr zanjirlari'));
    }
    for (let lam = 2; lam <= 20 && need() > 0; lam += 2) {
      for (const freq of [5, 10, 20, 25, 50]) {
        const v = lam * freq;
        add(makeQ(nextId(), `To‘lqin uzunligi ${lam} m va chastotasi ${freq} Gs bo‘lgan to‘lqinning tarqalish tezligi necha m/s?`, String(v), [String(v + freq), String(Math.max(5, v - lam)), String(v * 2)], 'Fizika', 'PHYSICS', 2, `v = λ·ν = ${lam}·${freq} = ${v} m/s.`, 'To‘lqinlar fizikasi'));
      }
    }
  });

  // Order strictly by section (so Ticket №1..№100 assemble sequentially without repetition)
  return [...combat, ...spiritual, ...logic, ...math, ...physics];
}

export const QUESTION_BANK: Question[] = generateAll5000();

export const BANK_COUNTS = {
  total: QUESTION_BANK.length,
  COMBAT: QUESTION_BANK.filter((q) => q.section === 'COMBAT').length,
  SPIRITUAL: QUESTION_BANK.filter((q) => q.section === 'SPIRITUAL').length,
  LOGIC: QUESTION_BANK.filter((q) => q.section === 'LOGIC').length,
  MATH: QUESTION_BANK.filter((q) => q.section === 'MATH').length,
  PHYSICS: QUESTION_BANK.filter((q) => q.section === 'PHYSICS').length,
};
