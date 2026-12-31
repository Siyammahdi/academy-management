import {
  HandIcon,
  MicIcon,
  MicOffIcon,
  UserRoundIcon,
} from 'lucide-react'

import { GeometricPattern } from '@/components/marketing/geometric-pattern'

const ARABIC_FONT =
  'var(--font-ar-display), "Noto Naskh Arabic", "Amiri", "Traditional Arabic", "Geeza Pro", serif'

const STUDENTS: Array<{
  name: string
  statusText: string
  micOn: boolean
  handRaised?: boolean
}> = [
  {
    name: 'আব্দুল্লাহ',
    statusText: 'হাত তুলেছেন',
    micOn: false,
    handRaised: true,
  },
  {
    name: 'মাহমুদ',
    statusText: 'কথা বলছেন',
    micOn: true,
  },
  {
    name: 'তালহা',
    statusText: 'শুনছেন',
    micOn: false,
  },
  {
    name: 'সাদিক',
    statusText: 'শুনছেন',
    micOn: false,
  },
]

const WAVE_BARS = [
  { h: 'h-3', scale: 0.45 },
  { h: 'h-5', scale: 0.92 },
  { h: 'h-6', scale: 0.65 },
  { h: 'h-4', scale: 1 },
  { h: 'h-6', scale: 0.78 },
  { h: 'h-5', scale: 0.55 },
  { h: 'h-3.5', scale: 0.9 },
  { h: 'h-5', scale: 0.6 },
  { h: 'h-3', scale: 0.4 },
]

/**
 * Premium tab/app-window visual showing an Arabic live audio class.
 * Ustaz is strictly voice-only (no video tile, no portrait, no female figures).
 * Student tiles show neutral avatar icons + Bangla names + mic/raised-hand state.
 */
