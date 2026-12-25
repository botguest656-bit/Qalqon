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

  // Login Gate
  loginBadge: string;
  loginTitle: string;
  loginSubtitle: string;
  loginWithGoogle: string;
  loginWithFacebook: string;
  loginWithMicrosoft: string;
  loginDivider: string;
  loginRestrictedNote: string;
  contactOwnerTitle: string;
  contactOwnerDesc: string;
  reqFullName: string;
  reqEmail: string;
  reqUnit: string;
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

  // Tickets
  ticketsTitle: string;
  ticketsDesc: string;
  ticketsSearch: string;
  ticketsBlueprintTitle: string;
  ticketsSplit100: string;
  ticketsSplit50: string;
  ticketsSplit25: string;
  ticketsStartFull: string;
  ticketsPart: string;
  ticketsPrint: string;
  ticketsPrintReady: string;
  ticketsPrintBtn: string;
  ticketsClose: string;
  ticketsBaseLabel: string;

  // Exam
  examModeInstant: string;
  examModeReal: string;
  examNewDemo: string;
  examQuestionLabel: string;
  examFlag: string;
  examFlagged: string;
  examBookmark: string;
  examBookmarked: string;
  examNote: string;
  examListen: string;
  examStopListen: string;
  examVoiceAnswer: string;
  examListening: string;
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
  examPassed: string;
  examContinue: string;
  examPassedTitle: string;
  examContinueTitle: string;
  examRetryMistakes: string;
  examGoDashboard: string;
  examWrongReview: string;
  examPerfect: string;

  // Encyclopedia
  encTitle: string;
  encDesc: string;
  encSearch: string;
  encAll: string;
  encDetails: string;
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
  dashWeakTitle: string;
  dashCurrentScore: string;
  dashPracticeBtn: string;
  dashHistoryTitle: string;
  dashHistoryEmpty: string;
  dashColDate: string;
  dashColMode: string;
  dashColResult: string;

  // Admin
  adminTitle: string;
  adminDesc: string;
  adminDeniedTitle: string;
  adminDeniedDesc: string;
  adminTabMod: string;
  adminTabCrud: string;
  adminTabRoles: string;
  adminTabRequests: string;
  adminTabAudit: string;
  adminTabReconcile: string;
  adminApprove: string;
  adminReject: string;
  adminAddAdminTitle: string;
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

  // Sections
  sections: Record<SectionKey, string>;
}

