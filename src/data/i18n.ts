import type { LangCode, SectionKey } from '../types/qalqon';

export interface FullTranslations {
  brandSub: string;
  navHome: string;
  navTopics: string;
  navTickets: string;
  navExam: string;
  navEnc: string;
  navStudy: string;
  navDash: string;
  navAdmin: string;
  ctaStart: string;
  signOut: string;
  roleLabel: string;
  roleGuest: string;
  roleUser: string;
  roleAdmin: string;
  roleOwner: string;

  // Login Gate (Email + Password ONLY)
  loginBadge: string;
  loginTitle: string;
  loginSubtitle: string;
  loginEmailLabel: string;
  loginPasswordLabel: string;
  loginSubmit: string;
  loginDivider: string;
  loginRestrictedNote: string;
  loginOwnerHint: string;
  contactOwnerTitle: string;
  contactOwnerDesc: string;
  reqFullName: string;
  reqEmail: string;
  reqUnit: string;
  reqRank: string;
  reqPosition: string;
  reqType: string;
  reqTypeUser: string;
  reqTypeAdmin: string;
  reqOfficerOnlyNote: string;
  reqMessage: string;
  reqSubmit: string;
  reqSent: string;
  pendingAccessTitle: string;
  pendingAccessDesc: string;
  ownerDirectContact: string;

  // Home
  heroBadge: string;
  heroTitleStart: string;
  heroTitleHighlight: string;
  heroTitleEnd: string;
  heroDesc: string;
  statApproved: string;
  statTickets: string;
  statSubjects: string;
  statPending: string;
  statUsers: string;
  howTitle: string;
  howDesc: string;
  step1Label: string; step1Title: string; step1Desc: string;
  step2Label: string; step2Title: string; step2Desc: string;
  step3Label: string; step3Title: string; step3Desc: string;
  step4Label: string; step4Title: string; step4Desc: string;
  dailyBadge: string;
  dailyTitle: string;
  dailyDesc: string;
  dailyStart: string;
  dailyTicketsBtn: string;
  formatsTitle: string;
  formatsDesc: string;
  fmt100Sub: string; fmt100Title: string; fmt100Desc: string;
  fmt50Sub: string; fmt50Title: string; fmt50Desc: string;
  fmt25Sub: string; fmt25Title: string; fmt25Desc: string;
  openFormat: string;
  start25: string;
  subjectsShowcaseTitle: string;
  subjectsShowcaseDesc: string;
  viewAllSubjects: string;
  tipsTitle: string;
  tipsDesc: string;
  faqTitle: string;
  partnersTitle: string;
  partnersDesc: string;

  // Topics
  topicsTitle: string;
  topicsDesc: string;
  topicsSearch: string;
  topicsEmpty: string;
  topicsMastery: string;
  topicsQuestions: string;
  topicsStartBtn: string;
  topicsAllFilter: string;
  topicsInfoBtn: string;

  // Tickets (100 × 50)
  ticketsTitle: string;
  ticketsDesc: string;
  ticketsSearch: string;
  ticketsBlueprintTitle: string;
  ticketsSplit50: string;
  ticketsSplit25: string;
  ticketsStartFull: string;
  ticketsPart: string;
  ticketsPrint: string;
  ticketsPrintReady: string;
  ticketsPrintBtn: string;
  ticketsClose: string;
  ticketsBaseLabel: string;

  // Exam (100 shuffled, per-question timer, no voice/mic)
  examModeInstant: string;
  examModeReal: string;
  examNewExam: string;
  examQuestionLabel: string;
  examFlag: string;
  examFlagged: string;
  examBookmark: string;
  examBookmarked: string;
  examNote: string;
  examSoundOn: string;
  examSoundOff: string;
  examPerQTimer: string;
  examCorrect: string;
  examWrong: string;
  examExplanation: string;
  examPrev: string;
  examNext: string;
  examReportError: string;
  examFinish: string;
  examFinishConfirm: string;
  examMapTitle: string;
  examFinishAndResult: string;
  examResultBadge: string;
  examResultTitle: string;
  examRetryMistakes: string;
  examGoDashboard: string;
  examWrongReview: string;
  examPerfect: string;

  // Encyclopedia (3D + Glossary)
  encTitle: string;
  encDesc: string;
  encTab3d: string;
  encTabGlossary: string;
  encSearch: string;
  encGlossarySearch: string;
  encAll: string;
  encDetails: string;
  encPartsTitle: string;
  encFactsTitle: string;
  encSource: string;
  encPracticeBtn: string;
  encEmpty: string;

  // Study
  studyTitle: string;
  studyDesc: string;
  studyFlash: string;
  studyBookmarks: string;
  studyMistakes: string;
  studyNotes: string;
  studyAchievements: string;
  studyFlipHint: string;
  studyShuffle: string;
  studyHard: string;
  studyGood: string;
  studyEasy: string;
  studyRemove: string;
  studyRetryAll: string;
  studyEdit: string;
  studyCancel: string;
  studySave: string;
  studyRankLabel: string;
  studyLevel: string;
  studyStreak: string;
  studyLeaderboard: string;

  // Dashboard
  dashTitle: string;
  dashDesc: string;
  dashPracticeWeak: string;
  dashReadiness: string;
  dashGoodLevel: string;
  dashNeedPractice: string;
  dashSectionsTitle: string;
  dashDynamicsChart: string;
  dashSectionChart: string;
  dashRadarChart: string;
  dashWeakTitle: string;
  dashCurrentScore: string;
  dashPracticeBtn: string;
  dashHistoryTitle: string;
  dashHistoryEmpty: string;
  dashColDate: string;
  dashColMode: string;
  dashColResult: string;

  // Admin (max 2, officer-only)
  adminTitle: string;
  adminDesc: string;
  adminDeniedTitle: string;
  adminDeniedDesc: string;
  adminTabMod: string;
  adminTabCrud: string;
  adminTabRoles: string;
  adminTabRequests: string;
  adminTabAudit: string;
  adminApprove: string;
  adminApproveAsUser: string;
  adminApproveAsAdmin: string;
  adminReject: string;
  adminAddAdminTitle: string;
  adminMaxReached: string;
  adminOfficerNote: string;
  adminEmptyAdmins: string;
  adminRemove: string;
  adminExportJson: string;
  adminExportCsv: string;
  adminReset: string;

  // Footer
  footerDesc: string;
  footerColPlatform: string;
  footerColSections: string;
  footerColSupport: string;
  footerOwnerOnly: string;
  footerCopyright: string;

  sections: Record<SectionKey, string>;
}

