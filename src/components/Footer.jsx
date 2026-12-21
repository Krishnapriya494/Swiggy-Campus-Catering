import { MapPin, ShieldCheck, Sparkles } from 'lucide-react'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <strong style={{ color: '#fff', fontSize: '0.95rem' }}>
            Swiggy Campus Catering — Interactive Prototype
          </strong>
          <p style={{ margin: '4px 0 0', maxWidth: 640 }}>
            Built for the Food For Thought Challenge case study. Demonstrates AI Event Builder,
            Quote Comparison, Combos &amp; Desserts, Real-Time GPS Drop-Point Assignment &amp;
            Delivery Agent Tracking, Swiggy Food MCP pre-checkout flow, Split Payments, and Brand
            Sponsors.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.76rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <MapPin size={14} color="#fc8019" /> Live GPS &amp; OpenStreetMap
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <ShieldCheck size={14} color="#1ba672" /> FSSAI Verified Partners
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Sparkles size={14} color="#fc8019" /> Simulated MCP Flow
          </span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
