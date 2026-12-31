import { HandIcon, MicIcon, MicOffIcon, SendIcon } from 'lucide-react'

import { GeometricPattern } from '@/components/marketing/geometric-pattern'

const ARABIC_FONT =
  '"Noto Naskh Arabic", "Amiri", "Traditional Arabic", "Geeza Pro", serif'

const STUDENTS: Array<{
  initials: string
  status: 'hand' | 'mic' | 'quiet'
  tone: 'emerald' | 'sand' | 'warm'
  label: string
}> = [
  { initials: 'আ', status: 'hand', tone: 'sand', label: 'হাত তোলা' },
  { initials: 'ম', status: 'mic', tone: 'emerald', label: 'মাইক চালু' },
  { initials: 'ত', status: 'quiet', tone: 'warm', label: 'যুক্ত' },
  { initials: 'স', status: 'quiet', tone: 'sand', label: 'যুক্ত' },
]

const WAVE_BARS = [
  { h: 'h-2', scale: 0.45 },
  { h: 'h-3.5', scale: 0.95 },
  { h: 'h-4', scale: 0.7 },
  { h: 'h-3', scale: 1 },
  { h: 'h-2', scale: 0.5 },
]

/**
 * Editorial flat-vector portrait of a male Arabic teacher (beard, white topi,
 * modest emerald jubbah) seated beside a classroom desk edge.
 * Strictly modest Islamic illustration — no gradients, glow, or photorealism.
 */
