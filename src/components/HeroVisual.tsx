// Composed product visual: website mockup, a sample analytics panel and a social post preview.
// Everything is labelled as illustrative so no results are implied.
export function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden="true" style={{ position: 'relative', minHeight: 420 }}>
      <div className="mock" style={{ position: 'relative', zIndex: 1 }}>
        <div className="mock-bar"><i /><i /><i /></div>
        <div style={{ padding: '1.5rem 1.5rem 2rem', display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ width: 90, height: 10, borderRadius: 4, background: '#111824' }} />
            <div style={{ display: 'flex', gap: 8 }}>{[40, 40, 40].map((w, i) => <div key={i} style={{ width: w, height: 6, borderRadius: 3, background: '#cfc6b8' }} />)}<div style={{ width: 54, height: 16, borderRadius: 8, background: '#047857' }} /></div>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, lineHeight: 1.1, color: '#111824', maxWidth: 280 }}>Fresh bakes, delivered by 9 AM.</div>
          <div style={{ width: '70%', height: 7, borderRadius: 4, background: '#d8d0c3' }} />
          <div style={{ width: '55%', height: 7, borderRadius: 4, background: '#d8d0c3' }} />
          <div style={{ display: 'flex', gap: 8 }}><div style={{ width: 110, height: 30, borderRadius: 15, background: '#111824' }} /><div style={{ width: 90, height: 30, borderRadius: 15, border: '1.5px solid #111824' }} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 8 }}>
            {['#efe6d8', '#e3eee7', '#ece4f3'].map((c) => <div key={c} style={{ height: 70, borderRadius: 10, background: c }} />)}
          </div>
        </div>
      </div>
      <div className="mock" style={{ position: 'absolute', right: -10, bottom: -30, width: 230, zIndex: 2, background: '#111824', borderColor: '#2c3747', color: '#dfe6ef', padding: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8e9aad' }}>Sample dashboard</div>
        <div style={{ fontWeight: 700, marginTop: 4 }}>Enquiries by channel</div>
        <svg viewBox="0 0 200 70" style={{ marginTop: 10 }}>
          <polyline points="0,60 30,52 60,55 90,40 120,42 150,26 180,20 200,12" fill="none" stroke="#c8f04a" strokeWidth="3" strokeLinecap="round" />
          <polyline points="0,64 30,60 60,58 90,54 120,50 150,48 180,40 200,38" fill="none" stroke="#5b6574" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <div style={{ display: 'flex', gap: 12, fontSize: 11, marginTop: 6, color: '#aab4c3' }}><span>● Search</span><span>● Social</span></div>
      </div>
      <div className="mock" style={{ position: 'absolute', left: -18, bottom: -50, width: 170, zIndex: 2 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: 10 }}>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#111824' }} />
          <div style={{ width: 70, height: 6, borderRadius: 3, background: '#cfc6b8' }} />
        </div>
        <div style={{ height: 110, background: 'linear-gradient(135deg,#0b3b2e,#047857)', display: 'grid', placeItems: 'center', color: '#fff', fontFamily: 'var(--font-display)', fontSize: 18 }}>New menu</div>
        <div style={{ padding: 10, display: 'flex', gap: 6 }}><span style={{ fontSize: 10, fontWeight: 700, background: '#efe5ff', color: '#6d28d9', borderRadius: 99, padding: '2px 8px' }}>Scheduled</span></div>
      </div>
    </div>
  );
}
