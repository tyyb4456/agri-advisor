import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import { GeoSearchControl, OpenStreetMapProvider } from 'leaflet-geosearch'
import 'leaflet-geosearch/dist/geosearch.css'

const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function SearchControl() {
  const map = useMap()

  useEffect(() => {
    const provider = new OpenStreetMapProvider({
      params: {
        'accept-language': 'ur,en',
        countrycodes: 'pk',
      },
    })

    const searchControl = new GeoSearchControl({
      provider,
      style: 'bar',
      placeholder: 'گاؤں تلاش کریں / Search village...',
      autoComplete: true,
      autoCompleteDelay: 300,
      showMarker: false,
      retainZoomLevel: false,
      animateZoom: true,
      keepResult: true,
    })

    map.addControl(searchControl)
    return () => map.removeControl(searchControl)
  }, [map])

  return null
}

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) { onPick(e.latlng.lat, e.latlng.lng) },
  })
  return null
}

export default function MapPicker({ lat, lng, onChange }) {
  const [open, setOpen] = useState(false)
  const hasCoords = lat && lng

  function handlePick(lat, lng) {
    onChange(parseFloat(lat.toFixed(6)), parseFloat(lng.toFixed(6)))
    setOpen(false)
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`w-full py-3 rounded-xl text-sm font-medium border-2 transition-colors flex items-center justify-center gap-2 ${
          hasCoords
            ? 'bg-green-50 border-green-400 text-green-700'
            : 'bg-white border-dashed border-gray-300 text-gray-500 hover:border-green-400 hover:text-green-600'
        }`}
      >
        <span className="text-lg">{hasCoords ? '✅' : '📍'}</span>
        {hasCoords
          ? `Location set (${lat}, ${lng})`
          : 'Tap to pick field location on map'}
      </button>

      {open && (
        <div className="fixed inset-0 z-100 flex items-center justify-center
                        bg-black/60 backdrop-blur-sm px-3">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">

            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <div>
                <p className="text-sm font-bold text-gray-800">📍 اپنا کھیت منتخب کریں</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Search your village, then click the field
                </p>
              </div>
              <button onClick={() => setOpen(false)}
                className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor"
                     strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div style={{ height: '380px' }}>
              <MapContainer
                center={[lat || 31.5, lng || 74.3]}
                zoom={lat ? 13 : 8}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <SearchControl />
                <ClickHandler onPick={handlePick} />
                {lat && lng && <Marker position={[lat, lng]} icon={markerIcon} />}
              </MapContainer>
            </div>

            <div className="px-5 py-3 bg-gray-50 border-t border-gray-200 text-center space-y-1">
              <p className="text-xs text-gray-400">
                اپنے گاؤں کو سرچ کریں، پھر کھیت پر کلک کریں
              </p>
              <p className="text-xs text-gray-300">
                Search your village above, then click your exact field
              </p>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}