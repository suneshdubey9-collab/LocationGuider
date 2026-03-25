import { AlertTriangle } from 'lucide-react'

function ErrorBanner({ message }) {
  return (
    <div className="mt-6 rounded-3xl border border-red-200 bg-red-50/90 px-4 py-3 text-red-700 shadow-soft">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 shrink-0" size={18} />
        <p className="text-sm leading-6 sm:text-base">{message}</p>
      </div>
    </div>
  )
}

export default ErrorBanner
