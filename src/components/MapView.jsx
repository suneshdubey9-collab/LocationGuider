import { AlertCircle, Map } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import LoadingSpinner from './LoadingSpinner'

const GOOGLE_MAPS_URL = 'https://maps.googleapis.com/maps/api/js'

function useGoogleMaps(apiKey) {
  const [state, setState] = useState({ ready: false, error: '' })

  useEffect(() => {
    if (window.google?.maps) {
      setState({ ready: true, error: '' })
      return undefined
    }

    if (!apiKey) {
      setState({ ready: false, error: 'Add VITE_GOOGLE_MAPS_API_KEY to enable map routing.' })
      return undefined
    }

    const scriptId = 'locationguider-google-maps'
    let script = document.getElementById(scriptId)

    const handleLoad = () => setState({ ready: true, error: '' })
    const handleError = () => setState({ ready: false, error: 'Google Maps could not be loaded.' })

    if (!script) {
      script = document.createElement('script')
      script.id = scriptId
      script.src = `${GOOGLE_MAPS_URL}?key=${apiKey}&libraries=places&v=weekly`
      script.async = true
      script.defer = true
      script.addEventListener('load', handleLoad)
      script.addEventListener('error', handleError)
      document.body.appendChild(script)
    } else {
      script.addEventListener('load', handleLoad)
      script.addEventListener('error', handleError)
    }

    return () => {
      script?.removeEventListener('load', handleLoad)
      script?.removeEventListener('error', handleError)
    }
  }, [apiKey])

  return state
}

function createLatLngBounds(googleMaps, points) {
  const bounds = new googleMaps.LatLngBounds()
  points.forEach((point) => bounds.extend(point))
  return bounds
}

function normalizePoint(point) {
  if (!point) {
    return null
  }

  if (typeof point.lat === 'number' && typeof point.lng === 'number') {
    return { lat: point.lat, lng: point.lng }
  }

  if (Array.isArray(point) && point.length >= 2) {
    return { lat: Number(point[0]), lng: Number(point[1]) }
  }

  if (typeof point.latitude === 'number' && typeof point.longitude === 'number') {
    return { lat: point.latitude, lng: point.longitude }
  }

  return null
}

function MapView({ query, routeData, isLoading }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  const { ready, error } = useGoogleMaps(apiKey)
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const directionsRendererRef = useRef(null)
  const directionsServiceRef = useRef(null)
  const polylineRef = useRef(null)
  const markersRef = useRef([])
  const [mapError, setMapError] = useState('')

  const routePoints = useMemo(
    () => (routeData?.routeGeometry ?? []).map(normalizePoint).filter(Boolean),
    [routeData?.routeGeometry],
  )

  useEffect(() => {
    if (!ready || !mapRef.current || mapInstanceRef.current) {
      return
    }

    mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
      center: { lat: 22.9734, lng: 78.6569 },
      zoom: 5,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#f6efe2' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#685a4d' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
        { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#ffd18a' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#cde7e8' }] },
      ],
    })

    directionsServiceRef.current = new window.google.maps.DirectionsService()
    directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
      map: mapInstanceRef.current,
      suppressMarkers: true,
      suppressPolylines: true,
      preserveViewport: false,
    })
  }, [ready])

  useEffect(() => {
    if (!ready || !mapInstanceRef.current || !query.source || !query.destination) {
      return
    }

    markersRef.current.forEach((marker) => marker.setMap(null))
    markersRef.current = []
    polylineRef.current?.setMap(null)
    polylineRef.current = null
    setMapError('')

    const map = mapInstanceRef.current

    const addMarkers = (points) => {
      points.forEach((point, index) => {
        const marker = new window.google.maps.Marker({
          position: point,
          map,
          label: index === 0 ? 'A' : 'B',
        })
        markersRef.current.push(marker)
      })
    }

    if (routePoints.length > 1) {
      directionsRendererRef.current?.setDirections({ routes: [] })
      polylineRef.current = new window.google.maps.Polyline({
        path: routePoints,
        strokeColor: '#b75522',
        strokeOpacity: 0.92,
        strokeWeight: 5,
      })
      polylineRef.current.setMap(map)
      addMarkers([routePoints[0], routePoints[routePoints.length - 1]])
      map.fitBounds(createLatLngBounds(window.google.maps, routePoints))
      return
    }

    directionsServiceRef.current?.route(
      {
        origin: query.source,
        destination: query.destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
        region: 'IN',
        provideRouteAlternatives: false,
      },
      (result, status) => {
        if (status !== 'OK' || !result?.routes?.[0]) {
          setMapError('Google Maps could not build the route for these locations.')
          return
        }

        directionsRendererRef.current?.setDirections(result)
        const path = result.routes[0].overview_path
        polylineRef.current = new window.google.maps.Polyline({
          path,
          strokeColor: '#b75522',
          strokeOpacity: 0.92,
          strokeWeight: 5,
        })
        polylineRef.current.setMap(map)
        addMarkers([
          result.routes[0].legs[0].start_location,
          result.routes[0].legs[result.routes[0].legs.length - 1].end_location,
        ])
        map.fitBounds(result.routes[0].bounds)
      },
    )
  }, [query.destination, query.source, ready, routePoints])

  return (
    <div className="glass-panel rounded-[28px] border border-white/80 p-4 shadow-soft sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-forest/70">Interactive map</p>
          <h2 className="mt-1 text-2xl font-bold text-ink">Live route preview</h2>
        </div>
        {isLoading ? <LoadingSpinner label="Updating map" /> : null}
      </div>

      <div className="relative overflow-hidden rounded-[24px] border border-ink/10 bg-[#f5ecdd]">
        <div ref={mapRef} className="h-[24rem] w-full sm:h-[30rem]" />

        {!ready ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#f5ecdd]/90 px-6 text-center">
            <Map className="text-clay" size={32} />
            <p className="max-w-sm text-sm font-medium leading-6 text-ink/70">{error || 'Loading Google Maps...'}</p>
          </div>
        ) : null}

        {mapError ? (
          <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-amber-200 bg-amber-50/95 p-3 text-sm text-amber-800 shadow-soft">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 shrink-0" size={16} />
              <span>{mapError}</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default MapView
