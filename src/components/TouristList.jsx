import EmptyState from './EmptyState'
import InfoCard from './InfoCard'

function TouristList({ items }) {
  if (!items.length) {
    return (
      <EmptyState
        title="No attractions returned"
        description="Tourist places and attractions close to the route will appear here."
      />
    )
  }

  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <InfoCard key={item.id} item={item} meta={[item.distance, item.category, item.entryFee]} badgeColor="bg-violet-100 text-violet-700" />
      ))}
    </div>
  )
}

export default TouristList
