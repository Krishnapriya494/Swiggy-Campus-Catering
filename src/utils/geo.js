// Geographic utility functions for real-time GPS distance, route interpolation, and campus coordinates

export function haversineKm(a, b) {
  const R = 6371
  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2)
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
  return Math.round(R * c * 100) / 100
}

export function estimateMinutes(km, prepMinutes = 12) {
  const travelMins = Math.max(4, Math.round(km * 5.2))
  return prepMinutes + travelMins
}

export function offsetCoords(center, dLat, dLng) {
  return {
    lat: Math.round((center.lat + dLat) * 100000) / 100000,
    lng: Math.round((center.lng + dLng) * 100000) / 100000,
  }
}

// Creates a realistic curved street-like route between restaurant and drop point
export function buildRouteWaypoints(from, to, steps = 28) {
  const points = []
  const midLat = (from.lat + to.lat) / 2
  const midLng = (from.lng + to.lng) / 2
  // Slight perpendicular curve to look like road routing rather than a straight ruler line
  const dx = to.lng - from.lng
  const dy = to.lat - from.lat
  const curveLat = midLat - dx * 0.14
  const curveLng = midLng + dy * 0.14

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const oneMinusT = 1 - t
    const lat =
      oneMinusT * oneMinusT * from.lat +
      2 * oneMinusT * t * curveLat +
      t * t * to.lat
    const lng =
      oneMinusT * oneMinusT * from.lng +
      2 * oneMinusT * t * curveLng +
      t * t * to.lng
    points.push([lat, lng])
  }
  return points
}

export function formatINR(amount) {
  const num = Number(amount)
  const safe = Number.isFinite(num) ? Math.round(num) : 0
  return `₹${safe.toLocaleString('en-IN')}`
}

export function formatCoords(coords) {
  if (!coords) return '—'
  return `${coords.lat.toFixed(4)}° N, ${coords.lng.toFixed(4)}° E`
}

export function calculateBearing(from, to) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const toDeg = (rad) => (rad * 180) / Math.PI
  const dLng = toRad(to[1] - from[1])
  const lat1 = toRad(from[0])
  const lat2 = toRad(to[0])
  const y = Math.sin(dLng) * Math.cos(lat2)
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

export function getDirectionLabel(bearing) {
  const dirs = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West']
  return dirs[Math.round(bearing / 45) % 8]
}
