import EmptyState from './EmptyState'
import InfoCard from './InfoCard'

function RestList({ items }) {
  if (!items.length) {
    return (
      <EmptyState
        title="No rest points found"
        description="Restaurants, dhabas, and food plazas along the selected route will appear here."
      />
    )
  }

  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <InfoCard key={item.id} item={item} meta={[item.distance, item.highway, item.hours]} badgeColor="bg-orange-100 text-orange-700" />
      ))}
    </div>
  )
}

export default RestList
