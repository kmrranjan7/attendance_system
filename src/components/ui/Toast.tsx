import { Check, X } from 'lucide-react'

type ToastProps = {
  message: string
  onClose: () => void
}

export function Toast({ message, onClose }: ToastProps) {
  return (
    <div className="toast">
      <span className="toast-check"><Check size={15} /></span>
      <span>{message}</span>
      <button aria-label="Dismiss notification" onClick={onClose}><X size={16} /></button>
    </div>
  )
}
