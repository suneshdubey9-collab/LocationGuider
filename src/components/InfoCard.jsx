import { MapPin } from 'lucide-react'

function InfoCard({ item, badgeColor = 'bg-saffron/10 text-clay', meta = [] }) {
  return (
    <article className="rounded-[24px] border border-white/80 bg-white/80 p-4 shadow-soft transition-transform duration-300 hover:-translate-y-1">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-ink">{item.name}</h3>
          {item.subtitle ? <p className="mt-1 text-sm text-ink/60">{item.subtitle}</p> : null}
        </div>
        {item.type ? <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeColor}`}>{item.type}</span> : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {meta.filter(Boolean).map((value) => (
          <span key={value} className="rounded-full bg-ink/5 px-3 py-1 text-xs font-medium text-ink/70">
            {value}
          </span>
        ))}
      </div>

      {item.location ? (
        <div className="mt-4 flex items-start gap-2 text-sm text-ink/65">
          <MapPin className="mt-0.5 shrink-0" size={16} />
          <span>{item.location}</span>
        </div>
      ) : null}

      {item.description ? <p className="mt-4 text-sm leading-6 text-ink/70">{item.description}</p> : null}
    </article>
  )
}

export default InfoCard
