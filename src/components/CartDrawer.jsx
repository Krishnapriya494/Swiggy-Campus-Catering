import { useNavigate } from 'react-router-dom'
import {
  MapPin,
  Minus,
  Navigation,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useCatering } from '../context/CateringContext.jsx'
import { COUPONS } from '../data/cateringData.js'
import { formatINR } from '../utils/geo.js'

function CartDrawer() {
  const navigate = useNavigate()
  const {
    isCartOpen,
    setIsCartOpen,
    cartItems,
    cartSummary,
    eventConfig,
    addToCart,
    decrementCartItem,
    removeFromCart,
    clearCart,
    appliedCouponCode,
    applyCoupon,
  } = useCatering()

  if (!isCartOpen) return null

  const guestCount = Number(eventConfig.guests)
  const hasGuests = Number.isInteger(guestCount) && guestCount > 0
  const coveragePct = Math.min(
    100,
    hasGuests ? Math.round((cartSummary.servesCount / guestCount) * 100) : 0,
  )

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Bulk event cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsCartOpen(false)
      }}
    >
      <aside className="cart-drawer">
        <div className="drawer-head">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#02060c' }}>
              Bulk Event Cart
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.76rem', color: '#686b78' }}>
              {eventConfig.eventName.trim() || 'Campus Event'} ·{' '}
              {hasGuests ? `${guestCount} guests` : `${cartSummary.servesCount} serves`}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {cartItems.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={clearCart}
                title="Clear cart"
              >
                <Trash2 size={15} />
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setIsCartOpen(false)}
              aria-label="Close cart"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {cartItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <ShoppingBag size={42} color="#d4d5d9" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: '#02060c' }}>
                Your event cart is empty
              </h3>
              <p style={{ margin: '0 0 18px', fontSize: '0.84rem', color: '#686b78' }}>
                Add combo packs, biryani handis, pizzas or desserts for your campus event.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setIsCartOpen(false)
                  navigate('/menu')
                }}
              >
                Browse Menu & Combos
              </button>
            </div>
          ) : (
            <>
              {/* Guest Coverage Meter */}
              <div
                style={{
                  background: coveragePct >= 95 ? '#e9f7f1' : '#fff3e8',
                  border: `1px solid ${coveragePct >= 95 ? '#a7f3d0' : '#ffd5b0'}`,
                  borderRadius: 12,
                  padding: '10px 12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 6,
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    marginBottom: 6,
                    color: coveragePct >= 95 ? '#14845a' : '#c2410c',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Users size={14} /> Guest Coverage
                  </span>
                  <span>
                    {hasGuests
                      ? `Serves ${cartSummary.servesCount} / ${guestCount} pax (${coveragePct}%)`
                      : `Serves ${cartSummary.servesCount} guests`}
                  </span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${coveragePct}%` }} />
                </div>
              </div>

              {/* Drop Point Summary */}
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false)
                  navigate('/tracking')
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  width: '100%',
                  maxWidth: '100%',
                  minWidth: 0,
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: '1px solid #e9e9eb',
                  background: '#f9fafb',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <MapPin size={16} color="#fc8019" style={{ flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#686b78' }}>
                      GPS DROP POINT
                    </div>
                    <div
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: '#02060c',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {eventConfig.venue}
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#fc8019', flexShrink: 0 }}>
                  Edit Pin
                </span>
              </button>

              {/* Cart Items */}
              <div>
                {cartItems.map((item) => (
                  <div key={item.id} className="cart-item-row">
                    <div style={{ display: 'flex', gap: 10, flex: 1, minWidth: 0 }}>
                      <span
                        className={`diet-mark${item.isVeg ? '' : ' non-veg'}`}
                        style={{ marginTop: 3 }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '0.86rem',
                            fontWeight: 700,
                            color: '#02060c',
                            lineHeight: 1.28,
                          }}
                        >
                          {item.name}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#686b78', marginTop: 2 }}>
                          Serves {item.servesTotal} · {formatINR(item.price)} each
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#93959f',
                            fontSize: '0.72rem',
                            padding: '4px 0 0',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <div className="qty-stepper" style={{ marginTop: 0, height: 30, minWidth: 86 }}>
                        <button
                          type="button"
                          onClick={() => decrementCartItem(item.id)}
                          aria-label={`Decrease ${item.name}`}
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => addToCart(item.id)}
                          aria-label={`Increase ${item.name}`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#02060c' }}>
                        {formatINR(item.lineTotal)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Selector */}
              <div
                style={{
                  background: '#fafafb',
                  border: '1px solid #e9e9eb',
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    marginBottom: 8,
                    color: '#02060c',
                  }}
                >
                  <Tag size={14} color="#fc8019" /> Apply Campus Offer
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {COUPONS.map((c) => {
                    const active = appliedCouponCode === c.code
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => applyCoupon(active ? '' : c.code)}
                        className={`filter-pill${active ? ' veg-active' : ''}`}
                        style={{ padding: '5px 10px', fontSize: '0.72rem' }}
                      >
                        {c.code}
                      </button>
                    )
                  })}
                </div>
                {cartSummary.appliedCoupon && !cartSummary.couponEligible && (
                  <p style={{ margin: '6px 0 0', fontSize: '0.72rem', color: '#b45309' }}>
                    {cartSummary.appliedCoupon.desc}
                  </p>
                )}
              </div>

              {/* Bill Details */}
              <div>
                <h4 style={{ margin: '0 0 10px', fontSize: '0.84rem', fontWeight: 800 }}>
                  Bill Details
                </h4>
                <div className="bill-row">
                  <span>Item Total</span>
                  <span>{formatINR(cartSummary.subtotal)}</span>
                </div>
                {cartSummary.comboSavings > 0 && (
                  <div className="bill-row" style={{ color: '#14845a', fontWeight: 700 }}>
                    <span>Bulk Combo Savings</span>
                    <span>-{formatINR(cartSummary.comboSavings)} (included)</span>
                  </div>
                )}
                {cartSummary.couponDiscount > 0 && (
                  <div className="bill-row" style={{ color: '#14845a', fontWeight: 700 }}>
                    <span>Coupon ({cartSummary.appliedCoupon?.code})</span>
                    <span>-{formatINR(cartSummary.couponDiscount)}</span>
                  </div>
                )}
                {cartSummary.sponsorSubsidy > 0 && (
                  <div className="bill-row" style={{ color: '#2563eb', fontWeight: 700 }}>
                    <span>Sponsor Subsidy ({cartSummary.activeSponsor?.brand})</span>
                    <span>-{formatINR(cartSummary.sponsorSubsidy)}</span>
                  </div>
                )}
                <div className="bill-row">
                  <span>Single-Drop Delivery Fee</span>
                  <span style={{ color: cartSummary.deliveryFee === 0 ? '#14845a' : undefined }}>
                    {cartSummary.deliveryFee === 0 ? 'FREE' : formatINR(cartSummary.deliveryFee)}
                  </span>
                </div>
                <div className="bill-row">
                  <span>Bulk Packaging & Warmers</span>
                  <span>{formatINR(cartSummary.packagingFee)}</span>
                </div>
                <div className="bill-row">
                  <span>GST (5%)</span>
                  <span>{formatINR(cartSummary.gst)}</span>
                </div>
                <div className="bill-row total">
                  <span>To Pay</span>
                  <span>{formatINR(cartSummary.grandTotal)}</span>
                </div>
                <div style={{ fontSize: '0.74rem', color: '#686b78', textAlign: 'right' }}>
                  {hasGuests && (
                    <>
                      Approx. <strong>{formatINR(cartSummary.perHeadCost)}</strong> / guest ·{' '}
                    </>
                  )}
                  Total savings{' '}
                  <strong style={{ color: '#14845a' }}>{formatINR(cartSummary.totalSavings)}</strong>
                </div>
              </div>
            </>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="drawer-foot">
            <div className="drawer-foot-grid">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setIsCartOpen(false)
                  navigate('/tracking')
                }}
              >
                <Navigation size={15} />
                Assign GPS
              </button>
              <button
                type="button"
                className="btn btn-green"
                onClick={() => {
                  setIsCartOpen(false)
                  navigate('/checkout')
                }}
              >
                <Wallet size={15} />
                MCP & Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}

export default CartDrawer
