
import express from 'express'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = 3001

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'SAAYA route server is running' })
})

app.post('/api/route', async (req, res) => {
  try {
    const apiKey = process.env.GOOGLE_ROUTES_API_KEY

    if (!apiKey) {
      return res.status(500).json({
        error: 'Google Routes API key is missing. Add it to your .env file.',
      })
    }

    const { origin, destination } = req.body

    if (
      !origin ||
      !destination ||
      !Number.isFinite(origin.latitude) ||
      !Number.isFinite(origin.longitude) ||
      !Number.isFinite(destination.latitude) ||
      !Number.isFinite(destination.longitude)
    ) {
      return res.status(400).json({
        error: 'Valid origin and destination coordinates are required.',
      })
    }

    const googleResponse = await fetch(
      'https://routes.googleapis.com/directions/v2:computeRoutes',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'routes.distanceMeters,routes.duration,routes.staticDuration,routes.polyline.encodedPolyline',
        },
        body: JSON.stringify({
          origin: {
            location: {
              latLng: {
                latitude: origin.latitude,
                longitude: origin.longitude,
              },
            },
          },
          destination: {
            location: {
              latLng: {
                latitude: destination.latitude,
                longitude: destination.longitude,
              },
            },
          },
          travelMode: 'DRIVE',
          routingPreference: 'TRAFFIC_AWARE',
          computeAlternativeRoutes: false,
          languageCode: 'en-IN',
          units: 'METRIC',
        }),
      }
    )

    const googleData = await googleResponse.json()

    if (!googleResponse.ok) {
      console.error('Google Routes API error:', googleData)

      return res.status(googleResponse.status).json({
        error:
          googleData.error?.message ||
          'Google could not calculate this route.',
      })
    }

    const route = googleData.routes?.[0]

    if (!route) {
      return res.status(404).json({
        error: 'No driving route was found between these locations.',
      })
    }

    return res.json({
      distanceMeters: route.distanceMeters,
      duration: route.duration,
      staticDuration: route.staticDuration,
      encodedPolyline: route.polyline?.encodedPolyline,
    })
  } catch (error) {
    console.error('SAAYA route server error:', error)

    return res.status(500).json({
      error: 'The route server encountered an unexpected error.',
    })
  }
})

app.listen(PORT, () => {
  console.log(`SAAYA route server running at http://localhost:${PORT}`)
})
