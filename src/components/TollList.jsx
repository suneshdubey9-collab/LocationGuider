import EmptyState from './EmptyState'
import InfoCard from './InfoCard'

function TollList({ items }) {
  if (!items.length) {
    return (
      <EmptyState
        title="No toll data yet"
        description="Run a route search to view toll plazas, prices, highway labels, and distance markers."
      />
    )
  }

  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <InfoCard key={item.id} item={item} meta={[item.highway, item.distance, item.price]} badgeColor="bg-saffron/10 text-clay" />
      ))}
    </div>
  )
}

export default TollList
