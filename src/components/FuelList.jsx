import EmptyState from './EmptyState'
import InfoCard from './InfoCard'

function FuelList({ items }) {
  if (!items.length) {
    return (
      <EmptyState
        title="No fuel or EV stations found"
        description="Petrol pumps and EV charging stops will populate here when the API returns them."
      />
    )
  }

  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <InfoCard key={item.id} item={item} meta={[item.distance, item.highway, item.amenities]} badgeColor="bg-emerald-100 text-emerald-700" />
      ))}
    </div>
  )
}

export default FuelList
