import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { useCatering } from '../context/CateringContext.jsx'

function ToastBanner() {
  const { toast } = useCatering()
  if (!toast) return null

  const Icon =
    toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2

  return (
    <div className={`toast-banner ${toast.type}`} role="status" aria-live="polite">
      <Icon
        size={18}
        color={
          toast.type === 'error' ? '#e43b4f' : toast.type === 'info' ? '#fc8019' : '#1ba672'
        }
        style={{ flexShrink: 0 }}
      />
      <span>{toast.message}</span>
    </div>
  )
}

export default ToastBanner
