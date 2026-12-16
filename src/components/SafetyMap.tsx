
import { useState } from 'react'
import { motion } from 'motion/react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from 'react-leaflet'
import { LocateFixed, MapPin, ShieldCheck } from 'lucide-react'
import 'leaflet/dist/leaflet.css'

type Coordinates = [number, number]

const DEFAULT_CENTER: Coordinates = [31.634, 74.872]

const safetyMarkers = [
  {
    position: [31.634, 74.872] as Coordinates,
    name: 'Demo safety point 01',
    description: 'Illustrative demo marker. Not a verified service.',
  },
  {
    position: [31.641, 74.865] as Coordinates,
    name: 'Demo safety point 02',
    description: 'Illustrative demo marker. Not a verified service.',
  },
  {
    position: [31.628, 74.881] as Coordinates,
    name: 'Demo safety point 03',
    description: 'Illustrative demo marker. Not a verified service.',
  },
]

function RecenterMap({ position }: { position: Coordinates }) {
  const map = useMap()

  map.setView(position, 15, { animate: true })

  return null
}

export default function SafetyMap() {
  const [userLocation, setUserLocation] =
    useState<Coordinates | null>(null)

  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState('')

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.')
      return
    }

    setLocating(true)
    setLocationError('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation([
          position.coords.latitude,
          position.coords.longitude,
        ])

        setLocating(false)
      },
      () => {
        setLocationError(
          'Unable to access your location. Please allow location permission.',
        )
        setLocating(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    )
  }



  return (
    <section
      id="safety-map"
      style={{
        width: '100%',
        padding: '70px 20px',
        color: '#eafcff',
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
            marginBottom: '25px',
          }}
        >
          <div>
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: '#82e9ed',
                fontSize: '12px',
                letterSpacing: '3px',
                fontWeight: 700,
                marginBottom: '12px',
              }}
            >
              <ShieldCheck size={17} />
              INTERACTIVE SAFETY MAP
            </motion.div>

            <h2
              style={{
                fontSize: 'clamp(28px, 4vw, 44px)',
                margin: 0,
                fontWeight: 700,
              }}
            >
              Know your <span style={{ color: '#75e5e9' }}>surroundings.</span>
            </h2>

            <p
              style={{
                color: '#91a9bd',
                marginTop: '10px',
                fontSize: '14px',
              }}
            >
              Explore the map and locate your current position.
            </p>
          </div>

          <button
            onClick={handleLocateMe}
            disabled={locating}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '14px 22px',
              border: 'none',
              borderRadius: '12px',
              background: '#82e9ed',
              color: '#06131e',
              fontWeight: 700,
              cursor: locating ? 'wait' : 'pointer',
              opacity: locating ? 0.7 : 1,
            }}
          >
            <LocateFixed size={18} />
            {locating ? 'Locating...' : 'Locate me'}
          </button>
        </div>

        {locationError && (
          <p
            role="alert"
            style={{
              color: '#ff9999',
              fontSize: '13px',
              marginBottom: '12px',
            }}
          >
            {locationError}
          </p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{
            height: 'min(65vh, 620px)',
            minHeight: '380px',
            width: '100%',
            borderRadius: '22px',
            overflow: 'hidden',
            border: '1px solid rgba(130, 233, 237, 0.2)',
            boxShadow: '0 20px 70px rgba(0,0,0,0.3)',
            position: 'relative',
          }}
        >
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={13}
            scrollWheelZoom={true}
            style={{
              height: '100%',
              width: '100%',
              background: '#15212a',
            }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {safetyMarkers.map((marker, index) => (
              <CircleMarker
                key={index}
                center={marker.position}
                radius={8}
                pathOptions={{
                  color: '#d6ffff',
                  fillColor: '#67e5e9',
                  fillOpacity: 1,
                  weight: 3,
                }}
              >
                <Popup>
                  <strong>{marker.name}</strong>
                  <br />
                  {marker.description}
                </Popup>
              </CircleMarker>
            ))}

            {userLocation && (
              <>
                <RecenterMap position={userLocation} />

                <CircleMarker
                  center={userLocation}
                  radius={9}
                  pathOptions={{
                    color: '#ffffff',
                    fillColor: '#ffffff',
                    fillOpacity: 1,
                    weight: 3,
                  }}
                >
                  <Popup>Your current location</Popup>
                </CircleMarker>
              </>
            )}
          </MapContainer>

          <div
            style={{
              position: 'absolute',
              top: '18px',
              left: '18px',
              zIndex: 1000,
              padding: '11px 16px',
              borderRadius: '10px',
              background: 'rgba(5, 19, 30, 0.9)',
              border: '1px solid rgba(130, 233, 237, 0.25)',
              color: '#91e9eb',
              fontSize: '12px',
              letterSpacing: '1px',
              fontWeight: 700,
              pointerEvents: 'none',
            }}
          >
            <MapPin
              size={15}
              style={{
                display: 'inline',
                verticalAlign: 'middle',
                marginRight: '7px',
              }}
            />
            MAP VIEW
          </div>
        </motion.div>

        <div
          style={{
            display: 'flex',
            gap: '25px',
            flexWrap: 'wrap',
            marginTop: '25px',
            color: '#a8bfd0',
            fontSize: '13px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <span
              style={{
                width: '11px',
                height: '11px',
                borderRadius: '50%',
                background: '#ffffff',
                boxShadow: '0 0 12px #ffffff',
              }}
            />
            Your location
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <span
              style={{
                width: '11px',
                height: '11px',
                borderRadius: '50%',
                background: '#67e5e9',
                boxShadow: '0 0 12px #67e5e9',
              }}
            />
            Demo safety markers
          </div>
        </div>

        <div
          style={{
            marginTop: '25px',
            padding: '18px',
            borderRadius: '13px',
            background: 'rgba(130, 233, 237, 0.055)',
            border: '1px solid rgba(130, 233, 237, 0.12)',
            color: '#91a9bd',
            fontSize: '12px',
            lineHeight: 1.7,
          }}
        >
          Demo map markers are illustrative and are not verified emergency
          services. Your location is accessed only when you press Locate me.
        </div>
      </div>
    </section>
  )
}
