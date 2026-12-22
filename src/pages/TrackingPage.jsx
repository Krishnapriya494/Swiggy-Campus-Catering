import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  Clock,
  Compass,
  FastForward,
  Flag,
  LocateFixed,
  MapPin,
  Navigation,
  Pause,
  Phone,
  Play,
  RotateCcw,
  ShieldCheck,
  Star,
  Store,
  Truck,
  User,
} from 'lucide-react'
import LiveGpsMap from '../components/LiveGpsMap.jsx'
import { useCatering } from '../context/CateringContext.jsx'
import { CAMPUS_PRESETS } from '../data/cateringData.js'
import {
  calculateBearing,
  formatCoords,
  formatINR,
  getDirectionLabel,
  offsetCoords,
} from '../utils/geo.js'

const SLA_STEPS = [
  { id: 'preparing', label: 'Bulk Order Confirmed & Prepping', sub: 'Kitchen packing thermal crates' },
  { id: 'picked_up', label: 'Picked Up by Dedicated Rider', sub: 'EV cargo scooter loaded' },
  { id: 'en_route', label: 'En Route via Live GPS', sub: 'Sharing real-time coordinates' },
  { id: 'arriving_soon', label: 'Arriving at Campus Gate', sub: 'Within 250m of assigned pin' },
  { id: 'arrived', label: 'Reached Assigned Drop Point', sub: 'Arrival map zoomed · Verify OTP' },
  { id: 'completed', label: 'Handover Complete & Rated', sub: 'Saved to Club Event History' },
]

