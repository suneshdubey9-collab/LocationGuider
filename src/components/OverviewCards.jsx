import { Clock3, Hotel, Route, Ticket } from 'lucide-react'

const cards = [
  {
    key: 'distance',
    label: 'Distance',
    icon: Route,
    fallback: '--',
  },
  {
    key: 'duration',
    label: 'Travel time',
    icon: Clock3,
    fallback: '--',
  },
  {
    key: 'tolls',
    label: 'Estimated tolls',
    icon: Ticket,
    fallback: '0',
  },
  {
    key: 'hotels',
    label: 'Hotels found',
    icon: Hotel,
    fallback: '0',
  },
]

function OverviewCards({ routeData, isLoading }) {
  const values = {
    distance: routeData?.summary?.distance,
    duration: routeData?.summary?.duration,
    tolls: routeData?.summary?.tollCount,
    hotels: routeData?.summary?.hotelCount,
  }

  return (
    <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div key={card.key} className="glass-panel rounded-[24px] border border-white/80 p-5 shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink/65">{card.label}</p>
              <p className="mt-3 text-3xl font-black text-ink">
                {isLoading ? <span className="inline-block h-9 w-28 animate-pulseSoft rounded-2xl bg-ink/10" /> : values[card.key] ?? card.fallback}
              </p>
            </div>
            <div className="rounded-2xl bg-forest/10 p-3 text-forest">
              <card.icon size={22} />
            </div>
          </div>
        </div>
      ))}
    </section>
  )
}

export default OverviewCards
