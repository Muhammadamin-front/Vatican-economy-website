import { useEffect, useRef, useState } from "react"
import { ArrowDown } from "lucide-react"
import { Corners, FleuronRule } from "@/components/Ornament"
import { PRESENTER } from "@/lib/data"
import { scrollToId } from "@/lib/scroll"
import { cn, delay, prefersReducedMotion } from "@/lib/utils"

/** The title sentence, split where its emphasis changes. */
const SEGMENTS: { text: string; className?: string }[] = [
  { text: `${PRESENTER.name}ning`, className: "font-medium text-hedge-deep" },
  { text: " " },
  { text: `«${PRESENTER.subject}»`, className: "text-gilt" },
  { text: " fanidan " },
  { text: "Vatikan davlati iqtisodiyotiga", className: "text-hedge-deep" },
  { text: " tayyorlagan animatsiyali taqdimoti" },
]
const TOTAL = SEGMENTS.reduce((n, s) => n + s.text.length, 0)
const START_MS = 1100
const CHAR_MS = 34

/**
 * Typewriter that restarts every time the cover comes back into view. Every
 * character is laid out from the first frame (untyped ones are transparent),
 * so the big type never reflows while it is being written.
 */
function useTypewriter<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) {
      setTyped(TOTAL)
      return
    }
    let timer = 0
    let tick = 0
    const run = () => {
      window.clearTimeout(timer)
      window.clearInterval(tick)
      setTyped(0)
      timer = window.setTimeout(() => {
        let n = 0
        tick = window.setInterval(() => {
          n += 1
          setTyped(n)
          if (n >= TOTAL) window.clearInterval(tick)
        }, CHAR_MS)
      }, START_MS)
    }
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && run(), { threshold: 0.6 })
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
      window.clearInterval(tick)
    }
  }, [])

  return { ref, typed, done: typed >= TOTAL }
}

/** The crossed keys of the Vatican arms, engraved line by line behind the title. */
function KeysDrawing({ className }: { className?: string }) {
  const key = (stroke: string, rot: number, d: number) => (
    <g transform={`rotate(${rot} 32 30)`} stroke={stroke} strokeWidth="1.1" fill="none" strokeLinecap="round">
      <circle className="cover-draw" style={{ animationDelay: `${d}ms` }} cx="32" cy="50" r="6" pathLength={1} />
      <path className="cover-draw" style={{ animationDelay: `${d + 300}ms` }} d="M32 44 V8" pathLength={1} />
      <path className="cover-draw" style={{ animationDelay: `${d + 700}ms` }} d="M32 12 H39 V16 H35 M32 19 H38" pathLength={1} />
    </g>
  )
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("overflow-visible", className)}>
      <circle className="cover-draw" cx="32" cy="32" r="30" fill="none" stroke="var(--color-stone)" strokeWidth="0.5" pathLength={1} />
      {key("var(--color-statuary)", 38, 300)}
      {key("var(--color-gilt)", -38, 600)}
      <path className="cover-draw" style={{ animationDelay: "1500ms" }} d="M22 60 H42" stroke="var(--color-gilt)" strokeWidth="1" strokeLinecap="round" pathLength={1} />
    </svg>
  )
}

export function Cover() {
  const { ref, typed, done } = useTypewriter<HTMLElement>()
  let left = typed

  return (
    <section ref={ref} id="muqova" data-stop aria-label="Muqova" className="raked relative isolate h-svh min-h-[680px] overflow-hidden max-md:h-auto max-md:min-h-svh">
      <KeysDrawing className="pointer-events-none absolute top-1/2 right-[5%] -z-10 size-[min(56vh,28vw)] -translate-y-1/2 max-lg:top-[10%] max-lg:right-[-8%] max-lg:size-[42vw] max-lg:translate-y-0 max-lg:opacity-40 max-md:hidden" />

      <div className="relative m-[clamp(0.75rem,2vw,1.5rem)] flex h-[calc(100%-2*clamp(0.75rem,2vw,1.5rem))] flex-col border border-gilt/40 px-[clamp(1.25rem,4.5vw,4.5rem)] pt-12 pb-10 lg:pt-12">
        <Corners />

        <div className="text-center" data-rev>
          <p className="engr text-[clamp(1.05rem,1.9vw,1.75rem)] leading-tight tracking-[0.14em] text-hedge-deep uppercase">{PRESENTER.university}</p>
          <p className="mt-2 text-[clamp(1rem,1.5vw,1.4rem)] text-muted">{PRESENTER.faculty}</p>
          <FleuronRule className="mx-auto mt-5 max-w-[22rem]" />
        </div>

        <div className="my-auto w-full py-10 lg:max-w-[66%]">
          <p className="engr flex items-center gap-3 text-[clamp(1rem,1.5vw,1.4rem)] tracking-[0.14em] text-muted" data-rev style={delay(250)}>
            <span aria-hidden="true" className="h-px w-10 bg-gilt" />
            {PRESENTER.group} talabasi
          </p>

          <h1 className="mt-5 text-[clamp(1.9rem,4.1vw,4.5rem)] leading-[1.1] font-light tracking-[-0.01em] text-text" aria-label={SEGMENTS.map((s) => s.text).join("")}>
            <span aria-hidden="true">
              {SEGMENTS.map((s, i) => {
                const shown = Math.max(0, Math.min(s.text.length, left))
                // The caret sits in the one segment that is still being written.
                const caretHere = !done && left >= 0 && left < s.text.length
                left -= s.text.length
                return (
                  <span key={i} className={s.className}>
                    {s.text.slice(0, shown)}
                    {caretHere && <span className="cover-caret" />}
                    <span className="text-transparent">{s.text.slice(shown)}</span>
                  </span>
                )
              })}
              {done && <span className="cover-caret cover-caret--idle" />}
            </span>
          </h1>
        </div>

        <div className={cn("flex flex-wrap items-end justify-between gap-6 transition-opacity duration-1000", done ? "opacity-100" : "opacity-0")}>
          <p className="engr text-[clamp(0.95rem,1.3vw,1.2rem)] tracking-[0.14em] text-muted">Farg‘ona · MMXXVI</p>
          <button
            type="button"
            onClick={() => scrollToId("kirish")}
            className="group inline-flex h-14 items-center gap-4 bg-hedge pr-3 pl-7 text-spray outline-1 outline-offset-4 outline-hedge transition-[outline-offset,background-color] duration-500 hover:bg-hedge-mid hover:outline-offset-[7px]"
          >
            <span className="label tracking-[0.18em]">Taqdimotni boshlash</span>
            <span className="grid size-9 place-items-center border border-gilt-light/50 text-gilt-light">
              <ArrowDown className="size-4 motion-safe:animate-bounce" strokeWidth={1.6} />
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
