function pickFirstValue(source, keys, fallback = '') {
  for (const key of keys) {
    if (source && source[key] !== undefined && source[key] !== null && source[key] !== '') {
      return source[key]
    }
  }

  return fallback
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

function formatCurrency(value) {
  if (value === '' || value === null || value === undefined) {
    return ''
  }

  if (typeof value === 'number') {
    return `Rs. ${value}`
  }

  return String(value)
}

function mapItem(item, index, config) {
  return {
    id: pickFirstValue(item, ['id', 'uuid', 'name', 'title'], `${config.prefix}-${index}`),
    name: pickFirstValue(item, config.nameKeys, config.emptyName),
    subtitle: pickFirstValue(item, config.subtitleKeys),
    type: pickFirstValue(item, config.typeKeys),
    location: pickFirstValue(item, config.locationKeys),
    description: pickFirstValue(item, config.descriptionKeys),
    highway: pickFirstValue(item, ['highway', 'route', 'roadName', 'roadType']),
    distance: pickFirstValue(item, ['distance', 'distanceFromRoute', 'distanceFromSource', 'distanceKm']),
    price: formatCurrency(pickFirstValue(item, ['price', 'amount', 'cost', 'tollAmount', 'estimatedPrice'])),
    rating: pickFirstValue(item, ['rating', 'stars']),
    hours: pickFirstValue(item, ['hours', 'timings', 'openHours']),
    amenities: asArray(pickFirstValue(item, ['amenities', 'services'], [])).join(', '),
    entryFee: formatCurrency(pickFirstValue(item, ['entryFee', 'ticketPrice'])),
    category: pickFirstValue(item, ['category', 'type']),
  }
}

function extractSummary(payload, query, counts) {
  const route = payload.route || payload.summary || payload.data || {}
  const summary = payload.summary || payload.routeSummary || route.summary || {}

  return {
    source: query.source,
    destination: query.destination,
    distance: pickFirstValue(summary, ['distance', 'distanceText'], pickFirstValue(route, ['distance', 'distanceText'], '--')),
    duration: pickFirstValue(summary, ['duration', 'durationText', 'travelTime'], pickFirstValue(route, ['duration', 'durationText', 'travelTime'], '--')),
    tollCount: counts.tolls,
    hotelCount: counts.hotels,
  }
}

function extractRouteGeometry(payload) {
  const candidates = [
    payload.routeGeometry,
    payload.polyline,
    payload.routePolyline,
    payload.route?.geometry,
    payload.route?.polyline,
    payload.route?.points,
    payload.path,
    payload.coordinates,
  ]

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate
    }
  }

  return []
}

export function normalizeRouteData(payload, query) {
  const tolls = asArray(payload.tolls || payload.tollPlazas || payload.data?.tolls).map((item, index) =>
    mapItem(item, index, {
      prefix: 'toll',
      nameKeys: ['name', 'tollName', 'plazaName', 'title'],
      subtitleKeys: ['operator', 'highway'],
      typeKeys: ['highwayType'],
      locationKeys: ['location', 'address', 'city'],
      descriptionKeys: ['description'],
      emptyName: 'Unnamed toll plaza',
    }),
  )

  const restPoints = asArray(payload.restPoints || payload.restStops || payload.restaurants || payload.foodPlazas).map((item, index) =>
    mapItem(item, index, {
      prefix: 'rest',
      nameKeys: ['name', 'restaurantName', 'dhabaName', 'title'],
      subtitleKeys: ['cuisine', 'speciality'],
      typeKeys: ['type', 'category'],
      locationKeys: ['location', 'address', 'city'],
      descriptionKeys: ['description'],
      emptyName: 'Rest point',
    }),
  )

  const fuelStations = [
    ...asArray(payload.fuelStations || payload.petrolPumps || payload.petrolStations).map((item, index) =>
      mapItem(item, index, {
        prefix: 'fuel',
        nameKeys: ['name', 'stationName', 'title'],
        subtitleKeys: ['brand'],
        typeKeys: ['fuelType', 'type'],
        locationKeys: ['location', 'address', 'city'],
        descriptionKeys: ['description'],
        emptyName: 'Fuel station',
      }),
    ),
    ...asArray(payload.evStations || payload.evCharging || payload.chargingStations).map((item, index) =>
      mapItem(item, index, {
        prefix: 'ev',
        nameKeys: ['name', 'stationName', 'title'],
        subtitleKeys: ['provider', 'brand'],
        typeKeys: ['chargerType', 'type'],
        locationKeys: ['location', 'address', 'city'],
        descriptionKeys: ['description'],
        emptyName: 'EV charging station',
      }),
    ),
  ]

  const hotels = asArray(payload.hotels || payload.stays || payload.accommodation).map((item, index) =>
    mapItem(item, index, {
      prefix: 'hotel',
      nameKeys: ['name', 'hotelName', 'title'],
      subtitleKeys: ['chain', 'area'],
      typeKeys: ['type', 'category'],
      locationKeys: ['location', 'address', 'city'],
      descriptionKeys: ['description'],
      emptyName: 'Hotel',
    }),
  )

  const touristPlaces = asArray(payload.touristPlaces || payload.attractions || payload.places).map((item, index) =>
    mapItem(item, index, {
      prefix: 'tourist',
      nameKeys: ['name', 'placeName', 'title'],
      subtitleKeys: ['city', 'region'],
      typeKeys: ['type', 'category'],
      locationKeys: ['location', 'address', 'city'],
      descriptionKeys: ['description', 'overview'],
      emptyName: 'Tourist place',
    }),
  )

  const counts = {
    tolls: tolls.length,
    hotels: hotels.length,
  }

  return {
    summary: extractSummary(payload, query, counts),
    routeGeometry: extractRouteGeometry(payload),
    tolls,
    restPoints,
    fuelStations,
    hotels,
    touristPlaces,
  }
}
