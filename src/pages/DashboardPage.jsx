import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Award,
  CheckCircle2,
  IndianRupee,
  Navigation,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useCatering } from '../context/CateringContext.jsx'
import { formatINR } from '../utils/geo.js'

function DashboardPage() {
  const navigate = useNavigate()
  const { pastEvents, restaurants, eventConfig } = useCatering()

  // Slide 4 Interactive Business Impact & Sensitivity Model
  const [campuses, setCampuses] = useState(500)
  const [clubsPerCampus, setClubsPerCampus] = useState(15)
  const [eventsPerClub, setEventsPerClub] = useState(6)
  const [avgBasket, setAvgBasket] = useState(10000)
  const [takeRatePct, setTakeRatePct] = useState(12)

  const totalSpend = pastEvents.reduce((s, e) => s + e.total, 0)
  const totalSavings = pastEvents.reduce((s, e) => s + e.savings, 0)
  const totalStudents = pastEvents.reduce((s, e) => s + e.guests, 0)
  const onTimeCount = pastEvents.filter((e) => e.onTime).length
  const onTimePct = Math.round((onTimeCount / Math.max(1, pastEvents.length)) * 100)

  const eventsPerCampus = clubsPerCampus * eventsPerClub
  const gmvPerCampus = eventsPerCampus * avgBasket
  const revPerCampus = gmvPerCampus * (takeRatePct / 100)
  const totalAnnualRevCr = (revPerCampus * campuses) / 10000000
  const lowCaseRevCr = ((clubsPerCampus * 4 * avgBasket * 0.08) * campuses) / 10000000

  return (
    <div className="container">
      <div className="section-head">
        <div>
          <h1 className="section-title" style={{ fontSize: '1.75rem' }}>
            Club Treasurer Dashboard &amp; Business Impact
          </h1>
          <p className="section-subtitle">
            {eventConfig.clubName} · Organiser: <strong>{eventConfig.organiserName}</strong> ·
            Real-time event history, savings &amp; Slide 4 sensitivity calculator.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/tracking')}
        >
          <Navigation size={14} /> Open Live GPS Map
        </button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">
            <span>Total Club Spend</span>
            <IndianRupee size={16} color="#fc8019" />
          </div>
          <div className="kpi-value">{formatINR(totalSpend)}</div>
          <div className="kpi-note">{pastEvents.length} completed campus events</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">
            <span>Bulk &amp; Sponsor Savings</span>
            <TrendingUp size={16} color="#1ba672" />
          </div>
          <div className="kpi-value" style={{ color: '#14845a' }}>
            {formatINR(totalSavings)}
          </div>
          <div className="kpi-note">vs ordering individually on app</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">
            <span>Students Served</span>
            <Users size={16} color="#2563eb" />
          </div>
          <div className="kpi-value">{totalStudents}</div>
          <div className="kpi-note">1 organiser → {Math.round(totalStudents / Math.max(1, pastEvents.length))} avg diners</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">
            <span>On-Time SLA Rate</span>
            <CheckCircle2 size={16} color="#1ba672" />
          </div>
          <div className="kpi-value">{onTimePct}%</div>
          <div className="kpi-note">Target pilot gate: &gt;90% on-time</div>
        </div>
      </div>

      {/* Past Events History */}
      <section className="card" style={{ padding: 20, marginBottom: 20 }}>
        <h2 style={{ margin: '0 0 12px', fontSize: '1.1rem', fontWeight: 800 }}>
          Past Club Event Orders &amp; Invoices
        </h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Event ID</th>
                <th>Event Name</th>
                <th>Date</th>
                <th>Headcount</th>
                <th>Kitchen Partner</th>
                <th>Bill (Per Head)</th>
                <th>Saved</th>
                <th>SLA / Rating</th>
              </tr>
            </thead>
            <tbody>
              {pastEvents.map((ev) => (
                <tr key={ev.id}>
                  <td style={{ fontWeight: 700, color: '#686b78' }}>{ev.id}</td>
                  <td style={{ fontWeight: 700, color: '#02060c' }}>{ev.name}</td>
                  <td>{ev.date}</td>
                  <td>{ev.guests} pax</td>
                  <td>{ev.vendor}</td>
                  <td>
                    <strong>{formatINR(ev.total)}</strong>{' '}
                    <span style={{ color: '#686b78', fontSize: '0.76rem' }}>
                      ({formatINR(ev.perHead)}/pax)
                    </span>
                  </td>
                  <td style={{ color: '#14845a', fontWeight: 700 }}>
                    +{formatINR(ev.savings)}
                  </td>
                  <td>
                    <span className="chip chip-green">
                      <Star size={11} fill="#14845a" /> {ev.rating} · {ev.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Grid: Business Impact Calculator + Restaurant Leaderboard */}
      <div className="checkout-grid">
        <section className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800 }}>
                Interactive Business Impact Model (Slide 4)
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#686b78' }}>
                Illustrative placeholder assumptions — adjust sliders to test sensitivity ranges.
              </p>
            </div>
            <span className="chip chip-amber">Assumptions</span>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="m-campuses">Campuses at Scale: {campuses}</label>
              <input
                id="m-campuses"
                type="range"
                min={50}
                max={1000}
                step={50}
                value={campuses}
                onChange={(e) => setCampuses(Number(e.target.value))}
                style={{ accentColor: '#fc8019' }}
              />
            </div>
            <div className="form-field">
              <label htmlFor="m-clubs">Active Clubs / Campus: {clubsPerCampus}</label>
              <input
                id="m-clubs"
                type="range"
                min={5}
                max={30}
                value={clubsPerCampus}
                onChange={(e) => setClubsPerCampus(Number(e.target.value))}
                style={{ accentColor: '#fc8019' }}
              />
            </div>
            <div className="form-field">
              <label htmlFor="m-events">Events / Club / Year: {eventsPerClub}</label>
              <input
                id="m-events"
                type="range"
                min={2}
                max={12}
                value={eventsPerClub}
                onChange={(e) => setEventsPerClub(Number(e.target.value))}
                style={{ accentColor: '#fc8019' }}
              />
            </div>
            <div className="form-field">
              <label htmlFor="m-take">Net Take Rate: {takeRatePct}%</label>
              <input
                id="m-take"
                type="range"
                min={6}
                max={18}
                value={takeRatePct}
                onChange={(e) => setTakeRatePct(Number(e.target.value))}
                style={{ accentColor: '#fc8019' }}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="m-basket">Average Event Basket: {formatINR(avgBasket)}</label>
            <input
              id="m-basket"
              type="range"
              min={5000}
              max={20000}
              step={500}
              value={avgBasket}
              onChange={(e) => setAvgBasket(Number(e.target.value))}
              style={{ accentColor: '#1ba672' }}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 10,
              marginTop: 12,
              background: '#0b1120',
              color: '#fff',
              padding: 16,
              borderRadius: 14,
            }}
          >
            <div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)' }}>GMV / Campus</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                ₹{(gmvPerCampus / 100000).toFixed(1)}L
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)' }}>Rev / Campus</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#5eead4' }}>
                ₹{(revPerCampus / 100000).toFixed(2)}L
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)' }}>Total Net Rev / Yr</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffab66' }}>
                ₹{totalAnnualRevCr.toFixed(2)} Cr
              </div>
            </div>
          </div>

          <p style={{ margin: '10px 0 0', fontSize: '0.78rem', color: '#686b78' }}>
            <strong>Conservative downside sensitivity</strong> (4 events/club, 8% take rate across{' '}
            {campuses} campuses): <strong>₹{lowCaseRevCr.toFixed(2)} Cr/year</strong>.
          </p>
        </section>

        <section className="card" style={{ padding: 20 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '1.08rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Award size={18} color="#fc8019" /> Restaurant Catering Score Leaderboard
          </h2>
          <div className="split-list">
            {[...restaurants]
              .sort((a, b) => b.cateringScore - a.cateringScore)
              .map((r, i) => (
                <div key={r.id} className="split-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 8,
                        background: i === 0 ? '#fc8019' : '#f1f2f5',
                        color: i === 0 ? '#fff' : '#282c3f',
                        fontWeight: 800,
                        fontSize: '0.8rem',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#02060c' }}>
                        {r.shortName}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#686b78' }}>
                        Cap {r.capacity} · {r.distanceKm} km · ★{r.rating}
                      </div>
                    </div>
                  </div>
                  <span className="chip chip-green">{r.cateringScore}/100</span>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default DashboardPage