const UZ_LATN: FullTranslations = {
  brandSub: 'Armiya Test · TS',
  navHome: 'Bosh sahifa',
  navTopics: '24 ta fan',
  navTickets: 'Biletlar',
  navExam: 'Imtihon',
  navEnc: 'Ensiklopediya',
  navStudy: 'O‘quv vositalari',
  navDash: 'Kabinet',
  navAdmin: 'Boshqaruv',
  ctaStart: 'Imtihon (100)',
  signOut: 'Chiqish',
  roleLabel: 'Rol ko‘rinishi',
  roleGuest: 'Mehmon',
  roleUser: 'Xizmatchi (Oddiy)',
  roleAdmin: 'Admin',
  roleOwner: 'Ega (To‘liq)',

  loginBadge: 'O‘zbekiston Qurolli Kuchlari · Yopiq Tayyorgarlik Platformasi',
  loginTitle: 'QALQON platformasiga kirish',
  loginSubtitle: 'Kirish faqat Email va parol orqali amalga oshiriladi. Tizimdan faqat platforma egasi tasdiqlagan foydalanuvchilar foydalanishi mumkin.',
  loginEmailLabel: 'Email manzil',
  loginPasswordLabel: 'Parol',
  loginSubmit: 'Tizimga kirish',
  loginDivider: 'yoki ro‘yxatdan o‘tish so‘rovi',
  loginRestrictedNote: 'O‘zboshimchalik bilan ro‘yxatdan o‘tish cheklangan. Tasdiqlash faqat platforma egasi (botguest656@gmail.com) boshqaruv panelida amalga oshiriladi.',
  loginOwnerHint: 'Platforma egasi hisobi: botguest656@gmail.com',
  contactOwnerTitle: 'Ro‘yxatdan o‘tish uchun so‘rov yuborish',
  contactOwnerDesc: 'To‘liq ma’lumotlaringizni kiriting. Adminlikka (maks. 2 ta) faqat kamida kichik ofitser (Leytenant) unvonidagilar so‘rov yuborishi mumkin.',
  reqFullName: 'F.I.Sh. (to‘liq)',
  reqEmail: 'Email manzil',
  reqUnit: 'Xizmat o‘tayotgan harbiy qism',
  reqRank: 'Harbiy unvon',
  reqPosition: 'Lavozimi',
  reqType: 'So‘rov turi',
  reqTypeUser: 'Oddiy harbiy xizmatchi',
  reqTypeAdmin: 'Admin (maks. 2 ta · Leytenant+)',
  reqOfficerOnlyNote: 'Admin bo‘lish uchun harbiy unvon kamida kichik ofitser (Leytenant) bo‘lishi shart. Serjant va askarlarga admin berilmaydi.',
  reqMessage: 'Qo‘shimcha izoh (ixtiyoriy)',
  reqSubmit: 'So‘rov yuborish',
  reqSent: 'So‘rovingiz platforma egasiga muvaffaqiyatli yuborildi. Tasdiqlangach tizimga kirishingiz mumkin.',
  pendingAccessTitle: 'Ruxsat kutilmoqda',
  pendingAccessDesc: 'Siz tizimga kirdingiz, ammo hisobingiz hali platforma egasi tomonidan tasdiqlanmagan.',
  ownerDirectContact: 'Platforma egasi:',

  heroBadge: 'O‘zbekiston Qurolli Kuchlari · Imtiyozli Tavsiyanoma Platformasi',
  heroTitleStart: 'G‘alaba ',
  heroTitleHighlight: 'aniq bilim',
  heroTitleEnd: ' va tayyorgarlikda',
  heroDesc: '4 ta PDF va rasmiy manbalardan saralangan 5 000 ta takrorlanmas savol, 24 ta fan, 100 ta bilet (50 talik), 100 savollik aralash imtihon va 3D harbiy ensiklopediya.',
  statApproved: 'Noyob savollar',
  statTickets: 'Bilet × 50 savol',
  statSubjects: 'Fan va bo‘limlar',
  statPending: 'Moderatsiya navbati',
  statUsers: 'Faol xizmatchilar',
  howTitle: 'Platforma qanday ishlaydi',
  howDesc: 'Har bir savol yagona aniq faktga asoslangan va 5 000 savol ichida birortasi takrorlanmaydi.',
  step1Label: '24 ta fan', step1Title: 'Bo‘limlab o‘rganing', step1Desc: '19 ta jangovar fan, Qurol-yarog‘ TTX, Ma’naviy-ma’rifiy, Mantiq, Matematika va Fizika.',
  step2Label: '3D Ensiklopediya', step2Title: 'Real tasavvur', step2Desc: '10 ta noyob fotorealistik 3D studiya renderlari, TTX jadvallari va 150+ ta manbali termin lugʻati.',
  step3Label: '100 ta bilet', step3Title: '50 yoki 2×25', step3Desc: 'Ketma-ket tuzilgan 100 ta bilet — to‘liq 50 savol yoki 2 ta 25 talik qismda yeching.',
  step4Label: 'Imtihon 100', step4Title: 'Taymer va tahlil', step4Desc: 'Aralash 100 savol, 3 soat (180 daq.), maks. 110 ball, ixtiyoriy savol taymeri va 24 fan radari.',
  dailyBadge: 'Tezkor mashq · 10 savol',
  dailyTitle: 'Bugungi qisqa tayyorgarlik',
  dailyDesc: '5 ta bo‘limdan tasodifiy 10 savol yechib, kuningiz seriyasini saqlang va +50 XP oling.',
  dailyStart: 'Kunlik 10 savol',
  dailyTicketsBtn: '100 ta biletni ochish',
  formatsTitle: 'Biletlar va Imtihon tuzilmasi',
  formatsDesc: 'Har bir 50 talik biletda: Jangovar (20), Ma’naviy-ma’rifiy (10), Mantiq (10), Matematika (5), Fizika (5).',
  fmt100Sub: 'Rasmiy simulyator · 100 savol', fmt100Title: 'Imtihon 100', fmt100Desc: '3 soat (180 daq.), maks. 110 ball · ixtiyoriy savol taymeri',
  fmt50Sub: 'To‘liq bilet · 50 daqiqa', fmt50Title: '1 × 50 savol', fmt50Desc: '20 jangovar · 10 ma’naviy · 10 mantiq · 5 matematika · 5 fizika',
  fmt25Sub: 'Qulay bo‘linma · 2 × 25 daqiqa', fmt25Title: '2 × 25 savol', fmt25Desc: 'Har bir biletni ikki qismga bo‘lib (1–25 va 26–50) yechish imkoniyati',
  openFormat: 'Bo‘limni ochish',
  start25: 'Bilet №1 ni boshlash',
  subjectsShowcaseTitle: '24 ta fan bo‘yicha dastur',
  subjectsShowcaseDesc: 'Jangovar tayyorgarlik (19) + Qurol-yarog‘ TTX + Ma’naviy-ma’rifiy + Mantiq + Matematika + Fizika.',
  viewAllSubjects: 'Barcha 24 ta fanni ko‘rish',
  tipsTitle: 'Imtiyozli testga tayyorlanish maslahatlari',
  tipsDesc: '90%+ natija uchun uchta sinovdan o‘tgan usul.',
  faqTitle: 'Ko‘p beriladigan savollar',
  partnersTitle: 'Hamkorlar va ochiq manbalar',
  partnersDesc: 'PF-23 (2025), PQ-134 (2026), rasmiy nizomlar va 4 ta yuborilgan PDF to‘plami asosida.',

  topicsTitle: '24 ta fan va o‘quv bo‘limlari',
  topicsDesc: 'Har bir fanda qisqacha ma’lumotnoma va noyob test savollari jamlangan.',
  topicsSearch: 'Fan yoki mavzu qidirish...',
  topicsEmpty: 'Mos fan topilmadi.',
  topicsMastery: 'O‘zlashtirish',
  topicsQuestions: 'savol',
  topicsStartBtn: 'Mashqni boshlash',
  topicsAllFilter: 'Barchasi (24)',
  topicsInfoBtn: 'Ma’lumotnoma',

  ticketsTitle: '100 ta bilet (har biri 50 savoldan)',
  ticketsDesc: '5 000 ta takrorlanmas savol 100 ta biletga ketma-ket bo‘lingan (Jangovar → Ma’naviy → Mantiq → Matematika → Fizika). 1×50 yoki 2×25 qilib yeching.',
  ticketsSearch: 'Bilet № (1–100)...',
  ticketsBlueprintTitle: 'Bilet taqsimoti (har bir 50 talik biletda)',
  ticketsSplit50: 'To‘liq (1 × 50)',
  ticketsSplit25: '2 qismga (2 × 25)',
  ticketsStartFull: 'To‘liq 50',
  ticketsPart: 'Qism',
  ticketsPrint: 'PDF / Chop etish',
  ticketsPrintReady: 'To‘g‘ri javoblar bilan · Chop etishga tayyor',
  ticketsPrintBtn: 'Chop etish / PDF',
  ticketsClose: 'Yopish',
  ticketsBaseLabel: 'noyob tasdiqlangan savol',

  examModeInstant: 'Rejim: Darhol javob',
  examModeReal: 'Rejim: Real imtihon',
  examNewExam: 'Yangi 100 aralash',
  examQuestionLabel: 'Savol',
  examFlag: 'Belgilash',
  examFlagged: 'Belgilangan',
  examBookmark: 'Saqlash',
  examBookmarked: 'Saqlangan',
  examNote: 'Eslatma',
  examSoundOn: 'Ovoz yoqilgan',
  examSoundOff: 'Ovoz o‘chirilgan',
  examPerQTimer: 'Savol vaqti',
  examCorrect: 'To‘g‘ri',
  examWrong: 'Xato',
  examExplanation: 'Kanonik izoh',
  examPrev: 'Oldingi',
  examNext: 'Keyingi',
  examReportError: 'Xatolik xabari',
  examFinish: 'Yakunlash',
  examFinishConfirm: 'Imtihonni hozir yakunlaysizmi?',
  examMapTitle: 'Savollar xaritasi',
  examFinishAndResult: 'Yakunlash va natija',
  examResultBadge: 'YAKUNIY NATIJA',
  examResultTitle: 'Imtihon natijalari tahlili',
  examRetryMistakes: 'Xatolarni qayta yechish',
  examGoDashboard: 'Kabinetga o‘tish',
  examWrongReview: 'Xato javoblar tahlili',
  examPerfect: 'A’lo natija! Barcha javoblar to‘g‘ri.',

  encTitle: '3D Harbiy Ensiklopediya',
  encDesc: 'Barcha 24 ta fan uchun fotorealistik 3D rasmlar, TTX jadvallari, qismlar ro‘yxati va qidiriladigan terminlar lug‘ati.',
  encTab3d: '3D Ma’lumotnoma',
  encTabGlossary: 'Terminlar lug‘ati',
  encSearch: 'Qurol, texnika yoki mavzu qidirish...',
  encGlossarySearch: 'Termin yoki qisqartma qidirish (AK, OQQ, TTX...)',
  encAll: 'Barchasi',
  encDetails: 'To‘liq 3D & TTX →',
  encPartsTitle: 'Asosiy qismlar va tarkibi:',
  encFactsTitle: 'Yodlash kerak bo‘lgan faktlar:',
  encSource: 'Manba',
  encPracticeBtn: 'Shu mavzuda test yechish',
  encEmpty: 'Qidiruv bo‘yicha ma’lumot topilmadi.',

  studyTitle: 'O‘quv vositalari va motivatsiya',
  studyDesc: '3D fleshkartalar (klaviatura bilan), saqlanganlar, xatolar daftari, shaxsiy eslatmalar va yutuqlar.',
  studyFlash: 'Fleshkartalar',
  studyBookmarks: 'Saqlangan',
  studyMistakes: 'Xatolar',
  studyNotes: 'Eslatmalar',
  studyAchievements: 'Unvon va yutuqlar',
  studyFlipHint: 'Kartani bosing yoki Space bosing',
  studyShuffle: 'Aralashtirish',
  studyHard: 'Qiyin (1)',
  studyGood: 'Yaxshi (2)',
  studyEasy: 'Oson (3)',
  studyRemove: 'O‘chirish',
  studyRetryAll: 'Barcha xatolarni yechish',
  studyEdit: 'Tahrirlash',
  studyCancel: 'Bekor qilish',
  studySave: 'Saqlash',
  studyRankLabel: 'Sizning unvoningiz',
  studyLevel: 'Daraja',
  studyStreak: 'Seriya',
  studyLeaderboard: 'Natijalar darajasi',

  dashTitle: 'Shaxsiy kabinet va analitika',
  dashDesc: 'O‘zlashtirish dinamikasi, bo‘limlar ustunli diagrammasi va barcha 24 ta fan bo‘yicha Radar diagramma.',
  dashPracticeWeak: 'Xatolarni mashq qilish',
  dashReadiness: 'Tayyorgarlik',
  dashGoodLevel: 'Yaxshi daraja',
  dashNeedPractice: 'Ko‘proq mashq kerak',
  dashSectionsTitle: 'Bo‘limlar bo‘yicha natija',
  dashDynamicsChart: 'O‘zlashtirish dinamikasi (%)',
  dashSectionChart: 'Bo‘limlar kesimida aniqlik (%)',
  dashRadarChart: '24 ta fan bo‘yicha Radar tahlili',
  dashWeakTitle: 'Eng ko‘p e’tibor kerak bo‘lgan 3 bo‘lim',
  dashCurrentScore: 'Hozirgi ball',
  dashPracticeBtn: 'Mashq',
  dashHistoryTitle: 'Urinishlar tarixi',
  dashHistoryEmpty: 'Hozircha imtihon urinishlari qayd etilmagan.',
  dashColDate: 'Sana',
  dashColMode: 'Rejim',
  dashColResult: 'Natija',

  adminTitle: 'Boshqaruv paneli (Ega)',
  adminDesc: 'Faqat botguest656@gmail.com: maks. 2 ta ofitser-admin, ro‘yxatdan o‘tish so‘rovlarini tasdiqlash, savol qo‘shish va audit.',
  adminDeniedTitle: 'Kirish taqiqlangan (403)',
  adminDeniedDesc: 'Ushbu bo‘lim faqat platforma egasi (botguest656@gmail.com) va tayinlangan ofitser-adminlar uchun.',
  adminTabMod: 'Moderatsiya',
  adminTabCrud: 'Savol qo‘shish',
  adminTabRoles: 'Adminlar (maks. 2)',
  adminTabRequests: 'So‘rovlar',
  adminTabAudit: 'Audit & Zaxira',
  adminApprove: 'Tasdiqlash',
  adminApproveAsUser: 'Xizmatchi sifatida',
  adminApproveAsAdmin: 'Admin sifatida (maks. 2)',
  adminReject: 'Rad etish',
  adminAddAdminTitle: 'Admin qo‘shish (Leytenant+)',
  adminMaxReached: 'Maksimal 2 ta admin limiti to‘lgan.',
  adminOfficerNote: 'Admin huquqi faqat kichik ofitser (Leytenant) va undan yuqori unvondagi xizmatchilarga beriladi.',
  adminEmptyAdmins: 'Hozircha adminlar qo‘shilmagan. Platforma egasi ko‘pi bilan 2 ta ofitser-admin tayinlashi mumkin.',
  adminRemove: 'Olib tashlash',
  adminExportJson: 'JSON zaxira',
  adminExportCsv: 'CSV eksport',
  adminReset: 'Lokal holatni tozalash',

  footerDesc: 'Muddatli harbiy xizmatchilar tayyorgarlik platformasi · 24 fan · 5 000 noyob savol · 100×50 bilet.',
  footerColPlatform: 'Platforma',
  footerColSections: 'Imtihon bo‘limlari',
  footerColSupport: 'Aloqa va Ega',
  footerOwnerOnly: 'Ro‘yxatdan o‘tish va admin tayinlash (maks. 2 ta ofitser) faqat platforma egasi tomonidan bajariladi.',
  footerCopyright: 'TS · Mr. Toxirov S.B. 2026 – Barcha huquqlar himoyalangan.',

  sections: {
    COMBAT: 'Jangovar tayyorgarlik',
    SPIRITUAL: 'Ma’naviy-ma’rifiy',
    LOGIC: 'Mantiqiy savollar',
    MATH: 'Matematika',
    PHYSICS: 'Fizika',
  },
};

