import { ImageResponse } from 'next/og'

export const runtime = 'nodejs'
export const alt = 'Incentive — Learn Personal Finance & Earn Rewards'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OGImage() {
  const fontData = await fetch(
    'https://fonts.gstatic.com/s/outfit/v11/QGYyz_MVcBeNP4NjuGObqx1XmO1I4TC1C4G-EiAou6Y.woff2'
  ).then(r => r.arrayBuffer())

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          background: '#FFFDF5',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '72px 96px',
          position: 'relative',
          fontFamily: 'Outfit',
          border: '4px solid #1a1a1a',
        }}
      >
        {/* Top accent bar */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0,
            height: 12,
            background: '#0D9488',
          }}
        />

        {/* Decorative pill */}
        <div
          style={{
            position: 'absolute',
            top: 72, right: 96,
            background: '#FEF3C7',
            border: '3px solid #1a1a1a',
            borderRadius: 999,
            padding: '10px 28px',
            fontSize: 22,
            fontWeight: 800,
            color: '#1a1a1a',
            letterSpacing: '-0.01em',
          }}
        >
          Free · Student-led
        </div>

        {/* Logo row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            marginBottom: 40,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: '#0D9488',
              border: '3px solid #1a1a1a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
            }}
          >
            💰
          </div>
          <span
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: '#1a1a1a',
              letterSpacing: '-0.02em',
            }}
          >
            incentive
          </span>
        </div>

        {/* Headline */}
        <div
          style={{
            fontSize: 86,
            fontWeight: 900,
            color: '#1a1a1a',
            lineHeight: 1.0,
            letterSpacing: '-0.03em',
            marginBottom: 32,
            maxWidth: 880,
          }}
        >
          Learn Money.{'\n'}
          <span style={{ color: '#0D9488' }}>Build Confidence.</span>
        </div>

        {/* Subtext */}
        <div
          style={{
            fontSize: 28,
            fontWeight: 500,
            color: '#6B7280',
            lineHeight: 1.5,
            maxWidth: 700,
          }}
        >
          Interactive lessons, quizzes, and tools — completely free.
        </div>

        {/* Bottom stats row */}
        <div
          style={{
            position: 'absolute',
            bottom: 64,
            left: 96,
            display: 'flex',
            gap: 48,
          }}
        >
          {[
            { num: '1M+', label: 'People reached' },
            { num: '1,200', label: 'Students taught' },
            { num: '6', label: 'States' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 32, fontWeight: 900, color: '#1a1a1a', letterSpacing: '-0.02em' }}>
                {s.num}
              </span>
              <span style={{ fontSize: 18, fontWeight: 500, color: '#6B7280' }}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* URL */}
        <div
          style={{
            position: 'absolute',
            bottom: 64,
            right: 96,
            fontSize: 22,
            fontWeight: 700,
            color: '#0D9488',
          }}
        >
          incentivefinance.org
        </div>

        {/* Bottom accent bar */}
        <div
          style={{
            position: 'absolute',
            bottom: 0, left: 0, right: 0,
            height: 8,
            background: '#1a1a1a',
          }}
        />
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: 'Outfit',
          data: fontData,
          weight: 900,
          style: 'normal',
        },
      ],
    }
  )
}
