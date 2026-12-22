import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  FileText,
  Gift,
  Navigation,
  Play,
  QrCode,
  ShieldCheck,
  Terminal,
  Users,
  Wallet,
} from 'lucide-react'
import { useCatering } from '../context/CateringContext.jsx'
import { SPONSORS } from '../data/cateringData.js'
import { formatCoords, formatINR } from '../utils/geo.js'

const MCP_PIPELINE = [
  {
    tool: 'swiggy_food.search_restaurants',
    label: 'Find bulk-capable restaurants near assigned GPS coordinates',
  },
  {
    tool: 'swiggy_food.get_menu',
    label: 'Fetch combos, biryanis, pizzas, desserts & bulk pricing',
  },
  {
    tool: 'swiggy_food.build_cart',
    label: 'Load selected bulk items, apply CAMPUS20 & compute 5% GST',
  },
  {
    tool: 'swiggy_food.pre_checkout_summary',
    label: 'Hold before final order placement (per public MCP safety rule)',
  },
]

function CheckoutPage() {
  const navigate = useNavigate()
  const {
    eventConfig,
    selectedRestaurant,
    cartItems,
    cartSummary,
    selectedSponsorId,
    setSelectedSponsorId,
    splitMembers,
    toggleMemberPaid,
    paymentMode,
    setPaymentMode,
    launchOrderTracking,
    showToast,
  } = useCatering()

  const [mcpStepDone, setMcpStepDone] = useState(4)
  const [mcpRunning, setMcpRunning] = useState(false)

  const runMcpDemo = () => {
    setMcpRunning(true)
    setMcpStepDone(0)
    let step = 0
    const timer = setInterval(() => {
      step += 1
      setMcpStepDone(step)
      if (step >= MCP_PIPELINE.length) {
        clearInterval(timer)
        setMcpRunning(false)
        showToast('Swiggy Food MCP cart sync completed (paused safely before checkout)!')
      }
    }, 550)
  }

  const paidCount = splitMembers.filter((m) => m.status === 'paid').length
  const perMemberShare =
    splitMembers.length > 0 ? Math.round(cartSummary.grandTotal / splitMembers.length) : 0
  const collectedAmt = paidCount * perMemberShare
  const splitPct = Math.round((paidCount / splitMembers.length) * 100)
  const activeSponsor = SPONSORS.find((s) => s.id === selectedSponsorId) || SPONSORS[0]

  const handleCopySplitLink = () => {
    const slug = (eventConfig.eventName || 'campus-event')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
    const link = `https://swiggy.campus/split/${slug || 'campus-event'}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link).catch(() => {})
    }
    showToast('Copied per-head split payment link to clipboard!')
  }

  const handleDispatchToMap = () => {
    launchOrderTracking()
    navigate('/tracking')
  }

  return (
    <div className="container">
      <div className="section-head">
        <div>
          <h1 className="section-title" style={{ fontSize: '1.75rem' }}>
            Swiggy Food MCP, Split Payment &amp; Brand Sponsors
          </h1>
          <p className="section-subtitle">
            Simulated live MCP pre-checkout flow, per-head attendee collection, single GST invoice
            &amp; Instamart/Dineout sponsor QR perks.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleDispatchToMap}>
          <Navigation size={14} /> Confirm &amp; Track on Live GPS Map
        </button>
      </div>

      <div className="checkout-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* SWIGGY FOOD MCP SIMULATION */}
          <section className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Terminal size={18} color="#fc8019" /> Live Swiggy Food MCP Step (Simulated)
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#686b78' }}>
                  Demonstrates automated search → menu → bulk cart sync, stopping safely before
                  final checkout.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={runMcpDemo}
                disabled={mcpRunning}
              >
                <Play size={13} /> {mcpRunning ? 'Running Trace...' : 'Replay MCP Trace'}
              </button>
            </div>

            <div className="mcp-terminal">
              <div style={{ color: '#8b949e', marginBottom: 8 }}>
                {`// GPS Context: ${formatCoords(eventConfig.dropCoords)} (${eventConfig.venue})`}
              </div>
              {MCP_PIPELINE.map((step, idx) => {
                const done = idx < mcpStepDone
                return (
                  <div key={step.tool} className={`mcp-step-row${done ? ' done' : ''}`}>
                    <div>
                      <div style={{ fontWeight: 700, color: done ? '#5eead4' : '#f0f6fc' }}>
                        {idx + 1}. {step.tool}()
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#8b949e' }}>{step.label}</div>
                    </div>
                    <span className="mcp-badge">{done ? '200 OK' : 'PENDING'}</span>
                  </div>
                )
              })}
              <div style={{ marginTop: 8, color: '#ffab66', fontSize: '0.73rem' }}>
                {`→ Ready: ${cartItems.length} bulk SKUs (${cartSummary.servesCount} pax) from "${selectedRestaurant.name}" · Total ${formatINR(cartSummary.grandTotal)} · STOPPED BEFORE PLACE_ORDER`}
              </div>
            </div>

            <div
              style={{
                marginTop: 12,
                padding: '10px 12px',
                borderRadius: 10,
                background: '#fffbeb',
                border: '1px solid #fde68a',
                fontSize: '0.76rem',
                color: '#92400e',
                display: 'flex',
                gap: 8,
                alignItems: 'flex-start',
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                <strong>Public Swiggy MCP README note:</strong> Food orders currently support Cash
                on Delivery only, placed orders cannot be cancelled, and third-party app
                integration requires partner confirmation via <em>swiggyforstudents@swiggy.in</em>.
              </span>
            </div>
          </section>

          {/* SPLIT & COLLECT */}
          <section className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Users size={18} color="#1ba672" /> Split &amp; Collect Payment Link
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#686b78' }}>
                  Share one link with attendees or committee members — click any row to simulate
                  live UPI payment.
                </p>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleCopySplitLink}>
                <Copy size={13} /> Copy Split Link
              </button>
            </div>

            <div style={{ marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                <span>
                  Collected: <strong style={{ color: '#14845a' }}>{formatINR(collectedAmt)}</strong>{' '}
                  / {formatINR(cartSummary.grandTotal)}
                </span>
                <span>
                  {paidCount}/{splitMembers.length} paid ({splitPct}%)
                </span>
              </div>
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width: `${splitPct}%` }} />
              </div>
            </div>

            <div className="split-list">
              {splitMembers.map((member) => (
                <div key={member.id} className="split-row">
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#02060c' }}>
                      {member.name}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#686b78' }}>
                      {member.role} · Share: <strong>{formatINR(perMemberShare)}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${member.status === 'paid' ? 'btn-green' : 'btn-outline'}`}
                    onClick={() => toggleMemberPaid(member.id)}
                  >
                    {member.status === 'paid' ? (
                      <>
                        <CheckCircle2 size={13} /> Paid ({member.method})
                      </>
                    ) : (
                      'Mark Paid'
                    )}
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* BRAND SPONSOR LAYER */}
          <section className="card" style={{ padding: 20 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.08rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Gift size={18} color="#2563eb" /> Brand Sponsor Layer (Co-Funded Event)
            </h2>
            <p style={{ margin: '0 0 14px', fontSize: '0.78rem', color: '#686b78' }}>
              Display a sponsor QR standee at your campus event to cut food costs instantly and
              unlock Instamart or Dineout perks for students.
            </p>

            <div className="sponsor-grid">
              {SPONSORS.map((sp) => {
                const active = sp.id === selectedSponsorId
                return (
                  <button
                    key={sp.id}
                    type="button"
                    className={`sponsor-card${active ? ' active' : ''}`}
                    style={{ textAlign: 'left' }}
                    onClick={() => {
                      setSelectedSponsorId(sp.id)
                      showToast(`Activated ${sp.brand} sponsor subsidy (-${formatINR(sp.subsidy)})`)
                    }}
                  >
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: sp.color, textTransform: 'uppercase' }}>
                      {sp.brand}
                    </span>
                    <strong style={{ fontSize: '0.88rem', color: '#02060c' }}>
                      {sp.headline}
                    </strong>
                    <span className="chip chip-green" style={{ width: 'fit-content' }}>
                      -{formatINR(sp.subsidy)} Club Subsidy
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#686b78' }}>{sp.description}</span>
                  </button>
                )
              })}
            </div>

            {activeSponsor && (
              <div className="qr-preview-box">
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 12,
                    background: '#fff',
                    border: '2px solid #02060c',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <QrCode size={58} color="#02060c" />
                </div>
                <div>
                  <span className="chip chip-blue" style={{ marginBottom: 4 }}>
                    TABLE STANDEE PREVIEW
                  </span>
                  <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#02060c' }}>
                    {activeSponsor.brand} × {eventConfig.eventName.trim() || 'Campus Event'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#686b78', marginTop: 2 }}>
                    Attendees scan to claim <strong>{activeSponsor.headline}</strong> using code{' '}
                    <strong style={{ color: '#fc8019' }}>{activeSponsor.offerCode}</strong>.
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: SINGLE GST INVOICE & PAYMENT MODE */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <FileText size={18} color="#fc8019" />
              <h2 style={{ margin: 0, fontSize: '1.04rem', fontWeight: 800 }}>
                Single Club Treasurer Invoice
              </h2>
            </div>

            <div style={{ fontSize: '0.78rem', color: '#686b78', marginBottom: 12 }}>
              <div>
                <strong>Club:</strong> {eventConfig.clubName}
              </div>
              <div>
                <strong>Organiser:</strong> {eventConfig.organiserName} ({eventConfig.organiserRole})
              </div>
              <div>
                <strong>Kitchen:</strong> {selectedRestaurant.name}
              </div>
              <div>
                <strong>Drop Pin:</strong> {eventConfig.venue} ({formatCoords(eventConfig.dropCoords)})
              </div>
            </div>

            <div style={{ borderTop: '1px solid #e9e9eb', paddingTop: 12 }}>
              <div className="bill-row">
                <span>Items Subtotal ({cartSummary.itemCount} packs)</span>
                <span>{formatINR(cartSummary.subtotal)}</span>
              </div>
              <div className="bill-row" style={{ color: '#14845a', fontWeight: 700 }}>
                <span>Bulk Combo Discounts</span>
                <span>-{formatINR(cartSummary.comboSavings)} (incl.)</span>
              </div>
              {cartSummary.couponDiscount > 0 && (
                <div className="bill-row" style={{ color: '#14845a', fontWeight: 700 }}>
                  <span>Coupon ({cartSummary.appliedCoupon?.code})</span>
                  <span>-{formatINR(cartSummary.couponDiscount)}</span>
                </div>
              )}
              {cartSummary.sponsorSubsidy > 0 && (
                <div className="bill-row" style={{ color: '#2563eb', fontWeight: 700 }}>
                  <span>Sponsor Subsidy</span>
                  <span>-{formatINR(cartSummary.sponsorSubsidy)}</span>
                </div>
              )}
              <div className="bill-row">
                <span>Dedicated Single-Drop Rider</span>
                <span>{cartSummary.deliveryFee === 0 ? 'FREE' : formatINR(cartSummary.deliveryFee)}</span>
              </div>
              <div className="bill-row">
                <span>Bulk Packaging &amp; Warmers</span>
                <span>{formatINR(cartSummary.packagingFee)}</span>
              </div>
              <div className="bill-row">
                <span>GST (5%)</span>
                <span>{formatINR(cartSummary.gst)}</span>
              </div>
              <div className="bill-row total">
                <span>Net Payable</span>
                <span>{formatINR(cartSummary.grandTotal)}</span>
              </div>
              <div style={{ fontSize: '0.76rem', color: '#14845a', fontWeight: 700, textAlign: 'right' }}>
                Total saved: {formatINR(cartSummary.totalSavings)}
                {Number.isInteger(Number(eventConfig.guests)) && Number(eventConfig.guests) > 0
                  ? ` · ${formatINR(cartSummary.perHeadCost)}/guest`
                  : ''}
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#686b78', textTransform: 'uppercase', marginBottom: 8 }}>
                Select Payment Method
              </div>
              {[
                {
                  id: 'cod_mcp',
                  label: 'Pay on Delivery (Swiggy MCP Mode)',
                  sub: 'Matches public Swiggy Food MCP COD constraint',
                },
                {
                  id: 'split_upi',
                  label: 'Split UPI Collection Pool',
                  sub: `${paidCount}/${splitMembers.length} committee members paid`,
                },
                {
                  id: 'club_invoice',
                  label: 'Club Treasury GST Invoice',
                  sub: 'Downloadable PDF receipt for college reimbursement',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMode(opt.id)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `1.5px solid ${paymentMode === opt.id ? '#fc8019' : '#e9e9eb'}`,
                    background: paymentMode === opt.id ? '#fff3e8' : '#fff',
                    marginBottom: 8,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#02060c' }}>
                    {opt.label}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#686b78' }}>{opt.sub}</div>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-green btn-lg"
              style={{ width: '100%', marginTop: 8 }}
              onClick={handleDispatchToMap}
            >
              <Wallet size={16} /> Simulate Dispatch &amp; Track Live GPS
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginTop: 10,
                fontSize: '0.72rem',
                color: '#686b78',
              }}
            >
              <ShieldCheck size={13} color="#1ba672" /> Prototype simulation — no real payment
              charged
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

export default CheckoutPage
