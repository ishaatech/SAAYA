
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  MapPin,
  Navigation,
  LocateFixed,
  Route,
  Clock3,
  Car,
  X,
  LoaderCircle,
  ArrowUpRight,
  TrafficCone,
} from 'lucide-react'

import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from 'react-leaflet'

import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

type Place = {
  id: string
  name: string
  address: string
  lat: number
  lon: number
}

type PhotonFeature = {
  geometry: {
    coordinates: [number, number]
  }
  properties: {
    name?: string
    street?: string
    district?: string
    city?: string
    county?: string
    state?: string
    country?: string
    postcode?: string
  }
}

type TrafficRoute = {
  distanceMeters: number
  duration: string
  staticDuration: string
  encodedPolyline: string
}

const DEFAULT_CENTER: [number, number] = [31.634, 74.872]

const startIcon = L.divIcon({
  className: 'saaya-map-marker',
  html: '<div class="saaya-marker start-marker"><span></span></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
})

const destinationIcon = L.divIcon({
  className: 'saaya-map-marker',
  html: '<div class="saaya-marker destination-marker"><span></span></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
})

function decodePolyline(encoded: string): [number, number][] {
  const points: [number, number][] = []
  let index = 0
  let lat = 0
  let lng = 0

  while (index < encoded.length) {
    let result = 0
    let shift = 0
    let byte: number

    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)

    lat += result & 1 ? ~(result >> 1) : result >> 1

    result = 0
    shift = 0

    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)

    lng += result & 1 ? ~(result >> 1) : result >> 1

    points.push([lat / 1e5, lng / 1e5])
  }

  return points
}

function parseDuration(value: string): number {
  return Number.parseFloat(value.replace('s', '')) || 0
}

function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60)

  if (minutes < 60) return `${minutes} min`

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  return remainingMinutes
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`
}

function MapController({
  center,
  routePositions,
}: {
  center: [number, number]
  routePositions: [number, number][]
}) {
  const map = useMap()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize()

      if (routePositions.length > 0) {
        map.fitBounds(routePositions, {
          padding: [45, 45],
          maxZoom: 14,
        })
      } else {
        map.flyTo(center, 13, { duration: 1.2 })
      }
    }, 250)

    return () => window.clearTimeout(timer)
  }, [center, routePositions, map])

  return null
}

function formatPlace(feature: PhotonFeature): Place {
  const p = feature.properties
  const [lon, lat] = feature.geometry.coordinates

  const name =
    p.name ||
    p.street ||
    p.district ||
    p.city ||
    p.county ||
    'Unnamed location'

  const addressParts = [
    p.street && p.street !== name ? p.street : null,
    p.district,
    p.city,
    p.state,
    p.country,
    p.postcode,
  ].filter(Boolean)

  return {
    id: `${lat}-${lon}-${name}`,
    name,
    address: [...new Set(addressParts)].join(', ') || name,
    lat,
    lon,
  }
}

function usePlaceSuggestions(query: string) {
  const [suggestions, setSuggestions] = useState<Place[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const cache = useRef(new Map<string, Place[]>())
  const requestNumber = useRef(0)

  useEffect(() => {
    const cleanQuery = query.trim()

    if (cleanQuery.length < 3) {
      setSuggestions([])
      setLoading(false)
      setError('')
      return
    }

    const cached = cache.current.get(cleanQuery.toLowerCase())

    if (cached) {
      setSuggestions(cached)
      setLoading(false)
      setError('')
      return
    }

    const controller = new AbortController()
    const currentRequest = ++requestNumber.current

    const timer = window.setTimeout(async () => {
      setLoading(true)
      setError('')

      try {
        const params = new URLSearchParams({
          q: cleanQuery,
          limit: '5',
          lang: 'en',
          lat: String(DEFAULT_CENTER[0]),
          lon: String(DEFAULT_CENTER[1]),
        })

        const response = await fetch(
          `https://photon.komoot.io/api/?${params.toString()}`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error('Location search is temporarily unavailable.')
        }

        const data: { features: PhotonFeature[] } =
          await response.json()

        const places = (data.features || [])
          .filter(
            (feature) =>
              Array.isArray(feature.geometry?.coordinates) &&
              feature.geometry.coordinates.length === 2
          )
          .map(formatPlace)

        if (currentRequest === requestNumber.current) {
          cache.current.set(cleanQuery.toLowerCase(), places)
          setSuggestions(places)
        }
      } catch (err) {
        if (
          err instanceof Error &&
          err.name !== 'AbortError' &&
          currentRequest === requestNumber.current
        ) {
          setError('Could not search locations. Please try again.')
        }
      } finally {
        if (currentRequest === requestNumber.current) {
          setLoading(false)
        }
      }
    }, 750)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  return { suggestions, loading, error }
}

