import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  ChevronDown,
  MapPin,
  Menu,
  Navigation,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react'
import { useCatering } from '../context/CateringContext.jsx'
import { formatINR } from '../utils/geo.js'

const NAV_ITEMS = [
  { to: '/', label: 'Event & Quotes', icon: Sparkles, end: true },
  { to: '/menu', label: 'Menu & Combos', icon: UtensilsCrossed },
  { to: '/tracking', label: 'Live GPS Map', icon: Navigation, hasLiveDot: true },
  { to: '/checkout', label: 'MCP & Split Pay', icon: Wallet },
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
]

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { eventConfig, gpsStatus, cartSummary, setIsCartOpen, isSimulating, deliveryStatus } =
    useCatering()

  const statusText =
    gpsStatus === 'live'
      ? 'Live GPS'
      : gpsStatus === 'custom'
        ? 'Pinned Spot'
        : 'Campus Drop'

  return (
    <>
      <header className="fixed-navbar" role="banner">
        <div className="navbar-inner">
          <div className="nav-left">
            <NavLink to="/" className="brand-mark" onClick={() => setMobileOpen(false)}>
              <span className="brand-logo-tile" aria-hidden="true">
                <UtensilsCrossed size={21} strokeWidth={2.4} />
              </span>
              <span className="brand-text-group">
                <span className="brand-name">Swiggy</span>
                <span className="brand-sub">Campus Catering</span>
              </span>
            </NavLink>

            <button
              type="button"
              className="nav-location-pill"
              onClick={() => navigate('/tracking')}
              title="Click to assign or detect your live GPS drop point"
            >
              <MapPin size={16} color="#fc8019" style={{ flexShrink: 0 }} />
              <span className="nav-loc-text">
                <span className="nav-loc-label">
                  <span className="live-dot" aria-hidden="true" />
                  {statusText}
                </span>
                <span className="nav-loc-value">{eventConfig.venue}</span>
              </span>
              <ChevronDown size={14} color="#686b78" style={{ flexShrink: 0 }} />
            </button>
          </div>

          <nav className="nav-links" aria-label="Main navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end, hasLiveDot }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <Icon size={15} />
                <span>{label}</span>
                {hasLiveDot && (isSimulating || deliveryStatus === 'arrived') && (
                  <span className="nav-link-live-tag" aria-label="Live tracking active" />
                )}
              </NavLink>
            ))}
          </nav>

          <div className="nav-right">
            <button
              type="button"
              className="nav-cart-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open bulk order cart"
            >
              <ShoppingBag size={16} />
              <span>{cartSummary.itemCount > 0 ? formatINR(cartSummary.grandTotal) : 'Cart'}</span>
              <span className="cart-badge-count">{cartSummary.itemCount}</span>
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-nav-drawer" role="dialog" aria-label="Mobile navigation">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ justifyContent: 'flex-start', marginBottom: 4 }}
            onClick={() => {
              setMobileOpen(false)
              navigate('/tracking')
            }}
          >
            <MapPin size={15} color="#fc8019" />
            <span>Drop: {eventConfig.venue}</span>
          </button>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </>
  )
}

export default Navbar