function TeacherPortraitSvg() {
  return (
    <svg
      viewBox="0 0 120 136"
      role="img"
      aria-label="উস্তাদের ইলাস্ট্রেশন"
      className="h-full w-full"
    >
      {/* Calm parchment backdrop & subtle interior arch */}
      <rect width="120" height="136" fill="#EFE9DD" />
      <path
        d="M 16 136 L 16 66 A 44 44 0 0 1 104 66 L 104 136 Z"
        fill="#E4DBCA"
      />

      {/* Shoulders & modest emerald jubbah/panjabi */}
      <path
        d="M 6 136 C 8 106, 22 92, 43 87 L 77 87 C 98 92, 112 106, 114 136 Z"
        fill="#0A3527"
      />
      {/* Tonal fold on right shoulder for clean flat depth */}
      <path
        d="M 76 87 C 96 92, 108 106, 112 136 L 86 136 C 85 116, 82 98, 74 88 Z"
        fill="#14614A"
      />
      {/* Collar inner shadow & modest ivory band collar */}
      <path
        d="M 44 85 L 60 99 L 76 85 L 72 82 L 48 82 Z"
        fill="#FAF7F0"
      />
      <path
        d="M 56 95 L 60 99 L 64 95 L 64 118 L 56 118 Z"
        fill="#14614A"
      />
      <circle cx="60" cy="105" r="1.4" fill="#E8DFCE" />
      <circle cx="60" cy="112" r="1.4" fill="#E8DFCE" />

      {/* Neck */}
      <path d="M 51 74 L 69 74 L 71 86 C 64 91, 56 91, 49 86 Z" fill="#C49A78" />
      <path d="M 51 76 Q 60 83 69 76 L 69 80 Q 60 85 51 80 Z" fill="#B18666" />

      {/* Ears */}
      <ellipse cx="38.5" cy="54" rx="3.8" ry="6.2" fill="#BE9371" />
      <ellipse cx="81.5" cy="54" rx="3.8" ry="6.2" fill="#BE9371" />

      {/* Face */}
      <path
        d="M 40 44 C 40 31, 80 31, 80 44 L 80 56 C 80 71, 71 81, 60 81 C 49 81, 40 71, 40 56 Z"
        fill="#C99F7E"
      />

      {/* Side hair peeking softly beneath topi, tapering into beard */}
      <path
        d="M 39.2 39 L 43 39 L 42.6 58 L 40 57.5 C 39.4 53, 39.2 46, 39.2 39 Z"
        fill="#2B2622"
      />
      <path
        d="M 77 39 L 80.8 39 C 80.8 46, 80.6 53, 80 57.5 L 77.4 58 Z"
        fill="#2B2622"
      />

      {/* Well-groomed full beard with clean editorial contour */}
      <path
        d="M 39.8 55.5 C 40.5 60, 44 63.2, 48.5 64 C 52 64.6, 54.8 66.2, 60 66.2 C 65.2 66.2, 68 64.6, 71.5 64 C 76 63.2, 79.5 60, 80.2 55.5 L 80.4 59.5 C 80.4 76.2, 71 87.2, 60 88 C 49 87.2, 39.6 76.2, 39.6 59.5 Z"
        fill="#2B2622"
      />
      {/* Subtle tonal flat beard shaping */}
      <path
        d="M 45 72 C 49 80, 54.5 84, 60 84.5 C 65.5 84, 71 80, 75 72 C 72 81, 66.5 86.5, 60 87 C 53.5 86.5, 48 81, 45 72 Z"
        fill="#201C18"
      />
      {/* Clean lower chin skin opening below mouth */}
      <ellipse cx="60" cy="67.5" rx="7.2" ry="3.2" fill="#C99F7E" />
      {/* Neat mustache */}
      <path
        d="M 52 63.4 Q 56 61 60 62.6 Q 64 61 68 63.4 L 67 65.3 Q 60 63.4 53 65.3 Z"
        fill="#2B2622"
      />
      {/* Calm warm smile */}
      <path
        d="M 56 67 Q 60 69 64 67"
        fill="none"
        stroke="#8B5E42"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Brows */}
      <path
        d="M 46.5 47.2 Q 51 45.2 55.5 47.2"
        fill="none"
        stroke="#26231F"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M 64.5 47.2 Q 69 45.2 73.5 47.2"
        fill="none"
        stroke="#26231F"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Calm attentive eyes */}
      <ellipse cx="51.2" cy="52" rx="2.1" ry="2.3" fill="#1E1C19" />
      <ellipse cx="68.8" cy="52" rx="2.1" ry="2.3" fill="#1E1C19" />
      {/* Tiny crisp catchlight */}
      <circle cx="51.9" cy="51.2" r="0.6" fill="#FAF7F0" />
      <circle cx="69.5" cy="51.2" r="0.6" fill="#FAF7F0" />

      {/* Minimalist nose bridge */}
      <path
        d="M 60 49.5 L 59 58.2 Q 60 59.5 62 58.2"
        fill="none"
        stroke="#A97E5D"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* White topi / prayer cap */}
      <path
        d="M 37.5 41.5 C 37.5 22.8, 46.8 16, 60 16 C 73.2 16, 82.5 22.8, 82.5 41.5 Z"
        fill="#FAF7F0"
        stroke="#DDD2BE"
        strokeWidth="1"
      />
      {/* Topi decorative stitched band */}
      <rect
        x="37.5"
        y="36.2"
        width="45"
        height="5.5"
        rx="1.2"
        fill="#F2ECE0"
        stroke="#DDD2BE"
        strokeWidth="0.9"
      />
      {/* Subtle geometric band ticks */}
      <path
        d="M 44 36.6 V 41.2 M 50 36.6 V 41.2 M 56 36.6 V 41.2 M 62 36.6 V 41.2 M 68 36.6 V 41.2 M 74 36.6 V 41.2"
        stroke="#D2C5AE"
        strokeWidth="0.8"
      />
      {/* Subtle crown rib */}
      <path
        d="M 60 17.5 C 55 24, 53.5 30, 53.5 36 M 60 17.5 C 65 24, 66.5 30, 66.5 36"
        fill="none"
        stroke="#E8DFCE"
        strokeWidth="0.9"
      />

      {/* Quiet desk rail at bottom */}
      <rect x="0" y="124" width="120" height="12" fill="#E8DFCE" />
      <rect x="0" y="124" width="120" height="1.5" fill="#D5C8B1" />

      {/* Subtle wooden pointer stylus angled toward the whiteboard */}
      <line
        x1="93"
        y1="122"
        x2="112"
        y2="98"
        stroke="#E8DFCE"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="112" cy="98" r="1.8" fill="#14614A" />
    </svg>
  )
}

/**
 * Bespoke live online Arabic class illustration placed inside the hero arch window.
 * Uses CSS/SVG editorial components in deep emerald, ivory, and warm sand.
 */
