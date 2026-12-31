/**
 * Single source of truth for all public landing page copy and media slots.
 *
 * Replace placeholder slot strings below when final client copy is ready —
 * no layout or component changes required.
 */

export interface LandingNavLink {
  href: string
  label: string
}

export interface LandingLevelSlot {
  index: string
  level: string
  title: string
  description: string
}

export interface LandingDaySlot {
  day: string
  channel: 'Zoom' | 'Telegram' | 'Practice' | 'Rest'
  title: string
  timeSlot: string
}

export interface LandingStepSlot {
  index: string
  title: string
  description: string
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
      { href: '/#programs', label: 'Programs' },
      { href: '/#path', label: 'Path' },
      { href: '/pay', label: 'Pay fees' },
    ] as LandingNavLink[],
    ctaLabel: 'Register',
    portalLabel: 'Portal',
  },

  hero: {
    eyebrow: 'An Nahda Academy',
    /** Two-line serif display headline slot. */
    headlineLines: [
      'Structured Arabic study,',
      'guided in live small batches.',
    ],
    subline:
      'Subline slot — replace with the academy’s concise introduction explaining who this program is for and how live Zoom and Telegram classes work.',
    primaryCta: { label: 'View open batches', href: '#programs' },
    secondaryCta: { label: 'Student login', href: '/login' },
    image: {
      src: '/marketing/academy-primary.jpg',
      alt: 'Classical Arabic manuscript page',
      caption: 'Visual slot — replace with final hero photograph or course artwork',
    },
  },

  trustStrip: [
    'Live Zoom classes',
    'Daily Telegram practice',
    'Small cohort batches',
    'Asia/Dhaka schedule',
  ],

  contrast: {
    chapter: '01',
    eyebrow: 'Method',
    heading: 'Why live batches replace recorded libraries',
    problem: {
      label: 'The problem',
      title: 'Recorded courses stall without guidance',
      points: [
        'Problem point slot — videos pile up with no fixed class rhythm.',
        'Problem point slot — no teacher hears your recitation or corrects mistakes.',
        'Problem point slot — easy to fall behind with no cohort accountability.',
      ],
    },
    solution: {
      label: 'The approach',
      title: 'Live small batches keep you steady',
      points: [
        'Solution point slot — scheduled live sessions on Zoom with your teacher.',
        'Solution point slot — guided practice and follow-up in Telegram between classes.',
        'Solution point slot — one clear enrollment and monthly fee schedule.',
      ],
    },
  },

  learningPath: {
    chapter: '02',
    eyebrow: 'Learning path',
    heading: 'From foundation to fluency',
    intro:
      'Intro slot — brief note explaining how students move step by step across levels.',
    levels: [
      {
        index: '01',
        level: 'Basic',
        title: 'Foundation level title slot',
        description:
          'Level description slot — summarize reading, script, core vocabulary, and pronunciation outcomes.',
      },
      {
        index: '02',
        level: 'Intermediate',
        title: 'Intermediate level title slot',
        description:
          'Level description slot — summarize grammar, guided comprehension, and structured writing practice.',
      },
      {
        index: '03',
        level: 'Advanced',
        title: 'Advanced level title slot',
        description:
          'Level description slot — summarize classical texts, fluent analysis, and independent study readiness.',
      },
    ] as LandingLevelSlot[],
  },

  weekRoutine: {
    chapter: '03',
    eyebrow: 'A week here',
    heading: 'A steady weekly rhythm',
    intro:
      'Intro slot — replace with the academy’s actual class cadence (Asia/Dhaka time).',
    days: [
      {
        day: 'Sun',
        channel: 'Zoom',
        title: 'Live class slot',
        timeSlot: 'Time slot (BST)',
      },
      {
        day: 'Mon',
        channel: 'Telegram',
        title: 'Practice prompt slot',
        timeSlot: 'Async check-in',
      },
      {
        day: 'Tue',
        channel: 'Zoom',
        title: 'Live class slot',
        timeSlot: 'Time slot (BST)',
      },
      {
        day: 'Wed',
        channel: 'Telegram',
        title: 'Review & Q&A slot',
        timeSlot: 'Async check-in',
      },
      {
        day: 'Thu',
        channel: 'Zoom',
        title: 'Live class slot',
        timeSlot: 'Time slot (BST)',
      },
      {
        day: 'Fri',
        channel: 'Rest',
        title: 'Weekly pause',
        timeSlot: 'Revision at own pace',
      },
      {
        day: 'Sat',
        channel: 'Practice',
        title: 'Recap slot',
        timeSlot: 'Prepare for Sunday',
      },
    ] as LandingDaySlot[],
  },

  teacher: {
    chapter: '04',
    eyebrow: 'Teacher',
    heading: 'Led by your instructor',
    /** Drop a portrait path under /public/marketing/ and set it here. */
    photoSrc: null as string | null,
    photoAlt: 'Lead instructor portrait slot',
    photoPlaceholder: 'Teacher photo slot',
    name: 'Instructor name slot',
    role: 'Role / title slot',
    bio: 'Bio slot — replace with the teacher’s academic background, years of teaching, and approach to live classes.',
    credentials: [
      'Credential slot one',
      'Credential slot two',
      'Credential slot three',
    ],
  },

  programs: {
    chapter: '05',
    eyebrow: 'Programs',
    heading: 'Open batches',
    intro: 'Live batches currently open for enrollment from the academy catalog.',
    emptyLine: 'No batches are open for enrollment right now.',
    loadingLine: 'Loading open batches…',
    errorLine: 'Open batches could not be loaded right now.',
    enrollLabel: 'Enroll',
    fullLabel: 'Batch full',
    seatsLeftSuffix: 'seats left',
    entryLabel: 'Entry fee',
    monthlyLabel: 'Monthly fee',
    startsLabel: 'Starts',
  },

  joinSteps: {
    eyebrow: 'How to join',
    heading: 'Three short steps',
    steps: [
      {
        index: '01',
        title: 'Choose an open batch',
        description:
          'Step slot — review start date, available seats, and batch fee.',
      },
      {
        index: '02',
        title: 'Register & pay',
        description:
          'Step slot — create your student account and complete payment via SSLCommerz or manual fallback.',
      },
      {
        index: '03',
        title: 'Join your cohort',
        description:
          'Step slot — receive your Zoom and Telegram access once enrollment is confirmed.',
      },
    ] as LandingStepSlot[],
  },

  faq: {
    eyebrow: 'FAQ',
    heading: 'Common questions',
    items: [
      {
        question: 'Question slot 01 — Where are classes held?',
        answer:
          'Answer slot — replace with final wording confirming live classes run on Zoom with follow-up on Telegram.',
      },
      {
        question: 'Question slot 02 — How do enrollment and monthly payments work?',
        answer:
          'Answer slot — replace with final wording covering SSLCommerz online payment, manual verification fallback, and monthly due window.',
      },
      {
        question: 'Question slot 03 — Can a guardian pay without logging in?',
        answer:
          'Answer slot — replace with final wording noting guests can pay open dues via the Pay fees page using student ID, phone, or email.',
      },
      {
        question: 'Question slot 04 — Which level should I start with?',
        answer:
          'Answer slot — replace with final placement or beginner guidance from the teacher.',
      },
    ] as LandingFaqSlot[],
  },

  finalCta: {
    eyebrow: 'Enrollment',
    heading: 'Ready to begin with the next batch?',
    body: 'Closing line slot — replace with a calm one-sentence invitation to register or check open batches.',
    primaryLabel: 'Create student account',
    primaryHref: '/register',
  },

  footer: {
    tagline:
      'Enrollment and fee records for live Zoom and Telegram classes, on Asia/Dhaka time.',
    contactEmail: 'annahda.net@gmail.com',
    contactPhone: '+880 1717-215070',
    contactPhoneHref: '+8801717215070',
    addressLine: 'House 32, Road 1, Aram Model Town, Mohammadpur, Dhaka-1207',
    tradeLicense: '002806 · 07-084-002806',
    paymentBannerAlt: 'Supported SSLCommerz payment methods',
  },
} as const
