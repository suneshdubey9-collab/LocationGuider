function EmptyState({ title, description }) {
  return (
    <div className="rounded-[24px] border border-dashed border-ink/15 bg-white/60 px-5 py-8 text-center">
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-ink/65">{description}</p>
    </div>
  )
}

export default EmptyState
