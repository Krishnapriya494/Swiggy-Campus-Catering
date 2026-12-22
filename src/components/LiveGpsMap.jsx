import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Crosshair, MapPin, Navigation } from 'lucide-react'
import { formatCoords, formatINR } from '../utils/geo.js'

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function LiveGpsMap({
  dropCoords,
  restaurants,
  selectedRestaurant,
  routeWaypoints,
  routeProgress,
  agentCoords,
  gpsAccuracy,
  gpsStatus,
  deliveryStatus,
  onAssignLocation,
  onSelectRestaurant,
  guests,
  viewRole,
  arrivalBanner,
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const layersRef = useRef({
    restMarkers: [],
    dropMarker: null,
    agentMarker: null,
    accuracyCircle: null,
    routeFull: null,
    routeDone: null,
    arrivalPulse: null,
  })
  const lastCenterRef = useRef(null)
  const onAssignRef = useRef(onAssignLocation)
  const onSelectRestRef = useRef(onSelectRestaurant)

  useEffect(() => {
    onAssignRef.current = onAssignLocation
  }, [onAssignLocation])

  useEffect(() => {
    onSelectRestRef.current = onSelectRestaurant
  }, [onSelectRestaurant])

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [dropCoords.lat, dropCoords.lng],
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    // Allow user to click anywhere on the map to assign delivery GPS location
    map.on('click', (event) => {
      onAssignRef.current({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      })
    })

    mapRef.current = map
    lastCenterRef.current = `${dropCoords.lat.toFixed(3)},${dropCoords.lng.toFixed(3)}`

    const resizeTimer = setTimeout(() => {
      map.invalidateSize()
    }, 150)

    return () => {
      clearTimeout(resizeTimer)
      map.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update nearby restaurants, drop pin, route polylines, and accuracy circle
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const layers = layersRef.current

    // Clear old restaurant markers
    layers.restMarkers.forEach((m) => m.remove())
    layers.restMarkers = []

    const safeGuests = Number.isInteger(Number(guests)) && Number(guests) > 0 ? Number(guests) : 60

    restaurants.forEach((rest) => {
      const isSelected = rest.id === selectedRestaurant.id
      const scaledQuote = Math.round((rest.quoteTotal60 / 60) * safeGuests)
      const icon = L.divIcon({
        className: 'map-pin-marker',
        html: `<div class="pin-rest-bubble${isSelected ? ' active' : ''}">🍽 ${escapeHtml(
          rest.shortName,
        )} · ★${rest.rating}</div>`,
        iconSize: [140, 28],
        iconAnchor: [70, 14],
      })

      const marker = L.marker([rest.coords.lat, rest.coords.lng], { icon }).addTo(map)
      const popupHtml = `
        <div style="min-width:190px;padding:2px 0;">
          <div style="font-weight:800;font-size:13px;color:#02060c;margin-bottom:2px;">${escapeHtml(
            rest.name,
          )}</div>
          <div style="font-size:11px;color:#686b78;margin-bottom:6px;">${escapeHtml(rest.cuisine)}</div>
          <div style="display:flex;gap:8px;font-size:11px;font-weight:700;margin-bottom:6px;">
            <span style="color:#14845a;">★ ${rest.rating}</span>
            <span>${rest.distanceKm} km</span>
            <span>${rest.etaMins} min ETA</span>
          </div>
          <div style="font-size:11px;background:#fff3e8;color:#c2410c;padding:4px 7px;border-radius:6px;font-weight:700;margin-bottom:7px;">
            Est. Quote (${safeGuests} pax): ${formatINR(scaledQuote)} · Cap ${rest.capacity}
          </div>
          <button
            data-select-rest="${rest.id}"
            style="width:100%;padding:6px 10px;border:none;border-radius:8px;background:${
              isSelected ? '#1ba672' : '#fc8019'
            };color:#fff;font-weight:700;font-size:11px;cursor:pointer;"
          >
            ${isSelected ? '✓ Active Dispatch Kitchen' : 'Dispatch from this Kitchen'}
          </button>
        </div>
      `
      marker.bindPopup(popupHtml)
      marker.on('popupopen', () => {
        const btn = document.querySelector(`[data-select-rest="${rest.id}"]`)
        if (btn) {
          btn.onclick = () => {
            onSelectRestRef.current(rest.id)
            map.closePopup()
          }
        }
      })
      layers.restMarkers.push(marker)
    })

    // Draggable drop-point pin assigned by organizer
    const dropIcon = L.divIcon({
      className: 'map-pin-marker',
      html: `<div class="pin-drop-bubble"><span>📍</span></div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 36],
    })

    if (layers.dropMarker) {
      layers.dropMarker.setLatLng([dropCoords.lat, dropCoords.lng])
    } else {
      layers.dropMarker = L.marker([dropCoords.lat, dropCoords.lng], {
        icon: dropIcon,
        draggable: true,
        zIndexOffset: 600,
      }).addTo(map)
      layers.dropMarker.on('dragend', (ev) => {
        const pos = ev.target.getLatLng()
        onAssignRef.current({ lat: pos.lat, lng: pos.lng })
      })
    }

    layers.dropMarker.bindPopup(`
      <div style="font-size:12px;">
        <div style="font-weight:800;color:#fc8019;margin-bottom:2px;">Assigned GPS Drop Point</div>
        <div style="font-weight:700;color:#02060c;">${formatCoords(dropCoords)}</div>
        <div style="color:#686b78;font-size:11px;margin-top:3px;">Drag pin or click map to move anytime. Synced live with Delivery Agent.</div>
      </div>
    `)

    // GPS accuracy circle if live GPS detected
    if (layers.accuracyCircle) {
      layers.accuracyCircle.remove()
      layers.accuracyCircle = null
    }
    if (gpsStatus === 'live' && gpsAccuracy) {
      layers.accuracyCircle = L.circle([dropCoords.lat, dropCoords.lng], {
        radius: Math.min(250, Math.max(30, gpsAccuracy)),
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.12,
        weight: 1.5,
      }).addTo(map)
    }

    // Arrival highlight ring when delivery agent arrives at drop point
    if (layers.arrivalPulse) {
      layers.arrivalPulse.remove()
      layers.arrivalPulse = null
    }
    if (deliveryStatus === 'arrived' || deliveryStatus === 'completed') {
      layers.arrivalPulse = L.circle([dropCoords.lat, dropCoords.lng], {
        radius: 65,
        color: '#1ba672',
        fillColor: '#1ba672',
        fillOpacity: 0.22,
        weight: 3,
      }).addTo(map)
    }

    // Route polylines (dashed remaining + solid completed)
    if (layers.routeFull) layers.routeFull.remove()
    if (layers.routeDone) layers.routeDone.remove()

    if (routeWaypoints.length > 1) {
      layers.routeFull = L.polyline(routeWaypoints, {
        color: '#fc8019',
        weight: 4,
        opacity: 0.72,
        dashArray: '8 8',
      }).addTo(map)

      const splitIndex = Math.max(1, Math.round(routeProgress * (routeWaypoints.length - 1)))
      const doneSegment = routeWaypoints.slice(0, splitIndex + 1)
      if (doneSegment.length > 1) {
        layers.routeDone = L.polyline(doneSegment, {
          color: '#1ba672',
          weight: 5,
          opacity: 0.95,
        }).addTo(map)
      }
    }

    // Fly smoothly when user switches campus hub or triggers live GPS
    const centerKey = `${dropCoords.lat.toFixed(2)},${dropCoords.lng.toFixed(2)}`
    if (lastCenterRef.current !== centerKey) {
      lastCenterRef.current = centerKey
      map.flyTo([dropCoords.lat, dropCoords.lng], 15, { duration: 0.9 })
    }
  }, [
    restaurants,
    selectedRestaurant,
    dropCoords,
    routeWaypoints,
    routeProgress,
    gpsStatus,
    gpsAccuracy,
    deliveryStatus,
    guests,
  ])

  // Update delivery partner live scooter marker separately for buttery smooth movement
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const layers = layersRef.current

    const agentIcon = L.divIcon({
      className: 'map-pin-marker',
      html: `<div class="pin-agent-bubble" title="Delivery Partner Live GPS">🛵</div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    })

    if (layers.agentMarker) {
      layers.agentMarker.setLatLng([agentCoords.lat, agentCoords.lng])
    } else {
      layers.agentMarker = L.marker([agentCoords.lat, agentCoords.lng], {
        icon: agentIcon,
        zIndexOffset: 700,
      }).addTo(map)
    }

    layers.agentMarker.bindPopup(`
      <div style="font-size:12px;">
        <div style="font-weight:800;color:#02060c;">Delivery Partner · Arjun K.</div>
        <div style="font-size:11px;color:#14845a;font-weight:700;">Live EV Cargo Scooter · Insulated Hotbox</div>
        <div style="font-size:11px;color:#686b78;margin-top:2px;">GPS: ${formatCoords(agentCoords)}</div>
      </div>
    `)
  }, [agentCoords])

  // Auto-zoom tightly onto the drop zone when the delivery partner reaches the place!
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (deliveryStatus === 'arrived') {
      map.flyTo([dropCoords.lat, dropCoords.lng], 17, { duration: 1.0 })
    }
  }, [deliveryStatus, dropCoords])

  const fitRouteBounds = () => {
    const map = mapRef.current
    if (!map || !selectedRestaurant) return
    const bounds = L.latLngBounds([
      [selectedRestaurant.coords.lat, selectedRestaurant.coords.lng],
      [dropCoords.lat, dropCoords.lng],
    ])
    map.fitBounds(bounds, { padding: [55, 55] })
  }

  return (
    <div className="map-card">
      <div className="map-card-header">
        <div>
          <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#02060c', display: 'flex', alignItems: 'center', gap: 7 }}>
            <span className="live-dot" />
            {deliveryStatus === 'arrived'
              ? 'Arrived! Drop-Point Map View'
              : viewRole === 'agent'
                ? 'Delivery Agent Live Navigation Map'
                : 'Real-Time GPS Map & Nearby Restaurants'}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#686b78', marginTop: 2 }}>
            {viewRole === 'agent'
              ? `Heading to assigned pin ${formatCoords(dropCoords)} · Synced with organiser`
              : 'Click anywhere on the map or drag the orange pin to assign the drop point'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={fitRouteBounds}>
            <Crosshair size={14} /> Fit Route
          </button>
        </div>
      </div>

      <div className="map-container-shell">
        <div ref={containerRef} className="leaflet-map-host" />
        <div className="map-floating-hint">
          {deliveryStatus === 'arrived' ? (
            <>
              <MapPin size={13} color="#5eead4" /> Reached drop point · Zoomed to exact arrival zone
            </>
          ) : (
            <>
              <Navigation size={13} color="#ffab66" /> Click map or drag pin to assign live delivery location
            </>
          )}
        </div>
        {arrivalBanner}
      </div>

      <div className="map-legend">
        <div className="legend-items">
          <span>
            <i className="legend-dot" style={{ background: '#fc8019' }} />
            Assigned Drop Pin
          </span>
          <span>
            <i className="legend-dot" style={{ background: '#1ba672' }} />
            Active Kitchen
          </span>
          <span>
            <i className="legend-dot" style={{ background: '#02060c' }} />
            Delivery Agent (Live)
          </span>
          <span>
            <i className="legend-dot" style={{ background: '#ffffff', border: '2px solid #02060c' }} />
            Nearby Catering ({restaurants.length})
          </span>
        </div>
        <span>Drop GPS: {formatCoords(dropCoords)}</span>
      </div>
    </div>
  )
}

export default LiveGpsMap