export function HeroClassScene() {
  return (
    <div
      data-hero-arch
      className="relative mx-auto w-full max-w-[19.5rem] pt-6 pb-16 sm:max-w-[22.5rem] sm:pt-4 sm:pb-10 md:mr-0 md:ml-auto lg:max-w-[25rem] lg:pt-2 lg:pb-8"
    >
      {/* Offset outer hairline arch frame */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-4 -right-2.5 bottom-18 left-3 rounded-t-full border border-ivory/25 sm:top-2 sm:bottom-12 lg:top-0 lg:bottom-10"
      />

      {/* Main arch window */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full border border-ivory/35 bg-emerald-deep shadow-sm">
        {/* Subtle flat geometric Islamic lattice */}
        <GeometricPattern
          opacity={0.09}
          className="absolute inset-0 text-sand"
        />

        {/* Delicate inner arch hairline */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-2 rounded-t-full border border-sand/15"
        />

        {/* Inner parallax layer */}
        <div
          data-hero-scene-inner
          className="relative z-10 flex h-full w-full flex-col justify-start px-4 pt-[17%] pb-10 will-change-transform sm:px-5 sm:pt-[18%] sm:pb-12"
        >
          {/* 1. Top live session bar (fits cleanly inside dome apex) */}
          <div
            data-scene-topbar
            className="mx-auto flex items-center gap-1.5"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sand/80 bg-ivory px-2.5 py-0.5 font-sans text-[10px] font-semibold tracking-[0.14em] text-ink uppercase shadow-xs">
              <span
                data-scene-live-dot
                className="size-1.5 rounded-full bg-destructive"
              />
              Live
            </span>
            <span className="inline-flex items-center rounded-full border border-ivory/25 bg-[#06241A] px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-ivory/90 tabular-nums">
              00:24:18
            </span>
          </div>

          {/* 2. Main teacher + whiteboard stage tile */}
          <div
            data-scene-teacher
            className="mt-2.5 rounded-lg border border-sand bg-ivory p-2 text-ink shadow-md sm:mt-3 sm:p-2.5"
          >
            <div className="grid grid-cols-12 gap-2">
              {/* Stylized male teacher tile */}
              <div className="relative col-span-6 overflow-hidden rounded-md border border-sand/90 bg-[#EFE9DD] aspect-[120/136]">
                <TeacherPortraitSvg />
                <span className="absolute bottom-1.5 left-1.5 rounded-sm bg-emerald-deep/95 px-1.5 py-0.5 text-[9px] font-medium leading-none text-ivory">
                  উস্তাদ
                </span>
              </div>

              {/* Whiteboard showing one large Arabic letter + Bangla meaning */}
              <div className="relative col-span-6 flex flex-col items-center justify-between overflow-hidden rounded-md border border-sand bg-[#FFFDF8] px-1.5 py-2">
                {/* Minimal top board clip bar */}
                <span
                  aria-hidden
                  className="h-[3px] w-7 rounded-full bg-emerald-mid/30"
                />

                {/* Subtle writing guide lines */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-2.5 top-[39%] flex flex-col gap-5"
                >
                  <span className="block border-t border-dashed border-sand" />
                  <span className="block border-t border-sand/85" />
                </div>

                {/* Single large Arabic letter */}
                <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-0.5">
                  <span
                    dir="rtl"
                    lang="ar"
                    className="select-none text-[3.4rem] leading-[1.05] text-emerald-deep sm:text-[3.9rem]"
                    style={{ fontFamily: ARABIC_FONT }}
                  >
                    ع
                  </span>
                  <div className="mt-1 text-center">
                    <p className="font-display text-[12px] leading-tight font-semibold text-ink sm:text-[13px]">
                      আইন
                    </p>
                    <p className="mt-0.5 text-[9px] leading-tight text-muted-foreground sm:text-[9.5px]">
                      সঠিক উচ্চারণ
                    </p>
                  </div>
                </div>

                {/* Minimal board ledge with marker */}
                <div
                  aria-hidden
                  className="flex h-1 w-full items-center justify-end rounded-full bg-sand/80 px-1"
                >
                  <span className="h-[3px] w-3.5 rounded-full bg-emerald-mid" />
                </div>
              </div>
            </div>

            {/* Subtle footer inside teacher stage: topic + live audio waveform */}
            <div className="mt-2 flex items-center justify-between border-t border-sand/80 pt-1.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-emerald-mid" />
                <span>হরফ ও মাখরাজ পাঠ</span>
              </span>

              {/* Audio waveform bars animating near teacher tile */}
              <div
                aria-hidden
                className="flex h-4 items-end gap-[2.5px] rounded-full bg-secondary/70 px-2 py-0.5"
              >
                {WAVE_BARS.map((bar, idx) => (
                  <span
                    key={idx}
                    data-scene-wave
                    data-wave-scale={bar.scale}
                    className={`w-[2.5px] rounded-full bg-emerald-mid ${bar.h} origin-bottom`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 3. Row of 4 small student tiles (strict parda: initials in circles only) */}
          <div className="mt-3 grid grid-cols-4 gap-1.5 sm:mt-3.5 sm:gap-2">
            {STUDENTS.map((student) => {
              const avatarClass =
                student.tone === 'emerald'
                  ? 'bg-emerald-mid/15 text-emerald-deep border-emerald-mid/35'
                  : student.tone === 'sand'
                    ? 'bg-sand text-ink border-[#D7CBB6]'
                    : 'bg-[#EFE9DD] text-ink border-sand'

              return (
                <div
                  key={student.initials}
                  data-scene-student
                  className={`relative flex flex-col items-center rounded-md border bg-ivory px-1 py-2 text-ink shadow-xs ${
                    student.status === 'mic'
                      ? 'border-b-2 border-sand border-b-emerald-mid'
                      : 'border-sand/90'
                  }`}
                >
                  {/* Circular initials avatar only */}
                  <div className="relative">
                    <span
                      className={`flex size-8 items-center justify-center rounded-full border font-sans text-xs font-semibold sm:size-9 sm:text-[13px] ${avatarClass}`}
                    >
                      {student.initials}
                    </span>

                    {/* Status badge */}
                    {student.status === 'hand' && (
                      <span
                        title="হাত তুলেছেন"
                        className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full border border-ivory bg-emerald-deep text-ivory"
                      >
                        <HandIcon className="size-2.5" strokeWidth={2.2} />
                      </span>
                    )}
                    {student.status === 'mic' && (
                      <span
                        title="মাইক চালু"
                        className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full border border-ivory bg-emerald-mid text-ivory"
                      >
                        <MicIcon className="size-2.5" strokeWidth={2.2} />
                      </span>
                    )}
                    {student.status === 'quiet' && (
                      <span
                        aria-hidden
                        className="absolute -top-1 -right-1 flex size-3.5 items-center justify-center rounded-full border border-ivory bg-[#E2DACB] text-muted-foreground"
                      >
                        <MicOffIcon className="size-2" strokeWidth={2} />
                      </span>
                    )}
                  </div>

                  <span className="mt-1 whitespace-nowrap text-[9px] leading-none font-medium text-muted-foreground">
                    {student.label}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Spacious quiet base inside arch so overlapping chips never hit text */}
        </div>
      </div>

      {/* Floating Chip 1: Arabic word + Bangla meaning (top-right curve shoulder) */}
      <div
        data-hero-chip
        className="absolute top-0 right-0 z-20 sm:top-[2%] sm:-right-2 lg:top-[7%] lg:-right-9"
      >
        <div
          data-chip-float="1"
          className="flex items-center gap-2.5 rounded-lg border border-sand bg-ivory px-3 py-2 text-ink shadow-md will-change-transform"
        >
          <span
            dir="rtl"
            lang="ar"
            className="text-[1.45rem] leading-none text-emerald-deep"
            style={{ fontFamily: ARABIC_FONT }}
          >
            عِلْم
          </span>
          <span aria-hidden className="h-6 w-px bg-sand" />
          <div className="leading-tight">
            <p className="text-xs font-semibold text-ink">জ্ঞান</p>
            <p className="text-[9.5px] text-muted-foreground">আরবি শব্দ</p>
          </div>
        </div>
      </div>

      {/* Floating Chip 2: Student question chat bubble in Bangla (bottom-left edge) */}
      <div
        data-hero-chip
        className="absolute bottom-7 left-0 z-20 sm:bottom-2 sm:-left-6 lg:bottom-0 lg:-left-11"
      >
        <div
          data-chip-float="2"
          className="max-w-[13.5rem] rounded-xl rounded-bl-xs border border-sand bg-ivory px-3 py-2 text-ink shadow-md will-change-transform sm:max-w-[14.25rem] sm:py-2.5"
        >
          <div className="flex items-center gap-1.5">
            <span className="flex size-4 items-center justify-center rounded-full bg-sand text-[9px] font-semibold text-emerald-deep">
              আ
            </span>
            <span className="text-[10px] font-medium text-emerald-mid">
              শিক্ষার্থীর প্রশ্ন
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-[1.4] font-medium text-ink sm:text-[11.5px]">
            উস্তাদ, উচ্চারণটা আরেকবার বলবেন?
          </p>
        </div>
      </div>

      {/* Floating Chip 3: Telegram practice chip (staggered bottom-right) */}
      <div
        data-hero-chip
        className="absolute -bottom-3 right-0 z-20 sm:right-[-0.35rem] sm:bottom-5 lg:-right-8 lg:bottom-3"
      >
        <div
          data-chip-float="3"
          className="inline-flex items-center gap-1.5 rounded-full border border-ivory/35 bg-[#06241A] px-3 py-1.5 text-[11px] font-medium text-ivory shadow-md will-change-transform"
        >
          <span className="flex size-4 items-center justify-center rounded-full bg-emerald-mid text-ivory">
            <SendIcon className="size-2.5" strokeWidth={2.2} />
          </span>
          <span>Telegram practice</span>
        </div>
      </div>
    </div>
  )
}
