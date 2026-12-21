import '../Teach.css'

export default function ProgressLoading() {
  return (
    <div className="teach-layout">
      <aside className="t-side">
        <div className="t-cls" style={{ opacity: 0.4 }}>
          <div className="t-skel" style={{ height: 14, width: '70%', marginBottom: 6 }} />
          <div className="t-skel" style={{ height: 11, width: '50%' }} />
        </div>
        {[1,2,3,4].map(i => (
          <div key={i} className="t-nav-link" style={{ opacity: 0.3 }}>
            <div className="t-skel" style={{ width: 17, height: 17, borderRadius: 4 }} />
            <div className="t-skel" style={{ height: 13, width: 70 }} />
          </div>
        ))}
      </aside>
      <main className="t-main">
        <div className="t-hrow">
          <div>
            <div className="t-skel" style={{ height: 28, width: 160, marginBottom: 8 }} />
            <div className="t-skel" style={{ height: 14, width: 220 }} />
          </div>
        </div>
        <div className="t-card" style={{ padding: 0, opacity: 0.5 }}>
          <div style={{ padding: 16 }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <div className="t-skel" style={{ height: 24, width: 120 }} />
                {[1,2,3,4].map(j => (
                  <div key={j} className="t-skel" style={{ height: 24, width: 48 }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
