import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

/** Number that eases to its new value. Always settles on the exact value, even if animation frames are throttled. */
export function Counter({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (reduce || !Number.isFinite(value) || !Number.isFinite(from.current)) {
      from.current = value
      setShown(value)
      return
    }
    const c = animate(from.current, value, {
      duration: 0.6,
      ease: 'easeOut',
      onUpdate: (v) => { from.current = v; setShown(v) },
      onComplete: () => { from.current = value; setShown(value) },
    })
    // Fallback: background tabs pause animation frames, which would leave a stale number on screen.
    const t = setTimeout(() => { from.current = value; setShown(value) }, 800)
    return () => { c.stop(); clearTimeout(t) }
  }, [value, reduce])
  return <>{format(shown)}</>
}
