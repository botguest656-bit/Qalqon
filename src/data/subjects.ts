import type { TopicMeta } from '../types/qalqon';

/**
 * Exact 24-subject structure:
 * - 19 Combat training subjects (Jangovar tayyorgarlik)
 * - 1 Dedicated Weapon TTX subject (Qurol-yarogʼ TTX)
 * - 1 Spiritual & Civic Education subject (Maʼnaviy-maʼrifiy tayyorgarlik)
 * - 1 Logic subject (Mantiqiy savollar)
 * - 1 Math subject (Matematika)
 * - 1 Physics subject (Fizika)
 * Total = 24 subjects.
 */
export const ALL_24_SUBJECTS: TopicMeta[] = [
  // 1-19: Combat Training (Jangovar tayyorgarlik)
  {
    id: 'Otiş tayyorgarligi',
    section: 'COMBAT',
    desc: 'Öqotar qurollarni töğri qöllaş, nishonga oliş qoidalari, ballistika va otiş meʼyorlari.',
    factSummary: 'Töğri otiş masofasi, nishon turlari, öq uçişi va xavfsiz otiş asoslari.',
    keyFacts: [
      'AK-74 kökrak nishoniga töğri otiş — 440 m',
      'AK-74 yuguruvçi nishoniga töğri otiş — 625 m',
      'PM pistoleti samarali uzoqligi — 50 m',
      'RGD-5 zapali yonish vaqti — 3,2–4,2 s',
    ],
  },
  {
    id: 'Taktik tayyorgarlik',
    section: 'COMBAT',
    desc: 'Hujum, mudofaa, jangovar tartib, otryad va vzvod harakatlari.',
    factSummary: 'Bölinmalarning front kengligi, çuqurligi, manevr va kuzatuv qoidalari.',
    keyFacts: [
      'Motookçi otryadi mudofaa fronti — 100 m gacha',
      'Motookçi vzvodi mudofaa fronti — 400 m gacha',
      'Motookçi vzvodi mudofaa çuqurligi — 300 m gacha',
      'Hujumda askarlar oraligʼi — 6–8 m (8–12 qadam)',
    ],
  },
  {
    id: 'Saf tayyorgarligi',
    section: 'COMBAT',
    desc: 'Şerenga, qanot, saf eni va çuqurligi, saf buyruqlari va yuriş meʼyorlari.',
    factSummary: 'Saf elementlari, qadam tezligi va uzunligi, salomlaşiş tartibi.',
    keyFacts: [
      'Saf qadami uzunligi — 70–80 sm',
      'Saf qadami tezligi — 110–120 qadam/daq',
      'Bir şerenga — askarlar yelkama-yelka bir qator',
      'Qanot — safning öng va çap çetki tomonlari',
    ],
  },
  {
    id: 'Harbiy nizomlar va huquq',
    section: 'COMBAT',
    desc: 'Içki xizmat, intizom, garnizon va qorovul nizomlari, harbiy huquq asoslari.',
    factSummary: 'Harbiy qasamyod, buyruq bajarilishi, intizomiy jazo va ragʼbatlantirishlar.',
    keyFacts: [
      'Yakka tartibdagi harbiy qasamyod davlat oldidagi burçdir',
      'Buyruq muhokama qilinmaydi — aniq va tez bajariladi',
      'Içki xizmat nizomi kundalik tartibni belgilaydi',
      'Qorovul xizmati jangovar vazifa hisoblanadi',
    ],
  },
  {
    id: 'Harbiy topografiya',
    section: 'COMBAT',
    desc: 'Minglik formulasi, azimut, masshtab, koordinata va xaritani öqiş.',
    factSummary: 'Burchak ölçovlari, masofani aniqlash va orientirlaş usullari.',
    keyFacts: [
      'Minglik formulasi: D = (B × 1000) / U',
      '1:25 000 xaritada 1 sm = 250 m',
      '1:50 000 xaritada 1 sm = 500 m',
      'Töliq aylana 6000 minglikka teng',
    ],
  },
  {
    id: 'Harbiy tibbiyot',
    section: 'COMBAT',
    desc: 'Qon töxtatiş, jgut qöyiş, reanimatsiya, pnevmotoraks, şina va kuyiş darajalari.',
    factSummary: 'Jang maydonida birinçi tibbiy yordam va evakuatsiya protokollari.',
    keyFacts: [
      'Reanimatsiya nisbati — 30 bosiș : 2 nafas',
      'Oçiq pnevmotoraksda okklyuzion boğlam qöyiladi',
      'Arterial qon ketişda jgut yaradan yuqoriga qöyiladi',
      'Kuyişning 4 darajasi mavjud',
    ],
  },
  {
    id: 'OQQH',
    section: 'COMBAT',
    desc: 'Ommaviy qirgʼin qurollaridan himoya: yadroviy, kimyoviy, biologik, OZK va asboblar.',
    factSummary: 'Zararlovçi omillar, himoya vositalari va dozimetriya asboblari.',
    keyFacts: [
      'Yadroviy portlaş zararlovçi omillari — 5 ta',
      'Zarin, zoman, VX — asab-falajlovçi moddalar',
      'Iprit — teri-yara hosil qiluvçi modda',
      'DP-5V radiatsiya darajasini ölchaydi',
    ],
  },
  {
    id: 'Muhandislik tayyorgarligi',
    section: 'COMBAT',
    desc: 'Okop ölchamlari, transheya, blindaj, minalar va muhandislik tösiqlari.',
    factSummary: 'Yakka okop çuqurligi va qaziş meʼyorlari, belkurak ölchamlari.',
    keyFacts: [
      'Yotib otiş okopi çuqurligi — 30 sm',
      'Tizzalab otiş okopi çuqurligi — 60 sm',
      'Tik turib otiş okopi çuqurligi — 110 sm',
      'BSL-110 uzunligi — 110 sm, MPL-50 — 50 sm',
    ],
  },
  {
    id: 'Aloqa tayyorgarligi',
    section: 'COMBAT',
    desc: 'Radiostansiyalar, çastota diapazonlari, fonetik alifbo va aloqa xavfsizligi.',
    factSummary: 'Tezkor radioaloqa qoidalari, qisqa signallar va shifrlash.',
    keyFacts: [
      'UKV (VHF) 30–300 MGs oraligʼida işlaydi',
      'Radioaloqada qisqa va aniq iboralar işlatiladi',
      'Zaxira çastota asosiy aloqa uzilganda qöllaniladi',
      'Aloqa maxfiyligi chaqiriq belgilari bilan saqlanadi',
    ],
  },
  {
    id: 'Harbiy texnika va transport',
    section: 'COMBAT',
    desc: 'BMP, BTR, tanklar va harbiy yuk maşinalarining tuzilishi hamda ekspluatatsiyasi.',
    factSummary: 'Zirhli texnika turlari, ekipaş tarkibi va texnik xizmat.',
    keyFacts: [
      'BTR-80 ğildirak formulasi — 8×8',
      'T-72 ekipaji — 3 nafar (komandir, navodçik, mexanik)',
      'BMP-2 desant bölinmasi — 7 nafar askar',
      'Kolonnada maşinalar oraligʼi — 25–50 m',
    ],
  },
  {
    id: 'Jismoniy tayyorgarlik',
    section: 'COMBAT',
    desc: '100 m, 3000 m, turnikda tortiliş, tösiqlar yölagi va qöl jangi meʼyorlari.',
    factSummary: 'Harbiy xizmatçilar uçun çidamlilik, tezlik va kuç normativlari.',
    keyFacts: [
      'Uzoq masofaga yuguriş — 3000 m',
      'Qisqa sprint masofasi — 100 m',
      'Tösiqlar yölagi umumiy uzunligi — 200 m',
      'Kundalik ertalabki badantarbiya — 30–50 daq',
    ],
  },
  {
    id: 'Razvedka tayyorgarligi',
    section: 'COMBAT',
    desc: 'Kuzatuv, niqoblanish, maʼlumot töplaş va tungi razvedka usullari.',
    factSummary: 'Kuzatuv posti, ovoz va yorugʼlik niqobi, nishon koordinatalari.',
    keyFacts: [
      'Razvedkaçi avvalo kuzatuv va maxfiylikni taʼminlaydi',
      'Tunda tovuş va yorugʼlik niqoblanish qatʼiy saqlanadi',
      'Orientirlar soat strelkasi yönaşişida raqamlanadi',
      'Binoklda minglik setkasi masofani aniqlaydi',
    ],
  },
  {
    id: 'Havo hujumidan mudofaa',
    section: 'COMBAT',
    desc: 'Zenit qurollari, PYZQ (PZRK) tizimlari, dron va past uçuvçi nishonlarga qarşi kuraş.',
    factSummary: 'Havo nishonlarini aniqlash, kuzatish va yoʼq qiliş masofalari.',
    keyFacts: [
      'ZU-23-2 kalibri — 23 mm (2 stvol)',
      'Igla PZRK issiqlik qidiruv başligi bilan işlaydi',
      'Havo trevogasi signali hamma bölinmalarga beriladi',
      'ZSU-23-4 Şilka 4 ta 23 mm töp bilan jihozlangan',
    ],
  },
  {
    id: 'Artilleriya asoslari',
    section: 'COMBAT',
    desc: 'Gaubitsalar, minomyotlar, zalp otiş tizimlari va ballistik tuzatmalar.',
    factSummary: 'Artilleriya kalibrlari, minimal/maksimal otiş masofalari va hisoblar.',
    keyFacts: [
      'D-30 gaubitsasi kalibri — 122 mm',
      'BM-21 Grad yoʻnaltiruvçilari — 40 ta',
      '2B14 Podnos minomyoti kalibri — 82 mm',
      'Otiş tuzatmasi masofa va yönaliş böyiça kiritiladi',
    ],
  },
  {
    id: 'Togʼ va desant tayyorgarligi',
    section: 'COMBAT',
    desc: 'Baland togʼ sharoitida harakatlaniş, arqonlar, xavfsizlik va parashut tayyorgarligi.',
    factSummary: 'Togʼ marshi, iqlimlaşuv, qiyalik burchagi va desant qoʼniş xavfsizligi.',
    keyFacts: [
      'Togʼda havoning bosimi har 1000 m da pasayadi',
      'Arqon bogʼlamlarida zaxira tuguni şart',
      'Desantçi parashutda asosan oyoqlarni jips tutadi',
      'Qiyalik oshgan sari marsh tezligi kamaytiriladi',
    ],
  },
  {
    id: 'Qorovul va içki xizmat',
    section: 'COMBAT',
    desc: 'Post vazifalari, soqçi huquqlari, parol va otziv, qorovulxona tartibi.',
    factSummary: 'Soqçining daxlsizligi, postni topşiriş va ogohlantiriş signallari.',
    keyFacts: [
      'Soqçi — daxlsiz şaxs hisoblanadi',
      'Parol — qorovulga kirişni tekşiruvçi maxfiy söz',
      'Soqçini faqat qorovul boşligʼi yoki yordamçisi almashtiradi',
      'Postdagi qurol qatʼiy qoidaga köra olib yuriladi',
    ],
  },
  {
    id: 'Logistika va taʼminot',
    section: 'COMBAT',
    desc: 'Oziq-ovqat, kiyim-keçak, yonilği-moylash materiallari va öq-dori taʼminoti.',
    factSummary: 'Bölinmalar uçun sutkalik meʼyorlar va ombor hisob-kitoblari.',
    keyFacts: [
      'Yonilği zaxirasi kilometr hisobida rejalashtiriladi',
      'Öq-dori jangovar komplekti (BK) aniq belgilanadi',
      'Quruq payok dala sharoitida beriladi',
      'Suv zaxirasi har bir askarga alohida hisoblanadi',
    ],
  },
  {
    id: 'Xavfsizlik qoidalari',
    section: 'COMBAT',
    desc: 'Poligon, öq-dori, elektr, yongʼin va transport xavfsizligi talablari.',
    factSummary: 'Baxtsiz hodisalarning oldini oliş va favqulodda holat harakatlari.',
    keyFacts: [
      'Har qanday qurolga doimo öqlangan deb qaraladi',
      'Stvolni inson tomon buriş qatʼiyan man etiladi',
      'Öt oçişdan oldin poligon xavfsizligi tekşiriladi',
      'Elektr jihozlari nam qöl bilan ushlanmaydi',
    ],
  },
  {
    id: 'Harbiy rahbarlik va intizom',
    section: 'COMBAT',
    desc: 'Komandirlik mahorati, jamoa boshqaruvi, ruhiy barqarorlik va harbiy etika.',
    factSummary: 'Boshqaruv tamoyillari, namuna va subordinatsiya qoidalari.',
    keyFacts: [
      'Subordinatsiya — lavozim va unvon bözilmaydigan tartib',
      'Komandir şaxsiy namuna bilan ruhlantiradi',
      'Aniq topshiriq: kim, nima, qaçon va qayerda',
      'Harbiy intizom ongli masʼuliyatga tayanadi',
    ],
  },
  // 20: Separate Weapon TTX subject (explicitly requested)
  {
    id: 'Qurol-yarogʼ TTX',
    section: 'COMBAT',
    desc: 'AK-74, AKM, PKM, SVD, RPK-74, PM, RPG-7, AGS-17/30, BMP-2, BTR-80, T-72 va D-30 texnik xarakteristikalari.',
    factSummary: 'Har bir qurolning kalibri, massasi, öqdon siğimi, möljal va uçiş uzoqligi.',
    keyFacts: [
      'AK-74 kalibri — 5,45 mm (30 patron)',
      'PKM tanasi (öq-dorisiz) — 7,5 kg',
      'SVD möljalga oliş uzoqligi — 1300 m (PSO-1 4×)',
      'T-72 asosiy töpi — 125 mm silliq stvolli',
    ],
  },
  // 21: Spiritual & Civic Education (Maʼnaviy-maʼrifiy tayyorgarlik — 1 fan)
  {
    id: 'Maʼnaviy-maʼrifiy tayyorgarlik',
    section: 'SPIRITUAL',
    desc: 'Özbekiston tarixi (Amir Temur, Jaloliddin, Bobur, Uluğbek), 2023-yilgi Konstitutsiya, davlat ramzlari va milliy ğoya.',
    factSummary: 'Milliy meros, davlatçilik sanalari, konstitutsiyaviy moddalar va maʼnaviy qadriyatlar.',
    keyFacts: [
      'Konstitutsiya (2023) — 155 modda, 6 bölim',
      'Anqara jangi — 1402-yil 20-iyul',
      'Qurolli Kuçlar tashkil topgan kun — 1992-yil 14-yanvar',
      'Konstitutsiya 12-moddasi: davlat mafkurasi taqiqlanadi',
    ],
  },
  // 22: Logical Reasoning (Mantiqiy savollar)
  {
    id: 'Mantiqiy savollar',
    section: 'LOGIC',
    desc: 'Sonlar qatori, silogizm, soat burçaklari, şifrlar, saf tartibi va taqqoslash masalalari.',
    factSummary: 'Tezkor tahliliy fikrlash va qonuniyatlarni aniqlash qoidalari.',
    keyFacts: [
      'Soatning 1 soat sektori = 30°',
      'Silogizm: A ⊂ B va x ∈ A → x ∈ B',
      'Arifmetik qatorda farq (d) özgarms qoladi',
      'Safdagi jami odam = öngdan + çapdan − 1',
    ],
  },
  // 23: Mathematics (Matematika)
  {
    id: 'Matematika',
    section: 'MATH',
    desc: 'Foizlar, tezlik-masofa-vaqt, tenglamalar, nisbatlar, yuza-hajm va taktika hisoblari.',
    factSummary: 'Imtihon uchun muhim formulalar va tezkor hisob-kitoblar.',
    keyFacts: [
      'Masofa: S = v × t',
      'Foiz: A ning p% i = A × p / 100',
      'Töğri törtburçak yuzasi: S = a × b',
      'Örta arifmetik: yiğindi / soni',
    ],
  },
  // 24: Physics (Fizika)
  {
    id: 'Fizika',
    section: 'PHYSICS',
    desc: 'Nyuton qonunlari, Om qonuni, tezlik, energiya, quvvat, bosim, zichlik va issiqlik.',
    factSummary: 'Asosiy fizik qonuniyatlar va SI ölchov birliklari.',
    keyFacts: [
      'Nyutonning 2-qonuni: F = m × a',
      'Om qonuni: I = U / R',
      'Bosim: P = F / S (Pa)',
      'Kinetik energiya: E = m × v² / 2',
    ],
  },
];
