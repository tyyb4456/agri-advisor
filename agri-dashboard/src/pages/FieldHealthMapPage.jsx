import { useEffect, useState, useCallback } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { getFieldHealthMap } from '../api/fields'
import HealthBadge from '../components/HealthBadge'
import PageError from '../components/PageError'
import { useMap } from 'react-leaflet'
import { GeoSearchControl, OpenStreetMapProvider } from 'leaflet-geosearch'
import 'leaflet-geosearch/dist/geosearch.css'

const markerColor = {
  good:     '#16a34a',
  moderate: '#ca8a04',
  poor:     '#dc2626',
  unknown:  '#6b7280',
}

function StatPill({ label, count, color }) {
  return (
    <div className="flex items-center gap-2 bg-white dark:bg-gray-800
                    border border-gray-200 dark:border-gray-700
                    rounded-lg px-4 py-2 shadow-sm">
      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
      <span className="text-sm text-gray-600 dark:text-gray-300">
        {label} <span className="font-bold text-gray-800 dark:text-white">{count}</span>
      </span>
    </div>
  )
}

export default function FieldHealthMapPage() {
  const [fields, setFields] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getFieldHealthMap()
      setFields(data)
    } catch {
      setError('Failed to load field data. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const counts = fields.reduce(
    (acc, f) => { acc[f.health_status] = (acc[f.health_status] ?? 0) + 1; return acc },
    { good: 0, moderate: 0, poor: 0, unknown: 0 }
  )

  const mappable = fields.filter((f) => f.latitude && f.longitude)

  if (error) return <PageError message={error} onRetry={load} />

  function SearchControl() {
    const map = useMap()
    useEffect(() => {
      const provider = new OpenStreetMapProvider({
        params: { 'accept-language': 'ur,en', countrycodes: 'pk' },
      })
      const searchControl = new GeoSearchControl({
        provider,
        style: 'bar',
        placeholder: 'Search village or district...',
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

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Field Health Map</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {loading ? '...' : `${mappable.length} of ${fields.length} fields have GPS coordinates`}
        </p>
      </div>

      {!loading && (
        <div className="flex flex-wrap gap-3 mb-6">
          <StatPill label="Good"     count={counts.good}     color={markerColor.good} />
          <StatPill label="Moderate" count={counts.moderate} color={markerColor.moderate} />
          <StatPill label="Poor"     count={counts.poor}     color={markerColor.poor} />
          <StatPill label="Unknown"  count={counts.unknown}  color={markerColor.unknown} />
        </div>
      )}

      <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm"
           style={{ height: '540px' }}>
        {loading ? (
          <div className="w-full h-full bg-gray-200 dark:bg-gray-700 animate-pulse
                          flex items-center justify-center">
            <p className="text-gray-400 text-sm">Loading map...</p>
          </div>
        ) : (
          <MapContainer
            center={[31.5, 74.3]}
            zoom={8}
            style={{ height: '100%', width: '100%' }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <SearchControl /> 
            {mappable.map((field) => (
              <CircleMarker
                key={field.field_id}
                center={[field.latitude, field.longitude]}
                radius={10}
                pathOptions={{
                  color:       markerColor[field.health_status] ?? markerColor.unknown,
                  fillColor:   markerColor[field.health_status] ?? markerColor.unknown,
                  fillOpacity: 0.8,
                  weight:      2,
                }}
              >
                <Popup>
                  <div className="text-sm space-y-1 min-w-36">
                    <p className="font-semibold text-gray-800">{field.field_name}</p>
                    <p className="text-gray-500 capitalize">{field.crop_type}</p>
                    <p className="text-gray-500 font-mono text-xs">{field.farmer_phone}</p>
                    <div className="pt-1"><HealthBadge status={field.health_status} /></div>
                    {field.ndvi_score && (
                      <p className="text-gray-500 text-xs">NDVI: {field.ndvi_score}</p>
                    )}
                    {field.ndvi_updated_at && (
                      <p className="text-gray-400 text-xs">
                        Updated {new Date(field.ndvi_updated_at).toLocaleDateString('en-PK', {
                          day: 'numeric', month: 'short'
                        })}
                      </p>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        )}
      </div>

      {!loading && fields.length > 0 && mappable.length < fields.length && (
        <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
          {fields.length - mappable.length} field(s) not shown — no GPS coordinates registered.
        </p>
      )}

      {!loading && fields.length === 0 && (
        <p className="mt-4 text-sm text-center text-gray-400">No fields registered yet.</p>
      )}

    </div>
  )
}