function TrackingPage() {
  const navigate = useNavigate()
  const {
    activeCampus,
    selectedCampusId,
    selectCampusPreset,
    gpsStatus,
    gpsAccuracy,
    detectLiveGPS,
    assignDropPoint,
    eventConfig,
    setEventConfig,
    restaurants,
    selectedRestaurant,
    setSelectedRestaurantId,
    cartItems,
    cartSummary,
    viewRole,
    setViewRole,
    deliveryStatus,
    setDeliveryStatus,
    routeWaypoints,
    routeProgress,
    setRouteProgress,
    agentCoords,
    remainingDistanceKm,
    remainingEtaMins,
    isSimulating,
    setIsSimulating,
    simSpeed,
    setSimSpeed,
    handoverOtp,
    submittedRating,
    showArrivalBanner,
    setShowArrivalBanner,
    launchOrderTracking,
    jumpToArrival,
    completeDelivery,
    showToast,
  } = useCatering()

  const [ratingInput, setRatingInput] = useState(5)
  const [commentInput, setCommentInput] = useState(
    'Hot delivery right on time at Gate 2! Great biryani and gulab jamun packing.',
  )

  const currentStepIdx = SLA_STEPS.findIndex((s) => s.id === deliveryStatus)
  const bearing = calculateBearing(
    [agentCoords.lat, agentCoords.lng],
    [eventConfig.dropCoords.lat, eventConfig.dropCoords.lng],
  )
  const directionLabel = getDirectionLabel(bearing)

  const handleResetDemo = () => {
    setIsSimulating(false)
    setRouteProgress(0)
    setDeliveryStatus('preparing')
    setShowArrivalBanner(false)
    showToast('Simulation reset to Kitchen Prep', 'info')
  }

  const arrivalOverlay =
    showArrivalBanner && deliveryStatus === 'arrived' ? (
      <div className="arrival-overlay-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <span className="chip chip-green" style={{ marginBottom: 6 }}>
              <CheckCircle2 size={12} /> PARTNER ARRIVED AT DROP POINT
            </span>
            <h3 style={{ margin: '2px 0', fontSize: '1.05rem', fontWeight: 800, color: '#02060c' }}>
              {eventConfig.venue} ({eventConfig.dropGate})
            </h3>
            <p style={{ margin: 0, fontSize: '0.78rem', color: '#686b78' }}>
              Arjun K. is waiting at GPS <strong>{formatCoords(eventConfig.dropCoords)}</strong>.
              Share OTP <strong>{handoverOtp}</strong> to complete handover.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowArrivalBanner(false)}
          >
            Hide
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            marginTop: 12,
            paddingTop: 12,
            borderTop: '1px solid #e9e9eb',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#282c3f' }}>
              Quick Rate:
            </span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRatingInput(n)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 2,
                }}
                aria-label={`Rate ${n} stars`}
              >
                <Star
                  size={18}
                  fill={n <= ratingInput ? '#fc8019' : 'none'}
                  color={n <= ratingInput ? '#fc8019' : '#93959f'}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-green btn-sm"
            onClick={() => completeDelivery(ratingInput, commentInput)}
          >
            <CheckCircle2 size={14} /> Verify OTP {handoverOtp} &amp; Complete
          </button>
        </div>
      </div>
    ) : null

  return (
    <div className="container">
      {/* Top Role Switcher & GPS Trigger Bar */}
      <div className="tracking-top-bar">
        <div>
          <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800, color: '#02060c' }}>
            Real-Time GPS Map &amp; Delivery Agent Tracking
          </h1>
          <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: '#686b78' }}>
            Assign your exact drop point, inspect nearby catering kitchens, and switch between
            Organiser &amp; Delivery Agent views live.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="role-switcher" role="tablist" aria-label="Tracking perspective">
            <button
              type="button"
              role="tab"
              aria-selected={viewRole === 'organizer'}
              className={`role-tab${viewRole === 'organizer' ? ' active' : ''}`}
              onClick={() => setViewRole('organizer')}
            >
              <User size={14} /> Organiser View
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewRole === 'agent'}
              className={`role-tab${viewRole === 'agent' ? ' active' : ''}`}
              onClick={() => setViewRole('agent')}
            >
              <Truck size={14} /> Delivery Agent View
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewRole === 'split'}
              className={`role-tab${viewRole === 'split' ? ' active' : ''}`}
              onClick={() => setViewRole('split')}
            >
              <Compass size={14} /> Live Sync Split
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={detectLiveGPS}
            disabled={gpsStatus === 'locating'}
          >
            <LocateFixed size={15} />
            {gpsStatus === 'locating' ? 'Detecting GPS...' : 'Use My Real GPS'}
          </button>
        </div>
      </div>

      {/* Main Map + Right Control Panel */}
      <div className={`tracking-layout${viewRole === 'split' ? ' dual' : ''}`}>
        <div>
          <LiveGpsMap
            dropCoords={eventConfig.dropCoords}
            restaurants={restaurants}
            selectedRestaurant={selectedRestaurant}
            routeWaypoints={routeWaypoints}
            routeProgress={routeProgress}
            agentCoords={agentCoords}
            gpsAccuracy={gpsAccuracy}
            gpsStatus={gpsStatus}
            deliveryStatus={deliveryStatus}
            onAssignLocation={(coords) => assignDropPoint(coords)}
            onSelectRestaurant={(id) => {
              setSelectedRestaurantId(id)
              const r = restaurants.find((item) => item.id === id)
              if (r) showToast(`Active dispatch kitchen changed to ${r.shortName}`)
            }}
            guests={eventConfig.guests}
            viewRole={viewRole}
            arrivalBanner={arrivalOverlay}
          />

          {/* Simulation Controls Bar */}
          <div
            className="card"
            style={{
              marginTop: 14,
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {deliveryStatus === 'preparing' ? (
                <button type="button" className="btn btn-green btn-sm" onClick={launchOrderTracking}>
                  <Play size={14} /> Dispatch Order &amp; Start Live GPS
                </button>
              ) : (
                <button
                  type="button"
                  className={`btn btn-sm ${isSimulating ? 'btn-outline' : 'btn-green'}`}
                  onClick={() => setIsSimulating((p) => !p)}
                  disabled={deliveryStatus === 'arrived' || deliveryStatus === 'completed'}
                >
                  {isSimulating ? (
                    <>
                      <Pause size={14} /> Pause Rider
                    </>
                  ) : (
                    <>
                      <Play size={14} /> Resume Rider
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                className={`btn btn-sm ${simSpeed === 2 ? 'btn-dark' : 'btn-outline'}`}
                onClick={() => setSimSpeed((s) => (s === 1 ? 2 : 1))}
              >
                <FastForward size={14} /> {simSpeed}× Speed
              </button>

              <button type="button" className="btn btn-primary btn-sm" onClick={jumpToArrival}>
                <Flag size={14} /> Simulate Arrival Map
              </button>

              <button type="button" className="btn btn-ghost btn-sm" onClick={handleResetDemo}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>

            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#282c3f' }}>
              Progress: <strong>{Math.round(routeProgress * 100)}%</strong> · Remaining:{' '}
              <strong style={{ color: '#fc8019' }}>{remainingDistanceKm} km</strong> ({remainingEtaMins}{' '}
              min)
            </div>
          </div>

          {/* Nearby Restaurants Strip synced with current GPS */}
          <div className="card" style={{ marginTop: 14, padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#02060c' }}>
                  Nearby Catering Restaurants ({restaurants.length})
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: '0.76rem', color: '#686b78' }}>
                  Distances dynamically recalculated from your assigned GPS pin
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => navigate('/menu')}
              >
                View Menu
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))',
                gap: 10,
              }}
            >
              {restaurants.map((rest) => {
                const active = rest.id === selectedRestaurant.id
                return (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => {
                      setSelectedRestaurantId(rest.id)
                      showToast(`Dispatched from ${rest.shortName} (${rest.distanceKm} km)`)
                    }}
                    className={`drop-preset-btn${active ? ' active' : ''}`}
                    style={{ display: 'flex', flexDirection: 'column', gap: 3, padding: 11 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <strong style={{ fontSize: '0.82rem' }}>{rest.shortName}</strong>
                      <span className="rating-pill rating-pill-sm">
                        <Star size={9} fill="#fff" /> {rest.rating}
                      </span>
                    </div>
                    <span>{rest.cuisine}</span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: '0.72rem', fontWeight: 700, color: active ? '#c2410c' : '#282c3f' }}>
                      <span>{rest.distanceKm} km away</span>
                      <span>{rest.etaMins} min ETA</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: ORGANISER, AGENT, OR SPLIT SYNC */}
        <div className="status-panel">
          {/* DELIVERY AGENT CONSOLE (shown in 'agent' or 'split') */}
          {(viewRole === 'agent' || viewRole === 'split') && (
            <section className="panel-card panel-card-dark">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className="chip" style={{ background: 'rgba(252,128,25,0.2)', color: '#ffab66' }}>
                  <Truck size={12} /> DELIVERY AGENT VIEW
                </span>
                <span className="chip" style={{ background: 'rgba(27,166,114,0.22)', color: '#5eead4' }}>
                  <span className="live-dot" /> Live Synced
                </span>
              </div>

              <h2 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 800 }}>
                Arjun Kumar · EV Cargo Scooter #KA-01-EV
              </h2>
              <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)' }}>
                Pickup: {selectedRestaurant.name}
              </p>

              <div
                style={{
                  marginTop: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                }}
              >
                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#ffab66', fontWeight: 800 }}>
                  Assigned Drop Coordinates (from organiser)
                </div>
                <div style={{ fontSize: '0.96rem', fontWeight: 800, marginTop: 3 }}>
                  {eventConfig.venue}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
                  GPS: <strong>{formatCoords(eventConfig.dropCoords)}</strong> · {eventConfig.dropGate}
                </div>
                <div style={{ display: 'flex', gap: 14, marginTop: 8, fontSize: '0.78rem', fontWeight: 700, color: '#5eead4' }}>
                  <span>
                    <Compass size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                    Head {directionLabel} ({Math.round(bearing)}°)
                  </span>
                  <span>{remainingDistanceKm} km left</span>
                </div>
              </div>

              <div style={{ marginTop: 10, fontSize: '0.78rem', color: 'rgba(255,255,255,0.82)' }}>
                <strong>Drop Instructions:</strong> {eventConfig.deliveryInstructions}
              </div>

              <div
                style={{
                  marginTop: 10,
                  padding: '9px 11px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.06)',
                  fontSize: '0.76rem',
                }}
              >
                <strong>Bulk Cargo Manifest:</strong> {cartSummary.itemCount} packs (Serves{' '}
                {cartSummary.servesCount} pax) · Value {formatINR(cartSummary.grandTotal)} · OTP{' '}
                <strong style={{ color: '#ffab66' }}>{handoverOtp}</strong>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
                  onClick={() => showToast(`Calling ${eventConfig.organiserName} (Simulated)`, 'info')}
                >
                  <Phone size={13} /> Call Organiser
                </button>
                <button
                  type="button"
                  className="btn btn-green btn-sm"
                  onClick={jumpToArrival}
                >
                  <MapPin size={13} /> Mark Arrived
                </button>
              </div>
            </section>
          )}

          {/* ORGANISER DROP POINT PICKER (shown in 'organizer' or 'split') */}
          {(viewRole === 'organizer' || viewRole === 'split') && (
            <section className="panel-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#02060c' }}>
                  Assign Event Drop Location
                </h2>
                <span className={`chip ${gpsStatus === 'live' ? 'chip-green' : 'chip-blue'}`}>
                  {gpsStatus === 'live'
                    ? 'LIVE GPS'
                    : gpsStatus === 'custom'
                      ? 'CUSTOM PIN'
                      : 'CAMPUS HUB'}
                </span>
              </div>

              <div className="form-field" style={{ marginBottom: 10 }}>
                <label htmlFor="hub-picker">Campus / City Hub</label>
                <select
                  id="hub-picker"
                  className="form-select"
                  value={selectedCampusId}
                  onChange={(e) => selectCampusPreset(e.target.value)}
                >
                  {CAMPUS_PRESETS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.city})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#686b78', textTransform: 'uppercase' }}>
                Quick Campus Drop Points
              </div>
              <div className="drop-preset-grid">
                {activeCampus.dropPoints.map((dp) => {
                  const active = eventConfig.venue === dp.label
                  return (
                    <button
                      key={dp.id}
                      type="button"
                      className={`drop-preset-btn${active ? ' active' : ''}`}
                      onClick={() =>
                        assignDropPoint(
                          offsetCoords(activeCampus.coords, dp.offset.lat, dp.offset.lng),
                          dp.label,
                          dp.gate,
                        )
                      }
                    >
                      <strong>{dp.label}</strong>
                      <span>{dp.gate}</span>
                    </button>
                  )
                })}
              </div>

              <div className="form-field" style={{ marginTop: 12, marginBottom: 0 }}>
                <label htmlFor="delivery-note">Instructions visible to Delivery Agent</label>
                <textarea
                  id="delivery-note"
                  rows={2}
                  className="form-textarea"
                  value={eventConfig.deliveryInstructions}
                  onChange={(e) =>
                    setEventConfig((prev) => ({
                      ...prev,
                      deliveryInstructions: e.target.value,
                    }))
                  }
                />
              </div>
            </section>
          )}

          {/* LIVE SLA STATUS & ARRIVAL FEEDBACK */}
          <section className="panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#02060c' }}>
                Delivery SLA &amp; Live Status
              </h2>
              <span className="chip chip-orange">
                <Clock size={12} /> {remainingEtaMins === 0 ? 'HERE NOW' : `${remainingEtaMins} min`}
              </span>
            </div>

            <div className="sla-stepper">
              {SLA_STEPS.map((step, idx) => {
                const state =
                  idx < currentStepIdx ? 'done' : idx === currentStepIdx ? 'current' : ''
                return (
                  <div key={step.id} className={`sla-step ${state}`}>
                    <span className="sla-dot">{idx <= currentStepIdx ? '✓' : idx + 1}</span>
                    <div>
                      <div className="sla-label">{step.label}</div>
                      <div className="sla-sub">{step.sub}</div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Post-Arrival Handover Verification & Feedback Loop */}
            {deliveryStatus === 'completed' ? (
              <div
                style={{
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 12,
                  background: '#e9f7f1',
                  border: '1px solid #a7f3d0',
                }}
              >
                <div style={{ fontWeight: 800, color: '#14845a', fontSize: '0.88rem' }}>
                  ✓ Delivery Verified &amp; Logged to Dashboard!
                </div>
                <div style={{ fontSize: '0.78rem', color: '#282c3f', marginTop: 4 }}>
                  Rated <strong>{submittedRating}/5 ★</strong> for {selectedRestaurant.shortName}.
                  Catering score updated.
                </div>
                <button
                  type="button"
                  className="btn btn-green btn-sm"
                  style={{ marginTop: 10, width: '100%' }}
                  onClick={() => navigate('/dashboard')}
                >
                  Open Club Dashboard
                </button>
              </div>
            ) : deliveryStatus === 'arrived' ? (
              <div
                style={{
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 12,
                  background: '#fff3e8',
                  border: '1px solid #ffd5b0',
                }}
              >
                <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#c2410c' }}>
                  <ShieldCheck size={14} style={{ verticalAlign: -2, marginRight: 4 }} />
                  Handover OTP: {handoverOtp}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#686b78', marginTop: 4 }}>
                  Rate food &amp; delivery to update the restaurant&apos;s catering score:
                </div>
                <div style={{ display: 'flex', gap: 4, margin: '8px 0' }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRatingInput(n)}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                    >
                      <Star
                        size={20}
                        fill={n <= ratingInput ? '#fc8019' : 'none'}
                        color={n <= ratingInput ? '#fc8019' : '#93959f'}
                      />
                    </button>
                  ))}
                </div>
                <input
                  className="form-input"
                  style={{ fontSize: '0.78rem', marginBottom: 8 }}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-green btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => completeDelivery(ratingInput, commentInput)}
                >
                  Confirm Handover &amp; Submit Rating
                </button>
              </div>
            ) : null}
          </section>

          {/* Mini Cart Summary */}
          <section className="panel-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: '0.86rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Store size={15} color="#fc8019" /> Active Bulk Order
              </span>
              <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#14845a' }}>
                {formatINR(cartSummary.grandTotal)}
              </span>
            </div>
            <div style={{ fontSize: '0.76rem', color: '#686b78', marginBottom: 8 }}>
              {selectedRestaurant.name} · {cartItems.length} dish types · Serves{' '}
              {cartSummary.servesCount} guests
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ width: '100%' }}
              onClick={() => navigate('/checkout')}
            >
              <Navigation size={13} /> Review MCP Cart &amp; Split Pay
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}

export default TrackingPage
