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
  level: string
  title: string
  line: string
}

export interface LandingDaySlot {
  day: string
  channel: 'Zoom' | 'Telegram' | 'Practice' | 'Rest'
  label: string
}

export interface LandingStepSlot {
  index: string
  title: string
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
    /** Strictly 3 links max + 1 CTA. */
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
    image: {
      src: '/marketing/academy-primary.jpg',
      alt: 'প্রাচীন আরবি পাণ্ডুলিপি',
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
    line: 'ভিডিও জমে থাকে; লাইভ ক্লাস এগিয়ে নেয়।',
    image: {
      src: '/marketing/program-arabic.jpg',
      alt: 'আরবি ক্যালিগ্রাফি রিলিফ',
    },
    problem: {
      label: 'সমস্যা',
      title: 'রেকর্ডেড কোর্স',
      points: ['নির্ধারিত সময় নেই', 'সরাসরি সংশোধন নেই', 'ধারাবাহিকতা থাকে না'],
    },
    solution: {
      label: 'সমাধান',
      title: 'লাইভ ছোট ব্যাচ',
      points: ['নির্ধারিত Zoom ক্লাস', 'শিক্ষকের তত্ত্বাবধান', 'Telegram অনুশীলন'],
    },
  },

  learningPath: {
    chapter: '০২',
    eyebrow: 'পাঠ্যক্রম',
    heading: 'তিন ধাপের পথ',
    line: 'শুরু থেকে সাবলীল পাঠ পর্যন্ত।',
    levels: [
      {
        index: '০১',
        level: 'বেসিক',
        title: 'ভিত্তি পর্যায়',
        line: 'হরফ, পড়া ও মৌলিক শব্দভান্ডার।',
      },
      {
        index: '০২',
        level: 'ইন্টারমিডিয়েট',
        title: 'মাঝারি পর্যায়',
        line: 'ব্যাকরণ ও বুঝে পড়ার চর্চা।',
      },
      {
        index: '০৩',
        level: 'অ্যাডভান্সড',
        title: 'উচ্চতর পর্যায়',
        line: 'মূল আরবি পাঠ ও বিশ্লেষণ।',
      },
    ] as LandingLevelSlot[],
  },

  weekRoutine: {
    chapter: '০৩',
    eyebrow: 'সাপ্তাহিক রুটিন',
    heading: 'সপ্তাহের ছন্দ',
    line: 'ক্লাস ও অনুশীলনের সহজ বিভাজন।',
    image: {
      src: '/marketing/journey.jpg',
      alt: 'মসজিদে নববি সবুজ গম্বুজ',
    },
    days: [
      { day: 'রবি', channel: 'Zoom', label: 'লাইভ ক্লাস' },
      { day: 'সোম', channel: 'Telegram', label: 'অনুশীলন' },
      { day: 'মঙ্গল', channel: 'Zoom', label: 'লাইভ ক্লাস' },
      { day: 'বুধ', channel: 'Telegram', label: 'প্রশ্নোত্তর' },
      { day: 'বৃহঃ', channel: 'Zoom', label: 'লাইভ ক্লাস' },
      { day: 'শুক্র', channel: 'Rest', label: 'বিরতি' },
      { day: 'শনি', channel: 'Practice', label: 'পুনরাবৃত্তি' },
    ] as LandingDaySlot[],
  },

  teacher: {
    chapter: '০৪',
    eyebrow: 'শিক্ষক',
    heading: 'আপনার শিক্ষক',
    line: 'প্রতিটি ব্যাচে সরাসরি তত্ত্বাবধান।',
    photoSrc: null as string | null,
    photoAlt: 'শিক্ষকের ছবির স্থান',
    photoPlaceholder: 'শিক্ষকের ছবি',
    name: 'শিক্ষকের নাম (স্লট)',
    role: 'পদবি ও পরিচয় (স্লট)',
    bio: 'সংক্ষিপ্ত পরিচিতি — চূড়ান্ত তথ্য এখানে বসবে।',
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
    seatsLeftSuffix: 'টি আসন',
    entryLabel: 'ভর্তি ফি',
    monthlyLabel: 'মাসিক ফি',
    startsLabel: 'শুরু',
  },

  joinSteps: {
    eyebrow: 'ভর্তি প্রক্রিয়া',
    heading: 'তিনটি সহজ ধাপ',
    line: 'নিবন্ধন থেকে ক্লাসে যোগদান।',
    steps: [
      { index: '০১', title: 'ব্যাচ বেছে নিন' },
      { index: '০২', title: 'SSLCommerz বা ম্যানুয়াল পেমেন্ট' },
      { index: '০৩', title: 'Zoom ও Telegram-এ যুক্ত হোন' },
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
        answer: 'SSLCommerz-এর মাধ্যমে অনলাইনে অথবা ম্যানুয়াল পেমেন্টে পরিশোধ করা যায়।',
      },
      {
        question: 'অভিভাবক কি লগইন ছাড়া ফি দিতে পারবেন?',
        answer: 'হ্যাঁ, “ফি পরিশোধ” পেজ থেকে স্টুডেন্ট আইডি, ফোন বা ইমেইল দিয়ে দেওয়া যায়।',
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
