import EmptyState from './EmptyState'
import InfoCard from './InfoCard'

function HotelList({ items }) {
  if (!items.length) {
    return (
      <EmptyState
        title="No hotels listed"
        description="Hotels and stay options near the route will appear here after a successful search."
      />
    )
  }

  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <InfoCard key={item.id} item={item} meta={[item.distance, item.rating, item.price]} badgeColor="bg-sky-100 text-sky-700" />
      ))}
    </div>
  )
}

export default HotelList
