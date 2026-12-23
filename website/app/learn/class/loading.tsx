import './MyClass.css'

export default function MyClassLoading() {
  return (
    <main className="mc-root">
      <div className="mc-inner" style={{ paddingTop: 72 }}>
        {/* Header skeleton */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="mc-skel" style={{ width: 160, height: 14 }} />
          <span className="mc-skel" style={{ width: 240, height: 28 }} />
        </div>

        {/* Up next skeleton */}
        <div className="mc-upnext" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="mc-skel" style={{ width: 70, height: 11 }} />
          <span className="mc-skel" style={{ width: 200, height: 20 }} />
          <span className="mc-skel" style={{ width: '100%', height: 10 }} />
          <span className="mc-skel" style={{ width: '90%', height: 10 }} />
          <span className="mc-skel" style={{ width: '80%', height: 10 }} />
          <span className="mc-skel" style={{ width: '100%', height: 48, borderRadius: 12 }} />
        </div>

        {/* Assignments skeleton */}
        <div className="mc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="mc-skel" style={{ width: 90, height: 11 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <span className="mc-skel" style={{ width: 80, height: 36, borderRadius: 999 }} />
            <span className="mc-skel" style={{ width: 70, height: 36, borderRadius: 999 }} />
          </div>
          {[1,2,3].map(i => (
            <span key={i} className="mc-skel" style={{ width: '100%', height: 60, borderRadius: 12 }} />
          ))}
        </div>

        {/* Progress skeleton */}
        <div className="mc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="mc-skel" style={{ width: 160, height: 11 }} />
          <div style={{ display: 'flex', gap: 16 }}>
            {[1,2,3].map(i => (
              <span key={i} className="mc-skel" style={{ flex: 1, height: 48, borderRadius: 10 }} />
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