export function HeroClassScene() {
  return (
    <div
      data-hero-window
      className="relative mx-auto w-full max-w-[22rem] pt-11 pb-16 sm:max-w-[25rem] sm:pt-11 sm:pb-14 md:mr-0 md:ml-auto lg:max-w-[29.5rem] lg:pt-10 lg:pb-12"
    >
      {/* Subtle offset flat hairline frame behind window */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-9 -right-2 bottom-18 left-2 rounded-2xl border border-ivory/20 sm:top-9 sm:bottom-16 lg:top-8 lg:bottom-14"
      />

      {/* Main App Window */}
      <div className="relative overflow-hidden rounded-2xl border border-sand bg-ivory text-ink shadow-md">
        {/* 1. Top tab bar */}
        <div
          data-scene-topbar
          className="flex items-center justify-between gap-2 border-b border-sand bg-[#F2ECE0] px-3 py-2.5 sm:px-4"
        >
          <div className="flex min-w-0 items-center gap-2">
            {/* 3 flat muted dots (emerald/sand palette) */}
            <div aria-hidden className="flex shrink-0 items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-deep/30" />
              <span className="size-2 rounded-full bg-emerald-mid/40" />
              <span className="size-2 rounded-full bg-[#C8B99F]" />
            </div>
            <span className="truncate font-sans text-[11px] font-medium text-ink sm:text-xs">
              An Nahda Live Class
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-sand bg-ivory px-2 py-0.5 font-sans text-[9.5px] font-semibold tracking-[0.12em] text-ink uppercase">
              <span
                data-scene-live-dot
                className="size-1.5 rounded-full bg-destructive"
              />
              LIVE
            </span>
            <span className="font-mono text-[10px] font-medium text-muted-foreground tabular-nums sm:text-[10.5px]">
              00:24:18
            </span>
          </div>
        </div>

        {/* Window body */}
        <div className="space-y-2.5 bg-[#F5F0E6] p-3 sm:space-y-3 sm:p-4">
          {/* 2. Dominating Main Arabic Whiteboard */}
          <div
            data-scene-board
            className="relative overflow-hidden rounded-xl border border-sand bg-[#FFFDF8] px-3.5 py-3.5 sm:px-5 sm:py-4"
          >
            {/* Subtle geometric lattice accent inside whiteboard */}
            <GeometricPattern
              opacity={0.045}
              className="absolute inset-0 text-emerald-deep"
            />

            {/* Lesson header & progress dots */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-emerald-mid sm:text-xs">
                পাঠ ০৪ · হরফ ও মাখরাজ
              </span>
              <div
                aria-label="পাঠের অগ্রগতি ৩ এর মধ্যে ৫"
                className="flex items-center gap-1"
              >
                <span className="size-1.5 rounded-full bg-emerald-mid" />
                <span className="size-1.5 rounded-full bg-emerald-mid" />
                <span className="h-1.5 w-3.5 rounded-full bg-emerald-deep" />
                <span className="size-1.5 rounded-full bg-sand" />
                <span className="size-1.5 rounded-full bg-sand" />
              </div>
            </div>

            {/* Large Arabic Lesson Showcase */}
            <div className="relative z-10 my-3 flex items-center justify-center gap-5 border-y border-dashed border-sand py-3.5 sm:gap-7 sm:py-4">
              {/* Subtle writing baseline rule */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-4 top-[57%] border-t border-sand/75"
              />

              <span
                dir="rtl"
                lang="ar"
                className="relative select-none text-[4.1rem] leading-[1.05] text-emerald-deep sm:text-[4.85rem]"
                style={{ fontFamily: ARABIC_FONT }}
              >
                ع
              </span>

              <span aria-hidden className="h-12 w-px shrink-0 bg-sand sm:h-14" />

              <span
                dir="rtl"
                lang="ar"
                className="relative select-none text-[2.65rem] leading-[1.35] text-emerald-deep sm:text-[3.3rem]"
                style={{ fontFamily: ARABIC_FONT }}
              >
                عِلْمٌ
              </span>
            </div>

            {/* Bangla pronunciation & meaning below */}
            <div className="relative z-10 grid grid-cols-2 divide-x divide-sand text-center">
              <div className="px-2">
                <p className="text-[10px] font-medium text-muted-foreground">
                  হরফ ও উচ্চারণ
                </p>
                <p className="mt-0.5 font-display text-sm font-semibold text-ink sm:text-[15px]">
                  আইন · ইলমুন
                </p>
              </div>
              <div className="px-2">
                <p className="text-[10px] font-medium text-muted-foreground">
                  বাংলা অর্থ
                </p>
                <p className="mt-0.5 font-display text-sm font-semibold text-ink sm:text-[15px]">
                  জ্ঞান, বিদ্যা
                </p>
              </div>
            </div>
          </div>

          {/* 3. Ustaz Voice Bar (voice-only, heard not seen) */}
          <div
            data-scene-voice
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-mid/40 bg-emerald-deep px-3.5 py-2.5 text-ivory sm:px-4"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-ivory/25 bg-emerald-mid text-ivory sm:size-9">
                <MicIcon className="size-4" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm leading-tight font-semibold text-ivory sm:text-[15px]">
                    উস্তায
                  </span>
                  <span className="rounded-full bg-ivory/15 px-1.5 py-0.5 text-[9px] font-medium leading-none text-ivory/90">
                    অডিও
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[10px] text-ivory/75 sm:text-[10.5px]">
                  সরাসরি পাঠ দিচ্ছেন
                </p>
              </div>
            </div>

            {/* Expressive animated voice waveform bars */}
            <div
              aria-hidden
              className="flex h-7 shrink-0 items-center gap-[3px] px-1"
            >
              {WAVE_BARS.map((bar, idx) => (
                <span
                  key={idx}
                  data-scene-wave
                  data-wave-scale={bar.scale}
                  className={`w-[3px] rounded-full bg-sand ${bar.h} origin-center`}
                />
              ))}
            </div>
          </div>

          {/* 4. Clearly readable Student Tiles (2x2: icon + Bangla name + mic + raised hand) */}
          <div className="grid grid-cols-2 gap-2">
            {STUDENTS.map((student) => (
              <div
                key={student.name}
                data-scene-student
                className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition-colors sm:px-3 ${
                  student.micOn
                    ? 'border-emerald-mid/60 bg-ivory'
                    : 'border-sand bg-ivory/95'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {/* Neutral avatar icon only — no faces/photos */}
                  <div className="relative shrink-0">
                    <span
                      className={`flex size-8 items-center justify-center rounded-full border ${
                        student.micOn
                          ? 'border-emerald-mid/40 bg-emerald-mid/12 text-emerald-deep'
                          : 'border-sand bg-[#EFE9DD] text-ink-muted'
                      }`}
                    >
                      <UserRoundIcon className="size-4" strokeWidth={1.9} />
                    </span>
                    {student.handRaised && (
                      <span
                        title="হাত তুলেছেন"
                        className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full border border-ivory bg-emerald-deep text-ivory"
                      >
                        <HandIcon className="size-2.5" strokeWidth={2.2} />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 leading-tight">
                    <p className="truncate text-xs font-semibold text-ink sm:text-[12.5px]">
                      {student.name}
                    </p>
                    <p
                      className={`mt-0.5 truncate text-[9.5px] sm:text-[10px] ${
                        student.micOn
                          ? 'font-medium text-emerald-mid'
                          : student.handRaised
                            ? 'font-medium text-emerald-deep'
                            : 'text-muted-foreground'
                      }`}
                    >
                      {student.statusText}
                    </p>
                  </div>
                </div>

                {/* Mic on/off indicator */}
                <span
                  aria-label={student.micOn ? 'মাইক চালু' : 'মাইক বন্ধ'}
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                    student.micOn
                      ? 'bg-emerald-mid text-ivory'
                      : 'bg-[#EFE9DD] text-muted-foreground'
                  }`}
                >
                  {student.micOn ? (
                    <MicIcon className="size-3" strokeWidth={2.2} />
                  ) : (
                    <MicOffIcon className="size-3" strokeWidth={2} />
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Chip 1: Arabic word card with Bangla meaning (top-right edge) */}
      <div
        data-hero-chip
        className="absolute -top-1 right-0 z-20 sm:-top-1 sm:-right-2 lg:-top-2 lg:-right-6"
      >
        <div
          data-chip-float="1"
          className="flex items-center gap-2.5 rounded-xl border border-sand bg-ivory px-3 py-2 text-ink shadow-md will-change-transform sm:px-3.5"
        >
          <span
            dir="rtl"
            lang="ar"
            className="text-[1.6rem] leading-[1.2] text-emerald-deep"
            style={{ fontFamily: ARABIC_FONT }}
          >
            قَلَمٌ
          </span>
          <span aria-hidden className="h-7 w-px bg-sand" />
          <div className="leading-tight">
            <p className="text-xs font-semibold text-ink sm:text-[13px]">কলম</p>
            <p className="text-[9.5px] text-muted-foreground">আরবি শব্দ</p>
          </div>
        </div>
      </div>

      {/* Floating Chip 2: Bangla student question bubble (bottom-left edge) */}
      <div
        data-hero-chip
        className="absolute bottom-0 left-0 z-20 sm:-bottom-1 sm:-left-4 lg:-bottom-1 lg:-left-8"
      >
        <div
          data-chip-float="2"
          className="max-w-[16rem] rounded-xl rounded-bl-xs border border-sand bg-ivory px-3.5 py-2.5 text-ink shadow-md will-change-transform sm:max-w-[18rem]"
        >
          <div className="flex items-center gap-1.5">
            <span className="flex size-4 items-center justify-center rounded-full bg-sand text-emerald-deep">
              <UserRoundIcon className="size-2.5" strokeWidth={2.2} />
            </span>
            <span className="text-[10px] font-semibold text-emerald-mid">
              আব্দুল্লাহ · প্রশ্ন
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-[1.45] font-medium text-ink sm:text-xs">
            উস্তায, &ldquo;ইলমুন&rdquo;-এর উচ্চারণ আরেকবার বলবেন?
          </p>
        </div>
      </div>
    </div>
  )
}
