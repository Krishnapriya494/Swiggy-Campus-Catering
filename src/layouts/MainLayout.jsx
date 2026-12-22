import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ArrowRight, ShoppingBag, X } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import CartDrawer from '../components/CartDrawer.jsx'
import ToastBanner from '../components/ToastBanner.jsx'
import Footer from '../components/Footer.jsx'
import { useCatering } from '../context/CateringContext.jsx'
import { formatINR } from '../utils/geo.js'

function MainLayout() {
  const { cartSummary, isCartOpen, setIsCartOpen } = useCatering()
  const location = useLocation()
  const [isFormFocused, setIsFormFocused] = useState(false)
  const [dismissedState, setDismissedState] = useState(null)

  useEffect(() => {
    const isField = (el) =>
      el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')

    const handleFocusIn = (e) => {
      if (isField(e.target)) {
        setIsFormFocused(true)
      }
    }

    const handleFocusOut = () => {
      setTimeout(() => {
        if (!isField(document.activeElement)) {
          setIsFormFocused(false)
        }
      }, 80)
    }

    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('focusout', handleFocusOut)
    return () => {
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('focusout', handleFocusOut)
    }
  }, [])

  const isDismissed =
    dismissedState !== null &&
    dismissedState.path === location.pathname &&
    dismissedState.count === cartSummary.itemCount
  const showFloatingBar =
    cartSummary.itemCount > 0 &&
    !isCartOpen &&
    !isFormFocused &&
    !isDismissed &&
    location.pathname !== '/tracking'

  return (
    <div className={`app-shell${showFloatingBar ? ' has-floating-bar' : ''}`}>
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />

      {showFloatingBar && (
        <div className="floating-cart-bar" role="region" aria-label="Bulk cart quick access">
          <button
            type="button"
            className="floating-cart-main"
            onClick={() => setIsCartOpen(true)}
            aria-label="View bulk cart"
          >
            <div className="floating-cart-info">
              <ShoppingBag size={18} style={{ flexShrink: 0 }} />
              <div className="floating-cart-text">
                <div className="floating-cart-title">
                  {cartSummary.itemCount} items · {formatINR(cartSummary.grandTotal)}
                </div>
                <div className="floating-cart-sub">
                  Serves {cartSummary.servesCount} guests · Saving {formatINR(cartSummary.totalSavings)}
                </div>
              </div>
            </div>
            <span className="floating-cart-cta">
              View Cart <ArrowRight size={16} />
            </span>
          </button>
          <button
            type="button"
            className="floating-cart-close"
            onClick={() =>
              setDismissedState({ path: location.pathname, count: cartSummary.itemCount })
            }
            aria-label="Minimize View Cart bar"
            title="Minimize bar"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <CartDrawer />
      <ToastBanner />
    </div>
  )
}

export default MainLayout
