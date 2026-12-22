import { useMemo, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  Clock,
  Gift,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Search,
  Sparkles,
  Star,
  Store,
  Tag,
  Users,
  X,
} from 'lucide-react'
import { useCatering } from '../context/CateringContext.jsx'
import { CATEGORIES, COUPONS, MENU_ITEMS } from '../data/cateringData.js'
import { formatINR } from '../utils/geo.js'

function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const {
    restaurants,
    selectedRestaurantId,
    setSelectedRestaurantId,
    cart,
    addToCart,
    decrementCartItem,
    appliedCouponCode,
    applyCoupon,
    generateAIMenuPlan,
    eventConfig,
    showToast,
  } = useCatering()

  const selectedCategory = searchParams.get('cat') || 'all'
  const selectedRest = searchParams.get('rest') || 'all'

  const [searchQuery, setSearchQuery] = useState('')
  const [vegOnly, setVegOnly] = useState(false)
  const [combosOnly, setCombosOnly] = useState(false)
  const [bestsellerOnly, setBestsellerOnly] = useState(false)
  const [sortBy, setSortBy] = useState('recommended')

  const getQty = (id) => cart.find((c) => c.itemId === id)?.qty || 0

  const handleCategoryChange = (catId) => {
    const next = new URLSearchParams(searchParams)
    if (catId === 'all') next.delete('cat')
    else next.set('cat', catId)
    setSearchParams(next, { replace: true })
  }

  const handleRestaurantChange = (restId) => {
    if (restId !== 'all') {
      setSelectedRestaurantId(restId)
      const picked = restaurants.find((r) => r.id === restId)
      if (picked) {
        showToast(`Viewing ${picked.shortName} menu`)
      }
    }
    const next = new URLSearchParams(searchParams)
    if (restId === 'all') next.delete('rest')
    else next.set('rest', restId)
    setSearchParams(next, { replace: true })
  }

  const activeRestaurant =
    selectedRest !== 'all' ? restaurants.find((r) => r.id === selectedRest) || null : null

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = MENU_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false
      if (selectedRest !== 'all' && item.restaurantId !== selectedRest) return false
      if (vegOnly && !item.isVeg) return false
      if (combosOnly && !item.isCombo) return false
      if (bestsellerOnly && !item.bestseller) return false
      if (q) {
        const hay = `${item.name} ${item.description} ${item.category} ${(item.tags || []).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price
      if (sortBy === 'price-high') return b.price - a.price
      if (sortBy === 'rating') return b.rating - a.rating
      if (sortBy === 'discount') {
        const da = (a.originalPrice - a.price) / a.originalPrice
        const db = (b.originalPrice - b.price) / b.originalPrice
        return db - da
      }
      // Recommended: combos & bestsellers first
      return Number(Boolean(b.isCombo)) - Number(Boolean(a.isCombo)) || b.rating - a.rating
    })
  }, [selectedCategory, selectedRest, vegOnly, combosOnly, bestsellerOnly, searchQuery, sortBy])

  const getRestShortName = (restId) => {
    return restaurants.find((r) => r.id === restId)?.shortName || 'Swiggy Partner'
  }

  return (
    <div className="container">
      {/* Page Title & Quick AI Action */}
      <div className="section-head" style={{ marginBottom: 14 }}>
        <div>
          <h1 className="section-title" style={{ fontSize: '1.75rem' }}>
            Campus Catering Menu, Combos &amp; Desserts
          </h1>
          <p className="section-subtitle">
            {MENU_ITEMS.length} bulk-ready dishes across biryani, pizzas, rolls, North Indian
            curries, desserts &amp; drinks near <strong>{eventConfig.venue}</strong>.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate('/tracking')}
          >
            <Navigation size={14} /> Nearby Restaurants on Map
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (!generateAIMenuPlan()) {
                navigate('/')
              }
            }}
          >
            <Sparkles size={14} />{' '}
            {Number.isInteger(Number(eventConfig.guests)) && Number(eventConfig.guests) > 0
              ? `Auto-Fill AI Plan (${Number(eventConfig.guests)} pax)`
              : 'Auto-Fill AI Plan'}
          </button>
        </div>
      </div>

      {/* Swiggy-Style Restaurant Browser */}
      <section style={{ marginBottom: 18 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontSize: '0.82rem',
              fontWeight: 800,
              color: '#02060c',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Store size={15} color="#fc8019" /> Browse Catering Restaurants ({restaurants.length})
          </span>
          {selectedRest !== 'all' && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => handleRestaurantChange('all')}
            >
              Show All Restaurants
            </button>
          )}
        </div>
        <div className="restaurant-selector-rail">
          <button
            type="button"
            className={`restaurant-chip${selectedRest === 'all' ? ' active' : ''}`}
            onClick={() => handleRestaurantChange('all')}
          >
            <strong>All Restaurants</strong>
            <span>{MENU_ITEMS.length} dishes &amp; combos</span>
          </button>
          {restaurants.map((r) => {
            const active = selectedRest === r.id
            const isDefaultPartner = selectedRest === 'all' && selectedRestaurantId === r.id
            return (
              <button
                key={r.id}
                type="button"
                className={`restaurant-chip${active ? ' active' : ''}`}
                onClick={() => handleRestaurantChange(r.id)}
              >
                <div className="restaurant-chip-top">
                  <strong>{r.shortName}</strong>
                  <span className="rating-pill rating-pill-sm">
                    <Star size={9} fill="#fff" /> {r.rating}
                  </span>
                </div>
                <span>
                  {r.cuisine} · {r.distanceKm} km · {r.etaMins}m
                  {isDefaultPartner ? ' · Active' : ''}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {activeRestaurant && (
        <div className="selected-rest-banner">
          <img
            src={activeRestaurant.image}
            alt={activeRestaurant.name}
            className="selected-rest-thumb"
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#02060c' }}>
                {activeRestaurant.name}
              </h2>
              <span className="rating-pill rating-pill-sm">
                <Star size={10} fill="#fff" /> {activeRestaurant.rating}
              </span>
              {activeRestaurant.vegOnly && <span className="chip chip-green">PURE VEG</span>}
              <span className="chip chip-orange">{activeRestaurant.offer}</span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#686b78' }}>
              {activeRestaurant.cuisine} · {activeRestaurant.distanceKm} km away ·{' '}
              <Clock size={12} style={{ verticalAlign: -2 }} /> {activeRestaurant.etaMins} mins ETA
              · Max {activeRestaurant.capacity} guests
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate('/tracking')}
          >
            <MapPin size={13} /> View on Map
          </button>
        </div>
      )}

      {/* Horizontal Category Visual Selector */}
      <div className="category-rail" style={{ marginBottom: 18 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`category-tile${selectedCategory === cat.id ? ' active' : ''}`}
            onClick={() => handleCategoryChange(cat.id)}
          >
            {cat.tag && <span className="category-tag">{cat.tag}</span>}
            <img src={cat.image} alt={cat.label} className="category-thumb" />
            <span className="category-label">{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Coupon Strip */}
      <div className="coupon-strip" style={{ marginBottom: 12 }}>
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
              <span className={`chip ${applied ? 'chip-green' : 'chip-orange'}`}>
                {applied ? 'ON' : 'USE'}
              </span>
            </button>
          )
        })}
      </div>

      {/* Sticky Search + Filter Toolbar */}
      <div className="menu-toolbar">
        <div className="menu-toolbar-inner">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search biryani, pizza combo, gulab jamun, brownies, chai..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            <button
              type="button"
              className={`filter-pill${vegOnly ? ' veg-active' : ''}`}
              onClick={() => setVegOnly((p) => !p)}
            >
              <span className="diet-mark" style={{ width: 13, height: 13 }} /> Pure Veg
            </button>
            <button
              type="button"
              className={`filter-pill${combosOnly ? ' active' : ''}`}
              onClick={() => setCombosOnly((p) => !p)}
            >
              <Gift size={13} /> Combos Only
            </button>
            <button
              type="button"
              className={`filter-pill${bestsellerOnly ? ' active' : ''}`}
              onClick={() => setBestsellerOnly((p) => !p)}
            >
              <Star size={13} /> Bestsellers
            </button>

            <select
              className="form-select"
              style={{ width: 'auto', padding: '7px 10px', fontSize: '0.8rem', borderRadius: 999 }}
              value={selectedRest}
              onChange={(e) => handleRestaurantChange(e.target.value)}
              aria-label="Filter by restaurant"
            >
              <option value="all">All Restaurants</option>
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.shortName} ({r.distanceKm} km)
                </option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', padding: '7px 10px', fontSize: '0.8rem', borderRadius: 999 }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort menu items"
            >
              <option value="recommended">Recommended</option>
              <option value="discount">Biggest Discount</option>
              <option value="rating">Highest Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
          fontSize: '0.84rem',
          color: '#686b78',
        }}
      >
        <span>
          Showing <strong>{filteredItems.length}</strong> menu option
          {filteredItems.length === 1 ? '' : 's'}
        </span>
        {(vegOnly || combosOnly || bestsellerOnly || selectedRest !== 'all' || selectedCategory !== 'all' || searchQuery) && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setVegOnly(false)
              setCombosOnly(false)
              setBestsellerOnly(false)
              handleRestaurantChange('all')
              setSearchQuery('')
              handleCategoryChange('all')
            }}
          >
            <X size={13} /> Clear filters
          </button>
        )}
      </div>

      {/* Dish Grid */}
      {filteredItems.length === 0 ? (
        <div className="card" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 8px' }}>No matching dishes found</h3>
          <p style={{ margin: 0, color: '#686b78' }}>
            Try clearing one of your filters or switching to All Menu categories.
          </p>
        </div>
      ) : (
        <div className="menu-grid">
          {filteredItems.map((item) => {
            const qty = getQty(item.id)
            const saveAmt = item.originalPrice - item.price
            const discountPct = Math.round((saveAmt / item.originalPrice) * 100)

            return (
              <article
                key={item.id}
                className={`dish-card${item.isCombo ? ' combo-highlight' : ''}`}
              >
                <div>
                  <div className="dish-top-row">
                    <span className={`diet-mark${item.isVeg ? '' : ' non-veg'}`} />
                    {item.isCombo && (
                      <span className="chip chip-orange">
                        <Gift size={11} /> COMBO
                      </span>
                    )}
                    {item.category === 'desserts' && !item.isCombo && (
                      <span className="chip chip-amber">DESSERT</span>
                    )}
                    {item.bestseller && !item.isCombo && (
                      <span className="chip chip-green">Bestseller</span>
                    )}
                    <span className="rating-pill rating-pill-sm">
                      <Star size={10} fill="#fff" /> {item.rating}
                    </span>
                  </div>

                  <h3 className="dish-name">{item.name}</h3>

                  <div className="dish-price-row">
                    <span className="dish-price">{formatINR(item.price)}</span>
                    <span className="dish-mrp">{formatINR(item.originalPrice)}</span>
                    <span className="dish-save-tag">{discountPct}% OFF</span>
                  </div>

                  <p className="dish-desc">{item.description}</p>

                  <div className="dish-meta-row">
                    <span>
                      <Users size={12} style={{ verticalAlign: -2, marginRight: 3 }} />
                      Serves {item.serves}
                    </span>
                    <span>{formatINR(Math.round(item.price / item.serves))}/guest</span>
                    <span>({item.votes} ratings)</span>
                  </div>

                  {item.includes && (
                    <div className="dish-includes">
                      {item.includes.map((inc) => (
                        <span key={inc}>✓ {inc}</span>
                      ))}
                    </div>
                  )}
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
                      <button
                        type="button"
                        onClick={() => decrementCartItem(item.id)}
                        aria-label={`Remove one ${item.name}`}
                      >
                        <Minus size={14} />
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        onClick={() => addToCart(item.id)}
                        aria-label={`Add one more ${item.name}`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  )}
                  <span className="dish-rest-caption">{getRestShortName(item.restaurantId)}</span>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MenuPage
