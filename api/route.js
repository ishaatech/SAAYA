export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { origin, destination } = req.body || {}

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

    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${origin.longitude},${origin.latitude};` +
      `${destination.longitude},${destination.latitude}` +
      '?overview=full&geometries=polyline'

    const response = await fetch(url)
    const data = await response.json()

    if (!response.ok || data.code !== 'Ok' || !data.routes?.length) {
      return res.status(404).json({
        error: 'No driving route was found.',
      })
    }

    const route = data.routes[0]

    return res.status(200).json({
      distanceMeters: route.distance,
      duration: `${Math.round(route.duration)}s`,
      staticDuration: `${Math.round(route.duration)}s`,
      encodedPolyline: route.geometry,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      error: 'Unable to calculate route.',
    })
  }
}