const UZ_CYRL: FullTranslations = {
  brandSub: 'Армия Тест · TS',
  navHome: 'Бош саҳифа',
  navTopics: '24 та фан',
  navTickets: 'Билетлар',
  navExam: 'Имтиҳон',
  navEnc: 'Энциклопедия',
  navStudy: 'Ўқув воситалари',
  navDash: 'Кабинет',
  navAdmin: 'Бошқарув',
  ctaStart: 'Имтиҳон (100)',
  signOut: 'Чиқиш',
  roleLabel: 'Рол кўриниши',
  roleGuest: 'Меҳмон',
  roleUser: 'Хизматчи (Оддий)',
  roleAdmin: 'Админ',
  roleOwner: 'Эга (Тўлиқ)',

  loginBadge: 'Ўзбекистон Қуролли Кучлари · Ёпиқ Тайёргарлик Платформаси',
  loginTitle: 'QALQON платформасига кириш',
  loginSubtitle: 'Кириш фақат Email ва парол орқали амалга оширилади. Тизимдан фақат платформа эгаси тасдиқлаган фойдаланувчилар фойдаланиши мумкин.',
  loginEmailLabel: 'Email манзил',
  loginPasswordLabel: 'Парол',
  loginSubmit: 'Тизимга кириш',
  loginDivider: 'ёки рўйхатдан ўтиш сўрови',
  loginRestrictedNote: 'Ўзбошимчалик билан рўйхатдан ўтиш чекланган. Тасдиқлаш фақат платформа эгаси (botguest656@gmail.com) бошқарув панелида амалга оширилади.',
  loginOwnerHint: 'Платформа эгаси ҳисоби: botguest656@gmail.com',
  contactOwnerTitle: 'Рўйхатдан ўтиш учун сўров юбориш',
  contactOwnerDesc: 'Тўлиқ маълумотларингизни киритинг. Админликка (макс. 2 та) фақат камида кичик офицер (Лейтенант) унвонидагилар сўров юбориши мумкин.',
  reqFullName: 'Ф.И.Ш. (тўлиқ)',
  reqEmail: 'Email манзил',
  reqUnit: 'Хизмат ўтаётган ҳарбий қисм',
  reqRank: 'Ҳарбий унвон',
  reqPosition: 'Лавозими',
  reqType: 'Сўров тури',
  reqTypeUser: 'Оддий ҳарбий хизматчи',
  reqTypeAdmin: 'Админ (макс. 2 та · Лейтенант+)',
  reqOfficerOnlyNote: 'Админ бўлиш учун ҳарбий унвон камида кичик офицер (Лейтенант) бўлиши шарт. Сержант ва аскарларга админ берилмайди.',
  reqMessage: 'Қўшимча изоҳ (ихтиёрий)',
  reqSubmit: 'Сўров юбориш',
  reqSent: 'Сўровингиз платформа эгасига муваффақиятли юборилди. Тасдиқлангач тизимга киришингиз мумкин.',
  pendingAccessTitle: 'Рухсат кутилмоқда',
  pendingAccessDesc: 'Сиз тизимга кирдингиз, аммо ҳисобингиз ҳали платформа эгаси томонидан тасдиқланмаган.',
  ownerDirectContact: 'Платформа эгаси:',

  heroBadge: 'Ўзбекистон Қуролли Кучлари · Имтиёзли Тавсиянома Платформаси',
  heroTitleStart: 'Ғалаба ',
  heroTitleHighlight: 'аниқ билим',
  heroTitleEnd: ' ва тайёргарликда',
  heroDesc: '4 та PDF ва расмий манбалардан сараланган 5 000 та такрорланмас савол, 24 та фан, 100 та билет (50 талик), 100 саволлик аралаш имтиҳон ва 3D ҳарбий энциклопедия.',
  statApproved: 'Ноёб саволлар',
  statTickets: 'Билет × 50 савол',
  statSubjects: 'Фан ва бўлимлар',
  statPending: 'Модерация навбати',
  statUsers: 'Фаол хизматчилар',
  howTitle: 'Платформа қандай ишлайди',
  howDesc: 'Ҳар бир савол ягона аниқ фактга асосланган ва 5 000 савол ичида бирортаси такрорланмайди.',
  step1Label: '24 та фан', step1Title: 'Бўлимлаб ўрганинг', step1Desc: '19 та жанговар фан, Қурол-яроғ ТТХ, Маънавий-маърифий, Мантиқ, Математика ва Физика.',
  step2Label: '3D Энциклопедия', step2Title: 'Реал тасаввур', step2Desc: '10 та ноёб фотореалистик 3D студия рендерлари, ТТХ жадваллари ва 150+ та манбали термин луғати.',
  step3Label: '100 та билет', step3Title: '50 ёки 2×25', step3Desc: 'Кетма-кет тузилган 100 та билет — тўлиқ 50 савол ёки 2 та 25 талик қисмда ечинг.',
  step4Label: 'Имтиҳон 100', step4Title: 'Таймер ва таҳлил', step4Desc: 'Аралаш 100 савол, 3 соат (180 дақ.), макс. 110 балл, ихтиёрий савол таймери ва 24 фан радари.',
  dailyBadge: 'Тезкор машқ · 10 савол',
  dailyTitle: 'Бугунги қисқа тайёргарлик',
  dailyDesc: '5 та бўлимдан тасодифий 10 савол ечиб, кунингиз сериясини сақланг ва +50 XP олинг.',
  dailyStart: 'Кунлик 10 савол',
  dailyTicketsBtn: '100 та билетни очиш',
  formatsTitle: 'Билетлар ва Имтиҳон тузилмаси',
  formatsDesc: 'Ҳар бир 50 талик билетда: Жанговар (20), Маънавий-маърифий (10), Мантиқ (10), Математика (5), Физика (5).',
  fmt100Sub: 'Расмий симулятор · 100 савол', fmt100Title: 'Имтиҳон 100', fmt100Desc: '3 соат (180 дақ.), макс. 110 балл · ихтиёрий савол таймери',
  fmt50Sub: 'Тўлиқ билет · 50 дақиқа', fmt50Title: '1 × 50 савол', fmt50Desc: '20 жанговар · 10 маънавий · 10 мантиқ · 5 математика · 5 физика',
  fmt25Sub: 'Қулай бўлинма · 2 × 25 дақиқа', fmt25Title: '2 × 25 савол', fmt25Desc: 'Ҳар бир билетни икки қисмга бўлиб (1–25 ва 26–50) ечиш имконияти',
  openFormat: 'Бўлимни очиш',
  start25: 'Билет №1 ни бошлаш',
  subjectsShowcaseTitle: '24 та фан бўйича дастур',
  subjectsShowcaseDesc: 'Жанговар тайёргарлик (19) + Қурол-яроғ ТТХ + Маънавий-маърифий + Мантиқ + Математика + Физика.',
  viewAllSubjects: 'Барча 24 та фанни кўриш',
  tipsTitle: 'Имтиёзли тестга тайёрланиш маслаҳатлари',
  tipsDesc: '90%+ натижа учун учта синовдан ўтган усул.',
  faqTitle: 'Кўп бериладиган саволлар',
  partnersTitle: 'Ҳамкорлар ва очиқ манбалар',
  partnersDesc: 'PF-23 (2025), PQ-134 (2026), расмий низомлар ва 4 та юборилган PDF тўплами асосида.',

  topicsTitle: '24 та фан ва ўқув бўлимлари',
  topicsDesc: 'Ҳар бир фанда қисқача маълумотнома ва ноёб тест саволлари жамланган.',
  topicsSearch: 'Фан ёки мавзу қидириш...',
  topicsEmpty: 'Мос фан топилмади.',
  topicsMastery: 'Ўзлаштириш',
  topicsQuestions: 'савол',
  topicsStartBtn: 'Машқни бошлаш',
  topicsAllFilter: 'Барчаси (24)',
  topicsInfoBtn: 'Маълумотнома',

  ticketsTitle: '100 та билет (ҳар бири 50 саволдан)',
  ticketsDesc: '5 000 та такрорланмас савол 100 та билетга кетма-кет бўлинган. 1×50 ёки 2×25 қилиб ечинг.',
  ticketsSearch: 'Билет № (1–100)...',
  ticketsBlueprintTitle: 'Билет тақсимоти (ҳар бир 50 талик билетда)',
  ticketsSplit50: 'Тўлиқ (1 × 50)',
  ticketsSplit25: '2 қисмга (2 × 25)',
  ticketsStartFull: 'Тўлиқ 50',
  ticketsPart: 'Қисм',
  ticketsPrint: 'PDF / Чоп этиш',
  ticketsPrintReady: 'Тўғри жавоблар билан · Чоп этишга тайёр',
  ticketsPrintBtn: 'Чоп этиш / PDF',
  ticketsClose: 'Ёпиш',
  ticketsBaseLabel: 'ноёб тасдиқланган савол',

  examModeInstant: 'Режим: Дарҳол жавоб',
  examModeReal: 'Режим: Реал имтиҳон',
  examNewExam: 'Янги 100 аралаш',
  examQuestionLabel: 'Савол',
  examFlag: 'Белгилаш',
  examFlagged: 'Белгиланган',
  examBookmark: 'Сақлаш',
  examBookmarked: 'Сақланган',
  examNote: 'Эслатма',
  examSoundOn: 'Овоз ёқилган',
  examSoundOff: 'Овоз ўчирилган',
  examPerQTimer: 'Савол вақти',
  examCorrect: 'Тўғри',
  examWrong: 'Хато',
  examExplanation: 'Каноник изоҳ',
  examPrev: 'Олдинги',
  examNext: 'Кейинги',
  examReportError: 'Хатолик хабари',
  examFinish: 'Якунлаш',
  examFinishConfirm: 'Имтиҳонни ҳозир якунлайсизми?',
  examMapTitle: 'Саволлар харитаси',
  examFinishAndResult: 'Якунлаш ва натижа',
  examResultBadge: 'ЯКУНИЙ НАТИЖА',
  examResultTitle: 'Имтиҳон натижалари таҳлили',
  examRetryMistakes: 'Хатоларни қайта ечиш',
  examGoDashboard: 'Кабинетга ўтиш',
  examWrongReview: 'Хато жавоблар таҳлили',
  examPerfect: 'Аъло натижа! Барча жавоблар тўғри.',

  encTitle: '3D Ҳарбий Энциклопедия',
  encDesc: 'Барча 24 та фан учун фотореалистик 3D расмлар, ТТХ жадваллари, қисмлар рўйхати ва қидириладиган терминлар луғати.',
  encTab3d: '3D Маълумотнома',
  encTabGlossary: 'Терминлар луғати',
  encSearch: 'Қурол, техника ёки мавзу қидириш...',
  encGlossarySearch: 'Термин ёки қисқартма қидириш...',
  encAll: 'Барчаси',
  encDetails: 'Тўлиқ 3D & ТТХ →',
  encPartsTitle: 'Асосий қисмлар ва таркиби:',
  encFactsTitle: 'Ёдлаш керак бўлган фактлар:',
  encSource: 'Манба',
  encPracticeBtn: 'Шу мавзуда тест ечиш',
  encEmpty: 'Қидирув бўйича маълумот топилмади.',

  studyTitle: 'Ўқув воситалари ва мотивация',
  studyDesc: '3D флешкарталар (клавиатура билан), сақланганлар, хатолар дафтари, шахсий эслатмалар ва ютуқлар.',
  studyFlash: 'Флешкарталар',
  studyBookmarks: 'Сақланган',
  studyMistakes: 'Хатолар',
  studyNotes: 'Эслатмалар',
  studyAchievements: 'Унвон ва ютуқлар',
  studyFlipHint: 'Картани босинг ёки Space босинг',
  studyShuffle: 'Аралаштириш',
  studyHard: 'Қийин (1)',
  studyGood: 'Яхши (2)',
  studyEasy: 'Осон (3)',
  studyRemove: 'Ўчириш',
  studyRetryAll: 'Барча хатоларни ечиш',
  studyEdit: 'Таҳрирлаш',
  studyCancel: 'Бекор қилиш',
  studySave: 'Сақлаш',
  studyRankLabel: 'Сизнинг унвонингиз',
  studyLevel: 'Даража',
  studyStreak: 'Серия',
  studyLeaderboard: 'Натижалар даражаси',

  dashTitle: 'Шахсий кабинет ва аналитика',
  dashDesc: 'Ўзлаштириш динамикаси, бўлимлар диаграммаси ва барча 24 та фан бўйича Радар диаграмма.',
  dashPracticeWeak: 'Хатоларни машқ қилиш',
  dashReadiness: 'Тайёргарлик',
  dashGoodLevel: 'Яхши даража',
  dashNeedPractice: 'Кўпроқ машқ керак',
  dashSectionsTitle: 'Бўлимлар бўйича натижа',
  dashDynamicsChart: 'Ўзлаштириш динамикаси (%)',
  dashSectionChart: 'Бўлимлар кесимида аниқлик (%)',
  dashRadarChart: '24 та фан бўйича Радар таҳлили',
  dashWeakTitle: 'Энг кўп эътибор керак бўлган 3 бўлим',
  dashCurrentScore: 'Ҳозирги балл',
  dashPracticeBtn: 'Машқ',
  dashHistoryTitle: 'Уринишлар тарихи',
  dashHistoryEmpty: 'Ҳозирча имтиҳон уринишлари қайд этилмаган.',
  dashColDate: 'Сана',
  dashColMode: 'Режим',
  dashColResult: 'Натижа',

  adminTitle: 'Бошқарув панели (Эга)',
  adminDesc: 'Фақат botguest656@gmail.com: макс. 2 та офицер-админ, сўровларни тасдиқлаш, савол қўшиш ва аудит.',
  adminDeniedTitle: 'Кириш тақиқланган (403)',
  adminDeniedDesc: 'Ушбу бўлим фақат платформа эгаси (botguest656@gmail.com) ва тайинланган офицер-админлар учун.',
  adminTabMod: 'Модерация',
  adminTabCrud: 'Савол қўшиш',
  adminTabRoles: 'Админлар (макс. 2)',
  adminTabRequests: 'Сўровлар',
  adminTabAudit: 'Аудит & Захира',
  adminApprove: 'Тасдиқлаш',
  adminApproveAsUser: 'Хизматчи сифатида',
  adminApproveAsAdmin: 'Админ сифатида (макс. 2)',
  adminReject: 'Рад этиш',
  adminAddAdminTitle: 'Админ қўшиш (Лейтенант+)',
  adminMaxReached: 'Максимал 2 та админ лимити тўлган.',
  adminOfficerNote: 'Админ ҳуқуқи фақат кичик офицер (Лейтенант) ва ундан юқори унвондаги хизматчиларга берилади.',
  adminEmptyAdmins: 'Ҳозирча админлар қўшилмаган. Платформа эгаси кўпи билан 2 та офицер-админ тайинлаши мумкин.',
  adminRemove: 'Олиб ташлаш',
  adminExportJson: 'JSON захира',
  adminExportCsv: 'CSV экспорт',
  adminReset: 'Локал ҳолатни тозалаш',

  footerDesc: 'Муддатли ҳарбий хизматчилар тайёргарлик платформаси · 24 фан · 5 000 ноёб савол · 100×50 билет.',
  footerColPlatform: 'Платформа',
  footerColSections: 'Имтиҳон бўлимлари',
  footerColSupport: 'Алоқа ва Эга',
  footerOwnerOnly: 'Рўйхатдан ўтиш ва админ тайинлаш (макс. 2 та офицер) фақат платформа эгаси томонидан бажарилади.',
  footerCopyright: 'TS · Mr. Toxirov S.B. 2026 – Барча ҳуқуқлар ҳимояланган.',

  sections: {
    COMBAT: 'Жанговар тайёргарлик',
    SPIRITUAL: 'Маънавий-маърифий',
    LOGIC: 'Мантиқий саволлар',
    MATH: 'Математика',
    PHYSICS: 'Физика',
  },
};