function LocationInput({
  label,
  placeholder,
  value,
  selected,
  onChange,
  onSelect,
  icon,
}: {
  label: string
  placeholder: string
  value: string
  selected: Place | null
  onChange: (value: string) => void
  onSelect: (place: Place) => void
  icon: 'start' | 'destination'
}) {
  const [open, setOpen] = useState(false)
  const { suggestions, loading, error } = usePlaceSuggestions(value)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  return (
    <div className="journey-location-field" ref={wrapperRef}>
      <label>{label}</label>

      <div className={`journey-input-shell ${selected ? 'is-selected' : ''}`}>
        <span className={`journey-input-symbol ${icon}`}>
          {icon === 'start' ? (
            <LocateFixed size={17} />
          ) : (
            <MapPin size={17} />
          )}
        </span>

        <input
          value={value}
          placeholder={placeholder}
          onChange={(event) => {
            onChange(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          autoComplete="off"
        />

        {loading && (
          <LoaderCircle className="journey-search-loader" size={17} />
        )}

        {value && (
          <button
            type="button"
            className="journey-clear-button"
            onClick={() => {
              onChange('')
              setOpen(false)
            }}
            aria-label={`Clear ${label}`}
          >
            <X size={15} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && value.trim().length >= 3 && (
          <motion.div
            className="journey-suggestions"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            {loading && (
              <div className="journey-suggestion-message">
                Finding places...
              </div>
            )}

            {!loading && error && (
              <div className="journey-suggestion-message">{error}</div>
            )}

            {!loading &&
              !error &&
              suggestions.map((place) => (
                <button
                  type="button"
                  className="journey-suggestion"
                  key={place.id}
                  onClick={() => {
                    onSelect(place)
                    setOpen(false)
                  }}
                >
                  <span className="journey-suggestion-icon">
                    <MapPin size={16} />
                  </span>

                  <span className="journey-suggestion-copy">
                    <strong>{place.name}</strong>
                    <small>{place.address}</small>
                  </span>

                  <ArrowUpRight size={15} />
                </button>
              ))}

            {!loading && !error && suggestions.length === 0 && (
              <div className="journey-suggestion-message">
                No matching places found. Try another spelling.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {selected && (
        <div className="journey-selected-place">
          <span><MapPin size={12} /></span>
          {selected.address}
        </div>
      )}
    </div>
  )
}

function SafeJourney() {
  const [startText, setStartText] = useState('')
  const [destinationText, setDestinationText] = useState('')

  const [start, setStart] = useState<Place | null>(null)
  const [destination, setDestination] = useState<Place | null>(null)

  const [route, setRoute] = useState<TrafficRoute | null>(null)
  const [routePositions, setRoutePositions] =
    useState<[number, number][]>([])

  const [routeLoading, setRouteLoading] = useState(false)
  const [routeError, setRouteError] = useState('')
  const [locationLoading, setLocationLoading] = useState(false)

  const [mapCenter, setMapCenter] =
    useState<[number, number]>(DEFAULT_CENTER)

  function selectStart(place: Place) {
    setStart(place)
    setStartText(place.name)
    setRoute(null)
    setRoutePositions([])
    setRouteError('')
    setMapCenter([place.lat, place.lon])
  }

  function selectDestination(place: Place) {
    setDestination(place)
    setDestinationText(place.name)
    setRoute(null)
    setRoutePositions([])
    setRouteError('')
    setMapCenter([place.lat, place.lon])
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setRouteError('Your browser does not support location access.')
      return
    }

    setLocationLoading(true)
    setRouteError('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords

        const currentPlace: Place = {
          id: `current-${latitude}-${longitude}`,
          name: 'My current location',
          address: 'Current device location',
          lat: latitude,
          lon: longitude,
        }

        selectStart(currentPlace)
        setStartText('My current location')
        setLocationLoading(false)
      },
      () => {
        setRouteError(
          'Location access was denied or unavailable. Check your browser permissions.'
        )
        setLocationLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  async function calculateRoute() {
    if (!start || !destination) {
      setRouteError('Please select both locations from the suggestions.')
      return
    }

    if (
      start.lat === destination.lat &&
      start.lon === destination.lon
    ) {
      setRouteError('Choose two different locations.')
      return
    }

    setRouteLoading(true)
    setRouteError('')
    setRoute(null)
    setRoutePositions([])

    try {
      // This endpoint must be implemented on your server.
      // It keeps your Google API key out of frontend code.
      const response = await fetch('/api/route', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          origin: {
            latitude: start.lat,
            longitude: start.lon,
          },
          destination: {
            latitude: destination.lat,
            longitude: destination.lon,
          },
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error ||
          'Route service unavailable. Check your Google Routes API setup.'
        )
      }

      if (
        !data.distanceMeters ||
        !data.duration ||
        !data.encodedPolyline
      ) {
        throw new Error('The route service returned incomplete data.')
      }

      const result: TrafficRoute = data

      const positions = decodePolyline(result.encodedPolyline)

      if (positions.length === 0) {
        throw new Error('Could not draw the returned route.')
      }

      setRoute(result)
      setRoutePositions(positions)
    } catch (err) {
      setRouteError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while calculating your route.'
      )
    } finally {
      setRouteLoading(false)
    }
  }

  const trafficSeconds = route
    ? parseDuration(route.duration)
    : null

  const normalSeconds = route
    ? parseDuration(route.staticDuration)
    : null

  const trafficDelay =
    trafficSeconds !== null && normalSeconds !== null
      ? Math.max(0, Math.round((trafficSeconds - normalSeconds) / 60))
      : null

  return (
    <section className="journey-section" id="journey">
      <div className="journey-container">
        <motion.div
          className="journey-heading"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="section-eyebrow">
            <span className="eyebrow-line" />
            PLAN WITH CONFIDENCE
          </span>

          <h2>
            Every journey.
            <br />
            <span>A little safer.</span>
          </h2>

          <p>
            Choose your destination, explore your route, and plan
            your next journey with SAAYA.
          </p>
        </motion.div>

        <div className="journey-layout">
          <motion.div
            className="journey-panel"
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="journey-panel-top">
              <div>
                <span className="journey-panel-kicker">YOUR ROUTE</span>
                <h3>Where are you going?</h3>
              </div>

              <span className="journey-panel-icon">
                <Route size={20} />
              </span>
            </div>

            <LocationInput
              label="STARTING POINT"
              placeholder="Search your starting location..."
              value={startText}
              selected={start}
              onChange={(value) => {
                setStartText(value)
                setStart(null)
                setRoute(null)
                setRoutePositions([])
              }}
              onSelect={selectStart}
              icon="start"
            />

            <LocationInput
              label="DESTINATION"
              placeholder="Search where you want to go..."
              value={destinationText}
              selected={destination}
              onChange={(value) => {
                setDestinationText(value)
                setDestination(null)
                setRoute(null)
                setRoutePositions([])
              }}
              onSelect={selectDestination}
              icon="destination"
            />

            <button
              type="button"
              className="journey-current-location"
              onClick={useMyLocation}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <LoaderCircle size={16} className="journey-search-loader" />
              ) : (
                <LocateFixed size={16} />
              )}
              Use my current location
            </button>

            <div className="journey-mode">
              <span>TRAVEL MODE</span>

              <div className="journey-mode-option active">
                <Car size={16} />
                Driving
              </div>
            </div>

            <button
              type="button"
              className="journey-calculate-button"
              onClick={calculateRoute}
              disabled={routeLoading}
            >
              {routeLoading ? (
                <>
                  <LoaderCircle size={17} className="journey-search-loader" />
                  Checking traffic...
                </>
              ) : (
                <>
                  <Navigation size={17} />
                  Calculate my route
                </>
              )}
            </button>

            {routeError && (
              <p className="journey-error">{routeError}</p>
            )}

            <div className="journey-route-stats">
              <div>
                <span><Route size={14} /> DISTANCE</span>
                <strong>
                  {route
                    ? `${(route.distanceMeters / 1000).toFixed(1)} km`
                    : '—'}
                </strong>
              </div>

              <div>
                <span><Clock3 size={14} /> TIME WITH TRAFFIC</span>
                <strong>
                  {trafficSeconds !== null
                    ? formatDuration(trafficSeconds)
                    : '—'}
                </strong>
              </div>
            </div>

            {route && (
              <div className="journey-traffic-card">
                <div className="journey-traffic-heading">
                  <TrafficCone size={17} />
                  Traffic-aware estimate
                </div>

                <div className="journey-traffic-row">
                  <span>Without current traffic</span>
                  <strong>
                    {normalSeconds !== null
                      ? formatDuration(normalSeconds)
                      : '—'}
                  </strong>
                </div>

                <div className="journey-traffic-row">
                  <span>With traffic</span>
                  <strong>
                    {trafficSeconds !== null
                      ? formatDuration(trafficSeconds)
                      : '—'}
                  </strong>
                </div>

                <div className="journey-traffic-delay">
                  {trafficDelay !== null && trafficDelay > 0
                    ? `Approximately ${trafficDelay} min additional traffic delay`
                    : 'No additional delay indicated by this estimate'}
                </div>
              </div>
            )}

            <p className="journey-disclaimer">
              Traffic estimates depend on Google's available traffic
              data. Conditions can change during your journey.
            </p>
          </motion.div>

          <motion.div
            className="journey-map-panel"
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="journey-map-topbar">
              <div>
                <span className="journey-panel-kicker">LIVE MAP VIEW</span>
                <h3>Explore your surroundings</h3>
              </div>

              <span className="journey-map-status">
                <span />
                MAP
              </span>
            </div>

            <div className="journey-map">
              <MapContainer
                center={DEFAULT_CENTER}
                zoom={12}
                scrollWheelZoom
                className="journey-leaflet-map"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapController
                  center={mapCenter}
                  routePositions={routePositions}
                />

                {start && (
                  <Marker
                    position={[start.lat, start.lon]}
                    icon={startIcon}
                  />
                )}

                {destination && (
                  <Marker
                    position={[destination.lat, destination.lon]}
                    icon={destinationIcon}
                  />
                )}

                {routePositions.length > 0 && (
                  <>
                    <Polyline
                      positions={routePositions}
                      pathOptions={{
                        color: '#d6b77c',
                        weight: 8,
                        opacity: 0.2,
                      }}
                    />

                    <Polyline
                      positions={routePositions}
                      pathOptions={{
                        color: '#e8c991',
                        weight: 4,
                        opacity: 1,
                      }}
                    />
                  </>
                )}
              </MapContainer>

              {!start && !destination && (
                <div className="journey-map-hint">
                  <span><MapPin size={18} /></span>
                  <p>Select a location to explore the map</p>
                </div>
              )}
            </div>

            <div className="journey-map-legend">
              <span><i className="legend-start" /> Starting point</span>
              <span><i className="legend-destination" /> Destination</span>
              <span><i className="legend-route" /> Route</span>
            </div>
          </motion.div>
        </div>

        <div className="journey-attribution">
          Map data &copy; OpenStreetMap contributors. Location search
          by Photon. Traffic-aware route estimates by Google Routes API.
        </div>
      </div>
    </section>
  )
}

export default SafeJourney
