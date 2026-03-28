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
        countrycodes: 'pk',        // limit results to Pakistan
      },
    })

    const searchControl = new GeoSearchControl({
      provider,
      style: 'bar',
      placeholder: 'Search village or city... / گاؤں تلاش کریں',
      autoComplete: true,
      autoCompleteDelay: 300,
      showMarker: false,           // we handle our own marker on click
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
      <div className="flex items-center gap-2">
        <div className="flex-1 grid grid-cols-2 gap-2">
          <div className="input-field text-xs text-gray-500 dark:text-gray-400 font-mono py-2 px-3
                          bg-gray-50 dark:bg-gray-700/50 cursor-default">
            {lat ? `Lat: ${lat}` : 'Latitude'}
          </div>
          <div className="input-field text-xs text-gray-500 dark:text-gray-400 font-mono py-2 px-3
                          bg-gray-50 dark:bg-gray-700/50 cursor-default">
            {lng ? `Lng: ${lng}` : 'Longitude'}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`shrink-0 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
            hasCoords
              ? 'bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-700 text-green-700 dark:text-green-400'
              : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-green-400'
          }`}
        >
          {hasCoords ? '✓ Location set' : '📍 Pick on map'}
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-100 flex items-center justify-center
                        bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl
                          border border-gray-200 dark:border-gray-700 overflow-hidden">

            <div className="flex items-center justify-between px-5 py-4
                            border-b border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-white">
                  Pick Field Location
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Search your village, then click the field to drop a pin
                </p>
              </div>
              <button onClick={() => setOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor"
                     strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div style={{ height: '420px' }}>
              <MapContainer
                center={[lat || 31.5, lng || 74.3]}
                zoom={lat ? 13 : 8}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <SearchControl />
                <ClickHandler onPick={handlePick} />
                {lat && lng && (
                  <Marker position={[lat, lng]} icon={markerIcon} />
                )}
              </MapContainer>
            </div>

            <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900/50
                            border-t border-gray-200 dark:border-gray-700 text-center">
              <p className="text-xs text-gray-400">
                Search your village above → zoom in → click the exact field location
              </p>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}