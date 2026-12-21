import { Outlet, useLocation } from 'react-router-dom'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import CartDrawer from '../components/CartDrawer.jsx'
import ToastBanner from '../components/ToastBanner.jsx'
import Footer from '../components/Footer.jsx'
import { useCatering } from '../context/CateringContext.jsx'
import { formatINR } from '../utils/geo.js'

function MainLayout() {
  const { cartSummary, isCartOpen, setIsCartOpen } = useCatering()
  const location = useLocation()
  const showFloatingBar =
    cartSummary.itemCount > 0 && !isCartOpen && location.pathname !== '/tracking'

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />

      {showFloatingBar && (
        <button
          type="button"
          className="floating-cart-bar"
          onClick={() => setIsCartOpen(true)}
          aria-label="View bulk cart"
          style={{ border: 'none' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={18} />
            <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 800 }}>
                {cartSummary.itemCount} items · {formatINR(cartSummary.grandTotal)}
              </div>
              <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>
                Serves {cartSummary.servesCount} guests · Saving {formatINR(cartSummary.totalSavings)}
              </div>
            </div>
          </div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: '0.85rem',
              fontWeight: 800,
            }}
          >
            View Cart <ArrowRight size={16} />
          </span>
        </button>
      )}

      <CartDrawer />
      <ToastBanner />
    </div>
  )
}

export default MainLayout
