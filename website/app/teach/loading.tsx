import './Teach.css'

export default function TeachLoading() {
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
            <div className="t-skel" style={{ height: 28, width: 220, marginBottom: 8 }} />
            <div className="t-skel" style={{ height: 14, width: 160 }} />
          </div>
        </div>
        <div className="t-kpis">
          {[1,2,3,4].map(i => (
            <div key={i} className="t-card" style={{ opacity: 0.5 }}>
              <div className="t-skel" style={{ height: 11, width: '60%', marginBottom: 10 }} />
              <div className="t-skel" style={{ height: 36, width: '40%', marginBottom: 6 }} />
              <div className="t-skel" style={{ height: 11, width: '70%' }} />
            </div>
          ))}
        </div>
        <div className="t-cols">
          <div className="t-col-main">
            <div className="t-card" style={{ opacity: 0.5, height: 180 }} />
            <div className="t-card" style={{ opacity: 0.5, height: 160 }} />
          </div>
          <div className="t-col-side">
            <div className="t-card" style={{ opacity: 0.5, height: 140 }} />
            <div className="t-card" style={{ opacity: 0.5, height: 140 }} />
          </div>
        </div>
      </main>
    </div>
  )
}
