function LoadingSpinner({ label = 'Loading' }) {
  return (
    <div className="inline-flex items-center gap-3 text-sm font-medium text-ink/70">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-saffron/30 border-t-saffron" />
      {label}
    </div>
  )
}

export default LoadingSpinner