const RU: FullTranslations = {
  brandSub: 'Армия Тест · TS',
  navHome: 'Главная',
  navTopics: '24 предмета',
  navTickets: 'Билеты',
  navExam: 'Экзамен',
  navEnc: 'Энциклопедия',
  navStudy: 'Обучение',
  navDash: 'Кабинет',
  navAdmin: 'Управление',
  ctaStart: 'Экзамен (100)',
  signOut: 'Выйти',
  roleLabel: 'Роль',
  roleGuest: 'Гость',
  roleUser: 'Военнослужащий',
  roleAdmin: 'Админ',
  roleOwner: 'Владелец',

  loginBadge: 'Вооружённые Силы Узбекистана · Закрытая платформа',
  loginTitle: 'Вход в QALQON',
  loginSubtitle: 'Вход выполняется строго по Email и паролю. Доступ открыт только пользователям, одобренным владельцем платформы.',
  loginEmailLabel: 'Email адрес',
  loginPasswordLabel: 'Пароль',
  loginSubmit: 'Войти',
  loginDivider: 'или запрос на регистрацию',
  loginRestrictedNote: 'Самостоятельная регистрация закрыта. Заявки рассматриваются строго владельцем (botguest656@gmail.com).',
  loginOwnerHint: 'Аккаунт владельца: botguest656@gmail.com',
  contactOwnerTitle: 'Запрос доступа у владельца',
  contactOwnerDesc: 'Укажите полные служебные данные. Роль админа (макс. 2) доступна только офицерам (Лейтенант и выше).',
  reqFullName: 'Ф.И.О. полностью',
  reqEmail: 'Email адрес',
  reqUnit: 'Воинская часть',
  reqRank: 'Воинское звание',
  reqPosition: 'Должность',
  reqType: 'Тип запроса',
  reqTypeUser: 'Военнослужащий',
  reqTypeAdmin: 'Админ (макс. 2 · Лейтенант+)',
  reqOfficerOnlyNote: 'Администратором может быть только офицер не ниже звания Лейтенант. Сержантам и солдатам роль админа не выдаётся.',
  reqMessage: 'Примечание (необязательно)',
  reqSubmit: 'Отправить заявку',
  reqSent: 'Ваша заявка отправлена владельцу платформы на рассмотрение.',
  pendingAccessTitle: 'Ожидание одобрения',
  pendingAccessDesc: 'Вы вошли в систему, но ваш аккаунт ещё не одобрен владельцем платформы.',
  ownerDirectContact: 'Владелец:',

  heroBadge: 'Вооружённые Силы Узбекистана · Подготовка к льготному экзамену',
  heroTitleStart: 'Победа в ',
  heroTitleHighlight: 'точных знаниях',
  heroTitleEnd: ' и готовности',
  heroDesc: '5 000 уникальных вопросов без повторов из 4 PDF и официальных источников, 24 предмета, 100 билетов по 50 вопросов, экзамен на 100 случайных вопросов и 3D-энциклопедия.',
  statApproved: 'Уникальных вопросов',
  statTickets: 'Билет × 50',
  statSubjects: 'Предметов',
  statPending: 'На проверке',
  statUsers: 'Участников',
  howTitle: 'Как работает платформа',
  howDesc: 'Каждый вопрос проверяет один точный факт без дубликатов.',
  step1Label: '24 предмета', step1Title: 'По разделам', step1Desc: '19 боевых дисциплин, ТТХ оружия, Духовная, Логика, Математика и Физика.',
  step2Label: '3D Энциклопедия', step2Title: 'Визуальная база', step2Desc: '10 уникальных фотореалистичных 3D-рендеров, таблицы ТТХ и словарь из 150+ терминов с источниками.',
  step3Label: '100 билетов', step3Title: '50 или 2×25', step3Desc: 'Последовательные билеты по 50 вопросов с разбивкой 1×50 или 2×25.',
  step4Label: 'Экзамен 100', step4Title: 'Таймер и радар', step4Desc: '100 случайных вопросов, 3 часа (180 мин), макс. 110 баллов, опциональный таймер на вопрос и радар.',
  dailyBadge: 'Быстрая тренировка · 10 вопросов',
  dailyTitle: 'Короткая разминка дня',
  dailyDesc: 'Решите 10 случайных вопросов из 5 разделов и получите +50 XP.',
  dailyStart: 'Ежедневные 10',
  dailyTicketsBtn: 'Открыть 100 билетов',
  formatsTitle: 'Структура билетов и экзамена',
  formatsDesc: 'В каждом билете на 50 вопросов: Боевая (20), Духовная (10), Логика (10), Математика (5), Физика (5).',
  fmt100Sub: 'Официальный симулятор · 100 вопросов', fmt100Title: 'Экзамен 100', fmt100Desc: '3 часа (180 мин), макс. 110 баллов · опциональный таймер на вопрос',
  fmt50Sub: 'Полный билет · 50 минут', fmt50Title: '1 × 50 вопросов', fmt50Desc: '20 боевая · 10 духовная · 10 логика · 5 математика · 5 физика',
  fmt25Sub: 'Две части · 2 × 25 минут', fmt25Title: '2 × 25 вопросов', fmt25Desc: 'Удобная разбивка каждого билета (1–25 и 26–50)',
  openFormat: 'Открыть раздел',
  start25: 'Начать Билет №1',
  subjectsShowcaseTitle: 'Программа из 24 предметов',
  subjectsShowcaseDesc: 'Боевая подготовка (19) + ТТХ вооружения + Духовная + Логика + Математика + Физика.',
  viewAllSubjects: 'Все 24 предмета',
  tipsTitle: 'Советы по подготовке',
  tipsDesc: 'Три проверенных привычки для результата 90%+.',
  faqTitle: 'Частые вопросы',
  partnersTitle: 'Партнёры и открытые источники',
  partnersDesc: 'Собрано на основе PF-23 (2025), PQ-134 (2026), уставов и 4 PDF-сборников.',

  topicsTitle: '24 предмета и раздела',
  topicsDesc: 'Справка и уникальные тесты по каждому предмету.',
  topicsSearch: 'Поиск предмета...',
  topicsEmpty: 'Предметы не найдены.',
  topicsMastery: 'Освоение',
  topicsQuestions: 'вопр.',
  topicsStartBtn: 'Начать тест',
  topicsAllFilter: 'Все (24)',
  topicsInfoBtn: 'Справка',

  ticketsTitle: '100 билетов (по 50 вопросов)',
  ticketsDesc: '5 000 уникальных вопросов распределены по 100 билетам без пересечений. Решайте как 1×50 или 2×25.',
  ticketsSearch: 'Билет № (1–100)...',
  ticketsBlueprintTitle: 'Распределение (на билет из 50 вопросов)',
  ticketsSplit50: 'Полный (1 × 50)',
  ticketsSplit25: 'По 25 (2 × 25)',
  ticketsStartFull: 'Все 50',
  ticketsPart: 'Часть',
  ticketsPrint: 'PDF / Печать',
  ticketsPrintReady: 'С ответами · Готово к печати',
  ticketsPrintBtn: 'Печать / PDF',
  ticketsClose: 'Закрыть',
  ticketsBaseLabel: 'уникальных вопросов',

  examModeInstant: 'Режим: Сразу ответ',
  examModeReal: 'Режим: Экзамен',
  examNewExam: 'Новые 100 (случайно)',
  examQuestionLabel: 'Вопрос',
  examFlag: 'Отметить',
  examFlagged: 'Отмечен',
  examBookmark: 'Сохранить',
  examBookmarked: 'Сохранён',
  examNote: 'Заметка',
  examSoundOn: 'Звук включён',
  examSoundOff: 'Звук выключен',
  examPerQTimer: 'На вопрос',
  examCorrect: 'Верно',
  examWrong: 'Ошибка',
  examExplanation: 'Каноническое пояснение',
  examPrev: 'Назад',
  examNext: 'Далее',
  examReportError: 'Сообщить об ошибке',
  examFinish: 'Завершить',
  examFinishConfirm: 'Завершить экзамен сейчас?',
  examMapTitle: 'Карта вопросов',
  examFinishAndResult: 'Завершить и результат',
  examResultBadge: 'ИТОГОВЫЙ РЕЗУЛЬТАТ',
  examResultTitle: 'Разбор результатов экзамена',
  examRetryMistakes: 'Повторить ошибки',
  examGoDashboard: 'В кабинет',
  examWrongReview: 'Разбор ошибок',
  examPerfect: 'Отлично! Без единой ошибки.',

  encTitle: '3D Военная Энциклопедия',
  encDesc: 'Фотореалистичные 3D-иллюстрации по 24 предметам, таблицы ТТХ и словарь терминов.',
  encTab3d: '3D Справочник',
  encTabGlossary: 'Словарь терминов',
  encSearch: 'Поиск оружия или темы...',
  encGlossarySearch: 'Поиск термина или аббревиатуры...',
  encAll: 'Все',
  encDetails: 'Полный 3D & ТТХ →',
  encPartsTitle: 'Основные части:',
  encFactsTitle: 'Ключевые факты:',
  encSource: 'Источник',
  encPracticeBtn: 'Решить тест по теме',
  encEmpty: 'Ничего не найдено.',

  studyTitle: 'Обучение и мотивация',
  studyDesc: '3D флеш-карты (Space/1/2/3), закладки, ошибки, заметки и достижения.',
  studyFlash: 'Флеш-карты',
  studyBookmarks: 'Сохранённые',
  studyMistakes: 'Ошибки',
  studyNotes: 'Заметки',
  studyAchievements: 'Звания и достижения',
  studyFlipHint: 'Нажмите или пробел (Space)',
  studyShuffle: 'Перемешать',
  studyHard: 'Трудно (1)',
  studyGood: 'Нормально (2)',
  studyEasy: 'Легко (3)',
  studyRemove: 'Удалить',
  studyRetryAll: 'Повторить все ошибки',
  studyEdit: 'Изменить',
  studyCancel: 'Отмена',
  studySave: 'Сохранить',
  studyRankLabel: 'Ваше звание',
  studyLevel: 'Уровень',
  studyStreak: 'Серия',
  studyLeaderboard: 'Рейтинг результатов',

  dashTitle: 'Личный кабинет и аналитика',
  dashDesc: 'Динамика освоения, столбчатая диаграмма разделов и радар по всем 24 предметам.',
  dashPracticeWeak: 'Тренировать ошибки',
  dashReadiness: 'Готовность',
  dashGoodLevel: 'Хороший уровень',
  dashNeedPractice: 'Нужна практика',
  dashSectionsTitle: 'Результаты по разделам',
  dashDynamicsChart: 'Динамика освоения (%)',
  dashSectionChart: 'Точность по разделам (%)',
  dashRadarChart: 'Радар по 24 предметам',
  dashWeakTitle: '3 раздела для приоритета',
  dashCurrentScore: 'Текущий балл',
  dashPracticeBtn: 'Тренировка',
  dashHistoryTitle: 'История попыток',
  dashHistoryEmpty: 'Попыток пока нет.',
  dashColDate: 'Дата',
  dashColMode: 'Режим',
  dashColResult: 'Результат',

  adminTitle: 'Панель управления (Владелец)',
  adminDesc: 'Только botguest656@gmail.com: макс. 2 офицера-админа, одобрение заявок, добавление вопросов и аудит.',
  adminDeniedTitle: 'Доступ запрещён (403)',
  adminDeniedDesc: 'Панель доступна только владельцу (botguest656@gmail.com) и назначенным офицерам-админам.',
  adminTabMod: 'Модерация',
  adminTabCrud: 'Добавить вопрос',
  adminTabRoles: 'Админы (макс. 2)',
  adminTabRequests: 'Заявки',
  adminTabAudit: 'Аудит & Бэкап',
  adminApprove: 'Одобрить',
  adminApproveAsUser: 'Как военнослужащего',
  adminApproveAsAdmin: 'Как админа (макс. 2)',
  adminReject: 'Отклонить',
  adminAddAdminTitle: 'Добавить админа (Лейтенант+)',
  adminMaxReached: 'Достигнут лимит в 2 администратора.',
  adminOfficerNote: 'Права админа выдаются только младшим офицерам (Лейтенант) и выше.',
  adminEmptyAdmins: 'Администраторы не добавлены. Владелец может назначить до 2 офицеров.',
  adminRemove: 'Удалить',
  adminExportJson: 'Скачать JSON',
  adminExportCsv: 'Скачать CSV',
  adminReset: 'Сбросить локальные данные',

  footerDesc: 'Платформа подготовки военнослужащих · 24 предмета · 5 000 уникальных вопросов · 100×50 билетов.',
  footerColPlatform: 'Платформа',
  footerColSections: 'Разделы экзамена',
  footerColSupport: 'Контакты и владелец',
  footerOwnerOnly: 'Регистрация и назначение админов (макс. 2 офицера) выполняются строго владельцем.',
  footerCopyright: 'TS · Mr. Toxirov S.B. 2026 – Все права защищены.',

  sections: {
    COMBAT: 'Боевая подготовка',
    SPIRITUAL: 'Духовно-просветительская',
    LOGIC: 'Логика',
    MATH: 'Математика',
    PHYSICS: 'Физика',
  },
};

