import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Gift,
  MapPin,
  Navigation,
  Plus,
  Minus,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Tag,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react'
import { useCatering } from '../context/CateringContext.jsx'
import { CATEGORIES, CAMPUS_PRESETS, COUPONS, MENU_ITEMS } from '../data/cateringData.js'
import { formatINR } from '../utils/geo.js'

function HomePage() {
  const navigate = useNavigate()
  const {
    eventConfig,
    setEventConfig,
    activeCampus,
    selectCampusPreset,
    restaurants,
    selectedRestaurantId,
    setSelectedRestaurantId,
    generateAIMenuPlan,
    cart,
    addToCart,
    decrementCartItem,
    appliedCouponCode,
    applyCoupon,
    showToast,
  } = useCatering()

  const [sortQuotesBy, setSortQuotesBy] = useState('value')

  const sortedQuotes = [...restaurants].sort((a, b) => {
    if (sortQuotesBy === 'rating') return b.rating - a.rating
    if (sortQuotesBy === 'distance') return a.distanceKm - b.distanceKm
    return a.quoteTotal60 - b.quoteTotal60
  })

  const featuredCombos = MENU_ITEMS.filter((i) => i.isCombo).slice(0, 4)
  const featuredDesserts = MENU_ITEMS.filter((i) => i.category === 'desserts').slice(0, 4)

  const estimatedPerHead =
    eventConfig.guests > 0 ? Math.round(eventConfig.budget / eventConfig.guests) : 0

  const getQty = (id) => cart.find((c) => c.itemId === id)?.qty || 0

  const handlePlanMenu = (e) => {
    e.preventDefault()
    generateAIMenuPlan(eventConfig)
    navigate('/menu')
  }

  return (
    <div>
      {/* HERO & AI EVENT BUILDER */}
      <section className="hero-wrapper">
        <div className="hero-grid">
          <div>
            <div className="hero-kicker">
              <Sparkles size={14} /> Swiggy Food × Student Rewards · Campus Catering Layer
            </div>
            <h1 className="hero-title">
              Group food for <span>50+ students</span>, without calls or chaos.
            </h1>
            <p className="hero-desc">
              One organiser decides for 20–100 diners. Plan menus with AI, compare bulk restaurant
              quotes, grab combo packs &amp; desserts with flat discounts, and assign a live GPS
              drop point tracked directly by your delivery agent.
            </p>

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/menu')}
              >
                Explore Combos &amp; Desserts <ArrowRight size={17} />
              </button>
              <button
                type="button"
                className="btn btn-lg"
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
                onClick={() => navigate('/tracking')}
              >
                <Navigation size={16} /> Open Live GPS Map
              </button>
            </div>

            <div className="hero-metrics-row">
              <div className="hero-metric-box">
                <div className="hero-metric-val">1 Organiser</div>
                <div className="hero-metric-lbl">Orders for 20–100 diners</div>
              </div>
              <div className="hero-metric-box">
                <div className="hero-metric-val">Up to 27% OFF</div>
                <div className="hero-metric-lbl">Bulk combos &amp; coupons</div>
              </div>
              <div className="hero-metric-box">
                <div className="hero-metric-val">Live GPS Pin</div>
                <div className="hero-metric-lbl">Synced to delivery agent</div>
              </div>
            </div>
          </div>

          {/* Event Setup Builder Card */}
          <form className="builder-card" onSubmit={handlePlanMenu}>
            <div className="builder-header">
              <div>
                <h2 className="builder-title">AI Event Order Builder</h2>
                <p className="builder-sub">
                  Persona: {eventConfig.organiserName} · {eventConfig.organiserRole}
                </p>
              </div>
              <span className="chip chip-green">
                <Zap size={12} /> Smart Plan
              </span>
            </div>

            <div className="form-field">
              <label htmlFor="event-name">Event &amp; Club Name</label>
              <input
                id="event-name"
                className="form-input"
                value={eventConfig.eventName}
                onChange={(e) =>
                  setEventConfig((prev) => ({ ...prev, eventName: e.target.value }))
                }
                placeholder="e.g. Cultural Night Showcase"
              />
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="guest-count">Headcount</label>
                <input
                  id="guest-count"
                  type="number"
                  min={15}
                  max={500}
                  className="form-input"
                  value={eventConfig.guests}
                  onChange={(e) =>
                    setEventConfig((prev) => ({
                      ...prev,
                      guests: Math.max(10, Number(e.target.value) || 0),
                    }))
                  }
                />
              </div>
              <div className="form-field">
                <label htmlFor="event-budget">Target Budget (₹)</label>
                <input
                  id="event-budget"
                  type="number"
                  min={1500}
                  step={500}
                  className="form-input"
                  value={eventConfig.budget}
                  onChange={(e) =>
                    setEventConfig((prev) => ({
                      ...prev,
                      budget: Math.max(1000, Number(e.target.value) || 0),
                    }))
                  }
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="veg-split">Dietary Split (Veg %)</label>
              <div className="range-row">
                <input
                  id="veg-split"
                  type="range"
                  min={0}
                  max={100}
                  step={10}
                  value={eventConfig.vegPct}
                  onChange={(e) =>
                    setEventConfig((prev) => ({ ...prev, vegPct: Number(e.target.value) }))
                  }
                />
                <span className="range-pill">{eventConfig.vegPct}% Veg</span>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="campus-select">Campus Hub</label>
                <select
                  id="campus-select"
                  className="form-select"
                  value={activeCampus.id}
                  onChange={(e) => selectCampusPreset(e.target.value)}
                >
                  {CAMPUS_PRESETS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="event-slot">Delivery Slot</label>
                <input
                  id="event-slot"
                  className="form-input"
                  value={`${eventConfig.eventDate} · ${eventConfig.eventTime}`}
                  onChange={(e) => {
                    const parts = e.target.value.split('·')
                    setEventConfig((prev) => ({
                      ...prev,
                      eventDate: parts[0]?.trim() || prev.eventDate,
                      eventTime: parts[1]?.trim() || prev.eventTime,
                    }))
                  }}
                />
              </div>
            </div>

            <div className="builder-summary-strip">
              <span>
                Target per head: <strong>{formatINR(estimatedPerHead)}</strong>
              </span>
              <span>
                Drop: <strong>{eventConfig.dropGate}</strong>
              </span>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              <Sparkles size={17} /> Generate AI Menu &amp; Compare Quotes
            </button>
          </form>
        </div>
      </section>

      <div className="container">
        {/* CATEGORY VISUAL RAIL */}
        <section style={{ marginBottom: 34 }}>
          <div className="section-head">
            <div>
              <h2 className="section-title">What&apos;s on the catering menu?</h2>
              <p className="section-subtitle">
                Combos, biryanis, pizzas, street snacks, desserts &amp; insulated chai flasks — all
                sized for student groups.
              </p>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/menu')}>
              View Full Menu <ArrowRight size={14} />
            </button>
          </div>
          <div className="category-rail">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="category-tile"
                onClick={() => navigate(`/menu?cat=${cat.id}`)}
              >
                {cat.tag && <span className="category-tag">{cat.tag}</span>}
                <img src={cat.image} alt={cat.label} className="category-thumb" />
                <span className="category-label">{cat.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* COUPON & DISCOUNT STRIP */}
        <section style={{ marginBottom: 34 }}>
          <div className="section-head">
            <div>
              <h2 className="section-title">Bulk Discounts &amp; Sponsor Offers</h2>
              <p className="section-subtitle">
                Tap any coupon below to apply it directly to your bulk event cart.
              </p>
            </div>
          </div>
          <div className="coupon-strip">
            {COUPONS.map((coupon) => {
              const applied = appliedCouponCode === coupon.code
              return (
                <button
                  key={coupon.code}
                  type="button"
                  className={`coupon-card${applied ? ' applied' : ''}`}
                  onClick={() => applyCoupon(applied ? '' : coupon.code)}
                >
                  <div>
                    <div className="coupon-title">{coupon.title}</div>
                    <div className="coupon-desc">{coupon.desc}</div>
                    <span className="coupon-code-pill">
                      <Tag size={11} /> {coupon.code}
                    </span>
                  </div>
                  <span
                    className={`chip ${applied ? 'chip-green' : 'chip-orange'}`}
                    style={{ flexShrink: 0 }}
                  >
                    {applied ? 'APPLIED' : 'TAP'}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {/* SMART QUOTE COMPARISON */}
        <section style={{ marginBottom: 38 }}>
          <div className="section-head">
            <div>
              <h2 className="section-title">
                Quote Comparison near {activeCampus.shortName}
              </h2>
              <p className="section-subtitle">
                {restaurants.length} FSSAI-verified catering partners ranked by price, rating,
                capacity &amp; GPS distance from {eventConfig.venue}.
              </p>
            </div>
            <div className="filter-pills">
              {[
                { id: 'value', label: 'Best Quote' },
                { id: 'rating', label: 'Top Rated' },
                { id: 'distance', label: 'Nearest GPS' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`filter-pill${sortQuotesBy === opt.id ? ' active' : ''}`}
                  onClick={() => setSortQuotesBy(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="quotes-grid">
            {sortedQuotes.map((rest) => {
              const scaledQuote = Math.round((rest.quoteTotal60 / 60) * eventConfig.guests)
              const isSelected = rest.id === selectedRestaurantId
              return (
                <article
                  key={rest.id}
                  className={`restaurant-card${isSelected ? ' selected' : ''}`}
                >
                  <div className="rest-media">
                    <img src={rest.image} alt={rest.name} />
                    <div className="rest-media-scrim">
                      <div className="rest-top-badges">
                        <span className="chip" style={{ background: 'rgba(255,255,255,0.92)' }}>
                          {rest.badge}
                        </span>
                        {rest.vegOnly && (
                          <span className="chip chip-green">PURE VEG</span>
                        )}
                      </div>
                      <div className="rest-offer-overlay">{rest.offer}</div>
                    </div>
                  </div>
                  <div className="rest-body">
                    <div className="rest-title-row">
                      <h3 className="rest-name">{rest.name}</h3>
                      <span className="rating-pill">
                        <Star size={12} fill="#fff" /> {rest.rating}
                      </span>
                    </div>
                    <p className="rest-meta">
                      {rest.cuisine} · {rest.distanceKm} km away · {rest.etaMins} mins ETA
                    </p>
                    <div className="rest-stats-grid">
                      <div className="rest-stat-item">
                        <span>Quote ({eventConfig.guests} pax)</span>
                        <strong>{formatINR(scaledQuote)}</strong>
                      </div>
                      <div className="rest-stat-item">
                        <span>Max Capacity</span>
                        <strong>{rest.capacity} guests</strong>
                      </div>
                      <div className="rest-stat-item">
                        <span>Catering Score</span>
                        <strong style={{ color: '#14845a' }}>{rest.cateringScore}/100</strong>
                      </div>
                    </div>
                    <div className="rest-footer">
                      <span style={{ fontSize: '0.76rem', color: '#686b78', fontWeight: 600 }}>
                        <Clock size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                        {rest.leadTime}
                      </span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setSelectedRestaurantId(rest.id)
                            navigate('/tracking')
                          }}
                        >
                          <MapPin size={13} /> Map
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${isSelected ? 'btn-green' : 'btn-primary'}`}
                          onClick={() => {
                            setSelectedRestaurantId(rest.id)
                            showToast(`Selected ${rest.shortName} as your catering partner`)
                            navigate(`/menu?rest=${rest.id}`)
                          }}
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle2 size={13} /> Selected
                            </>
                          ) : (
                            'Pick Quote'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* FEATURED COMBO PACKS */}
        <section style={{ marginBottom: 38 }}>
          <div className="section-head">
            <div>
              <h2 className="section-title">Value Combo Packs (Up to 27% OFF)</h2>
              <p className="section-subtitle">
                Complete event bundles with mains, starters, desserts &amp; drinks in one tap.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => navigate('/menu?cat=combos')}
            >
              All Combo Packs <ArrowRight size={14} />
            </button>
          </div>
          <div className="menu-grid">
            {featuredCombos.map((item) => {
              const qty = getQty(item.id)
              const saveAmt = item.originalPrice - item.price
              return (
                <article key={item.id} className="dish-card combo-highlight">
                  <div>
                    <div className="dish-top-row">
                      <span className={`diet-mark${item.isVeg ? '' : ' non-veg'}`} />
                      <span className="chip chip-orange">
                        <Gift size={11} /> COMBO PACK
                      </span>
                      <span className="rating-pill rating-pill-sm">
                        <Star size={10} fill="#fff" /> {item.rating}
                      </span>
                    </div>
                    <h3 className="dish-name">{item.name}</h3>
                    <div className="dish-price-row">
                      <span className="dish-price">{formatINR(item.price)}</span>
                      <span className="dish-mrp">{formatINR(item.originalPrice)}</span>
                      <span className="dish-save-tag">Save {formatINR(saveAmt)}</span>
                    </div>
                    <p className="dish-desc">{item.description}</p>
                    <div className="dish-meta-row">
                      <span>
                        <Users size={12} style={{ verticalAlign: -2, marginRight: 3 }} />
                        Serves {item.serves}
                      </span>
                      <span>{formatINR(Math.round(item.price / item.serves))}/guest</span>
                    </div>
                  </div>
                  <div className="dish-image-col">
                    <img src={item.image} alt={item.name} className="dish-img" />
                    {qty === 0 ? (
                      <button
                        type="button"
                        className="add-btn-float"
                        onClick={() => addToCart(item.id)}
                      >
                        ADD <Plus size={14} />
                      </button>
                    ) : (
                      <div className="qty-stepper">
                        <button type="button" onClick={() => decrementCartItem(item.id)}>
                          <Minus size={14} />
                        </button>
                        <span>{qty}</span>
                        <button type="button" onClick={() => addToCart(item.id)}>
                          <Plus size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* FEATURED DESSERTS */}
        <section style={{ marginBottom: 38 }}>
          <div className="section-head">
            <div>
              <h2 className="section-title">Sweet Ending — Party Desserts &amp; Bakery</h2>
              <p className="section-subtitle">
                Gulab jamun tubs, fudgy brownies, jar cakes &amp; warm molten lava boxes.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => navigate('/menu?cat=desserts')}
            >
              See All Desserts <ArrowRight size={14} />
            </button>
          </div>
          <div className="menu-grid">
            {featuredDesserts.map((item) => {
              const qty = getQty(item.id)
              const pct = Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
              return (
                <article key={item.id} className="dish-card">
                  <div>
                    <div className="dish-top-row">
                      <span className="diet-mark" />
                      <span className="chip chip-amber">DESSERT · {pct}% OFF</span>
                      <span className="rating-pill rating-pill-sm">
                        <Star size={10} fill="#fff" /> {item.rating}
                      </span>
                    </div>
                    <h3 className="dish-name">{item.name}</h3>
                    <div className="dish-price-row">
                      <span className="dish-price">{formatINR(item.price)}</span>
                      <span className="dish-mrp">{formatINR(item.originalPrice)}</span>
                    </div>
                    <p className="dish-desc">{item.description}</p>
                    <div className="dish-meta-row">
                      <span>Serves {item.serves}</span>
                      <span>Pure Veg / Eggless</span>
                    </div>
                  </div>
                  <div className="dish-image-col">
                    <img src={item.image} alt={item.name} className="dish-img" />
                    {qty === 0 ? (
                      <button
                        type="button"
                        className="add-btn-float"
                        onClick={() => addToCart(item.id)}
                      >
                        ADD <Plus size={14} />
                      </button>
                    ) : (
                      <div className="qty-stepper">
                        <button type="button" onClick={() => decrementCartItem(item.id)}>
                          <Minus size={14} />
                        </button>
                        <span>{qty}</span>
                        <button type="button" onClick={() => addToCart(item.id)}>
                          <Plus size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* SWIGGY ECOSYSTEM STRIP */}
        <section>
          <div className="section-head">
            <div>
              <h2 className="section-title">Connected to Swiggy&apos;s Core Ecosystem</h2>
              <p className="section-subtitle">
                Answering the brief: one catering layer driving Food, Instamart, Dineout &amp;
                Student Rewards.
              </p>
            </div>
          </div>
          <div className="ecosystem-grid">
            <div className="ecosystem-card">
              <Store size={24} color="#fc8019" />
              <h3 style={{ margin: '10px 0 4px', fontSize: '1rem' }}>Swiggy Food</h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#686b78' }}>
                Bulk cart, scheduled timed slots, dedicated rider &amp; single campus drop point.
              </p>
            </div>
            <div className="ecosystem-card">
              <ShieldCheck size={24} color="#1ba672" />
              <h3 style={{ margin: '10px 0 4px', fontSize: '1rem' }}>Student Rewards</h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#686b78' }}>
                Verified student club identity unlocks CAMPUS20 discounts &amp; single GST billing.
              </p>
            </div>
            <div className="ecosystem-card">
              <Gift size={24} color="#00a082" />
              <h3 style={{ margin: '10px 0 4px', fontSize: '1rem' }}>Swiggy Instamart</h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#686b78' }}>
                Sponsor QR standees unlock instant snack &amp; cold-drink perks for attendees.
              </p>
            </div>
            <div className="ecosystem-card">
              <TrendingUp size={24} color="#2563eb" />
              <h3 style={{ margin: '10px 0 4px', fontSize: '1rem' }}>Swiggy Dineout</h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#686b78' }}>
                Post-event team outing vouchers turn one club event into repeat platform habit.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default HomePage