const UZ_LATN: FullTranslations = {
  brandSub: 'Armiya Test · TS',
  navHome: 'Boş sahifa',
  navTopics: '24 ta fan',
  navTickets: 'Biletlar',
  navExam: 'Imtihon',
  navEnc: 'Ensiklopediya',
  navStudy: 'Öquv vositalari',
  navDash: 'Kabinet',
  navAdmin: 'Boşqaruv',
  ctaStart: 'Testni boşlaş',
  signOut: 'Çiqiş',
  roleLabel: 'Rol körinişi',
  roleGuest: 'Mehmon (10 savol)',
  roleUser: 'Xizmatçi (Oddiy)',
  roleAdmin: 'Admin',
  roleOwner: 'Ega (Töliq)',

  loginBadge: 'Özbekiston Qurolli Kuçlari · Yopiq Tayyorgarlik Platformasi',
  loginTitle: 'QALQON platformasiga kiriş',
  loginSubtitle: 'Ushbu tizimga faqat platforma egasi tomonidan tasdiqlangan harbiy xizmatçilar va masʼullar kirishi mumkin.',
  loginWithGoogle: 'Google orqali kiriş',
  loginWithFacebook: 'Facebook orqali kiriş',
  loginWithMicrosoft: 'Microsoft 365 orqali kiriş',
  loginDivider: 'yoki ruxsat sörang',
  loginRestrictedNote: 'Özboshimçalik bilan röyxatdan ötiş çeklangan. Kiriş uçun avval tasdiqlanişingiz şart.',
  contactOwnerTitle: 'Röyxatdan ötiş uçun platforma egasiga murojaat qiling',
  contactOwnerDesc: 'F.I.Ş. va email manzilingizni qoldiring. Ega (botguest656@gmail.com) murojaatingizni körib çiqib, kiriş ruxsatini oçib beradi.',
  reqFullName: 'Töliq ism-familiya',
  reqEmail: 'Email manzil',
  reqUnit: 'Harbiy qism / Lavozim (ixtiyoriy)',
  reqMessage: 'Qisqa izoh',
  reqSubmit: 'Ruxsat sörovini yuboriş',
  reqSent: 'Murojaatingiz platforma egasiga yuborildi! Tasdiqlanişini kuting.',
  pendingAccessTitle: 'Kirish ruxsati kutilmoqda',
  pendingAccessDesc: 'Siz tizimga muvaffaqiyatli kirdingiz, ammo hisobingiz hali platforma egasi tomonidan tasdiqlanmagan.',
  ownerDirectContact: 'Bevosita ega bilan boğlaniş:',

  heroBadge: 'Özbekiston Qurolli Kuçlari · Imtiyoz (Ligota) Tayyorgarligi',
  heroTitleStart: 'Ğalaba — ',
  heroTitleHighlight: 'aniq bilim',
  heroTitleEnd: ' va qatʼiy tayyorgarlikda',
  heroDesc: 'Muddatli va şartnoma asosidagi harbiy xizmatçilar uçun 24 ta fan böyiça 10 000 ta yagona javobli savol, 100 ta bilet (100 / 2×50 / 4×25), ovozli simulyator va harbiy ensiklopediya.',
  statApproved: 'Tasdiqlangan savollar',
  statTickets: 'Biletlar × 100 savol',
  statSubjects: 'Fanlar va yönalişlar',
  statPending: 'Tekşiruv navbatida',
  statUsers: 'Faol xizmatçilar',
  howTitle: 'Platforma qanday işlaydi?',
  howDesc: 'Har bir savol yagona aniq faktga va bitta töğri javobga asoslangan. Bir savolda bir neçta savol birlaştirilmaydi.',
  step1Label: '24 ta fan', step1Title: 'Mavzu böyiça örganing', step1Desc: '19 ta jangovar fan, Qurol-yarogʼ TTX, Maʼnaviy-maʼrifiy, Mantiq, Matematika va Fizika.',
  step2Label: 'Ensiklopediya', step2Title: 'Köring va eslab qoling', step2Desc: 'Texnik sxemalar, TTX jadvallari va asosiy yodlaş faktlari bilan har bir qurolni tasavvur qiling.',
  step3Label: '100 ta bilet', step3Title: 'Özingizga mos format', step3Desc: 'Har bir biletda 100 ta savol: 100 ni töliq, 2×50 ga yoki 4×25 ga bölib işlaş mumkin.',
  step4Label: 'Ovozli va Tahlil', step4Title: 'Tinglang va ösing', step4Desc: 'Savollarni ovozli öqiş, mikrofon bilan javob beriş, Recharts tahlili va xatolar daftari.',
  dailyBadge: 'Kunlik 10 savol',
  dailyTitle: 'Bugungi tezkor maşq',
  dailyDesc: 'Kunlik seriyangizni saqlab qoliş va +50 XP olish uçun 5 ta asosiy yönaşişdan tuzilgan 10 ta saralangan savolni yeçing.',
  dailyStart: 'Kunlik 10 ni boşlaş',
  dailyTicketsBtn: '100 ta biletni köriş',
  formatsTitle: 'Imtihon bilet şablonlari (100 ta bilet)',
  formatsDesc: 'Eng köp savol jangovar tayyorgarlikka (40), biroz kamroği maʼnaviy-maʼrifiy (20) va mantiqqa (20), qolgani matematika (10) va fizikaga (10) taqsimlangan.',
  fmt100Sub: 'Töliq bilet · 90 daqiqa', fmt100Title: '1 × 100 savol', fmt100Desc: '40 jangovar · 20 maʼnaviy · 20 mantiq · 10 matematika · 10 fizika',
  fmt50Sub: 'Yarimga bölingan · 2 × 45 daq', fmt50Title: '2 × 50 savol', fmt50Desc: '1-qism (#1–50) va 2-qism (#51–100) — umumiy 100 ta bilet saqlanadi',
  fmt25Sub: '4 qismga bölingan · 4 × 25 daq', fmt25Title: '4 × 25 savol', fmt25Desc: '1–25, 26–50, 51–75, 76–100 — qulay bosqiçma-bosqiç maşq',
  openFormat: 'Formatni oçiş',
  start25: '1-biletdan boşlaş',
  subjectsShowcaseTitle: '24 ta fan tizimi',
  subjectsShowcaseDesc: 'Jangovar tayyorgarlik (19 fan) + Qurol-yarogʼ TTX + Maʼnaviy-maʼrifiy + Mantiq + Matematika + Fizika.',
  viewAllSubjects: 'Barcha 24 ta fanni köriş',
  tipsTitle: 'Imtiyoz (Ligota) imtihoniga tayyorgarlik tavsiyalari',
  tipsDesc: 'Yuqori ball oliş uçun sinovdan ötgan 3 ta qoida.',
  faqTitle: 'Köp söraladigan savollar',
  partnersTitle: 'Hamkorlar va oçiq taʼlim manbalari',
  partnersDesc: 'Savollar bazasi rasmiy oçiq nizomlar, texnik qöllanmalar va umumtaʼlim darsliklari asosida tuzilgan.',

  topicsTitle: '24 ta fan va öquv bölimlari',
  topicsDesc: 'Har bir fanda aniq maʼlumotlar, asosiy faktlar xulosasi va takrorlanmaydigan test savollari jamlangan.',
  topicsSearch: 'Fan yoki mavzu qidiriş...',
  topicsEmpty: 'Qidiruv böyiça birorta ham fan topilmadi.',
  topicsMastery: 'Özlashtiriş',
  topicsQuestions: 'savol',
  topicsStartBtn: 'Maşqni boşlaş',
  topicsAllFilter: 'Barçasi (24)',
  topicsInfoBtn: 'Maʼlumot va faktlar',

  ticketsTitle: '100 ta bilet generatori (har biri 100 savol)',
  ticketsDesc: 'Jami 10 000 ta noyob savol 100 ta biletga takrorlanmasdan joylashtirilgan. Har bir biletni 100 talik, 2×50 yoki 4×25 qilib yeçishingiz mumkin.',
  ticketsSearch: 'Bilet raqami (1–100)...',
  ticketsBlueprintTitle: 'Taqsimot şabloni (har 100 savollik bilet uçun)',
  ticketsSplit100: 'Töliq (1 × 100)',
  ticketsSplit50: '2 ga böliş (2 × 50)',
  ticketsSplit25: '4 ga böliş (4 × 25)',
  ticketsStartFull: 'Töliq 100 ta',
  ticketsPart: 'Qism',
  ticketsPrint: 'PDF / Chop etiş',
  ticketsPrintReady: 'Kanonik javoblar bilan · Chop etiş uçun tayyor',
  ticketsPrintBtn: 'Chop etiş / PDF saqlaş',
  ticketsClose: 'Yopiş',
  ticketsBaseLabel: 'tasdiqlangan noyob savol',

  examModeInstant: 'Rejim: Tezkor izohli',
  examModeReal: 'Rejim: Real imtihon',
  examNewDemo: 'Yangi demo (10)',
  examQuestionLabel: 'Savol',
  examFlag: 'Belgilash',
  examFlagged: 'Belgilangan',
  examBookmark: 'Saqlaş',
  examBookmarked: 'Saqlangan',
  examNote: 'Eslatma',
  examListen: 'Ovozli öqiş',
  examStopListen: 'Töxtatiş',
  examVoiceAnswer: 'Mikrofon',
  examListening: 'Tinglanmoqda...',
  examCorrect: 'Töğri',
  examWrong: 'Xato',
  examExplanation: 'Kanonik izoh',
  examPrev: 'Oldingi',
  examNext: 'Keyingi',
  examReportError: 'Xato haqida xabar',
  examFinish: 'Testni yakunlaş',
  examFinishConfirm: 'Imtihonni yakunlaysizmi?',
  examMapTitle: 'Savollar xaritasi',
  examFinishAndResult: 'Yakunlaş va natija',
  examPassed: '✓ ÖTDINGIZ',
  examContinue: 'DAVOM ETING',
  examPassedTitle: 'Tabriklaymiz! Imtihondan ötdingiz',
  examContinueTitle: 'Tayyorgarlikni davom ettiring',
  examRetryMistakes: 'Xatolarni qayta işlaş',
  examGoDashboard: 'Kabinetga ötiş',
  examWrongReview: 'Xato javoblar tahlili',
  examPerfect: 'Mukammal natija! Birorta ham xato yöq.',

  encTitle: 'Harbiy ensiklopediya',
  encDesc: 'Texnik sxemalar, TTX jadvallari, yodlaş kerak bölgan asosiy faktlar va manbalar.',
  encSearch: 'Qurol yoki mavzu qidiriş...',
  encAll: 'Barçasi',
  encDetails: 'Batafsil TTX va faktlar →',
  encFactsTitle: 'Yodlaş kerak bölgan asosiy faktlar:',
  encSource: 'Manba',
  encPracticeBtn: 'Mavzu böyiça test yeçiş',
  encEmpty: 'Tanlangan filtr böyiça maʼlumot topilmadi.',

  studyTitle: 'Öquv vositalari va motivatsiya',
  studyDesc: 'Fleşkartalar (SM-2 takrorlaş), saqlangan savollar, şaxsiy eslatmalar, xatolar daftari, yutuqlar va reyting.',
  studyFlash: 'Fleşkartalar',
  studyBookmarks: 'Saqlanganlar',
  studyMistakes: 'Xatolar daftari',
  studyNotes: 'Eslatmalar',
  studyAchievements: 'Yutuqlar va Reyting',
  studyFlipHint: 'Aylantiriş uçun kartani bosing',
  studyHard: 'Qiyin (1 kun)',
  studyGood: 'Yaxşi (3 kun)',
  studyEasy: 'Oson (7 kun)',
  studyRemove: 'Olib taşlaş',
  studyRetryAll: 'Barça xatolarni qayta işlaş',
  studyEdit: 'Tahrirlaş',
  studyCancel: 'Bekor qiliş',
  studySave: 'Saqlaş',
  studyRankLabel: 'Sizning unvoningiz',
  studyLevel: 'Daraja',
  studyStreak: 'Seriya',
  studyLeaderboard: 'Reyting jadvali',

  dashTitle: 'Şaxsiy kabinet va tahlil',
  dashDesc: 'Recharts interaktiv diagrammalari, özlashtiriş dinamikasi, bölimlar böyiça aniqlik va urinishlar tarixi.',
  dashPracticeWeak: 'Zaif mavzularni maşq qiliş',
  dashReadiness: 'Tayyorgarlik',
  dashGoodLevel: 'Yaxşi daraja',
  dashNeedPractice: 'Maşq kerak',
  dashSectionsTitle: 'Bölimlar böyiça natijalar',
  dashDynamicsChart: 'Özlashtiriş dinamikasi (%)',
  dashSectionChart: 'Bölimlar böyiça töğri javoblar foizi',
  dashWeakTitle: 'Keyingi örganişingiz kerak bölgan 3 mavzu',
  dashCurrentScore: 'Hozirgi natija',
  dashPracticeBtn: 'Maşq',
  dashHistoryTitle: 'Urinishlar tarixi',
  dashHistoryEmpty: 'Hozirça urinishlar tarixi böş.',
  dashColDate: 'Sana',
  dashColMode: 'Rejim',
  dashColResult: 'Natija',

  adminTitle: 'Boşqaruv paneli (Ega)',
  adminDesc: 'Faqat botguest656@gmail.com egasi uçun: adminlar qoʼşiş, murojaatlarni tasdiqlaş, savol CRUD va audit.',
  adminDeniedTitle: 'Kirish taqiqlangan (403)',
  adminDeniedDesc: 'Boşqaruv bölimi faqat platforma egasi (botguest656@gmail.com) va tayinlangan adminlar uçun oçiq.',
  adminTabMod: 'Moderatsiya',
  adminTabCrud: 'Yangi savol',
  adminTabRoles: 'Adminlar va Ruxsatlar',
  adminTabRequests: 'Murojaatlar',
  adminTabAudit: 'Audit va Zaxira',
  adminTabReconcile: 'Tahlil hisoboti',
  adminApprove: 'Tasdiqlaş',
  adminReject: 'Rad etiş',
  adminAddAdminTitle: 'Yangi Admin qoʼşiş',
  adminEmptyAdmins: 'Hozirça heç qanday admin qoʼşilmagan. Ega istalgan paytda yangi admin tayinlashi mumkin.',
  adminRemove: 'Olib taşlaş',
  adminExportJson: 'JSON zaxira yuklaş',
  adminExportCsv: 'CSV yuklab oliş',
  adminReset: 'Boşlanğiç holatga qaytariş',

  footerDesc: 'Özbekiston Qurolli Kuçlari şaxsiy tarkibi uçun tayyorgarlik tizimi · 24 ta fan · 10 000 ta savol · 100 ta bilet.',
  footerColPlatform: 'Platforma',
  footerColSections: 'Imtihon bölimlari',
  footerColSupport: 'Murojaat va Ega',
  footerOwnerOnly: 'Röyxatdan ötiş va admin boşqaruvi faqat platforma egasi orqali amalga oşiriladi.',
  footerCopyright: 'TS · Mr. Toxirov S.B. 2026 – Barça huquqlar himoyalangan.',

  sections: {
    COMBAT: 'Jangovar tayyorgarlik',
    SPIRITUAL: 'Maʼnaviy-maʼrifiy',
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
  ctaStart: 'Тестни бошлаш',
  signOut: 'Чиқиш',
  roleLabel: 'Рол кўриниши',
  roleGuest: 'Меҳмон (10 савол)',
  roleUser: 'Хизматчи (Оддий)',
  roleAdmin: 'Админ',
  roleOwner: 'Эга (Тўлиқ)',

  loginBadge: 'Ўзбекистон Қуролли Кучлари · Ёпиқ Тайёргарлик Платформаси',
  loginTitle: 'QALQON платформасига кириш',
  loginSubtitle: 'Ушбу тизимга фақат платформа эгаси томонидан тасдиқланган ҳарбий хизматчилар ва масъуллар кириши мумкин.',
  loginWithGoogle: 'Google орқали кириш',
  loginWithFacebook: 'Facebook орқали кириш',
  loginWithMicrosoft: 'Microsoft 365 орқали кириш',
  loginDivider: 'ёки рухсат сўранг',
  loginRestrictedNote: 'Ўзбошимчалик билан рўйхатдан ўтиш чекланган. Кириш учун аввал тасдиқланишингиз шарт.',
  contactOwnerTitle: 'Рўйхатдан ўтиш учун платформа эгасига мурожаат қилинг',
  contactOwnerDesc: 'Ф.И.Ш. ва email манзилингизни қолдиринг. Эга (botguest656@gmail.com) мурожаатингизни кўриб чиқиб, кириш рухсатини очиб беради.',
  reqFullName: 'Тўлиқ исм-фамилия',
  reqEmail: 'Email манзил',
  reqUnit: 'Ҳарбий қисм / Лавозим (ихтиёрий)',
  reqMessage: 'Қисқа изоҳ',
  reqSubmit: 'Рухсат сўровини юбориш',
  reqSent: 'Мурожаатингиз платформа эгасига юборилди! Тасдиқланишини кутинг.',
  pendingAccessTitle: 'Кириш рухсати кутилмоқда',
  pendingAccessDesc: 'Сиз тизимга муваффақиятли кирдингиз, аммо ҳисобингиз ҳали платформа эгаси томонидан тасдиқланмаган.',
  ownerDirectContact: 'Бевосита эга билан боғланиш:',

  heroBadge: 'Ўзбекистон Қуролли Кучлари · Имтиёз (Лигота) Тайёргарлиги',
  heroTitleStart: 'Ғалаба — ',
  heroTitleHighlight: 'аниқ билим',
  heroTitleEnd: ' ва қатъий тайёргарликда',
  heroDesc: 'Муддатли ва шартнома асосидаги ҳарбий хизматчилар учун 24 та фан бўйича 10 000 та ягона жавобли савол, 100 та билет (100 / 2×50 / 4×25), овозли симулятор ва ҳарбий энциклопедия.',
  statApproved: 'Тасдиқланган саволлар',
  statTickets: 'Билетлар × 100 савол',
  statSubjects: 'Фанлар ва йўналишлар',
  statPending: 'Текширув навбатида',
  statUsers: 'Фаол хизматчилар',
  howTitle: 'Платформа қандай ишлайди?',
  howDesc: 'Ҳар бир савол ягона аниқ фактга ва битта тўғри жавобга асосланган.',
  step1Label: '24 та фан', step1Title: 'Мавзу бўйича ўрганинг', step1Desc: '19 та жанговар фан, Қурол-яроғ ТТХ, Маънавий-маърифий, Мантиқ, Математика ва Физика.',
  step2Label: 'Энциклопедия', step2Title: 'Кўринг ва эслаб қолинг', step2Desc: 'Техник схемалар, ТТХ жадваллари ва асосий ёдлаш фактлари.',
  step3Label: '100 та билет', step3Title: 'Ўзингизга мос формат', step3Desc: 'Ҳар бир билетда 100 та савол: 100 ни тўлиқ, 2×50 га ёки 4×25 га бўлиб ишлаш мумкин.',
  step4Label: 'Овозли ва Таҳлил', step4Title: 'Тингланг ва ўсинг', step4Desc: 'Саволларни овозли ўқиш, микрофон билан жавоб бериш ва Recharts таҳлили.',
  dailyBadge: 'Кунлик 10 савол',
  dailyTitle: 'Бугунги тезкор машқ',
  dailyDesc: 'Кунлик сериянгизни сақлаб қолиш ва +50 XP олиш учун 10 та сараланган саволни ечинг.',
  dailyStart: 'Кунлик 10 ни бошлаш',
  dailyTicketsBtn: '100 та билетни кўриш',
  formatsTitle: 'Имтиҳон билет шаблонлари (100 та билет)',
  formatsDesc: 'Энг кўп савол жанговар тайёргарликка (40), маънавий-маърифий (20), мантиқ (20), математика (10) ва физика (10).',
  fmt100Sub: 'Тўлиқ билет · 90 дақиқа', fmt100Title: '1 × 100 савол', fmt100Desc: '40 жанговар · 20 маънавий · 20 мантиқ · 10 математика · 10 физика',
  fmt50Sub: 'Яримга бўлинган · 2 × 45 дақ', fmt50Title: '2 × 50 савол', fmt50Desc: '1-қисм (#1–50) ва 2-қисм (#51–100) — умумий 100 та билет',
  fmt25Sub: '4 қисмга бўлинган · 4 × 25 дақ', fmt25Title: '4 × 25 савол', fmt25Desc: '1–25, 26–50, 51–75, 76–100 — босқичма-босқич машқ',
  openFormat: 'Форматни очиш',
  start25: '1-билетдан бошлаш',
  subjectsShowcaseTitle: '24 та фан тизими',
  subjectsShowcaseDesc: 'Жанговар тайёргарлик (19 фан) + Қурол-яроғ ТТХ + Маънавий-маърифий + Мантиқ + Математика + Физика.',
  viewAllSubjects: 'Барча 24 та фанни кўриш',
  tipsTitle: 'Имтиёз (Лигота) имтиҳонига тайёргарлик тавсиялари',
  tipsDesc: 'Юқори балл олиш учун синовдан ўтган 3 та қоида.',
  faqTitle: 'Кўп сўраладиган саволлар',
  partnersTitle: 'Ҳамкорлар ва очиқ таълим манбалари',
  partnersDesc: 'Саволлар базаси расмий очиқ низомлар, техник қўлланмалар ва умумтаълим дарсликлари асосида тузилган.',

  topicsTitle: '24 та фан ва ўқув бўлимлари',
  topicsDesc: 'Ҳар бир фанда аниқ маълумотлар, асосий фактлар ва такрорланмайдиган тест саволлари жамланган.',
  topicsSearch: 'Фан ёки мавзу қидириш...',
  topicsEmpty: 'Қидирув бўйича бирорта ҳам фан топилмади.',
  topicsMastery: 'Ўзлаштириш',
  topicsQuestions: 'савол',
  topicsStartBtn: 'Машқни бошлаш',
  topicsAllFilter: 'Барчаси (24)',
  topicsInfoBtn: 'Маълумот ва фактлар',

  ticketsTitle: '100 та билет генератори (ҳар бири 100 савол)',
  ticketsDesc: 'Жами 10 000 та ноёб савол 100 та билетга такрорланмасдан жойлаштирилган.',
  ticketsSearch: 'Билет рақами (1–100)...',
  ticketsBlueprintTitle: 'Тақсимот шаблони (ҳар 100 саволлик билет учун)',
  ticketsSplit100: 'Тўлиқ (1 × 100)',
  ticketsSplit50: '2 га бўлиш (2 × 50)',
  ticketsSplit25: '4 га бўлиш (4 × 25)',
  ticketsStartFull: 'Тўлиқ 100 та',
  ticketsPart: 'Қисм',
  ticketsPrint: 'PDF / Чоп этиш',
  ticketsPrintReady: 'Каноник жавоблар билан · Чоп этиш учун тайёр',
  ticketsPrintBtn: 'Чоп этиш / PDF сақлаш',
  ticketsClose: 'Ёпиш',
  ticketsBaseLabel: 'тасдиқланган ноёб савол',

  examModeInstant: 'Режим: Тезкор изоҳли',
  examModeReal: 'Режим: Реал имтиҳон',
  examNewDemo: 'Янги демо (10)',
  examQuestionLabel: 'Савол',
  examFlag: 'Белгилаш',
  examFlagged: 'Белгиланган',
  examBookmark: 'Сақлаш',
  examBookmarked: 'Сақланган',
  examNote: 'Эслатма',
  examListen: 'Овозли ўқиш',
  examStopListen: 'Тўхтатиш',
  examVoiceAnswer: 'Микрофон',
  examListening: 'Тингланмоқда...',
  examCorrect: 'Тўғри',
  examWrong: 'Хато',
  examExplanation: 'Каноник изоҳ',
  examPrev: 'Олдинги',
  examNext: 'Кейинги',
  examReportError: 'Хато ҳақида хабар',
  examFinish: 'Тестни якунлаш',
  examFinishConfirm: 'Имтиҳонни якунлайсизми?',
  examMapTitle: 'Саволлар харитаси',
  examFinishAndResult: 'Якунлаш ва натижа',
  examPassed: '✓ ЎТДИНГИЗ',
  examContinue: 'ДАВОМ ЭТИНГ',
  examPassedTitle: 'Табриклаймиз! Имтиҳондан ўтдингиз',
  examContinueTitle: 'Тайёргарликни давом эттиринг',
  examRetryMistakes: 'Хатоларни қайта ишлаш',
  examGoDashboard: 'Кабинетга ўтиш',
  examWrongReview: 'Хато жавоблар таҳлили',
  examPerfect: 'Мукаммал натижа! Бирорта ҳам хато йўқ.',

  encTitle: 'Ҳарбий энциклопедия',
  encDesc: 'Техник схемалар, ТТХ жадваллари, ёдлаш керак бўлган асосий фактлар ва манбалар.',
  encSearch: 'Қурол ёки мавзу қидириш...',
  encAll: 'Барчаси',
  encDetails: 'Батафсил ТТХ ва фактлар →',
  encFactsTitle: 'Ёдлаш керак бўлган асосий фактлар:',
  encSource: 'Манба',
  encPracticeBtn: 'Мавзу бўйича тест ечиш',
  encEmpty: 'Танланган филтр бўйича маълумот топилмади.',

  studyTitle: 'Ўқув воситалари ва мотивация',
  studyDesc: 'Флешкарталар, сақланган саволлар, шахсий эслатмалар, хатолар дафтари ва рейтинг.',
  studyFlash: 'Флешкарталар',
  studyBookmarks: 'Сақланганлар',
  studyMistakes: 'Хатолар дафтари',
  studyNotes: 'Эслатмалар',
  studyAchievements: 'Ютуқлар ва Рейтинг',
  studyFlipHint: 'Айлантириш учун картани босинг',
  studyHard: 'Қийин (1 кун)',
  studyGood: 'Яхши (3 кун)',
  studyEasy: 'Осон (7 кун)',
  studyRemove: 'Олиб ташлаш',
  studyRetryAll: 'Барча хатоларни қайта ишлаш',
  studyEdit: 'Таҳрирлаш',
  studyCancel: 'Бекор қилиш',
  studySave: 'Сақлаш',
  studyRankLabel: 'Сизнинг унвонингиз',
  studyLevel: 'Даража',
  studyStreak: 'Серия',
  studyLeaderboard: 'Рейтинг жадвали',

  dashTitle: 'Шахсий кабинет ва таҳлил',
  dashDesc: 'Recharts интерактив диаграммалари, ўзлаштириш динамикаси ва бўлимлар бўйича аниқлик.',
  dashPracticeWeak: 'Заиф мавзуларни машқ қилиш',
  dashReadiness: 'Тайёргарлик',
  dashGoodLevel: 'Яхши даража',
  dashNeedPractice: 'Машқ керак',
  dashSectionsTitle: 'Бўлимлар бўйича натижалар',
  dashDynamicsChart: 'Ўзлаштириш динамикаси (%)',
  dashSectionChart: 'Бўлимлар бўйича тўғри жавоблар фоизи',
  dashWeakTitle: 'Кейинги ўрганишингиз керак бўлган 3 мавзу',
  dashCurrentScore: 'Ҳозирги натижа',
  dashPracticeBtn: 'Машқ',
  dashHistoryTitle: 'Уринишлар тарихи',
  dashHistoryEmpty: 'Ҳозирча уринишлар тарихи бўш.',
  dashColDate: 'Сана',
  dashColMode: 'Режим',
  dashColResult: 'Натижа',

  adminTitle: 'Бошқарув панели (Эга)',
  adminDesc: 'Фақат botguest656@gmail.com эгаси учун: админлар қўшиш, мурожаатларни тасдиқлаш ва аудит.',
  adminDeniedTitle: 'Кириш тақиқланган (403)',
  adminDeniedDesc: 'Бошқарув бўлими фақат платформа эгаси (botguest656@gmail.com) ва тайинланган админлар учун очиқ.',
  adminTabMod: 'Модерация',
  adminTabCrud: 'Янги савол',
  adminTabRoles: 'Админлар ва Рухсатлар',
  adminTabRequests: 'Мурожаатлар',
  adminTabAudit: 'Аудит ва Захира',
  adminTabReconcile: 'Таҳлил ҳисоботи',
  adminApprove: 'Тасдиқлаш',
  adminReject: 'Рад этиш',
  adminAddAdminTitle: 'Янги Админ қўшиш',
  adminEmptyAdmins: 'Ҳозирча ҳеч қандай админ қўшилмаган. Эга исталган пайтда янги админ тайинлаши мумкин.',
  adminRemove: 'Олиб ташлаш',
  adminExportJson: 'JSON захира юклаш',
  adminExportCsv: 'CSV юклаб олиш',
  adminReset: 'Бошланғич ҳолатга қайтариш',

  footerDesc: 'Ўзбекистон Қуролли Кучлари шахсий таркиби учун тайёргарлик тизими · 24 та фан · 10 000 та савол · 100 та билет.',
  footerColPlatform: 'Платформа',
  footerColSections: 'Имтиҳон бўлимлари',
  footerColSupport: 'Мурожаат ва Эга',
  footerOwnerOnly: 'Рўйхатдан ўтиш ва админ бошқаруви фақат платформа эгаси орқали амалга оширилади.',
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
  ctaStart: 'Начать тест',
  signOut: 'Выход',
  roleLabel: 'Просмотр роли',
  roleGuest: 'Гость (10 вопросов)',
  roleUser: 'Служащий (Обычный)',
  roleAdmin: 'Админ',
  roleOwner: 'Владелец (Полный)',

  loginBadge: 'Вооружённые Силы Узбекистана · Закрытая платформа подготовки',
  loginTitle: 'Вход в систему QALQON',
  loginSubtitle: 'Доступ предоставляется только военнослужащим и администраторам, одобренным владельцем платформы.',
  loginWithGoogle: 'Войти через Google',
  loginWithFacebook: 'Войти через Facebook',
  loginWithMicrosoft: 'Войти через Microsoft 365',
  loginDivider: 'или запросите доступ',
  loginRestrictedNote: 'Самостоятельная регистрация ограничена. Для входа требуется подтверждение владельца.',
  contactOwnerTitle: 'Для регистрации обратитесь к владельцу платформы',
  contactOwnerDesc: 'Оставьте ФИО и email. Владелец (botguest656@gmail.com) рассмотрит заявку и откроет доступ.',
  reqFullName: 'Полное имя и фамилия',
  reqEmail: 'Электронная почта',
  reqUnit: 'Воинская часть / Должность (необязательно)',
  reqMessage: 'Краткий комментарий',
  reqSubmit: 'Отправить запрос на доступ',
  reqSent: 'Заявка отправлена владельцу платформы! Ожидайте одобрения.',
  pendingAccessTitle: 'Ожидается подтверждение доступа',
  pendingAccessDesc: 'Вы вошли в аккаунт, но владелец ещё не активировал ваш доступ.',
  ownerDirectContact: 'Связаться с владельцем:',

  heroBadge: 'Вооружённые Силы Узбекистана · Подготовка к льготному экзамену',
  heroTitleStart: 'Победа — в ',
  heroTitleHighlight: 'точных знаниях',
  heroTitleEnd: ' и дисциплине',
  heroDesc: '10 000 уникальных вопросов с одним точным ответом по 24 предметам, 100 билетов (100 / 2×50 / 4×25), голосовой симулятор и военная энциклопедия.',
  statApproved: 'Утверждённые вопросы',
  statTickets: 'Билетов × 100 вопросов',
  statSubjects: 'Предметы и разделы',
  statPending: 'На проверке',
  statUsers: 'Активные пользователи',
  howTitle: 'Как работает платформа?',
  howDesc: 'Каждый вопрос проверяет один точный факт и имеет один однозначный ответ.',
  step1Label: '24 предмета', step1Title: 'Изучайте по темам', step1Desc: '19 предметов боевой подготовки, ТТХ оружия, Духовно-просветительская, Логика, Математика и Физика.',
  step2Label: 'Энциклопедия', step2Title: 'Схемы и факты', step2Desc: 'Технические чертежи, таблицы ТТХ и ключевые факты для запоминания.',
  step3Label: '100 билетов', step3Title: 'Гибкий формат', step3Desc: 'Каждый билет содержит 100 вопросов: решайте целиком, по 2×50 или по 4×25.',
  step4Label: 'Голос и аналитика', step4Title: 'Слушайте и растите', step4Desc: 'Озвучивание вопросов, голосовой ответ, графики Recharts и работа над ошибками.',
  dailyBadge: 'Ежедневные 10 вопросов',
  dailyTitle: 'Быстрая тренировка дня',
  dailyDesc: 'Сохраняйте серию и получите +50 XP за 10 отобранных вопросов из 5 разделов.',
  dailyStart: 'Начать 10 вопросов',
  dailyTicketsBtn: 'Открыть 100 билетов',
  formatsTitle: 'Шаблоны билетов (100 билетов)',
  formatsDesc: 'Распределение: боевая подготовка (40), духовно-просветительская (20), логика (20), математика (10), физика (10).',
  fmt100Sub: 'Полный билет · 90 минут', fmt100Title: '1 × 100 вопросов', fmt100Desc: '40 боевая · 20 духовная · 20 логика · 10 математика · 10 физика',
  fmt50Sub: 'Пополам · 2 × 45 мин', fmt50Title: '2 × 50 вопросов', fmt50Desc: 'Часть 1 (#1–50) и Часть 2 (#51–100) из тех же 100 билетов',
  fmt25Sub: '4 части · 4 × 25 мин', fmt25Title: '4 × 25 вопросов', fmt25Desc: '1–25, 26–50, 51–75, 76–100 — удобная пошаговая практика',
  openFormat: 'Открыть формат',
  start25: 'Начать с билета 1',
  subjectsShowcaseTitle: 'Система из 24 предметов',
  subjectsShowcaseDesc: 'Боевая подготовка (19) + ТТХ оружия + Духовно-просветительская + Логика + Математика + Физика.',
  viewAllSubjects: 'Все 24 предмета',
  tipsTitle: 'Рекомендации к льготному экзамену',
  tipsDesc: 'Три проверенных правила для высокого балла.',
  faqTitle: 'Часто задаваемые вопросы',
  partnersTitle: 'Партнёры и открытые источники',
  partnersDesc: 'База составлена на основе открытых уставов, руководств и учебных пособий.',

  topicsTitle: '24 предмета и учебные разделы',
  topicsDesc: 'Каждый предмет содержит справочные факты и уникальные тестовые вопросы.',
  topicsSearch: 'Поиск предмета или темы...',
  topicsEmpty: 'По вашему запросу ничего не найдено.',
  topicsMastery: 'Освоение',
  topicsQuestions: 'вопр.',
  topicsStartBtn: 'Начать тренировку',
  topicsAllFilter: 'Все (24)',
  topicsInfoBtn: 'Факты и справка',

  ticketsTitle: 'Генератор 100 билетов (по 100 вопросов)',
  ticketsDesc: '10 000 уникальных вопросов распределены по 100 билетам без повторов. Делите билет на 100, 2×50 или 4×25.',
  ticketsSearch: 'Номер билета (1–100)...',
  ticketsBlueprintTitle: 'Шаблон распределения (на 100 вопросов)',
  ticketsSplit100: 'Полный (1 × 100)',
  ticketsSplit50: 'На 2 части (2 × 50)',
  ticketsSplit25: 'На 4 части (4 × 25)',
  ticketsStartFull: 'Полные 100',
  ticketsPart: 'Часть',
  ticketsPrint: 'PDF / Печать',
  ticketsPrintReady: 'С каноническими ответами · Готово к печати',
  ticketsPrintBtn: 'Печать / Сохранить PDF',
  ticketsClose: 'Закрыть',
  ticketsBaseLabel: 'утверждённых уникальных вопросов',

  examModeInstant: 'Режим: Сразу с ответом',
  examModeReal: 'Режим: Реальный экзамен',
  examNewDemo: 'Новое демо (10)',
  examQuestionLabel: 'Вопрос',
  examFlag: 'Пометить',
  examFlagged: 'Помечен',
  examBookmark: 'Сохранить',
  examBookmarked: 'Сохранён',
  examNote: 'Заметка',
  examListen: 'Озвучить',
  examStopListen: 'Стоп',
  examVoiceAnswer: 'Микрофон',
  examListening: 'Слушаю...',
  examCorrect: 'Верно',
  examWrong: 'Ошибка',
  examExplanation: 'Пояснение',
  examPrev: 'Назад',
  examNext: 'Далее',
  examReportError: 'Сообщить об ошибке',
  examFinish: 'Завершить тест',
  examFinishConfirm: 'Завершить экзамен?',
  examMapTitle: 'Карта вопросов',
  examFinishAndResult: 'Завершить и результат',
  examPassed: '✓ СДАНО',
  examContinue: 'ПРОДОЛЖАЙТЕ',
  examPassedTitle: 'Поздравляем! Экзамен сдан',
  examContinueTitle: 'Продолжайте подготовку',
  examRetryMistakes: 'Разобрать ошибки',
  examGoDashboard: 'В кабинет',
  examWrongReview: 'Разбор неверных ответов',
  examPerfect: 'Идеальный результат! Без ошибок.',

  encTitle: 'Военная энциклопедия',
  encDesc: 'Технические схемы, таблицы ТТХ, ключевые факты и источники.',
  encSearch: 'Поиск оружия или темы...',
  encAll: 'Все',
  encDetails: 'Подробные ТТХ и факты →',
  encFactsTitle: 'Ключевые факты для запоминания:',
  encSource: 'Источник',
  encPracticeBtn: 'Тренировка по теме',
  encEmpty: 'По выбранному фильтру ничего не найдено.',

  studyTitle: 'Инструменты обучения и мотивация',
  studyDesc: 'Флеш-карты (SM-2), закладки, заметки, тетрадь ошибок, достижения и рейтинг.',
  studyFlash: 'Флеш-карты',
  studyBookmarks: 'Закладки',
  studyMistakes: 'Ошибки',
  studyNotes: 'Заметки',
  studyAchievements: 'Рейтинг и звания',
  studyFlipHint: 'Нажмите на карту для переворота',
  studyHard: 'Сложно (1 дн)',
  studyGood: 'Хорошо (3 дн)',
  studyEasy: 'Легко (7 дн)',
  studyRemove: 'Удалить',
  studyRetryAll: 'Повторить все ошибки',
  studyEdit: 'Изменить',
  studyCancel: 'Отмена',
  studySave: 'Сохранить',
  studyRankLabel: 'Ваше звание',
  studyLevel: 'Уровень',
  studyStreak: 'Серия',
  studyLeaderboard: 'Таблица рейтинга',

  dashTitle: 'Личный кабинет и аналитика',
  dashDesc: 'Интерактивные графики Recharts, динамика успеваемости и точность по разделам.',
  dashPracticeWeak: 'Тренировать слабые темы',
  dashReadiness: 'Готовность',
  dashGoodLevel: 'Хороший уровень',
  dashNeedPractice: 'Нужна практика',
  dashSectionsTitle: 'Результаты по разделам',
  dashDynamicsChart: 'Динамика освоения (%)',
  dashSectionChart: 'Точность ответов по разделам (%)',
  dashWeakTitle: '3 темы для первоочередного повторения',
  dashCurrentScore: 'Текущий результат',
  dashPracticeBtn: 'Тренировка',
  dashHistoryTitle: 'История попыток',
  dashHistoryEmpty: 'История попыток пока пуста.',
  dashColDate: 'Дата',
  dashColMode: 'Режим',
  dashColResult: 'Результат',

  adminTitle: 'Панель управления (Владелец)',
  adminDesc: 'Только для botguest656@gmail.com: управление админами, заявками, вопросами и аудитом.',
  adminDeniedTitle: 'Доступ запрещён (403)',
  adminDeniedDesc: 'Раздел доступен только владельцу платформы (botguest656@gmail.com) и назначенным админам.',
  adminTabMod: 'Модерация',
  adminTabCrud: 'Новый вопрос',
  adminTabRoles: 'Админы и доступ',
  adminTabRequests: 'Заявки',
  adminTabAudit: 'Аудит и резерв',
  adminTabReconcile: 'Отчёт анализа',
  adminApprove: 'Одобрить',
  adminReject: 'Отклонить',
  adminAddAdminTitle: 'Добавить администратора',
  adminEmptyAdmins: 'Администраторы ещё не добавлены. Владелец может добавить их в любой момент.',
  adminRemove: 'Удалить',
  adminExportJson: 'Скачать JSON',
  adminExportCsv: 'Скачать CSV',
  adminReset: 'Сбросить данные',

  footerDesc: 'Система подготовки военнослужащих · 24 предмета · 10 000 вопросов · 100 билетов.',
  footerColPlatform: 'Платформа',
  footerColSections: 'Разделы экзамена',
  footerColSupport: 'Контакты и владелец',
  footerOwnerOnly: 'Регистрация и назначение админов выполняются строго владельцем платформы.',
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
  ctaStart: 'Start Test',
  signOut: 'Sign Out',
  roleLabel: 'Role Preview',
  roleGuest: 'Guest (10 Qs)',
  roleUser: 'Serviceman',
  roleAdmin: 'Admin',
  roleOwner: 'Owner (Full)',

  loginBadge: 'Uzbekistan Armed Forces · Restricted Prep Platform',
  loginTitle: 'Sign in to QALQON',
  loginSubtitle: 'Access is limited to servicemen and administrators approved by the platform owner.',
  loginWithGoogle: 'Continue with Google',
  loginWithFacebook: 'Continue with Facebook',
  loginWithMicrosoft: 'Continue with Microsoft 365',
  loginDivider: 'or request access',
  loginRestrictedNote: 'Self-registration is restricted. Owner approval is required before entry.',
  contactOwnerTitle: 'Contact the platform owner to register',
  contactOwnerDesc: 'Submit your full name and email. The owner (botguest656@gmail.com) will review and grant access.',
  reqFullName: 'Full name',
  reqEmail: 'Email address',
  reqUnit: 'Military unit / Rank (optional)',
  reqMessage: 'Short note',
  reqSubmit: 'Submit access request',
  reqSent: 'Your request has been sent to the platform owner for approval.',
  pendingAccessTitle: 'Access approval pending',
  pendingAccessDesc: 'You signed in successfully, but your account has not yet been approved by the owner.',
  ownerDirectContact: 'Direct owner contact:',

  heroBadge: 'Uzbekistan Armed Forces · Benefit Exam Preparation',
  heroTitleStart: 'Victory lies in ',
  heroTitleHighlight: 'precise knowledge',
  heroTitleEnd: ' & readiness',
  heroDesc: '10,000 unique single-fact questions across 24 subjects, 100 tickets (100 / 2×50 / 4×25), voice-assisted exam simulator, and military encyclopedia.',
  statApproved: 'Approved Questions',
  statTickets: 'Tickets × 100 Qs',
  statSubjects: 'Subjects & Topics',
  statPending: 'Pending Review',
  statUsers: 'Active Servicemen',
  howTitle: 'How the platform works',
  howDesc: 'Every question tests one exact fact with one unambiguous answer.',
  step1Label: '24 Subjects', step1Title: 'Learn by topic', step1Desc: '19 combat subjects, Weapon TTX, Spiritual-Educational, Logic, Math, and Physics.',
  step2Label: 'Encyclopedia', step2Title: 'Visual reference', step2Desc: 'Technical blueprints, TTX tables, and key facts to memorize.',
  step3Label: '100 Tickets', step3Title: 'Flexible split', step3Desc: 'Each ticket holds 100 questions: take as 100, 2×50, or 4×25 parts.',
  step4Label: 'Voice & Analytics', step4Title: 'Listen & improve', step4Desc: 'Text-to-speech readout, microphone answers, Recharts analytics, and mistake log.',
  dailyBadge: 'Daily 10 Questions',
  dailyTitle: 'Today’s quick drill',
  dailyDesc: 'Keep your streak alive and earn +50 XP with 10 curated questions across 5 sections.',
  dailyStart: 'Start Daily 10',
  dailyTicketsBtn: 'Browse 100 Tickets',
  formatsTitle: 'Exam ticket blueprints (100 tickets)',
  formatsDesc: 'Distribution per 100-question ticket: Combat (40), Spiritual (20), Logic (20), Math (10), Physics (10).',
  fmt100Sub: 'Full ticket · 90 minutes', fmt100Title: '1 × 100 Questions', fmt100Desc: '40 combat · 20 spiritual · 20 logic · 10 math · 10 physics',
  fmt50Sub: 'Split in half · 2 × 45 min', fmt50Title: '2 × 50 Questions', fmt50Desc: 'Part 1 (#1–50) & Part 2 (#51–100) from the 100-ticket pool',
  fmt25Sub: '4 parts · 4 × 25 min', fmt25Title: '4 × 25 Questions', fmt25Desc: '1–25, 26–50, 51–75, 76–100 for bite-sized practice',
  openFormat: 'Open Format',
  start25: 'Start Ticket 1',
  subjectsShowcaseTitle: '24-Subject Curriculum',
  subjectsShowcaseDesc: 'Combat Training (19) + Weapon TTX + Spiritual-Educational + Logic + Math + Physics.',
  viewAllSubjects: 'Explore All 24 Subjects',
  tipsTitle: 'Benefit Exam Preparation Tips',
  tipsDesc: 'Three proven habits for scoring above 90%.',
  faqTitle: 'Frequently Asked Questions',
  partnersTitle: 'Partners & Open Educational Sources',
  partnersDesc: 'Compiled from open regulations, technical manuals, and standard textbooks.',

  topicsTitle: '24 Subjects & Study Sections',
  topicsDesc: 'Every subject includes summary facts and non-repeating single-fact questions.',
  topicsSearch: 'Search subject or topic...',
  topicsEmpty: 'No matching subjects found.',
  topicsMastery: 'Mastery',
  topicsQuestions: 'Qs',
  topicsStartBtn: 'Start Practice',
  topicsAllFilter: 'All (24)',
  topicsInfoBtn: 'Facts & Summary',

  ticketsTitle: '100-Ticket Generator (100 Qs each)',
  ticketsDesc: 'All 10,000 unique questions are assigned across 100 tickets with zero overlap. Split each ticket into 100, 2×50, or 4×25.',
  ticketsSearch: 'Ticket # (1–100)...',
  ticketsBlueprintTitle: 'Blueprint Allocation (per 100-question ticket)',
  ticketsSplit100: 'Full (1 × 100)',
  ticketsSplit50: 'Split in 2 (2 × 50)',
  ticketsSplit25: 'Split in 4 (4 × 25)',
  ticketsStartFull: 'Full 100',
  ticketsPart: 'Part',
  ticketsPrint: 'PDF / Print',
  ticketsPrintReady: 'With canonical answers · Ready to print',
  ticketsPrintBtn: 'Print / Save PDF',
  ticketsClose: 'Close',
  ticketsBaseLabel: 'approved unique questions',

  examModeInstant: 'Mode: Instant Feedback',
  examModeReal: 'Mode: Real Exam',
  examNewDemo: 'New Demo (10)',
  examQuestionLabel: 'Question',
  examFlag: 'Flag',
  examFlagged: 'Flagged',
  examBookmark: 'Save',
  examBookmarked: 'Saved',
  examNote: 'Note',
  examListen: 'Read Aloud',
  examStopListen: 'Stop Audio',
  examVoiceAnswer: 'Mic Answer',
  examListening: 'Listening...',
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
  examPassed: '✓ PASSED',
  examContinue: 'KEEP GOING',
  examPassedTitle: 'Congratulations! You Passed',
  examContinueTitle: 'Keep Practicing',
  examRetryMistakes: 'Retry Mistakes',
  examGoDashboard: 'Go to Dashboard',
  examWrongReview: 'Review Incorrect Answers',
  examPerfect: 'Perfect score! Zero mistakes.',

  encTitle: 'Military Encyclopedia',
  encDesc: 'Technical diagrams, TTX tables, key memorization facts, and sources.',
  encSearch: 'Search weapon or topic...',
  encAll: 'All',
  encDetails: 'Full TTX & facts →',
  encFactsTitle: 'Key facts to memorize:',
  encSource: 'Source',
  encPracticeBtn: 'Practice this topic',
  encEmpty: 'No entries match your filter.',

  studyTitle: 'Study Tools & Motivation',
  studyDesc: '3D flashcards (SM-2), bookmarks, personal notes, mistakes notebook, and rankings.',
  studyFlash: 'Flashcards',
  studyBookmarks: 'Saved',
  studyMistakes: 'Mistakes',
  studyNotes: 'Notes',
  studyAchievements: 'Ranks & Board',
  studyFlipHint: 'Click card to flip',
  studyHard: 'Hard (1d)',
  studyGood: 'Good (3d)',
  studyEasy: 'Easy (7d)',
  studyRemove: 'Remove',
  studyRetryAll: 'Retry all mistakes',
  studyEdit: 'Edit',
  studyCancel: 'Cancel',
  studySave: 'Save',
  studyRankLabel: 'Your Rank',
  studyLevel: 'Level',
  studyStreak: 'Streak',
  studyLeaderboard: 'Leaderboard',

  dashTitle: 'Personal Dashboard & Analytics',
  dashDesc: 'Interactive Recharts graphs showing mastery progress and per-section accuracy.',
  dashPracticeWeak: 'Practice Weak Topics',
  dashReadiness: 'Readiness',
  dashGoodLevel: 'Good Level',
  dashNeedPractice: 'Needs Practice',
  dashSectionsTitle: 'Section Results',
  dashDynamicsChart: 'Mastery Dynamics (%)',
  dashSectionChart: 'Accuracy by Section (%)',
  dashWeakTitle: 'Top 3 Topics to Focus Next',
  dashCurrentScore: 'Current score',
  dashPracticeBtn: 'Practice',
  dashHistoryTitle: 'Attempt History',
  dashHistoryEmpty: 'No exam attempts recorded yet.',
  dashColDate: 'Date',
  dashColMode: 'Mode',
  dashColResult: 'Result',

  adminTitle: 'Admin Control Panel (Owner)',
  adminDesc: 'Strictly for botguest656@gmail.com: manage admins, approve requests, CRUD questions, and audit logs.',
  adminDeniedTitle: 'Access Denied (403)',
  adminDeniedDesc: 'This panel is restricted to the platform owner (botguest656@gmail.com) and assigned admins.',
  adminTabMod: 'Moderation',
  adminTabCrud: 'Add Question',
  adminTabRoles: 'Admins & Access',
  adminTabRequests: 'Requests',
  adminTabAudit: 'Audit & Backup',
  adminTabReconcile: 'Analysis Report',
  adminApprove: 'Approve',
  adminReject: 'Reject',
  adminAddAdminTitle: 'Add Administrator',
  adminEmptyAdmins: 'No admins added yet. The owner can add administrators anytime.',
  adminRemove: 'Remove',
  adminExportJson: 'Export JSON Backup',
  adminExportCsv: 'Export CSV',
  adminReset: 'Reset Local Data',

  footerDesc: 'Servicemen preparation platform · 24 subjects · 10,000 questions · 100 tickets.',
  footerColPlatform: 'Platform',
  footerColSections: 'Exam Sections',
  footerColSupport: 'Contact & Owner',
  footerOwnerOnly: 'Registration and admin management are strictly handled by the platform owner.',
  footerCopyright: 'TS · Mr. Toxirov S.B. 2026 – All rights reserved.',

  sections: {
    COMBAT: 'Combat Training',
    SPIRITUAL: 'Spiritual & Civic',
    LOGIC: 'Logical Reasoning',
    MATH: 'Mathematics',
    PHYSICS: 'Physics',
  },
};

export const TRANSLATIONS: Record<LangCode, FullTranslations> = {
  'uz-latn': UZ_LATN,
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

/**
 * Localizes dynamic Uzbek text content across all 4 languages.
 * For `uz-cyrl` it accurately transliterates to Uzbek Cyrillic.
 * For `ru` and `en` it preserves technical codes/values cleanly while translating common Uzbek labels/prefixes.
 */
const DYNAMIC_PHRASES_RU: [RegExp, string][] = [
  [/kalibri neça mm\?/gi, 'калибр (мм)?'],
  [/kalibri qança\?/gi, 'калибр?'],
  [/öqdon siğimi neçta\?/gi, 'ёмкость магазина?'],
  [/möljalga oliş uzoqligi neça m\?/gi, 'прицельная дальность (м)?'],
  [/samarali otiş uzoqligi neça m\?/gi, 'эффективная дальность (м)?'],
  [/massasi qança\?/gi, 'масса?'],
  [/boşlanğiç öq tezligi neça m\/s\?/gi, 'начальная скорость пули (м/с)?'],
  [/neça m\?/gi, 'сколько метров?'],
  [/neçta\?/gi, 'сколько?'],
  [/qança\?/gi, 'сколько?'],
  [/qaysi yilda\?/gi, 'в каком году?'],
  [/qaysi moddada\?/gi, 'в какой статье?'],
  [/Tenglamani yeçing:/gi, 'Решите уравнение:'],
  [/Sonlar qatoridagi keyingi sonni toping:/gi, 'Найдите следующее число ряда:'],
  [/ta patron/gi, 'патронов'],
  [/daqiqa/gi, 'мин'],
  [/soat/gi, 'ч'],
  [/soniya/gi, 'сек'],
  [/nafar/gi, 'чел.'],
  [/ta\b/gi, 'шт.'],
  [/Otiş tayyorgarligi/gi, 'Огневая подготовка'],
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
  [/Togʼ va desant tayyorgarligi/gi, 'Горная и десантная подготовка'],
  [/Qorovul va içki xizmat/gi, 'Караульная и внутренняя служба'],
  [/Logistika va taʼminot/gi, 'Логистика и тыловое обеспечение'],
  [/Xavfsizlik qoidalari/gi, 'Техника безопасности'],
  [/Harbiy rahbarlik va intizom/gi, 'Военное руководство и дисциплина'],
  [/Qurol-yarogʼ TTX/gi, 'ТТХ вооружения'],
  [/Maʼnaviy-maʼrifiy tayyorgarlik/gi, 'Духовно-просветительская подготовка'],
  [/Mantiqiy savollar/gi, 'Логические задачи'],
  [/Matematika/gi, 'Математика'],
  [/Fizika/gi, 'Физика'],
  [/OQQH/gi, 'РХБЗ'],
];

const DYNAMIC_PHRASES_EN: [RegExp, string][] = [
  [/kalibri neça mm\?/gi, 'caliber (mm)?'],
  [/kalibri qança\?/gi, 'caliber?'],
  [/öqdon siğimi neçta\?/gi, 'magazine capacity?'],
  [/möljalga oliş uzoqligi neça m\?/gi, 'sighting range (m)?'],
  [/samarali otiş uzoqligi neça m\?/gi, 'effective range (m)?'],
  [/massasi qança\?/gi, 'mass/weight?'],
  [/boşlanğiç öq tezligi neça m\/s\?/gi, 'muzzle velocity (m/s)?'],
  [/neça m\?/gi, 'how many meters?'],
  [/neçta\?/gi, 'how many?'],
  [/qança\?/gi, 'how much?'],
  [/qaysi yilda\?/gi, 'in which year?'],
  [/Tenglamani yeçing:/gi, 'Solve the equation:'],
  [/Sonlar qatoridagi keyingi sonni toping:/gi, 'Find the next number in sequence:'],
  [/ta patron/gi, 'rounds'],
  [/daqiqa/gi, 'min'],
  [/soat/gi, 'hr'],
  [/soniya/gi, 'sec'],
  [/nafar/gi, 'personnel'],
  [/Otiş tayyorgarligi/gi, 'Marksmanship Training'],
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
  [/Togʼ va desant tayyorgarligi/gi, 'Mountain & Airborne Ops'],
  [/Qorovul va içki xizmat/gi, 'Guard & Garrison Duty'],
  [/Logistika va taʼminot/gi, 'Logistics & Supply'],
  [/Xavfsizlik qoidalari/gi, 'Safety Protocols'],
  [/Harbiy rahbarlik va intizom/gi, 'Leadership & Discipline'],
  [/Qurol-yarogʼ TTX/gi, 'Weapon Specifications (TTX)'],
  [/Maʼnaviy-maʼrifiy tayyorgarlik/gi, 'Civic & Spiritual Education'],
  [/Mantiqiy savollar/gi, 'Logical Reasoning'],
  [/Matematika/gi, 'Mathematics'],
  [/Fizika/gi, 'Physics'],
  [/OQQH/gi, 'CBRN Defense'],
];

export function localizeText(text: string, lang: LangCode): string {
  if (!text || lang === 'uz-latn') return text;
  if (lang === 'uz-cyrl') return toUzCyrl(text);
  const rules = lang === 'ru' ? DYNAMIC_PHRASES_RU : DYNAMIC_PHRASES_EN;
  let out = text;
  for (const [re, rep] of rules) {
    out = out.replace(re, rep);
  }
  return out;
}
