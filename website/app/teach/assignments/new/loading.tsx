import '../../Teach.css'

export default function NewAssignmentLoading() {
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
            <div className="t-skel" style={{ height: 28, width: 200, marginBottom: 8 }} />
            <div className="t-skel" style={{ height: 14, width: 140 }} />
          </div>
        </div>
        <div className="t-cols" style={{ alignItems: 'flex-start' }}>
          <div className="t-col-main">
            <div className="t-card" style={{ padding: 0, opacity: 0.5 }}>
              <div style={{ padding: '12px 18px', borderBottom: '1.5px solid #E7E2D3' }}>
                <div className="t-skel" style={{ height: 36, width: '100%', borderRadius: 10 }} />
              </div>
              {[1,2,3].map(i => (
                <div key={i} style={{ padding: '14px 18px', borderBottom: '1px solid #E7E2D3' }}>
                  <div className="t-skel" style={{ height: 16, width: 140, marginBottom: 8 }} />
                  {[1,2,3].map(j => (
                    <div key={j} style={{ display: 'flex', gap: 8, marginBottom: 6, paddingLeft: 16 }}>
                      <div className="t-skel" style={{ width: 16, height: 16, borderRadius: 4 }} />
                      <div className="t-skel" style={{ height: 14, width: 180 }} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="t-col-side">
            <div className="t-card" style={{ opacity: 0.5, height: 200 }} />
          </div>
        </div>
      </main>
    </div>
  )
}