const EN: FullTranslations = {
  brandSub: 'Armiya Test · TS',
  navHome: 'Home',
  navTopics: '24 Subjects',
  navTickets: 'Tickets',
  navExam: 'Exam',
  navEnc: 'Encyclopedia',
  navStudy: 'Study Tools',
  navDash: 'Dashboard',
  navAdmin: 'Admin',
  ctaStart: 'Exam (100)',
  signOut: 'Sign Out',
  roleLabel: 'Role Preview',
  roleGuest: 'Guest',
  roleUser: 'Serviceman',
  roleAdmin: 'Admin',
  roleOwner: 'Owner (Full)',

  loginBadge: 'Uzbekistan Armed Forces · Restricted Prep Platform',
  loginTitle: 'Sign in to QALQON',
  loginSubtitle: 'Sign in with Email and Password only. Access is limited to accounts approved by the platform owner.',
  loginEmailLabel: 'Email address',
  loginPasswordLabel: 'Password',
  loginSubmit: 'Sign In',
  loginDivider: 'or request access',
  loginRestrictedNote: 'Self-registration is restricted. Approvals happen strictly inside the owner dashboard (botguest656@gmail.com).',
  loginOwnerHint: 'Owner account: botguest656@gmail.com',
  contactOwnerTitle: 'Request platform access',
  contactOwnerDesc: 'Submit your full service record. Admin requests (max 2) are restricted to junior officers (Lieutenant) and higher.',
  reqFullName: 'Full name',
  reqEmail: 'Email address',
  reqUnit: 'Military unit',
  reqRank: 'Military rank',
  reqPosition: 'Position',
  reqType: 'Request type',
  reqTypeUser: 'Serviceman (Standard)',
  reqTypeAdmin: 'Admin (max 2 · Lieutenant+)',
  reqOfficerOnlyNote: 'Admin eligibility requires Lieutenant rank or higher. Enlisted and NCO ranks cannot request Admin.',
  reqMessage: 'Short note (optional)',
  reqSubmit: 'Submit request',
  reqSent: 'Your request has been sent to the platform owner for approval.',
  pendingAccessTitle: 'Access approval pending',
  pendingAccessDesc: 'You signed in successfully, but your account has not yet been approved by the owner.',
  ownerDirectContact: 'Owner contact:',

  heroBadge: 'Uzbekistan Armed Forces · Benefit Exam Preparation',
  heroTitleStart: 'Victory lies in ',
  heroTitleHighlight: 'precise knowledge',
  heroTitleEnd: ' & readiness',
  heroDesc: '5,000 strictly unique questions merged from 4 PDFs and official manuals, 24 subjects, 100×50 tickets, 100-question shuffled exam simulator, and 3D military encyclopedia.',
  statApproved: 'Unique Questions',
  statTickets: 'Tickets × 50 Qs',
  statSubjects: 'Subjects',
  statPending: 'Pending Review',
  statUsers: 'Active Users',
  howTitle: 'How the platform works',
  howDesc: 'Every single question tests one exact fact with zero duplicates across all 5,000 items.',
  step1Label: '24 Subjects', step1Title: 'Learn by topic', step1Desc: '19 combat subjects, Weapon TTX, Civic-Spiritual, Logic, Math, and Physics.',
  step2Label: '3D Encyclopedia', step2Title: 'Photorealistic 3D', step2Desc: '10 unique photorealistic 3D studio renders, TTX specs, and 150+ sourced glossary terms.',
  step3Label: '100 Tickets', step3Title: '50 or 2×25', step3Desc: 'Sequential 50-question tickets ready to take full or in two 25-question halves.',
  step4Label: 'Exam 100', step4Title: 'Timer & Radar', step4Desc: '100 shuffled questions, 3 hours (180 min), max 110 points, optional per-question timer, and 24-subject radar.',
  dailyBadge: 'Quick Drill · 10 Questions',
  dailyTitle: 'Today’s quick drill',
  dailyDesc: 'Keep your streak alive with 10 random questions across 5 sections (+50 XP).',
  dailyStart: 'Start Daily 10',
  dailyTicketsBtn: 'Browse 100 Tickets',
  formatsTitle: 'Ticket & Exam Blueprints',
  formatsDesc: 'Each 50-question ticket contains: Combat (20), Spiritual (10), Logic (10), Math (5), Physics (5).',
  fmt100Sub: 'Official Simulator · 100 Qs', fmt100Title: 'Exam 100', fmt100Desc: '3 hours (180 min), max 110 pts · optional per-question timer',
  fmt50Sub: 'Full ticket · 50 min', fmt50Title: '1 × 50 Questions', fmt50Desc: '20 combat · 10 spiritual · 10 logic · 5 math · 5 physics',
  fmt25Sub: 'Split in half · 2 × 25 min', fmt25Title: '2 × 25 Questions', fmt25Desc: 'Take Part 1 (1–25) or Part 2 (26–50) at your own pace',
  openFormat: 'Open Format',
  start25: 'Start Ticket 1',
  subjectsShowcaseTitle: '24-Subject Curriculum',
  subjectsShowcaseDesc: 'Combat Training (19) + Weapon TTX + Civic-Spiritual + Logic + Math + Physics.',
  viewAllSubjects: 'Explore All 24 Subjects',
  tipsTitle: 'Benefit Exam Preparation Tips',
  tipsDesc: 'Three proven habits for scoring above 90%.',
  faqTitle: 'Frequently Asked Questions',
  partnersTitle: 'Partners & Open Sources',
  partnersDesc: 'Compiled from PF-23 (2025), PQ-134 (2026), open regulations, and 4 attached PDFs.',

  topicsTitle: '24 Subjects & Study Sections',
  topicsDesc: 'Every subject includes summary facts and strictly unique single-fact questions.',
  topicsSearch: 'Search subject...',
  topicsEmpty: 'No matching subjects found.',
  topicsMastery: 'Mastery',
  topicsQuestions: 'Qs',
  topicsStartBtn: 'Start Practice',
  topicsAllFilter: 'All (24)',
  topicsInfoBtn: 'Summary & Facts',

  ticketsTitle: '100 Tickets (50 Qs each)',
  ticketsDesc: 'All 5,000 unique questions partitioned sequentially across 100 tickets. Take full (1×50) or split (2×25).',
  ticketsSearch: 'Ticket # (1–100)...',
  ticketsBlueprintTitle: 'Allocation per 50-question ticket',
  ticketsSplit50: 'Full (1 × 50)',
  ticketsSplit25: 'Split (2 × 25)',
  ticketsStartFull: 'Full 50',
  ticketsPart: 'Part',
  ticketsPrint: 'PDF / Print',
  ticketsPrintReady: 'With canonical answers · Ready to print',
  ticketsPrintBtn: 'Print / Save PDF',
  ticketsClose: 'Close',
  ticketsBaseLabel: 'unique approved questions',

  examModeInstant: 'Mode: Instant Feedback',
  examModeReal: 'Mode: Real Exam',
  examNewExam: 'New 100 Shuffled',
  examQuestionLabel: 'Question',
  examFlag: 'Flag',
  examFlagged: 'Flagged',
  examBookmark: 'Save',
  examBookmarked: 'Saved',
  examNote: 'Note',
  examSoundOn: 'Sound On',
  examSoundOff: 'Muted',
  examPerQTimer: 'Question timer',
  examCorrect: 'Correct',
  examWrong: 'Wrong',
  examExplanation: 'Canonical Explanation',
  examPrev: 'Previous',
  examNext: 'Next',
  examReportError: 'Report Issue',
  examFinish: 'Finish Test',
  examFinishConfirm: 'Finish the exam now?',
  examMapTitle: 'Question Map',
  examFinishAndResult: 'Finish & Results',
  examResultBadge: 'FINAL RESULT',
  examResultTitle: 'Exam Result Breakdown',
  examRetryMistakes: 'Retry Mistakes',
  examGoDashboard: 'Go to Dashboard',
  examWrongReview: 'Review Incorrect Answers',
  examPerfect: 'Perfect score! Zero mistakes.',

  encTitle: '3D Military Encyclopedia',
  encDesc: 'Photorealistic 3D renders, TTX specs, parts breakdowns, and searchable glossary covering all 24 subjects.',
  encTab3d: '3D Reference',
  encTabGlossary: 'Glossary',
  encSearch: 'Search weapon or topic...',
  encGlossarySearch: 'Search term or abbreviation...',
  encAll: 'All',
  encDetails: 'Full 3D & TTX →',
  encPartsTitle: 'Key Components:',
  encFactsTitle: 'Key facts to memorize:',
  encSource: 'Source',
  encPracticeBtn: 'Practice this topic',
  encEmpty: 'No entries match your filter.',

  studyTitle: 'Study Tools & Motivation',
  studyDesc: '3D flashcards (Space/1/2/3), bookmarks, notes, mistakes notebook, and rank progression.',
  studyFlash: 'Flashcards',
  studyBookmarks: 'Saved',
  studyMistakes: 'Mistakes',
  studyNotes: 'Notes',
  studyAchievements: 'Ranks & Badges',
  studyFlipHint: 'Click card or press Space',
  studyShuffle: 'Shuffle',
  studyHard: 'Hard (1)',
  studyGood: 'Good (2)',
  studyEasy: 'Easy (3)',
  studyRemove: 'Remove',
  studyRetryAll: 'Retry all mistakes',
  studyEdit: 'Edit',
  studyCancel: 'Cancel',
  studySave: 'Save',
  studyRankLabel: 'Your Rank',
  studyLevel: 'Level',
  studyStreak: 'Streak',
  studyLeaderboard: 'Progress Tier',

  dashTitle: 'Personal Dashboard & Analytics',
  dashDesc: 'Mastery dynamics, section bar chart, and interactive 24-subject RadarChart.',
  dashPracticeWeak: 'Practice Weak Topics',
  dashReadiness: 'Readiness',
  dashGoodLevel: 'Good Level',
  dashNeedPractice: 'Needs Practice',
  dashSectionsTitle: 'Section Results',
  dashDynamicsChart: 'Mastery Dynamics (%)',
  dashSectionChart: 'Accuracy by Section (%)',
  dashRadarChart: '24-Subject Mastery Radar',
  dashWeakTitle: 'Top 3 Topics to Focus Next',
  dashCurrentScore: 'Current score',
  dashPracticeBtn: 'Practice',
  dashHistoryTitle: 'Attempt History',
  dashHistoryEmpty: 'No exam attempts recorded yet.',
  dashColDate: 'Date',
  dashColMode: 'Mode',
  dashColResult: 'Result',

  adminTitle: 'Admin Control Panel (Owner)',
  adminDesc: 'Strictly botguest656@gmail.com: max 2 officer Admins, access approvals, CRUD questions, and audit logs.',
  adminDeniedTitle: 'Access Denied (403)',
  adminDeniedDesc: 'Restricted to the platform owner (botguest656@gmail.com) and assigned officer Admins.',
  adminTabMod: 'Moderation',
  adminTabCrud: 'Add Question',
  adminTabRoles: 'Admins (max 2)',
  adminTabRequests: 'Requests',
  adminTabAudit: 'Audit & Backup',
  adminApprove: 'Approve',
  adminApproveAsUser: 'Approve as User',
  adminApproveAsAdmin: 'Approve as Admin (max 2)',
  adminReject: 'Reject',
  adminAddAdminTitle: 'Add Admin (Lieutenant+)',
  adminMaxReached: 'Maximum limit of 2 Admins reached.',
  adminOfficerNote: 'Admin access requires junior officer rank (Lieutenant) or higher.',
  adminEmptyAdmins: 'No admins added yet. The owner can assign up to 2 officer Admins.',
  adminRemove: 'Remove',
  adminExportJson: 'Export JSON',
  adminExportCsv: 'Export CSV',
  adminReset: 'Reset Local Data',

  footerDesc: 'Servicemen preparation platform · 24 subjects · 5,000 unique questions · 100×50 tickets.',
  footerColPlatform: 'Platform',
  footerColSections: 'Exam Sections',
  footerColSupport: 'Contact & Owner',
  footerOwnerOnly: 'Registration and admin management (max 2 officers) are strictly handled by the owner.',
  footerCopyright: 'TS · Mr. Toxirov S.B. 2026 – All rights reserved.',

  sections: {
    COMBAT: 'Combat Training',
    SPIRITUAL: 'Spiritual & Civic',
    LOGIC: 'Logical Reasoning',
    MATH: 'Mathematics',
    PHYSICS: 'Physics',
  },
};

