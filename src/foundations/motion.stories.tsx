import { useState, useSyncExternalStore } from 'react'
import type * as React from 'react'
import { PlayIcon } from 'lucide-react'
import { expect, userEvent, within } from 'storybook/test'

import preview from '../../.storybook/preview'
import { Button } from '@/components/atoms/button'
import { durations, easings } from './tokens'

// Docs live in motion.mdx (what each token is for and the reduced-motion rule).
// The demos read tokens/custom/motion.tokens.json, so they follow any change to it.
const meta = preview.meta({ title: 'Foundations/Motion' })

const transitions = durations.filter((d) => d.name !== 'spin')
const spin = durations.find((d) => d.name === 'spin')
const slowest = transitions[transitions.length - 1]

/** A dot that slides along a track. `reduced` drops the transition, as reduced motion does. */
function Track({
  at,
  duration,
  easing,
  reduced = false,
}: {
  at: boolean
  duration: string
  easing: string
  reduced?: boolean
}) {
  return (
    <div aria-hidden="true" className="relative h-5 w-full max-w-80 rounded-full bg-muted">
      <span
        data-slot="motion-dot"
        className={`absolute top-0 size-5 rounded-full bg-primary ${reduced ? 'transition-none' : 'transition-[left] motion-reduce:transition-none'}`}
        style={{
          left: at ? 'calc(100% - 1.25rem)' : '0',
          transitionDuration: reduced ? undefined : duration,
          transitionTimingFunction: reduced ? undefined : easing,
        }}
      />
    </div>
  )
}

/** One Play button drives every row, so the rows can be compared side by side. */
function Demo({ children }: { children: (at: boolean) => React.ReactNode }) {
  const [at, setAt] = useState(false)
  return (
    <div className="flex flex-col gap-5">
      <Button variant="secondary" size="sm" className="self-start" iconLeft={<PlayIcon />} onClick={() => setAt((v) => !v)}>
        Play
      </Button>
      {children(at)}
    </div>
  )
}

function Row({ name, detail, children }: { name: string; detail: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[12rem_1fr] items-center gap-x-6 gap-y-1">
      <div>
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-muted-foreground">{detail}</p>
      </div>
      {children}
    </div>
  )
}

/** Each duration with `--mz-easing-standard`. Press Play to run them together. */
export const Durations = meta.story({
  render: () => (
    <Demo>
      {(at) =>
        transitions.map((d) => (
          <Row key={d.name} name={`duration/${d.name}`} detail={`${d.ms} ms. ${d.use}`}>
            <Track at={at} duration={d.cssVar} easing="var(--mz-easing-standard)" />
          </Row>
        ))
      }
    </Demo>
  ),
  play: async ({ canvasElement }) => {
    const dots = canvasElement.querySelectorAll<HTMLElement>('[data-slot="motion-dot"]')
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Play' }))
    // Each dot runs on its own token, so the demo can't drift from the token file.
    transitions.forEach((d, i) => {
      void expect(getComputedStyle(dots[i]).transitionDuration).toBe(`${d.ms / 1000}s`)
    })
  },
})

/** The loading spinner: one turn per `--mz-duration-spin`, linear, for as long as the action runs. */
export const Spin = meta.story({
  render: () => (
    <Row name="duration/spin" detail={`${spin?.ms} ms per turn, linear, loops. ${spin?.use ?? ''}`}>
      <Button loading className="justify-self-start">
        Save changes
      </Button>
    </Row>
  ),
})

/** The control points as a curve: time runs left to right, progress bottom to top. */
function Curve({ points }: { points: [number, number, number, number] }) {
  const [x1, y1, x2, y2] = points
  const p = (x: number, y: number) => `${4 + x * 56} ${60 - y * 56}`
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="size-16 shrink-0 text-primary">
      <rect x="4" y="4" width="56" height="56" fill="none" className="stroke-border" />
      <path d={`M${p(0, 0)} C${p(x1, y1)} ${p(x2, y2)} ${p(1, 1)}`} fill="none" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  )
}

/** Each easing, run at the slowest duration so the curve is easy to see. */
export const Easings = meta.story({
  render: () => (
    <Demo>
      {(at) =>
        easings.map((e) => (
          <Row key={e.name} name={`easing/${e.name}`} detail={`cubic-bezier(${e.points.join(', ')}). ${e.use}`}>
            <div className="flex items-center gap-4">
              <Curve points={e.points} />
              <Track at={at} duration={slowest.cssVar} easing={e.cssVar} />
            </div>
          </Row>
        ))
      }
    </Demo>
  ),
})

const reducedQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(reducedQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * The same change with full and reduced motion. The end state is identical; only the
 * movement goes.
 */
export const ReducedMotion = meta.story({
  render: function Render() {
    const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(reducedQuery).matches)
    return (
      <Demo>
        {(at) => (
          <>
            <Row name="Full motion" detail="duration/base, easing/standard">
              <Track at={at} duration="var(--mz-duration-base)" easing="var(--mz-easing-standard)" />
            </Row>
            <Row name="Reduced motion" detail="No transition: it jumps">
              <Track at={at} duration="var(--mz-duration-base)" easing="var(--mz-easing-standard)" reduced />
            </Row>
            <p className="text-sm text-muted-foreground" role="status">
              Reduced motion is <strong className="text-foreground">{reduced ? 'on' : 'off'}</strong> on this
              device{reduced ? ', so both rows jump.' : '.'}
            </p>
          </>
        )}
      </Demo>
    )
  },
})
