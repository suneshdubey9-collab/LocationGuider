import { MapPin, Search, SendHorizonal } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import LoadingSpinner from './LoadingSpinner'

function ensureIndiaSuffix(value) {
  if (!value) {
    return ''
  }

  return /india/i.test(value) ? value.trim() : `${value.trim()}, India`
}

function SearchBar({ initialQuery, isLoading, onSearch }) {
  const [source, setSource] = useState(initialQuery.source)
  const [destination, setDestination] = useState(initialQuery.destination)
  const [formError, setFormError] = useState('')
  const sourceRef = useRef(null)
  const destinationRef = useRef(null)

  useEffect(() => {
    setSource(initialQuery.source)
    setDestination(initialQuery.destination)
  }, [initialQuery.destination, initialQuery.source])

  useEffect(() => {
    if (!window.google?.maps?.places) {
      return undefined
    }

    const options = {
      componentRestrictions: { country: 'in' },
      fields: ['formatted_address', 'name'],
    }

    const sourceAutocomplete = new window.google.maps.places.Autocomplete(sourceRef.current, options)
    const destinationAutocomplete = new window.google.maps.places.Autocomplete(destinationRef.current, options)

    sourceAutocomplete.addListener('place_changed', () => {
      const place = sourceAutocomplete.getPlace()
      setSource(place.formatted_address || place.name || '')
    })

    destinationAutocomplete.addListener('place_changed', () => {
      const place = destinationAutocomplete.getPlace()
      setDestination(place.formatted_address || place.name || '')
    })

    return () => {
      window.google.maps.event.clearInstanceListeners(sourceAutocomplete)
      window.google.maps.event.clearInstanceListeners(destinationAutocomplete)
    }
  }, [])

  const helperText = useMemo(
    () =>
      'Search locations in India only. Google Places suggestions activate automatically when the Maps API key is configured.',
    [],
  )

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!source.trim() || !destination.trim()) {
      setFormError('Enter both source and destination to continue.')
      return
    }

    if (source.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setFormError('Source and destination must be different places.')
      return
    }

    setFormError('')
    await onSearch({
      source: ensureIndiaSuffix(source),
      destination: ensureIndiaSuffix(destination),
    })
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-ink/70">
            <MapPin size={16} />
            Source
          </span>
          <input
            ref={sourceRef}
            value={source}
            onChange={(event) => setSource(event.target.value)}
            placeholder="Delhi"
            className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-saffron focus:ring-4 focus:ring-saffron/15"
          />
        </label>
        <label className="block">
          <span className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-ink/70">
            <SendHorizonal size={16} />
            Destination
          </span>
          <input
            ref={destinationRef}
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="Jaipur"
            className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/15"
          />
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-ink/55">{helperText}</p>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <LoadingSpinner label="Finding route" />
          ) : (
            <>
              <Search size={16} />
              Find Route
            </>
          )}
        </button>
      </div>

      {formError ? <p className="text-sm font-medium text-red-600">{formError}</p> : null}
    </form>
  )
}

export default SearchBar
