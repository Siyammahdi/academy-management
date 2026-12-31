/**
 * Single source of truth for all public landing page copy & media slots (Bangla-first).
 *
 * Replace placeholder Bangla strings below when final client copy arrives.
 * English is kept only for the brand name and natural nouns (Zoom, Telegram, SSLCommerz).
 */

export interface LandingNavLink {
  href: string
  label: string
}

export interface LandingLevelSlot {
  index: string
  tag: string
  arabicExample: string
  arabicCaption: string
  arabicScale: 'letter' | 'word' | 'sentence'
  title: string
  line: string
  tone: 'light' | 'mid' | 'deep'
}

export interface LandingDaySlot {
  day: string
  fullDay: string
  channel: 'Zoom' | 'Telegram' | 'Practice' | 'Rest'
  label: string
  title: string
  time: string
  detail: string
  intensity: number // 1–3 visual bar
}

export interface LandingStepSlot {
  index: string
  title: string
  line: string
}

export interface LandingFaqSlot {
  question: string
  answer: string
}

export const LANDING_CONTENT = {
  brand: {
    name: 'An Nahda Academy',
    shortName: 'An Nahda',
  },

  nav: {
    links: [
      { href: '/#programs', label: 'কোর্সসমূহ' },
      { href: '/#path', label: 'পাঠ্যক্রম' },
      { href: '/pay', label: 'ফি পরিশোধ' },
    ] as LandingNavLink[],
    ctaLabel: 'নিবন্ধন',
    portalLabel: 'পোর্টাল',
  },

  hero: {
    eyebrow: 'An Nahda Academy',
    headlineLines: ['লাইভ ছোট ব্যাচে', 'গোছানো আরবি শিক্ষা'],
    subline: 'Zoom-এ লাইভ ক্লাস, Telegram-এ নিয়মিত অনুশীলন।',
    primaryCta: { label: 'খোলা ব্যাচ দেখুন', href: '#programs' },
    secondaryCta: { label: 'লগইন', href: '/login' },
    scrollCue: 'নিচে স্ক্রল করুন',
    image: {
      src: '/marketing/academy-primary.jpg',
      alt: 'প্রাচীন আরবি পাণ্ডুলিপি',
    },
    floatingCard: {
      liveLabel: 'চলমান ভর্তি',
      emptyTitle: 'পরবর্তী ব্যাচ শীঘ্রই',
      emptyLine: 'খোলা ব্যাচ দেখতে নিচে স্ক্রল করুন।',
      seatsSuffix: 'টি আসন বাকি',
    },
  },

  trustStrip: [
    'Zoom লাইভ ক্লাস',
    'Telegram অনুশীলন',
    'ছোট ব্যাচ',
    'ঢাকা সময় (BST)',
  ],

  contrast: {
    chapter: '০১',
    eyebrow: 'পদ্ধতি',
    heading: 'রেকর্ডেড নয়, লাইভ ব্যাচ',
    line: 'ভিডিও দেখা আর সরাসরি শেখার পার্থক্য।',
    closingLine: 'প্রশ্ন আটকে থাকলে শেখা আটকে যায়।',
    problem: {
      label: 'রেকর্ডেড কোর্স',
      title: 'ভিডিও জমে থাকে',
      videoLabel: 'রেকর্ডেড ভিডিও · ১২:৪৫',
      videoArabic: 'دَرْسٌ ٠٣',
      videoArabicSub: 'আরবি পাঠ (রেকর্ড)',
      videoProgressTime: '০৪:২২ / ১২:৪৫',
      steps: [
        'ভিডিও দেখলেন',
        'প্রশ্ন আটকে গেল',
        'উত্তর কবে পাবেন জানা নেই',
      ],
      commentPlaceholder: 'প্রশ্ন লিখুন… (উত্তরের সময় অনির্দিষ্ট)',
      commentStatus: 'কোনো উত্তর নেই',
    },
    solution: {
      label: 'লাইভ ছোট ব্যাচ',
      title: 'শিক্ষকের সাথে অগ্রগতি',
      tabTitle: 'An Nahda Live',
      boardArabicLetter: 'ع',
      boardArabicWord: 'عِلْمٌ',
      boardCaption: 'আইন · ইলমুন',
      ustazLabel: 'উস্তায',
      ustazNote: 'সরাসরি অডিও',
      students: [
        { name: 'আব্দুল্লাহ', status: 'hand' as const },
        { name: 'মাহমুদ', status: 'mic' as const },
        { name: 'তালহা', status: 'quiet' as const },
        { name: 'সাদিক', status: 'quiet' as const },
      ],
      steps: ['হাত তুললেন', 'উস্তায শুনলেন', 'সাথে সাথে উত্তর'],
      responseText: 'উস্তাযের সরাসরি উত্তর · তখনই সংশোধন',
    },
  },

  learningPath: {
    chapter: '০২',
    eyebrow: 'পাঠ্যক্রম',
    heading: 'তিন ধাপের যাত্রা',
    line: 'একটি হরফ থেকে পূর্ণ আরবি বাক্য — ধাপে ধাপে অগ্রগতি।',
    levels: [
      {
        index: '০১',
        tag: 'ধাপ ০১ · শুরু',
        arabicExample: 'ع',
        arabicCaption: 'হরফ · আইন',
        arabicScale: 'letter',
        title: 'ভিত্তি পর্যায়',
        line: 'হরফ চিনে শুদ্ধ উচ্চারণে পড়তে পারবেন।',
        tone: 'light',
      },
      {
        index: '০২',
        tag: 'ধাপ ০২ · গঠন',
        arabicExample: 'عِلْمٌ',
        arabicCaption: 'শব্দ · ইলমুন (জ্ঞান)',
        arabicScale: 'word',
        title: 'মাঝারি পর্যায়',
        line: 'শব্দ ও মৌলিক ব্যাকরণ বুঝে পড়বেন।',
        tone: 'mid',
      },
      {
        index: '০৩',
        tag: 'ধাপ ০৩ · পাঠ',
        arabicExample: 'العِلْمُ نُورٌ',
        arabicCaption: 'বাক্য · জ্ঞান আলোস্বরূপ',
        arabicScale: 'sentence',
        title: 'উচ্চতর পর্যায়',
        line: 'মূল আরবি বাক্য পড়ে অর্থ বিশ্লেষণ করবেন।',
        tone: 'deep',
      },
    ] as LandingLevelSlot[],
  },

  weekRoutine: {
    chapter: '০৩',
    eyebrow: 'সাপ্তাহিক রুটিন',
    heading: 'এক সপ্তাহের ছবি',
    line: 'যেকোনো দিন বেছে নিয়ে রুটিন দেখুন।',
    image: {
      src: '/marketing/journey.jpg',
      alt: 'মসজিদে নববি সবুজ গম্বুজ',
    },
    days: [
      {
        day: 'রবি',
        fullDay: 'রবিবার',
        channel: 'Zoom',
        label: 'লাইভ ক্লাস',
        title: 'মূল পাঠ ও অনুশীলন',
        time: 'সময় (BST স্লট)',
        detail: 'শিক্ষকের সাথে সরাসরি পাঠ ও প্রশ্নোত্তর।',
        intensity: 3,
      },
      {
        day: 'সোম',
        fullDay: 'সোমবার',
        channel: 'Telegram',
        label: 'অনুশীলন',
        title: 'গ্রুপ প্র্যাকটিস',
        time: 'যেকোনো সময়',
        detail: 'ছোট কাজ ও ভয়েস/টেক্সট অনুশীলন।',
        intensity: 2,
      },
      {
        day: 'মঙ্গল',
        fullDay: 'মঙ্গলবার',
        channel: 'Zoom',
        label: 'লাইভ ক্লাস',
        title: 'নতুন অধ্যায় ও সংশোধন',
        time: 'সময় (BST স্লট)',
        detail: 'আগের পাঠ ঝালাই ও পরবর্তী অংশ শুরু।',
        intensity: 3,
      },
      {
        day: 'বুধ',
        fullDay: 'বুধবার',
        channel: 'Telegram',
        label: 'প্রশ্নোত্তর',
        title: 'ফিডব্যাক ও সহায়তা',
        time: 'যেকোনো সময়',
        detail: 'কঠিন অংশ নিয়ে দ্রুত সমাধান।',
        intensity: 2,
      },
      {
        day: 'বৃহঃ',
        fullDay: 'বৃহস্পতিবার',
        channel: 'Zoom',
        label: 'লাইভ ক্লাস',
        title: 'সাপ্তাহিক মূল্যায়ন পাঠ',
        time: 'সময় (BST স্লট)',
        detail: 'সপ্তাহের পাঠ একসাথে অনুশীলন।',
        intensity: 3,
      },
      {
        day: 'শুক্র',
        fullDay: 'শুক্রবার',
        channel: 'Rest',
        label: 'বিরতি',
        title: 'বিশ্রাম ও নীরব পড়া',
        time: 'নিজের গতিতে',
        detail: 'নির্ধারিত ক্লাস নেই — হালকা রিভিশন।',
        intensity: 1,
      },
      {
        day: 'শনি',
        fullDay: 'শনিবার',
        channel: 'Practice',
        label: 'পুনরাবৃত্তি',
        title: 'পরবর্তী সপ্তাহের প্রস্তুতি',
        time: '৩০ মিনিট',
        detail: 'নোট দেখে রবিবারের ক্লাসের প্রস্তুতি।',
        intensity: 2,
      },
    ] as LandingDaySlot[],
  },

  teacher: {
    chapter: '০৪',
    eyebrow: 'শিক্ষক',
    heading: 'যাঁর কাছে শিখবেন',
    line: 'প্রতিটি ব্যাচে সরাসরি তত্ত্বাবধান।',
    photoSrc: null as string | null,
    photoAlt: 'শিক্ষকের ছবির স্থান',
    photoPlaceholder: 'শিক্ষকের ছবি',
    quote: '“সঠিক উচ্চারণ ও নিয়মিত চর্চাই আরবি শেখার সবচেয়ে সহজ পথ।”',
    name: 'শিক্ষকের নাম (স্লট)',
    role: 'প্রধান শিক্ষক · পদবি স্লট',
    bio: 'সংক্ষিপ্ত পরিচয় — চূড়ান্ত তথ্য এখানে যুক্ত হবে।',
    credentials: ['পরিচয় স্লট ১', 'পরিচয় স্লট ২', 'পরিচয় স্লট ৩'],
  },

  programs: {
    chapter: '০৫',
    eyebrow: 'কোর্সসমূহ',
    heading: 'খোলা ব্যাচ',
    line: 'বর্তমানে ভর্তির জন্য খোলা ব্যাচসমূহ।',
    emptyLine: 'এই মুহূর্তে কোনো ব্যাচে ভর্তি খোলা নেই।',
    loadingLine: 'লোড হচ্ছে…',
    errorLine: 'তথ্য লোড করা যায়নি।',
    enrollLabel: 'ভর্তি হোন',
    fullLabel: 'আসন পূর্ণ',
    seatsLeftSuffix: 'টি আসন বাকি',
    entryLabel: 'ভর্তি ফি',
    monthlyLabel: 'মাসিক ফি',
    startsLabel: 'শুরু',
  },

  joinSteps: {
    eyebrow: 'ভর্তি প্রক্রিয়া',
    heading: 'তিনটি সহজ ধাপ',
    line: 'নিবন্ধন থেকে ক্লাসে যোগদান।',
    steps: [
      { index: '০১', title: 'ব্যাচ বেছে নিন', line: 'আসন ও তারিখ দেখে নির্বাচন।' },
      { index: '০২', title: 'ফি পরিশোধ', line: 'SSLCommerz বা ম্যানুয়াল।' },
      { index: '০৩', title: 'ক্লাসে যোগদান', line: 'Zoom ও Telegram অ্যাক্সেস।' },
    ] as LandingStepSlot[],
  },

  faq: {
    eyebrow: 'প্রশ্নোত্তর',
    heading: 'সাধারণ প্রশ্ন',
    line: 'চূড়ান্ত উত্তর পরে যুক্ত হবে।',
    items: [
      {
        question: 'ক্লাস কোথায় হয়?',
        answer: 'সব লাইভ ক্লাস Zoom-এ এবং অনুশীলন Telegram-এ হয়।',
      },
      {
        question: 'ফি কীভাবে পরিশোধ করব?',
        answer: 'SSLCommerz অনলাইনে অথবা ম্যানুয়াল পেমেন্টে পরিশোধ করা যায়।',
      },
      {
        question: 'অভিভাবক কি লগইন ছাড়া ফি দিতে পারবেন?',
        answer: 'হ্যাঁ, “ফি পরিশোধ” পেজে স্টুডেন্ট আইডি, ফোন বা ইমেইল দিয়ে দেওয়া যায়।',
      },
      {
        question: 'কোন লেভেল থেকে শুরু করব?',
        answer: 'নতুনদের জন্য বেসিক লেভেল দিয়ে শুরু করা সহজ।',
      },
    ] as LandingFaqSlot[],
  },

  finalCta: {
    eyebrow: 'ভর্তি চলছে',
    heading: 'পরবর্তী ব্যাচে যুক্ত হোন',
    line: 'আসন সীমিত — আজই নিবন্ধন করুন।',
    primaryLabel: 'নিবন্ধন করুন',
    primaryHref: '/register',
  },

  footer: {
    tagline: 'Zoom ও Telegram লাইভ ক্লাসের ভর্তি ও ফি পোর্টাল।',
    contactEmail: 'annahda.net@gmail.com',
    contactPhone: '+880 1717-215070',
    contactPhoneHref: '+8801717215070',
    addressLine: 'বাড়ি ৩২, রোড ১, আরাম মডেল টাউন, মোহাম্মদপুর, ঢাকা-১২০৭',
    tradeLicense: '002806 · 07-084-002806',
    paymentBannerAlt: 'SSLCommerz payment methods',
  },
} as const
