'use client'
import { useState } from 'react'
import Link from 'next/link'
import { MEDIA, ARTICLES } from './impactData'

function MediaPlayer({ item }) {
  if (!item) return null
  if (item.type === 'video') {
    return (
      <video className="ip-player-video" controls preload="metadata" playsInline>
        <source src={item.src} type="video/mp4" />
      </video>
    )
  }
  return (
    <iframe
      className="ip-player-iframe"
      src={item.src}
      title={item.outlet}
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
    />
  )
}

export default function ImpactClient({ lessonCount }) {
  const [activeId, setActiveId] = useState(MEDIA[0].id)
  const active = MEDIA.find(m => m.id === activeId)

  const [featuredIdx, setFeaturedIdx] = useState(null)

  return (
    <>
      {/* ── 1. Hero + Stats ── */}
      <section className="ip-hero section">
        <div className="container">
          <div className="ip-hero-layout">
            <div className="ip-hero-left">
              <p className="ip-eyebrow">Our impact</p>
              <h1 className="ip-hero-h1">
                Student-led, free,{' '}
                and in <span className="ip-accent">6 states</span>.
              </h1>
              <p className="ip-hero-body">
                Incentive is a student-led nonprofit making financial literacy accessible, engaging, and fun for everyone. Here&apos;s what that adds up to so far.
              </p>
              <div className="ip-hero-actions">
                <a href="#media" className="btn btn-primary">Watch our story</a>
                <a href="#get-involved" className="btn btn-secondary">Get involved</a>
              </div>
            </div>

            <div className="ip-stat-grid">
              <div className="ip-stat-card ip-stat-card--pink">
                <div className="ip-stat-num">1M+</div>
                <div className="ip-stat-label">People reached</div>
                <div className="ip-stat-sub">through TV, press, and social</div>
              </div>
              <div className="ip-stat-card ip-stat-card--mint">
                <div className="ip-stat-num">1,200</div>
                <div className="ip-stat-label">Students taught</div>
                <div className="ip-stat-sub">in classrooms and workshops</div>
              </div>
              <div className="ip-stat-card ip-stat-card--yellow">
                <div className="ip-stat-num">6</div>
                <div className="ip-stat-label">States with chapters</div>
                <div className="ip-stat-sub">and growing</div>
              </div>
              <div className="ip-stat-card ip-stat-card--white">
                <div className="ip-live-badge">
                  <span className="ip-live-dot" aria-hidden="true" />
                  <span className="ip-live-text">LIVE</span>
                </div>
                <div className="ip-stat-num">{lessonCount.toLocaleString()}</div>
                <div className="ip-stat-label">Lessons finished on Incentive</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. Watch and listen ── */}
      <section className="ip-media-section section" id="media">
        <div className="container">
          <p className="ip-eyebrow">Watch and listen</p>
          <h2 className="ip-section-heading">On TV and on air</h2>
          <div className="ip-media-layout">
            <div className="ip-media-left">
              <div className="ip-player-box">
                <MediaPlayer key={activeId} item={active} />
              </div>
              <div className="ip-player-label">
                <span className="ip-type-badge">{active.type === 'video' ? 'TV' : 'Podcast'}</span>
                <span className="ip-player-outlet">{active.outlet}</span>
              </div>
            </div>

            <ul className="mg-list">
              {MEDIA.map(item => {
                const isActive = item.id === activeId
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`mg-btn${isActive ? ' mg-btn--active' : ''}`}
                      onClick={() => setActiveId(item.id)}
                    >
                      <span className="mg-btn-check" aria-hidden="true">✓</span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.thumb}
                        alt={item.name}
                        className={`mg-btn-logo${item.thumbDark ? ' mg-btn-logo--dark' : ''}`}
                      />
                      <span className="mg-btn-name">{item.name}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ── 4. In the press ── */}
      <section className="ip-press-section section" id="press">
        <div className="container">
          <p className="ip-eyebrow">In the press</p>
          <h2 className="ip-section-heading">What people are writing</h2>

          {featuredIdx !== null ? (
            /* Featured + compact layout */
            <div className="ip-press-layout">
              <a
                href={ARTICLES[featuredIdx].href}
                target="_blank"
                rel="noopener noreferrer"
                className="ip-press-featured"
              >
                {ARTICLES[featuredIdx].image && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={ARTICLES[featuredIdx].image} alt="" className="ip-press-featured-img" />
                )}
                <div className="ip-press-featured-body">
                  <div className="ip-press-meta">
                    {ARTICLES[featuredIdx].outlet}{ARTICLES[featuredIdx].date ? ` · ${ARTICLES[featuredIdx].date}` : ''}
                  </div>
                  <div className="ip-press-featured-title">{ARTICLES[featuredIdx].title}</div>
                  <span className="ip-press-read">Read the story →</span>
                </div>
              </a>

              <div className="ip-press-compact-col">
                {ARTICLES.map((a, i) => i === featuredIdx ? null : (
                  <button
                    key={a.href}
                    type="button"
                    className="ip-press-compact"
                    onClick={() => setFeaturedIdx(i)}
                  >
                    {a.image && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={a.image} alt="" className="ip-press-compact-img" />
                    )}
                    <div className="ip-press-compact-body">
                      <div className="ip-press-compact-meta">{a.outlet}{a.date ? ` · ${a.date}` : ''}</div>
                      <div className="ip-press-compact-title">{a.title}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* All 4 compact cards stacked — click to expand */
            <div className="ip-press-compact-col">
              {ARTICLES.map((a, i) => (
                <button
                  key={a.href}
                  type="button"
                  className="ip-press-compact"
                  onClick={() => setFeaturedIdx(i)}
                >
                  {a.image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={a.image} alt="" className="ip-press-compact-img" />
                  )}
                  <div className="ip-press-compact-body">
                    <div className="ip-press-compact-meta">{a.outlet}{a.date ? ` · ${a.date}` : ''}</div>
                    <div className="ip-press-compact-title">{a.title}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── 5. Community partners ── */}
      <section className="ip-partners-section section" id="partners">
        <div className="container">
          <p className="ip-eyebrow">Community partners</p>
          <h2 className="ip-section-heading">Who we work with</h2>
          <div className="ip-partners-grid">
            <a
              href="https://safeembrace.org"
              target="_blank"
              rel="noopener noreferrer"
              className="ip-partner-card"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/safe-embrace.jpg" alt="Safe Embrace" className="ip-partner-logo" />
              <div className="ip-partner-info">
                <strong className="ip-partner-name">Safe Embrace</strong>
                <p className="ip-partner-desc">Bringing financial literacy to survivors of domestic violence in our community.</p>
              </div>
            </a>

            <div className="ip-partner-invite">
              <strong className="ip-partner-invite-name">Your organization here</strong>
              <p className="ip-partner-invite-desc">Schools, libraries, and community groups can bring free Incentive workshops to the people they serve.</p>
              <a href="mailto:hello@incentivefinance.org" className="ip-partner-invite-link">Partner with us →</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. Get involved ── */}
      <section className="ip-cta-section" id="get-involved">
        <div className="container">
          <div className="ip-cta-inner">
            <div className="ip-cta-left">
              <h2 className="ip-cta-h2">Help us reach the next 1,200 students.</h2>
              <p className="ip-cta-body">Start a chapter at your school, volunteer to teach, or bring Incentive to your organization.</p>
            </div>
            <div className="ip-cta-actions">
              <Link href="/join" className="btn btn-primary">Start a chapter</Link>
              <Link href="/host/requests" className="btn ip-cta-btn-outline">Volunteer</Link>
              <a href="mailto:hello@incentivefinance.org" className="btn ip-cta-btn-outline">Partner with us</a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
