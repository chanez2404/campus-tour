import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import api from '../services/api'
import Navbar from '../components/Navbar'

// fix icone leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// icone custom bordeaux
const iconBordeaux = new L.DivIcon({
  html: `<div style="
    width: 36px; height: 36px;
    background: #8B0000;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    border: 3px solid white;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  className: ''
})

const iconActif = new L.DivIcon({
  html: `<div style="
    width: 42px; height: 42px;
    background: #610000;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    border: 3px solid #ffdad4;
    box-shadow: 0 0 0 4px rgba(139,0,0,0.2), 0 2px 8px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [42, 42],
  iconAnchor: [21, 42],
  className: ''
})

function CentrerCarte({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position) map.flyTo(position, 16, { duration: 1 })
  }, [position])
  return null
}
function UserLocationTracker({ onPosition }) {
  useMapEvents({
    locationfound(e) {
      onPosition([e.latlng.lat, e.latlng.lng])
    }
  })
  return null
}

function AutoLocate() {
  const map = useMapEvents({})

  useEffect(() => {
    map.locate({ watch: true, enableHighAccuracy: true })
    return () => map.stopLocate()
  }, [map])

  return null
}
export default function MapScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [parcours, setParcours] = useState(null)
  const [loading, setLoading] = useState(true)
  const [etapeSelectionnee, setEtapeSelectionnee] = useState(null)
  const [vue, setVue] = useState('carte') // carte | liste
  const [centrer, setCentrer] = useState(null)
  const [userPosition, setUserPosition] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get(`/parcours/${id}`)
        setParcours(data)
        // la première étape avec GPS
        const premiere = data.etapes?.find(e => e.gps?.lat && e.gps?.lng)
        if (premiere) setCentrer([premiere.gps.lat, premiere.gps.lng])
      } catch(err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const etapesAvecGPS = parcours?.etapes?.filter(e => e.gps?.lat && e.gps?.lng) || []
  const centre = centrer || [45.8336, 1.2611] // Limoges par défaut

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-4 rounded-full animate-spin"
        style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
    </div>
  )

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden pb-20">

      {/* header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm flex-shrink-0">
        <div className="flex items-center justify-between gap-2 px-3 h-16 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              style={{ color: '#8B0000' }}
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
           <div className="min-w-0 flex-1">
            <h1
              className="font-semibold text-sm leading-tight line-clamp-2"
              style={{ color: '#8B0000', maxWidth: '150px' }}
            >
              {parcours?.titre || 'Carte'}
            </h1>

            <p className="text-[11px] text-secondary whitespace-nowrap">
              {etapesAvecGPS.length} point{etapesAvecGPS.length > 1 ? 's' : ''} sur la carte
            </p>
          </div>
          </div>

          {/* toggle carte/liste */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100 flex-shrink-0">
            <button
              onClick={() => setVue('carte')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={vue === 'carte'
                ? { backgroundColor: '#8B0000', color: 'white' }
                : { color: '#5d5f5f' }
              }
            >
              <span className="material-symbols-outlined text-base">map</span>
              Carte
            </button>
            <button
              onClick={() => setVue('liste')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={vue === 'liste'
                ? { backgroundColor: '#8B0000', color: 'white' }
                : { color: '#5d5f5f' }
              }
            >
              <span className="material-symbols-outlined text-base">list</span>
              Liste
            </button>
          </div>
        </div>
      </header>

      {/* vue carte */}
      {vue === 'carte' && (
        <div className="flex-1 relative">
          <MapContainer
            center={centre}
            zoom={15}
            className="w-full h-full"
            zoomControl={false}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap'
            />
            <AutoLocate />
            <UserLocationTracker onPosition={setUserPosition} />

            {centrer && <CentrerCarte position={centrer} />}

            {etapesAvecGPS.map((etape, index) => (
              <Marker
                key={etape._id}
                position={[etape.gps.lat, etape.gps.lng]}
                icon={etapeSelectionnee?._id === etape._id ? iconActif : iconBordeaux}
                eventHandlers={{
                  click: () => {
                    setEtapeSelectionnee(etape)
                    setCentrer([etape.gps.lat, etape.gps.lng])
                  }
                }}
              >
                <Popup className="custom-popup">
                  <div className="p-1">
                    <p className="font-bold text-sm" style={{ color: '#8B0000' }}>
                      Étape {index + 1}
                    </p>
                    <p className="text-sm font-medium">{etape.titre}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
            {userPosition && (
                <>
                  <Circle
                    center={userPosition}
                    radius={5}
                    pathOptions={{
                      color: '#1a73e8',
                      fillColor: '#1a73e8',
                      fillOpacity: 1,
                      weight: 2
                    }}
                  />
                  <Circle
                    center={userPosition}
                    radius={25}
                    pathOptions={{
                      color: '#1a73e8',
                      fillColor: '#1a73e8',
                      fillOpacity: 0.1,
                      weight: 1,
                      dashArray: '4'
                    }}
                  />
                </>
              )}
          </MapContainer>

          {/* card étape sélectionnée */}
          {etapeSelectionnee && (
            <div className="absolute bottom-4 left-4 right-4 z-50">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: '#ffdad4' }}>
                  <span className="material-symbols-outlined"
                    style={{ color: '#8B0000', fontVariationSettings: "'FILL' 1" }}>
                    location_on
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{etapeSelectionnee.titre}</p>
                  <p className="text-xs text-secondary truncate">{etapeSelectionnee.description}</p>
                </div>
                <button
                  onClick={() => navigate(`/parcours/${id}/etape/${etapeSelectionnee._id}`)}
                  className="flex-shrink-0 flex items-center gap-1 px-3 py-2 text-white rounded-xl text-xs font-medium hover:opacity-90"
                  style={{ backgroundColor: '#8B0000' }}
                >
                  <span className="material-symbols-outlined text-sm">play_arrow</span>
                  Voir
                </button>
                <button
                  onClick={() => setEtapeSelectionnee(null)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
            </div>
          )}
          
          {/* pas de GPS */}
          {etapesAvecGPS.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
              <div className="bg-white rounded-2xl shadow-lg p-6 text-center mx-5">
                <span className="material-symbols-outlined text-4xl text-gray-300 block mb-2">
                  location_off
                </span>
                <p className="text-secondary text-sm">
                  Aucune coordonnée GPS pour ce parcours
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* vue liste */}
      {vue === 'liste' && (
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {parcours?.etapes?.map((etape, index) => (
            <div
              key={etape._id}
              onClick={() => navigate(`/parcours/${id}/etape/${etape._id}`)}
              className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 cursor-pointer hover:shadow-sm transition-all active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                style={{ backgroundColor: '#8B0000' }}>
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-on-surface truncate">{etape.titre}</p>
                <p className="text-xs text-secondary truncate mt-0.5">{etape.description}</p>
                {etape.gps?.lat && etape.gps?.lng ? (
                  <p className="text-xs mt-1 flex items-center gap-1"
                    style={{ color: '#8B0000' }}>
                    <span className="material-symbols-outlined text-sm">location_on</span>
                    {etape.gps.lat.toFixed(4)}, {etape.gps.lng.toFixed(4)}
                  </p>
                ) : (
                  <p className="text-xs text-gray-300 mt-1">Pas de GPS</p>
                )}
              </div>
              <span className="material-symbols-outlined text-gray-300">chevron_right</span>
            </div>
          ))}
        </div>
      )}
        {/* bottom nav */}
      <Navbar />
    </div>
  )
}