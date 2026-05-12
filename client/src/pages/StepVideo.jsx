import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'
import useProgress from '../hooks/useProgress'

function distanceMetres(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}

export default function StepVideo() {
  const { id, etapeId } = useParams()
  const navigate = useNavigate()
  const videoRef = useRef(null)

  const [parcours, setParcours] = useState(null)
  const [etape, setEtape] = useState(null)
  const [etapeIndex, setEtapeIndex] = useState(0)
  const [muted, setMuted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isLandscape, setIsLandscape] = useState(false)
  const [isPhoneLandscape, setIsPhoneLandscape] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [paused, setPaused] = useState(false)
  const [distanceProchaine, setDistanceProchaine] = useState(null)
  const [notification, setNotification] = useState(null)

  const { marquerEtapeComplete, etapeEstComplete } = useProgress(
    id, parcours?.etapes?.length || 0
  )

  useEffect(() => { fetchData() }, [id, etapeId])

  useEffect(() => {
    function checkOrientation() {
      setIsPhoneLandscape(window.innerWidth > window.innerHeight)
    }
    checkOrientation()
    window.addEventListener('resize', checkOrientation)
    return () => window.removeEventListener('resize', checkOrientation)
  }, [])

  // géolocalisation auto
  useEffect(() => {
    if (!parcours) return
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        const etapeSuivanteObj = parcours.etapes[etapeIndex + 1]
        if (!etapeSuivanteObj?.gps?.lat || !etapeSuivanteObj?.gps?.lng) return

        const dist = distanceMetres(
          latitude, longitude,
          etapeSuivanteObj.gps.lat, etapeSuivanteObj.gps.lng
        )
        setDistanceProchaine(Math.round(dist))

        if (dist <= 30) {
          marquerEtapeComplete(etapeSuivanteObj._id)
          setNotification(`📍 "${etapeSuivanteObj.titre}" débloquée !`)
          setTimeout(() => {
            setNotification(null)
            navigate(`/parcours/${id}/etape/${etapeSuivanteObj._id}`)
          }, 2000)
        }
      },
      (err) => console.log('GPS:', err),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    )
    return () => navigator.geolocation.clearWatch(watchId)
  }, [parcours, etapeIndex])

  async function fetchData() {
    try {
      setLoading(true)
      const { data } = await api.get(`/parcours/${id}`)
      setParcours(data)
      const idx = data.etapes.findIndex(e => e._id === etapeId)
      setEtapeIndex(idx)
      setEtape(data.etapes[idx])
    } catch(err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  function goPrev() {
    if (!parcours) return
    if (etapeIndex <= 0) {
      navigate(`/parcours/${id}`)
      return
    }
    const prev = parcours.etapes[etapeIndex - 1]
    navigate(`/parcours/${id}/etape/${prev._id}`)
  }

  function goNext() {
    if (!parcours) return
    if (etapeIndex >= parcours.etapes.length - 1) {
      navigate(`/parcours/${id}/fin`)
    } else {
      const next = parcours.etapes[etapeIndex + 1]
      navigate(`/parcours/${id}/etape/${next._id}`)
    }
  }

  function handleScreenTap() {
    setShowControls(true)
    setTimeout(() => setShowControls(false), 3000)
  }

  function togglePlayPause(e) {
    e.stopPropagation()
    if (!videoRef.current) return
    if (paused) { videoRef.current.play() }
    else { videoRef.current.pause() }
    setPaused(!paused)
  }

  if (loading) return (
    <div className="h-screen w-screen bg-black flex items-center justify-center">
      <div className="w-10 h-10 border-4 rounded-full animate-spin border-white border-t-transparent" />
    </div>
  )

  if (!etape) return (
    <div className="h-screen w-screen bg-black flex items-center justify-center text-white">
      Étape introuvable
    </div>
  )

  const progress = parcours ? ((etapeIndex + 1) / parcours.etapes.length) * 100 : 0
  const estDerniereEtape = etapeIndex >= (parcours?.etapes?.length || 0) - 1
  const etapeSuivanteObj = parcours?.etapes?.[etapeIndex + 1]

  // bouton suivant visible seulement si étape suivante déjà visitée
  const suivanteVisitee = etapeSuivanteObj
    ? etapeEstComplete(etapeSuivanteObj._id)
    : false

  return (
    <div onClick={handleScreenTap}
      className="bg-black h-screen w-screen overflow-hidden relative text-white">

      {/* video */}
      <div className="absolute inset-0 z-0">
        {etape.videoUrl ? (
          <video
            ref={videoRef}
            src={etape.videoUrl}
            className={`w-full h-full ${isLandscape ? 'object-contain' : 'object-cover'}`}
            autoPlay loop muted={muted} playsInline
            onLoadedMetadata={(e) => {
              const video = e.target
              setIsLandscape(video.videoWidth > video.videoHeight)
            }}
          />
        ) : (
          <div className="w-full h-full bg-gray-900 flex items-center justify-center">
            <span className="material-symbols-outlined text-8xl text-gray-600">play_circle</span>
          </div>
        )}
      </div>

      {/* conseil rotation */}
      {showControls && isLandscape && !isPhoneLandscape && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full bg-black/60 border border-white/10 text-white text-xs flex items-center gap-2 backdrop-blur-sm">
          <span className="material-symbols-outlined text-base">screen_rotation</span>
          Tournez votre téléphone pour une meilleure expérience
        </div>
      )}

      {/* notification GPS */}
      {notification && (
        <div className="fixed top-20 left-4 right-4 z-50">
          <div className="rounded-2xl p-4 text-center shadow-lg"
            style={{ backgroundColor: '#8B0000' }}>
            <p className="text-white font-semibold text-sm">{notification}</p>
            <p className="text-white/70 text-xs mt-1">Redirection en cours...</p>
          </div>
        </div>
      )}

      {/* gradients */}
      <div className="absolute inset-0 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 35%)' }} />
      <div className="absolute inset-0 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 50%)' }} />

      {/* top controls */}
      {showControls && (
        <div className="fixed top-0 left-0 right-0 z-20 px-5 pt-10">
          <div className="flex items-center justify-between">
            <button
              onClick={(e) => { e.stopPropagation(); navigate(`/parcours/${id}`) }}
              className="w-12 h-12 flex items-center justify-center rounded-full transition-all active:scale-90"
              style={{ backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)' }}
            >
              <span className="material-symbols-outlined text-white">arrow_back</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="text-white/70 text-sm mr-2">
                {etapeIndex + 1} / {parcours?.etapes?.length}
              </span>
              <button onClick={togglePlayPause}
                className="w-12 h-12 flex items-center justify-center rounded-full transition-all active:scale-90"
                style={{ backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)' }}>
                <span className="material-symbols-outlined text-white">
                  {paused ? 'play_arrow' : 'pause'}
                </span>
              </button>
              <button onClick={(e) => { e.stopPropagation(); setMuted(!muted) }}
                className="w-12 h-12 flex items-center justify-center rounded-full transition-all active:scale-90"
                style={{ backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)' }}>
                <span className="material-symbols-outlined text-white">
                  {muted ? 'volume_off' : 'volume_up'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* sous-titre */}
      {showControls && etape.description && (
        <div className="fixed z-20 left-0 right-0 px-10 text-center pointer-events-none"
          style={{ bottom: '220px' }}>
          <p className="inline-block px-4 py-2 rounded-xl text-white text-sm border border-white/10"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
            « {etape.description} »
          </p>
        </div>
      )}

      {/* bottom content */}
      {showControls && (
        <div className="fixed bottom-0 left-0 right-0 z-20 px-5 pb-8 pt-24 space-y-4">

          <h1 className="text-white text-2xl font-bold">{etape.titre}</h1>

          {/* info prochaine étape */}
          {!estDerniereEtape && etapeSuivanteObj && (
            <div className="rounded-2xl p-3 border border-white/10 space-y-1.5"
              style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}>
              <p className="text-white/60 text-xs uppercase tracking-wider font-semibold">
                Prochaine étape
              </p>
              <p className="text-white text-sm font-medium">{etapeSuivanteObj.titre}</p>

              {distanceProchaine !== null && (
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm"
                    style={{ color: distanceProchaine <= 30 ? '#4ade80' : '#ffb4a8' }}>
                    {distanceProchaine <= 30 ? 'location_on' : 'navigation'}
                  </span>
                  <span className="text-xs"
                    style={{ color: distanceProchaine <= 30 ? '#4ade80' : '#ffb4a8' }}>
                    {distanceProchaine <= 30 ? 'Vous êtes sur place ! 🎉' : `${distanceProchaine}m`}
                  </span>
                </div>
              )}

              {!suivanteVisitee && (
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span className="material-symbols-outlined text-sm text-white/50">qr_code_scanner</span>
                  <span className="text-white/50 text-xs">
                    Scannez le QR code sur place pour débloquer
                  </span>
                </div>
              )}
            </div>
          )}

          {/* boutons */}
          <div className="space-y-3">
            <div className="flex gap-3">

              {/* précédent */}
              <button
                onClick={(e) => { e.stopPropagation(); goPrev() }}
                className="flex-1 h-14 flex items-center justify-center rounded-2xl text-white text-sm font-medium transition-all active:scale-95 border border-white/20"
                style={{ backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)' }}
              >
                <span className="material-symbols-outlined mr-2">chevron_left</span>
                Précédent
              </button>

              {/* suivant — visible seulement si étape suivante déjà visitée via QR ou GPS */}
              {suivanteVisitee && !estDerniereEtape && (
                <button
                  onClick={(e) => { e.stopPropagation(); goNext() }}
                  className="flex-1 h-14 flex items-center justify-center rounded-2xl text-white text-sm font-medium shadow-lg transition-all active:scale-95"
                  style={{ backgroundColor: '#8B0000' }}
                >
                  Suivant
                  <span className="material-symbols-outlined ml-2">chevron_right</span>
                </button>
              )}

              {/* terminer — seulement sur dernière étape */}
              {estDerniereEtape && (
                <button
                  onClick={(e) => { e.stopPropagation(); goNext() }}
                  className="flex-1 h-14 flex items-center justify-center rounded-2xl text-white text-sm font-medium shadow-lg transition-all active:scale-95"
                  style={{ backgroundColor: '#8B0000' }}
                >
                  Terminer
                  <span className="material-symbols-outlined ml-2">emoji_events</span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                onClick={(e) => { e.stopPropagation(); navigate(`/parcours/${id}/carte`) }}
                className="flex items-center text-white/90 text-sm hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined mr-2 text-lg" style={{ color: '#ffb4a8' }}>
                  map
                </span>
                Voir sur la carte
              </button>

              {estDerniereEtape && (
                <button
                  onClick={(e) => { e.stopPropagation(); navigate(`/parcours/${id}/quiz`) }}
                  className="flex items-center px-4 py-2.5 rounded-full text-sm font-medium shadow-md active:scale-95 transition-all"
                  style={{ backgroundColor: '#FAF9F6', color: '#8B0000' }}
                >
                  <span className="material-symbols-outlined mr-2 text-lg"
                    style={{ fontVariationSettings: "'FILL' 1" }}>quiz</span>
                  Quiz final
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* progress bar */}
      {showControls && (
        <div className="fixed bottom-0 left-0 right-0 z-30 h-1 bg-white/20">
          <div className="h-full transition-all duration-500"
            style={{ width: `${progress}%`, backgroundColor: '#8B0000' }} />
        </div>
      )}
    </div>
  )
}