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
    id: 'Otish tayyorgarligi',
    section: 'COMBAT',
    desc: 'Oʻqotar qurollarni toʻgʻri qoʻllash, nishonga olish qoidalari, ballistika va otish meʼyorlari.',
    factSummary: 'Toʻgʻri otish masofasi, nishon turlari, oʻq uchishi va xavfsiz otish asoslari.',
    keyFacts: [
      'AK-74 koʻkrak nishoniga toʻgʻri otish — 440 m',
      'AK-74 yuguruvchi nishoniga toʻgʻri otish — 625 m',
      'PM pistoleti samarali uzoqligi — 50 m',
      'RGD-5 zapali yonish vaqti — 3,2–4,2 s',
    ],
  },
  {
    id: 'Taktik tayyorgarlik',
    section: 'COMBAT',
    desc: 'Hujum, mudofaa, jangovar tartib, otryad va vzvod harakatlari.',
    factSummary: 'Boʻlinmalarning front kengligi, chuqurligi, manevr va kuzatuv qoidalari.',
    keyFacts: [
      'Motookchi otryadi mudofaa fronti — 100 m gacha',
      'Motookchi vzvodi mudofaa fronti — 400 m gacha',
      'Motookchi vzvodi mudofaa chuqurligi — 300 m gacha',
      'Hujumda askarlar oraligʼi — 6–8 m (8–12 qadam)',
    ],
  },
  {
    id: 'Saf tayyorgarligi',
    section: 'COMBAT',
    desc: 'Sherenga, qanot, saf eni va chuqurligi, saf buyruqlari va yurish meʼyorlari.',
    factSummary: 'Saf elementlari, qadam tezligi va uzunligi, salomlashish tartibi.',
    keyFacts: [
      'Saf qadami uzunligi — 70–80 sm',
      'Saf qadami tezligi — 110–120 qadam/daq',
      'Bir sherenga — askarlar yelkama-yelka bir qator',
      'Qanot — safning oʻng va chap chetki tomonlari',
    ],
  },
  {
    id: 'Harbiy nizomlar va huquq',
    section: 'COMBAT',
    desc: 'Ichki xizmat, intizom, garnizon va qorovul nizomlari, harbiy huquq asoslari.',
    factSummary: 'Harbiy qasamyod, buyruq bajarilishi, intizomiy jazo va ragʼbatlantirishlar.',
    keyFacts: [
      'Yakka tartibdagi harbiy qasamyod davlat oldidagi burchdir',
      'Buyruq muhokama qilinmaydi — aniq va tez bajariladi',
      'Ichki xizmat nizomi kundalik tartibni belgilaydi',
      'Qorovul xizmati jangovar vazifa hisoblanadi',
    ],
  },
  {
    id: 'Harbiy topografiya',
    section: 'COMBAT',
    desc: 'Minglik formulasi, azimut, masshtab, koordinata va xaritani oʻqish.',
    factSummary: 'Burchak oʻlchovlari, masofani aniqlash va orientirlash usullari.',
    keyFacts: [
      'Minglik formulasi: D = (B × 1000) / U',
      '1:25 000 xaritada 1 sm = 250 m',
      '1:50 000 xaritada 1 sm = 500 m',
      'Toʻliq aylana 6000 minglikka teng',
    ],
  },
  {
    id: 'Harbiy tibbiyot',
    section: 'COMBAT',
    desc: 'Qon toʻxtatish, jgut qoʻyish, reanimatsiya, pnevmotoraks, shina va kuyish darajalari.',
    factSummary: 'Jang maydonida birinchi tibbiy yordam va evakuatsiya protokollari.',
    keyFacts: [
      'Reanimatsiya nisbati — 30 bosiș : 2 nafas',
      'Ochiq pnevmotoraksda okklyuzion bogʻlam qoʻyiladi',
      'Arterial qon ketishda jgut yaradan yuqoriga qoʻyiladi',
      'Kuyishning 4 darajasi mavjud',
    ],
  },
  {
    id: 'OQQH',
    section: 'COMBAT',
    desc: 'Ommaviy qirgʼin qurollaridan himoya: yadroviy, kimyoviy, biologik, OZK va asboblar.',
    factSummary: 'Zararlovchi omillar, himoya vositalari va dozimetriya asboblari.',
    keyFacts: [
      'Yadroviy portlash zararlovchi omillari — 5 ta',
      'Zarin, zoman, VX — asab-falajlovchi moddalar',
      'Iprit — teri-yara hosil qiluvchi modda',
      'DP-5V radiatsiya darajasini oʻlchaydi',
    ],
  },
  {
    id: 'Muhandislik tayyorgarligi',
    section: 'COMBAT',
    desc: 'Okop oʻlchamlari, transheya, blindaj, minalar va muhandislik toʻsiqlari.',
    factSummary: 'Yakka okop chuqurligi va qazish meʼyorlari, belkurak oʻlchamlari.',
    keyFacts: [
      'Yotib otish okopi chuqurligi — 30 sm',
      'Tizzalab otish okopi chuqurligi — 60 sm',
      'Tik turib otish okopi chuqurligi — 110 sm',
      'BSL-110 uzunligi — 110 sm, MPL-50 — 50 sm',
    ],
  },
  {
    id: 'Aloqa tayyorgarligi',
    section: 'COMBAT',
    desc: 'Radiostansiyalar, chastota diapazonlari, fonetik alifbo va aloqa xavfsizligi.',
    factSummary: 'Tezkor radioaloqa qoidalari, qisqa signallar va shifrlash.',
    keyFacts: [
      'UKV (VHF) 30–300 MGs oraligʼida ishlaydi',
      'Radioaloqada qisqa va aniq iboralar ishlatiladi',
      'Zaxira chastota asosiy aloqa uzilganda qoʻllaniladi',
      'Aloqa maxfiyligi chaqiriq belgilari bilan saqlanadi',
    ],
  },
  {
    id: 'Harbiy texnika va transport',
    section: 'COMBAT',
    desc: 'BMP, BTR, tanklar va harbiy yuk mashinalarining tuzilishi hamda ekspluatatsiyasi.',
    factSummary: 'Zirhli texnika turlari, ekipash tarkibi va texnik xizmat.',
    keyFacts: [
      'BTR-80 gʻildirak formulasi — 8×8',
      'T-72 ekipaji — 3 nafar (komandir, navodchik, mexanik)',
      'BMP-2 desant boʻlinmasi — 7 nafar askar',
      'Kolonnada mashinalar oraligʼi — 25–50 m',
    ],
  },
  {
    id: 'Jismoniy tayyorgarlik',
    section: 'COMBAT',
    desc: '100 m, 3000 m, turnikda tortilish, toʻsiqlar yoʻlagi va qoʻl jangi meʼyorlari.',
    factSummary: 'Harbiy xizmatchilar uchun chidamlilik, tezlik va kuch normativlari.',
    keyFacts: [
      'Uzoq masofaga yugurish — 3000 m',
      'Qisqa sprint masofasi — 100 m',
      'Toʻsiqlar yoʻlagi umumiy uzunligi — 200 m',
      'Kundalik ertalabki badantarbiya — 30–50 daq',
    ],
  },
  {
    id: 'Razvedka tayyorgarligi',
    section: 'COMBAT',
    desc: 'Kuzatuv, niqoblanish, maʼlumot toʻplash va tungi razvedka usullari.',
    factSummary: 'Kuzatuv posti, ovoz va yorugʼlik niqobi, nishon koordinatalari.',
    keyFacts: [
      'Razvedkachi avvalo kuzatuv va maxfiylikni taʼminlaydi',
      'Tunda tovush va yorugʼlik niqoblanish qatʼiy saqlanadi',
      'Orientirlar soat strelkasi yoʻnashishida raqamlanadi',
      'Binoklda minglik setkasi masofani aniqlaydi',
    ],
  },
  {
    id: 'Havo hujumidan mudofaa',
    section: 'COMBAT',
    desc: 'Zenit qurollari, PYZQ (PZRK) tizimlari, dron va past uchuvchi nishonlarga qarshi kurash.',
    factSummary: 'Havo nishonlarini aniqlash, kuzatish va yoʼq qilish masofalari.',
    keyFacts: [
      'ZU-23-2 kalibri — 23 mm (2 stvol)',
      'Igla PZRK issiqlik qidiruv bashligi bilan ishlaydi',
      'Havo trevogasi signali hamma boʻlinmalarga beriladi',
      'ZSU-23-4 Shilka 4 ta 23 mm toʻp bilan jihozlangan',
    ],
  },
  {
    id: 'Artilleriya asoslari',
    section: 'COMBAT',
    desc: 'Gaubitsalar, minomyotlar, zalp otish tizimlari va ballistik tuzatmalar.',
    factSummary: 'Artilleriya kalibrlari, minimal/maksimal otish masofalari va hisoblar.',
    keyFacts: [
      'D-30 gaubitsasi kalibri — 122 mm',
      'BM-21 Grad yoʻnaltiruvchilari — 40 ta',
      '2B14 Podnos minomyoti kalibri — 82 mm',
      'Otish tuzatmasi masofa va yoʻnalish boʻyicha kiritiladi',
    ],
  },
  {
    id: 'Togʼ va desant tayyorgarligi',
    section: 'COMBAT',
    desc: 'Baland togʼ sharoitida harakatlanish, arqonlar, xavfsizlik va parashut tayyorgarligi.',
    factSummary: 'Togʼ marshi, iqlimlashuv, qiyalik burchagi va desant qoʼnish xavfsizligi.',
    keyFacts: [
      'Togʼda havoning bosimi har 1000 m da pasayadi',
      'Arqon bogʼlamlarida zaxira tuguni shart',
      'Desantchi parashutda asosan oyoqlarni jips tutadi',
      'Qiyalik oshgan sari marsh tezligi kamaytiriladi',
    ],
  },
  {
    id: 'Qorovul va ichki xizmat',
    section: 'COMBAT',
    desc: 'Post vazifalari, soqchi huquqlari, parol va otziv, qorovulxona tartibi.',
    factSummary: 'Soqchining daxlsizligi, postni topshirish va ogohlantirish signallari.',
    keyFacts: [
      'Soqchi — daxlsiz shaxs hisoblanadi',
      'Parol — qorovulga kirishni tekshiruvchi maxfiy soʻz',
      'Soqchini faqat qorovul boshligʼi yoki yordamchisi almashtiradi',
      'Postdagi qurol qatʼiy qoidaga koʻra olib yuriladi',
    ],
  },
  {
    id: 'Logistika va taʼminot',
    section: 'COMBAT',
    desc: 'Oziq-ovqat, kiyim-kechak, yonilgʻi-moylash materiallari va oʻq-dori taʼminoti.',
    factSummary: 'Boʻlinmalar uchun sutkalik meʼyorlar va ombor hisob-kitoblari.',
    keyFacts: [
      'Yonilgʻi zaxirasi kilometr hisobida rejalashtiriladi',
      'Oʻq-dori jangovar komplekti (BK) aniq belgilanadi',
      'Quruq payok dala sharoitida beriladi',
      'Suv zaxirasi har bir askarga alohida hisoblanadi',
    ],
  },
  {
    id: 'Xavfsizlik qoidalari',
    section: 'COMBAT',
    desc: 'Poligon, oʻq-dori, elektr, yongʼin va transport xavfsizligi talablari.',
    factSummary: 'Baxtsiz hodisalarning oldini olish va favqulodda holat harakatlari.',
    keyFacts: [
      'Har qanday qurolga doimo oʻqlangan deb qaraladi',
      'Stvolni inson tomon burish qatʼiyan man etiladi',
      'Oʻt ochishdan oldin poligon xavfsizligi tekshiriladi',
      'Elektr jihozlari nam qoʻl bilan ushlanmaydi',
    ],
  },
  {
    id: 'Harbiy rahbarlik va intizom',
    section: 'COMBAT',
    desc: 'Komandirlik mahorati, jamoa boshqaruvi, ruhiy barqarorlik va harbiy etika.',
    factSummary: 'Boshqaruv tamoyillari, namuna va subordinatsiya qoidalari.',
    keyFacts: [
      'Subordinatsiya — lavozim va unvon boʻzilmaydigan tartib',
      'Komandir shaxsiy namuna bilan ruhlantiradi',
      'Aniq topshiriq: kim, nima, qachon va qayerda',
      'Harbiy intizom ongli masʼuliyatga tayanadi',
    ],
  },
  // 20: Separate Weapon TTX subject (explicitly requested)
  {
    id: 'Qurol-yarogʼ TTX',
    section: 'COMBAT',
    desc: 'AK-74, AKM, PKM, SVD, RPK-74, PM, RPG-7, AGS-17/30, BMP-2, BTR-80, T-72 va D-30 texnik xarakteristikalari.',
    factSummary: 'Har bir qurolning kalibri, massasi, oʻqdon sigʻimi, moʻljal va uchish uzoqligi.',
    keyFacts: [
      'AK-74 kalibri — 5,45 mm (30 patron)',
      'PKM tanasi (oʻq-dorisiz) — 7,5 kg',
      'SVD moʻljalga olish uzoqligi — 1300 m (PSO-1 4×)',
      'T-72 asosiy toʻpi — 125 mm silliq stvolli',
    ],
  },
  // 21: Spiritual & Civic Education (Maʼnaviy-maʼrifiy tayyorgarlik — 1 fan)
  {
    id: 'Maʼnaviy-maʼrifiy tayyorgarlik',
    section: 'SPIRITUAL',
    desc: 'Oʻzbekiston tarixi (Amir Temur, Jaloliddin, Bobur, Ulugʻbek), 2023-yilgi Konstitutsiya, davlat ramzlari va milliy gʻoya.',
    factSummary: 'Milliy meros, davlatchilik sanalari, konstitutsiyaviy moddalar va maʼnaviy qadriyatlar.',
    keyFacts: [
      'Konstitutsiya (2023) — 155 modda, 6 boʻlim',
      'Anqara jangi — 1402-yil 20-iyul',
      'Qurolli Kuchlar tashkil topgan kun — 1992-yil 14-yanvar',
      'Konstitutsiya 12-moddasi: davlat mafkurasi taqiqlanadi',
    ],
  },
  // 22: Logical Reasoning (Mantiqiy savollar)
  {
    id: 'Mantiqiy savollar',
    section: 'LOGIC',
    desc: 'Sonlar qatori, silogizm, soat burchaklari, shifrlar, saf tartibi va taqqoslash masalalari.',
    factSummary: 'Tezkor tahliliy fikrlash va qonuniyatlarni aniqlash qoidalari.',
    keyFacts: [
      'Soatning 1 soat sektori = 30°',
      'Silogizm: A ⊂ B va x ∈ A → x ∈ B',
      'Arifmetik qatorda farq (d) oʻzgarms qoladi',
      'Safdagi jami odam = oʻngdan + chapdan − 1',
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
      'Toʻgʻri toʻrtburchak yuzasi: S = a × b',
      'Oʻrta arifmetik: yigʻindi / soni',
    ],
  },
  // 24: Physics (Fizika)
  {
    id: 'Fizika',
    section: 'PHYSICS',
    desc: 'Nyuton qonunlari, Om qonuni, tezlik, energiya, quvvat, bosim, zichlik va issiqlik.',
    factSummary: 'Asosiy fizik qonuniyatlar va SI oʻlchov birliklari.',
    keyFacts: [
      'Nyutonning 2-qonuni: F = m × a',
      'Om qonuni: I = U / R',
      'Bosim: P = F / S (Pa)',
      'Kinetik energiya: E = m × v² / 2',
    ],
  },
];