const PROTECTED_TOKEN_RE =
  /(https?:\/\/[^\s)]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|\b(?:nullname385|admin0127|botguest656@gmail\.com)\b)/gi;

export function toNewUzbekAlphabet(input: string): string {
  if (!input) return input;
  const saved: string[] = [];
  let out = input.replace(PROTECTED_TOKEN_RE, (m) => {
    const idx = saved.length;
    saved.push(m);
    return `\uE000${idx}\uE001`;
  });

  // Protect common English UI/tech tokens that shouldn't get sh/ch replaced
  const enKeep: [RegExp, string][] = [
    [/\bflashcard(s?)\b/gi, 'flashcard$1'],
    [/\bdashboard\b/gi, 'dashboard'],
    [/\bcheckbox\b/gi, 'checkbox'],
    [/\bsearch\b/gi, 'search'],
    [/\bemail\b/gi, 'email'],
  ];
  for (const [re] of enKeep) {
    out = out.replace(re, (m) => {
      const idx = saved.length;
      saved.push(m);
      return `\uE000${idx}\uE001`;
    });
  }

  // Strict New Uzbek Latin: oʻ/gʻ (U+02BB), tutuq belgisi ʼ (U+02BC), sh, ch, ng.
  // Also normalize any legacy Turkish letters (ş, ç, ö, ğ, ı, İ) if encountered.
  out = out
    .replace(/İ/g, 'I')
    .replace(/ı/g, 'i')
    .replace(/Ö/g, 'O\u02BB')
    .replace(/ö/g, 'o\u02BB')
    .replace(/Ō/g, 'O\u02BB')
    .replace(/ō/g, 'o\u02BB')
    .replace(/Ğ/g, 'G\u02BB')
    .replace(/ğ/g, 'g\u02BB')
    .replace(/Ş(?=[A-Z\u02BB\u02BC])/g, 'SH')
    .replace(/Ş/g, 'Sh')
    .replace(/ş/g, 'sh')
    .replace(/Ç(?=[A-Z\u02BB\u02BC])/g, 'CH')
    .replace(/Ç/g, 'Ch')
    .replace(/ç/g, 'ch')
    .replace(/O['’‘ʻʼ`]/g, 'O\u02BB')
    .replace(/o['’‘ʻʼ`]/g, 'o\u02BB')
    .replace(/G['’‘ʻʼ`]/g, 'G\u02BB')
    .replace(/g['’‘ʻʼ`]/g, 'g\u02BB')
    .replace(/([A-Za-z])['’‘`]([A-Za-z])/g, '$1\u02BC$2');

  return out.replace(/\uE000(\d+)\uE001/g, (_m, idx) => saved[Number(idx)] ?? '');
}

/**
 * Cross-alphabet search normalizer: sh=ş, ch=ç, o'=ö=ō, g'=ğ, ignores apostrophe variants.
 * Enables old-spelling queries to find new-spelling content and vice versa.
 */
export function normalizeUzSearch(input: string): string {
  if (!input) return '';
  return input
    .toLowerCase()
    .replace(/[’‘ʻʼ`]/g, "'")
    .replace(/o'/g, 'o')
    .replace(/[öō]/g, 'o')
    .replace(/g'/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/sh/g, 's')
    .replace(/ş/g, 's')
    .replace(/ch/g, 'c')
    .replace(/ç/g, 'c')
    .replace(/'/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function convertTranslationsToNewUzbek<T>(value: T): T {
  if (typeof value === 'string') {
    return toNewUzbekAlphabet(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => convertTranslationsToNewUzbek(item)) as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = convertTranslationsToNewUzbek(v);
    }
    return out as T;
  }
  return value;
}

const UZ_LATN_NEW: FullTranslations = convertTranslationsToNewUzbek(UZ_LATN);

export const TRANSLATIONS: Record<LangCode, FullTranslations> = {
  'uz-latn': UZ_LATN_NEW,
  'uz-cyrl': UZ_CYRL,
  ru: RU,
  en: EN,
};

const CYRL_DIGRAPHS: [RegExp, string][] = [
  [/Sh/g, 'Ш'], [/sh/g, 'ш'], [/SH/g, 'Ш'],
  [/Ch/g, 'Ч'], [/ch/g, 'ч'], [/CH/g, 'Ч'],
  [/O['’‘ʼ`]/g, 'Ў'], [/o['’‘ʼ`]/g, 'ў'],
  [/G['’‘ʼ`]/g, 'Ғ'], [/g['’‘ʼ`]/g, 'ғ'],
  [/Yo/g, 'Ё'], [/yo/g, 'ё'],
  [/Yu/g, 'Ю'], [/yu/g, 'ю'],
  [/Ya/g, 'Я'], [/ya/g, 'я'],
  [/Ye/g, 'Е'], [/ye/g, 'е'],
];

const CYRL_MAP: Record<string, string> = {
  A: 'А', a: 'а', B: 'Б', b: 'б', D: 'Д', d: 'д', E: 'Э', e: 'э',
  F: 'Ф', f: 'ф', G: 'Г', g: 'г', Ğ: 'Ғ', ğ: 'ғ', H: 'Ҳ', h: 'ҳ',
  I: 'И', i: 'и', J: 'Ж', j: 'ж', K: 'К', k: 'к', L: 'Л', l: 'л',
  M: 'М', m: 'м', N: 'Н', n: 'н', O: 'О', o: 'о', Ö: 'Ў', ö: 'ў',
  Ō: 'Ў', ō: 'ў',
  P: 'П', p: 'п', Q: 'Қ', q: 'қ', R: 'Р', r: 'р', S: 'С', s: 'с',
  Ş: 'Ш', ş: 'ш', T: 'Т', t: 'т', U: 'У', u: 'у', V: 'В', v: 'в',
  X: 'Х', x: 'х', Y: 'Й', y: 'й', Z: 'З', z: 'з', Ç: 'Ч', ç: 'ч',
  C: 'Ц', c: 'ц', ʼ: 'ъ', '’': 'ъ',
};

export function toUzCyrl(input: string): string {
  let out = input;
  for (const [re, rep] of CYRL_DIGRAPHS) {
    out = out.replace(re, rep);
  }
  let res = '';
  for (let i = 0; i < out.length; i++) {
    const ch = out[i];
    res += CYRL_MAP[ch] ?? ch;
  }
  return res;
}

const DYNAMIC_PHRASES_RU: [RegExp, string][] = [
  [/kalibri necha mm\?/gi, 'калибр (мм)?'],
  [/kalibri qancha\?/gi, 'калибр?'],
  [/o[ʻ'‘’]qdon sig[ʻ'‘’]imi nechta\?/gi, 'ёмкость магазина?'],
  [/mo[ʻ'‘’]ljalga olish uzoqligi necha m\?/gi, 'прицельная дальность (м)?'],
  [/samarali otish uzoqligi necha m\?/gi, 'эффективная дальность (м)?'],
  [/massasi qancha\?/gi, 'масса?'],
  [/boshlang[ʻ'‘’]ich o[ʻ'‘’]q tezligi necha m\/s\?/gi, 'начальная скорость пули (м/с)?'],
  [/necha m\?/gi, 'сколько метров?'],
  [/nechta\?/gi, 'сколько?'],
  [/qancha\?/gi, 'сколько?'],
  [/qaysi yilda\?/gi, 'в каком году?'],
  [/qaysi moddada\?/gi, 'в какой статье?'],
  [/Tenglamani yeching:/gi, 'Решите уравнение:'],
  [/Sonlar qatoridagi keyingi sonni toping:/gi, 'Найдите следующее число ряда:'],
  [/ta patron/gi, 'патронов'],
  [/daqiqa/gi, 'мин'],
  [/soat/gi, 'ч'],
  [/soniya/gi, 'сек'],
  [/nafar/gi, 'чел.'],
  [/Otish tayyorgarligi/gi, 'Огневая подготовка'],
  [/Taktik tayyorgarlik/gi, 'Тактическая подготовка'],
  [/Saf tayyorgarligi/gi, 'Строевая подготовка'],
  [/Harbiy nizomlar va huquq/gi, 'Воинские уставы и право'],
  [/Harbiy topografiya/gi, 'Военная топография'],
  [/Harbiy tibbiyot/gi, 'Военная медицина'],
  [/Muhandislik tayyorgarligi/gi, 'Инженерная подготовка'],
  [/Aloqa tayyorgarligi/gi, 'Подготовка связи'],
  [/Harbiy texnika va transport/gi, 'Военная техника и транспорт'],
  [/Jismoniy tayyorgarlik/gi, 'Физическая подготовка'],
  [/Razvedka tayyorgarligi/gi, 'Разведывательная подготовка'],
  [/Havo hujumidan mudofaa/gi, 'ПВО (Противовоздушная оборона)'],
  [/Artilleriya asoslari/gi, 'Основы артиллерии'],
  [/Tog[ʻʼ'‘’] va desant tayyorgarligi/gi, 'Горная и десантная подготовка'],
  [/Qorovul va ichki xizmat/gi, 'Караульная и внутренняя служба'],
  [/Logistika va ta[ʼ'‘’]minot/gi, 'Логистика и тыловое обеспечение'],
  [/Xavfsizlik qoidalari/gi, 'Техника безопасности'],
  [/Harbiy rahbarlik va intizom/gi, 'Военное руководство и дисциплина'],
  [/Qurol-yarog[ʻʼ'‘’] TTX/gi, 'ТТХ вооружения'],
  [/Ma[ʼ'‘’]naviy-ma[ʼ'‘’]rifiy tayyorgarlik/gi, 'Духовно-просветительская подготовка'],
  [/Mantiqiy savollar/gi, 'Логические задачи'],
  [/Matematika/gi, 'Математика'],
  [/Fizika/gi, 'Физика'],
  [/OQQH/gi, 'РХБЗ'],
];

const DYNAMIC_PHRASES_EN: [RegExp, string][] = [
  [/kalibri necha mm\?/gi, 'caliber (mm)?'],
  [/kalibri qancha\?/gi, 'caliber?'],
  [/o[ʻ'‘’]qdon sig[ʻ'‘’]imi nechta\?/gi, 'magazine capacity?'],
  [/mo[ʻ'‘’]ljalga olish uzoqligi necha m\?/gi, 'sighting range (m)?'],
  [/samarali otish uzoqligi necha m\?/gi, 'effective range (m)?'],
  [/massasi qancha\?/gi, 'mass/weight?'],
  [/boshlang[ʻ'‘’]ich o[ʻ'‘’]q tezligi necha m\/s\?/gi, 'muzzle velocity (m/s)?'],
  [/necha m\?/gi, 'how many meters?'],
  [/nechta\?/gi, 'how many?'],
  [/qancha\?/gi, 'how much?'],
  [/qaysi yilda\?/gi, 'in which year?'],
  [/Tenglamani yeching:/gi, 'Solve the equation:'],
  [/Sonlar qatoridagi keyingi sonni toping:/gi, 'Find the next number in sequence:'],
  [/ta patron/gi, 'rounds'],
  [/daqiqa/gi, 'min'],
  [/soat/gi, 'hr'],
  [/soniya/gi, 'sec'],
  [/nafar/gi, 'personnel'],
  [/Otish tayyorgarligi/gi, 'Marksmanship Training'],
  [/Taktik tayyorgarlik/gi, 'Tactical Training'],
  [/Saf tayyorgarligi/gi, 'Drill & Formations'],
  [/Harbiy nizomlar va huquq/gi, 'Military Regulations & Law'],
  [/Harbiy topografiya/gi, 'Military Topography'],
  [/Harbiy tibbiyot/gi, 'Combat Medicine'],
  [/Muhandislik tayyorgarligi/gi, 'Field Engineering'],
  [/Aloqa tayyorgarligi/gi, 'Signal & Communications'],
  [/Harbiy texnika va transport/gi, 'Military Vehicles & Transport'],
  [/Jismoniy tayyorgarlik/gi, 'Physical Readiness'],
  [/Razvedka tayyorgarligi/gi, 'Reconnaissance'],
  [/Havo hujumidan mudofaa/gi, 'Air Defense'],
  [/Artilleriya asoslari/gi, 'Artillery Basics'],
  [/Tog[ʻʼ'‘’] va desant tayyorgarligi/gi, 'Mountain & Airborne Ops'],
  [/Qorovul va ichki xizmat/gi, 'Guard & Garrison Duty'],
  [/Logistika va ta[ʼ'‘’]minot/gi, 'Logistics & Supply'],
  [/Xavfsizlik qoidalari/gi, 'Safety Protocols'],
  [/Harbiy rahbarlik va intizom/gi, 'Leadership & Discipline'],
  [/Qurol-yarog[ʻʼ'‘’] TTX/gi, 'Weapon Specifications (TTX)'],
  [/Ma[ʼ'‘’]naviy-ma[ʼ'‘’]rifiy tayyorgarlik/gi, 'Civic & Spiritual Education'],
  [/Mantiqiy savollar/gi, 'Logical Reasoning'],
  [/Matematika/gi, 'Mathematics'],
  [/Fizika/gi, 'Physics'],
  [/OQQH/gi, 'CBRN Defense'],
];

export function localizeText(text: string, lang: LangCode): string {
  if (!text) return text;
  if (lang === 'uz-latn') return toNewUzbekAlphabet(text);
  if (lang === 'uz-cyrl') return toUzCyrl(text);
  const rules = lang === 'ru' ? DYNAMIC_PHRASES_RU : DYNAMIC_PHRASES_EN;
  let out = text;
  for (const [re, rep] of rules) {
    out = out.replace(re, rep);
  }
  return out;
}
