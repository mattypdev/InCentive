'use client'

// ScrollJar.jsx: small jar fixed bottom-right that fills with coins as you scroll.
// Empty at the top of the page, full ("Jar full!") at the bottom. Click = back to top.
// Scroll updates touch the DOM directly (no React state per scroll) so the page stays smooth.

import { useEffect, useId, useRef } from 'react'
import styles from './ScrollJar.module.css'

const ROWS = 11, PER_ROW = 3, VALUE = 25 // 33 coins, $25 each

// lay coins in rows from the bottom; odd rows shift for a natural-looking pile
const COINS = Array.from({ length: ROWS * PER_ROW }, (_, i) => {
  const r = Math.floor(i / PER_ROW), c = i % PER_ROW
  const x = 22 + c * 18 + (r % 2 ? 9 : 0) - (r % 2 && c === 2 ? 27 : 0) + (((r * 7 + c * 3) % 5) - 2)
  const y = 89 - r * 5.6
  const rot = (((r * 5 + c * 11) % 9) - 4) * 2
  return { x, y, rot }
})

const JAR = 'M14 30 Q12 34 12 40 V88 Q12 95 19 95 H61 Q68 95 68 88 V40 Q68 34 66 30 Z'

export default function ScrollJar() {
  const clipId = useId().replace(/:/g, '')
  const jarRef = useRef(null)
  const pctRef = useRef(null)
  const coinRefs = useRef([])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const N = COINS.length
    let shown = 0, ticking = false

    const update = () => {
      ticking = false
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1
      const want = p >= 0.995 ? N : Math.floor(p * N)
      for (let i = shown; i < want; i++) {
        const el = coinRefs.current[i]; if (!el) continue
        el.style.opacity = '1'
        el.classList.remove(styles.drop)
        if (!reduce) {
          void el.getBBox()
          el.style.animationDelay = `${(i - shown) * 40}ms`
          el.classList.add(styles.drop)
        }
      }
      for (let i = want; i < shown; i++) {
        const el = coinRefs.current[i]; if (!el) continue
        el.style.opacity = '0'
        el.classList.remove(styles.drop)
      }
      shown = want
      const full = want === N
      if (pctRef.current) pctRef.current.textContent = full ? 'Jar full!' : `$${(want * VALUE).toLocaleString()}`
      jarRef.current?.classList.toggle(styles.full, full)
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update) } }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <button ref={jarRef} type="button" className={styles.jar} aria-label="Back to top" onClick={toTop}>
      <svg viewBox="0 0 80 100" aria-hidden="true">
        <defs><clipPath id={clipId}><path d={JAR} /></clipPath></defs>
        <path d={JAR} fill="#eef6ff" />
        <g clipPath={`url(#${clipId})`}>
          {COINS.map(({ x, y, rot }, i) => (
            <g key={i} ref={(el) => { coinRefs.current[i] = el }} className={styles.coin} style={{ opacity: 0 }}>
              <g transform={`translate(${x} ${y}) rotate(${rot})`}>
                <ellipse cx="0" cy="2" rx="9" ry="3.4" fill="#b45309" stroke="#1e293b" strokeWidth="1.4" />
                <ellipse cx="0" cy="0" rx="9" ry="3.4" fill="#f59e0b" stroke="#1e293b" strokeWidth="1.4" />
              </g>
            </g>
          ))}
        </g>
        <path d={JAR} fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M18 42 V82" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".9" />
        <rect x="16" y="20" width="48" height="11" rx="3" fill="#ff6f61" stroke="#1e293b" strokeWidth="2.5" />
        <path d="M22 25.5 H58" stroke="#fff" strokeWidth="1.5" strokeDasharray="3 3" opacity=".7" />
        <g className={styles.spark} stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round">
          <path d="M40 4 V12" /><path d="M22 8 L27 14" /><path d="M58 8 L53 14" />
        </g>
      </svg>
      <span ref={pctRef} className={styles.pct}>$0</span>
    </button>
  )
}
