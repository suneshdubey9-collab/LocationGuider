import { Compass, Hotel, Landmark, MapPinned, Navigation, PlugZap, Soup, Ticket } from 'lucide-react'
import { useMemo, useState } from 'react'
import ErrorBanner from '../components/ErrorBanner'
import FuelList from '../components/FuelList'
import HotelList from '../components/HotelList'
import LoadingSpinner from '../components/LoadingSpinner'
import MapView from '../components/MapView'
import OverviewCards from '../components/OverviewCards'
import RestList from '../components/RestList'
import SearchBar from '../components/SearchBar'
import Tabs from '../components/Tabs'
import TollList from '../components/TollList'
import TouristList from '../components/TouristList'
import { fetchRouteDetails } from '../services/routeService'
import { normalizeRouteData } from '../utils/normalizeRouteData'

const INITIAL_QUERY = {
  source: 'Delhi',
  destination: 'Jaipur',
}

function HomePage() {
  const [query, setQuery] = useState(INITIAL_QUERY)
  const [routeData, setRouteData] = useState(null)
  const [activeTab, setActiveTab] = useState('tolls')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const tabs = useMemo(
    () => [
      {
        id: 'tolls',
        label: 'Tolls',
        icon: Ticket,
        count: routeData?.tolls.length ?? 0,
        content: <TollList items={routeData?.tolls ?? []} />,
      },
      {
        id: 'rest',
        label: 'Rest Points',
        icon: Soup,
        count: routeData?.restPoints.length ?? 0,
        content: <RestList items={routeData?.restPoints ?? []} />,
      },
      {
        id: 'fuel',
        label: 'Fuel & EV',
        icon: PlugZap,
        count: routeData?.fuelStations.length ?? 0,
        content: <FuelList items={routeData?.fuelStations ?? []} />,
      },
      {
        id: 'hotels',
        label: 'Hotels',
        icon: Hotel,
        count: routeData?.hotels.length ?? 0,
        content: <HotelList items={routeData?.hotels ?? []} />,
      },
      {
        id: 'tourist',
        label: 'Tourist Places',
        icon: Landmark,
        count: routeData?.touristPlaces.length ?? 0,
        content: <TouristList items={routeData?.touristPlaces ?? []} />,
      },
    ],
    [routeData],
  )

  const handleSearch = async (nextQuery) => {
    setQuery(nextQuery)
    setIsLoading(true)
    setError('')

    try {
      const response = await fetchRouteDetails(nextQuery)
      const normalizedData = normalizeRouteData(response, nextQuery)
      setRouteData(normalizedData)
      setActiveTab('tolls')
    } catch (requestError) {
      const message =
        requestError.response?.data?.message ||
        requestError.message ||
        'Unable to fetch route insights right now.'
      setError(message)
      setRouteData(null)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-hero-glow text-ink">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section className="relative overflow-hidden rounded-[32px] border border-white/70 bg-white/70 px-5 py-6 shadow-soft backdrop-blur xl:px-10 xl:py-8">
          <div className="absolute -left-12 top-8 h-36 w-36 rounded-full bg-saffron/15 blur-3xl" />
          <div className="absolute right-0 top-0 h-40 w-40 animate-float rounded-full bg-forest/10 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-saffron/30 bg-saffron/10 px-3 py-1 text-sm font-semibold text-clay">
                <Compass size={16} />
                India road trip intelligence
              </div>
              <h1 className="max-w-3xl font-display text-4xl font-black tracking-tight text-ink sm:text-5xl">
                LocationGuider UI maps your route and surfaces every useful stop between two cities.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-ink/75 sm:text-lg">
                Search anywhere in India to view the driving route, toll estimates, dhabas, fuel and EV stops, hotels, and tourist attractions in a single dashboard.
              </p>
            </div>
            <div className="glass-panel rounded-[28px] border border-white/80 p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em] text-forest/70">
                <Navigation size={16} />
                Plan your drive
              </div>
              <SearchBar initialQuery={query} isLoading={isLoading} onSearch={handleSearch} />
            </div>
          </div>
        </section>

        {error ? <ErrorBanner message={error} /> : null}

        <OverviewCards routeData={routeData} isLoading={isLoading} />

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <MapView query={query} routeData={routeData} isLoading={isLoading} />

          <div className="glass-panel rounded-[28px] border border-white/80 p-4 shadow-soft sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-forest/70">Route insights</p>
                <h2 className="mt-1 text-2xl font-bold text-ink">Stops and attractions along the way</h2>
              </div>
              {isLoading ? <LoadingSpinner label="Fetching latest route details" /> : null}
            </div>
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
            <div className="scrollbar-soft mt-4 max-h-[34rem] overflow-y-auto pr-1">
              {tabs.find((tab) => tab.id === activeTab)?.content}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: Ticket, label: 'Toll plazas', value: routeData?.tolls.length ?? 0 },
            { icon: Soup, label: 'Rest points', value: routeData?.restPoints.length ?? 0 },
            { icon: MapPinned, label: 'Fuel & EV stops', value: routeData?.fuelStations.length ?? 0 },
            { icon: Landmark, label: 'Tourist places', value: routeData?.touristPlaces.length ?? 0 },
          ].map((item) => (
            <div key={item.label} className="glass-panel rounded-[24px] border border-white/80 p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ink/65">{item.label}</p>
                  <p className="mt-3 text-4xl font-black text-ink">{item.value}</p>
                </div>
                <div className="rounded-2xl bg-saffron/10 p-3 text-clay">
                  <item.icon size={24} />
                </div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}

export default HomePage
