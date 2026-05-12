import { useNavigate, useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import api from '../services/api'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const iconBordeaux = new L.DivIcon({
  html: `<div style="
    width:36px;height:36px;
    background:#8B0000;
    border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    border:3px solid white;
    box-shadow:0 2px 8px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  className: ''
})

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

export default function EtapeBloquee() {
  const { id, etapeId } = useParams()
  const navigate = useNavigate()
  const [parcours, setParcours] = useState(null)
  const [etapeBloquee, setEtapeBloquee] = useState(null)
  const [etapePrecedente, setEtapePrecedente] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userPosition, setUserPosition] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get(`/parcours/${id}`)
        setParcours(data)
        const idx = data.etapes.findIndex(e => e._id === etapeId)
        if (idx > 0) {
          setEtapeBloquee(data.etapes[idx])
          setEtapePrecedente(data.etapes[idx - 1])
        }
      } catch(err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, etapeId])

  useEffect(() => {
    const watchId = navigator.geolocation.watchPosition(
      (pos) => setUserPosition([pos.coords.latitude, pos.coords.longitude]),
      (err) => console.log('GPS:', err),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    )
    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  const etapesVisitees = JSON.parse(localStorage.getItem(`etapes_${id}`) || '[]')
  const derniereDebloquee = parcours?.etapes
    ?.filter(e => etapesVisitees.includes(e._id))
    ?.pop()

  // centre sur l'étape à débloquer (étape précédente)
  const aGPS = etapePrecedente?.gps?.lat && etapePrecedente?.gps?.lng
  const centre = aGPS
    ? [etapePrecedente.gps.lat, etapePrecedente.gps.lng]
    : userPosition || [45.8336, 1.2611]

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-4 rounded-full animate-spin"
        style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
    </div>
  )

  return (
    <div className="min-h-screen bg-background flex flex-col">

      {/* header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="flex items-center px-5 h-16 max-w-3xl mx-auto w-full gap-3">
          <button onClick={() => navigate('/')}
            className="p-2 rounded-full hover:bg-gray-100"
            style={{ color: '#8B0000' }}>
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="font-semibold text-lg" style={{ color: '#8B0000' }}>
            Campus Tour
          </h1>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center px-5 py-8 max-w-3xl mx-auto w-full gap-6">

        {/* message bloqué */}
        <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#ffdad4' }}>
            <span className="material-symbols-outlined text-3xl"
              style={{ color: '#8B0000', fontVariationSettings: "'FILL' 1" }}>
              lock
            </span>
          </div>
          <h2 className="text-xl font-bold text-on-surface mb-2">
            Étape verrouillée 🔒
          </h2>
          <p className="text-secondary text-sm leading-relaxed">
            Pour accéder à{' '}
            <span className="font-semibold text-on-surface">
              "{etapeBloquee?.titre}"
            </span>
            , vous devez d'abord scanner le QR code de l'étape précédente.
          </p>
        </div>

        {/* carte avec étape à débloquer + position user */}
        <div className="w-full bg-white rounded-2xl border-2 shadow-sm p-5"
          style={{ borderColor: '#8B0000' }}>

          <p className="text-xs font-bold text-secondary uppercase tracking-wider mb-3">
            Où aller pour débloquer
          </p>

          {/* étape à débloquer */}
          {etapePrecedente && (
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#ffdad4' }}>
                <span className="material-symbols-outlined text-lg"
                  style={{ color: '#8B0000' }}>
                  qr_code_scanner
                </span>
              </div>
              <div>
                <p className="text-xs text-secondary">Scannez le QR code de :</p>
                <p className="font-bold text-sm mt-0.5" style={{ color: '#8B0000' }}>
                  {etapePrecedente.titre}
                </p>
              </div>
            </div>
          )}

          {/* carte */}
          <div className="rounded-xl overflow-hidden border border-gray-100"
            style={{ height: '280px' }}>
            <MapContainer
              center={centre}
              zoom={16}
              className="w-full h-full"
              zoomControl={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <AutoLocate />
              <UserLocationTracker onPosition={setUserPosition} />

              {/* pin étape à débloquer */}
              {aGPS && (
                <Marker
                  position={[etapePrecedente.gps.lat, etapePrecedente.gps.lng]}
                  icon={iconBordeaux}
                >
                  <Popup>
                    <div className="p-1">
                      <p className="font-bold text-sm" style={{ color: '#8B0000' }}>
                        {etapePrecedente.titre}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        👈 Allez ici et scannez le QR !
                      </p>
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* position utilisateur */}
              {userPosition && (
                <>
                  <Circle
                    center={userPosition}
                    radius={4}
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
          </div>

          {/* légende */}
          <div className="flex items-center gap-4 mt-3 text-xs text-secondary">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#1a73e8' }} />
              <span>Votre position</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#8B0000' }} />
              <span>Étape à scanner</span>
            </div>
          </div>

          {aGPS && (
            <p className="text-xs text-secondary mt-2 text-center">
              📍 {etapePrecedente.gps.lat.toFixed(5)}, {etapePrecedente.gps.lng.toFixed(5)}
            </p>
          )}
        </div>

        {/* info dernière étape visitée */}
        {derniereDebloquee && (
          <div className="w-full bg-gray-50 rounded-2xl border border-gray-100 p-4">
            <p className="text-xs font-bold text-secondary uppercase tracking-wider mb-2">
              Votre progression
            </p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white flex-shrink-0"
                style={{ backgroundColor: '#8B0000' }}>
                <span className="material-symbols-outlined text-sm"
                  style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
              </div>
              <div>
                <p className="text-sm text-secondary">Dernière étape visitée :</p>
                <p className="font-semibold text-sm text-on-surface">{derniereDebloquee.titre}</p>
              </div>
            </div>
          </div>
        )}

        {/* boutons */}
        <div className="w-full space-y-3">
          <button
            onClick={() => navigate(`/parcours/${id}`)}
            className="w-full h-14 flex items-center justify-center gap-2 text-white rounded-2xl font-semibold hover:opacity-90 active:scale-95 transition-all"
            style={{ backgroundColor: '#8B0000' }}
          >
            <span className="material-symbols-outlined">route</span>
            Voir le parcours
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full h-14 flex items-center justify-center gap-2 rounded-2xl font-semibold border border-gray-200 text-gray-500 hover:bg-gray-50 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined">home</span>
            Voir tous les parcours
          </button>
        </div>

      </div>
    </div>
  )
}