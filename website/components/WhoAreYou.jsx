'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './WhoAreYou.module.css'

const PATHS = {
  student: {
    label: 'student', tab: 'Student', kicker: 'for students',
    title: ['Learn money the ', 'fun'],
    lede: 'Short lessons on budgeting, saving, credit and investing, made for middle and high schoolers. Ace a quiz, earn coins.',
    cta: 'Start learning free', href: '/learn',
    steps: [
      ['Pick an island', 'Each money topic is its own island on the learning map.'],
      ['Play the lessons', 'Six quick questions per lesson, plus true-or-false rounds.'],
      ['Stack your coins', 'Earn coins, keep your streak and unlock the next island.'],
    ],
  },
  teacher: {
    label: 'teacher', tab: 'Teacher', kicker: 'for teachers',
    title: ['Bring incentive to your ', 'classroom'],
    lede: 'Free, ready-to-teach personal finance lessons you can run as live quizzes with your whole class.',
    cta: 'Get teacher access', href: '/teach',
    steps: [
      ['Ready-made lessons', 'Slides and lessons for every topic, from budgeting to investing.'],
      ['Run it live', 'Play any lesson as a live quiz your class answers together.'],
      ['Book a volunteer', 'Have an incentive student volunteer lead a workshop for your class.'],
    ],
  },
  parent: {
    label: 'parent', tab: 'Parent', kicker: 'for parents',
    title: ['Help your kid get ', 'money-smart'],
    lede: 'Learn alongside your kids with the same lessons, and get easy ways to start talking about money at home.',
    cta: 'Explore with your kid', href: '/family',
    steps: [
      ['See what they learn', 'Browse every island and lesson your kid can play.'],
      ['Try it yourself', 'Take the same quizzes and compare scores.'],
      ['Talk about money', 'Simple conversation starters to keep the learning going at home.'],
    ],
  },
  volunteer: {
    label: 'volunteer', tab: 'Volunteer', kicker: 'for volunteers',
    title: ['Start a chapter at your ', 'school'],
    lede: 'Join 35+ student volunteers in 6 states. We give you the lessons, quiz kits and outreach scripts. You bring the people.',
    cta: 'Apply to lead a chapter',
    href: 'https://docs.google.com/forms/d/e/1FAIpQLScgWDzXExB0Xe86eI70V7-96cIr-A_0bcAXC41dGyyRl8JdXA/viewform?usp=dialog',
    steps: [
      ['Apply', 'A short form about you and your school.'],
      ['Get the chapter kit', 'Slides, quiz decks and scripts for reaching teachers and libraries.'],
      ['Run your first workshop', 'Teach your first group and add them to the 1,200 and counting.'],
    ],
  },
}

const ORDER = ['student', 'teacher', 'parent', 'volunteer']

export default function WhoAreYou() {
  const [active, setActive] = useState('student')
  const [picked, setPicked] = useState(false)
  const [shown, setShown] = useState('student')
  const [fading, setFading] = useState(false)
  const panelRef = useRef(null)

  useEffect(() => {
    if (active === shown) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setShown(active); return }
    setFading(true)
    const t = setTimeout(() => { setShown(active); setFading(false) }, 160)
    return () => clearTimeout(t)
  }, [active, shown])

  const pickTile = (k) => {
    setActive(k)
    setPicked(true)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    panelRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  const p = PATHS[shown]
  const isExternal = p.href.startsWith('http')

  return (
    <>
      <div className={styles.ask}>
        <h2>How do you want to use incentive? Start with who you are.</h2>
        <span className={styles.note}>pick one, we&apos;ll take it from there</span>
      </div>

      <div className={styles.tiles} role="group" aria-label="Who are you?">
        {ORDER.map((k) => (
          <button key={k} type="button"
            className={`${styles.tile} ${styles[k]}`}
            aria-pressed={picked && active === k}
            onClick={() => pickTile(k)}>
            <small>I am a</small>
            <b>{PATHS[k].label}</b>
            <i aria-hidden="true">↓</i>
          </button>
        ))}
      </div>

      <section ref={panelRef} className={styles.panel} data-path={active} aria-live="polite">
        <div className={styles.wrap}>
          <div className={styles.tabs} role="tablist" aria-label="Paths">
            {ORDER.map((k) => (
              <button key={k} type="button" role="tab"
                aria-selected={active === k}
                onClick={() => setActive(k)}>
                {PATHS[k].tab}
              </button>
            ))}
          </div>
          <div className={styles.body} style={{ opacity: fading ? 0 : 1 }}>
            <div>
              <div className={styles.kicker}>{p.kicker}</div>
              <h2 className={styles.title}>
                {p.title[0]}<span>{p.title[1]}</span>
              </h2>
              <p className={styles.lede}>{p.lede}</p>
              <a
                className={styles.cta}
                href={p.href}
                {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {p.cta} <span aria-hidden="true">→</span>
              </a>
            </div>
            <ol className={`${styles.steps} ${styles['d' + shown[0].toUpperCase() + shown.slice(1)]}`}>
              {p.steps.map(([h, t]) => (
                <li key={h}><b>{h}</b><span>{t}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  )
}
