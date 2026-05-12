import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import useParcours from '../hooks/useParcours'
import useProgress from '../hooks/useProgress'

const ParcourDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getParcoursById, loading, error } = useParcours()
  const [parcours, setParcours] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      const data = await getParcoursById(id)
      setParcours(data)
    }
    fetch()
  }, [id])

  const {
    etapesCompletees,
    progressPercent,
    resetProgress
  } = useProgress(id, parcours?.etapes?.length || 0)

  // statut basé sur etapesCompletees
  const getStatutEtape = (etape, index) => {
    if (etapesCompletees.includes(etape._id)) return 'completed'

    // étape active = première étape non complétée
    const premiereNonComplete = parcours?.etapes?.findIndex(
      e => !etapesCompletees.includes(e._id)
    )
    if (index === premiereNonComplete) return 'active'

    return 'locked'
  }

  const handleContinuer = () => {
  if (!parcours) return

  // trouve la dernière étape complétée
  const derniereComplete = parcours.etapes
    .filter(e => etapesCompletees.includes(e._id))
    .pop() // dernière de la liste

  // si aucune étape complétée → commence par la première
  if (!derniereComplete) {
    navigate(`/parcours/${id}/etape/${parcours.etapes[0]._id}`)
    return
  }

  // si toutes complétées → fin du parcours
  if (premiereNonComplete === -1) {
    navigate(`/parcours/${id}/fin`)
    return
  }

  // sinon → retourne sur la dernière étape visitée
  navigate(`/parcours/${id}/etape/${derniereComplete._id}`)
}

  // combien d'étapes complétées
  const nbCompletees = parcours?.etapes?.filter(
    e => etapesCompletees.includes(e._id)
  ).length || 0

  const progressReel = parcours?.etapes?.length > 0
    ? Math.round((nbCompletees / parcours.etapes.length) * 100)
    : 0

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-10 h-10 border-4 rounded-full animate-spin"
        style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
    </div>
  )

  if (error || !parcours) return (
    <div className="flex items-center justify-center min-h-screen text-red-500">
      Parcours introuvable ❌
    </div>
  )

  const premiereNonComplete = parcours.etapes.findIndex(
    e => !etapesCompletees.includes(e._id)
  )

  return (
    <div className="bg-background text-on-background min-h-screen pb-32">

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40">
        <div className="flex items-center justify-between px-5 h-16 w-full max-w-7xl mx-auto">
          <button
            onClick={() => navigate('/')}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-md shadow-sm transition-all active:scale-95"
            style={{ color: '#8B0000' }}
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative h-72 md:h-96 w-full overflow-hidden">
        {parcours.image ? (
          <img src={parcours.image} alt={parcours.titre}
            className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center"
            style={{ backgroundColor: '#8B0000' }}>
            <span className="material-symbols-outlined text-8xl text-white/30">map</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-6 px-5">
          <h1 className="text-white text-3xl font-bold tracking-tight leading-tight">
            {parcours.titre}
          </h1>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-5 -mt-6 relative z-10">

        {/* Description */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <p className="text-secondary leading-relaxed">{parcours.description}</p>
          <div className="mt-4 flex items-center gap-4 text-sm text-on-surface-variant">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-lg">schedule</span>
              {parcours.duree}
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-lg">steps</span>
              {parcours.etapes?.length || 0} étapes
            </span>
          </div>
        </div>

        {/* Progress */}
        <div className="rounded-xl p-6 shadow-md mb-6 text-white"
          style={{ backgroundColor: '#610000' }}>
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-xs opacity-80 uppercase tracking-wider mb-1">
                Progression actuelle
              </p>
              <h2 className="text-2xl font-bold">
                {nbCompletees} / {parcours.etapes?.length || 0} étapes
              </h2>
            </div>
            <div className="w-12 h-12 rounded-full border-2 border-white/30 flex items-center justify-center font-bold text-sm">
              {progressReel}%
            </div>
          </div>
          <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
            <div className="bg-white h-full rounded-full transition-all duration-500"
              style={{ width: `${progressReel}%` }} />
          </div>
          {premiereNonComplete !== -1 && parcours.etapes[premiereNonComplete] && (
            <p className="mt-3 text-sm opacity-90">
              Prochaine étape : {parcours.etapes[premiereNonComplete]?.titre}
            </p>
          )}
          {premiereNonComplete === -1 && (
            <p className="mt-3 text-sm opacity-90">🎉 Toutes les étapes complétées !</p>
          )}
        </div>

        {/* Liste des étapes */}
        <div className="space-y-4 mb-6">
          <h3 className="font-semibold text-xl text-on-surface">Itinéraire détaillé</h3>

          {parcours.etapes?.map((etape, index) => {
            const statut = getStatutEtape(etape, index)

            return (
              <div key={etape._id} className="relative flex gap-4">

                {/* Indicateur */}
                <div className="flex flex-col items-center">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center z-10 flex-shrink-0"
                    style={{
                      backgroundColor:
                        statut === 'completed' ? '#8B0000' :
                        statut === 'active' ? '#610000' : '#e5e2e1',
                      color: statut === 'locked' ? '#5d5f5f' : 'white',
                      boxShadow: statut === 'active' ? '0 0 0 4px #ffdad4' : 'none'
                    }}
                  >
                    <span className="material-symbols-outlined text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}>
                      {statut === 'completed' ? 'check' :
                       statut === 'active' ? 'location_on' : 'lock'}
                    </span>
                  </div>
                  {index < parcours.etapes.length - 1 && (
                    <div className="w-0.5 flex-1 mt-1"
                      style={{
                        backgroundColor: statut === 'completed' ? '#8B0000' : '#e5e2e1',
                        opacity: 0.3,
                        minHeight: '32px'
                      }}
                    />
                  )}
                </div>

                {/* Contenu étape */}
                <div className="flex-1 pb-6">
                  <div className="rounded-xl p-4 border transition-all"
                    style={{
                      backgroundColor: statut === 'active' ? 'white' : '#f6f3f2',
                      borderColor: statut === 'active' ? '#8B0000' : 'transparent',
                      borderWidth: statut === 'active' ? '2px' : '1px',
                      opacity: statut === 'locked' ? 0.6 : 1,
                      transform: statut === 'active' ? 'scale(1.02)' : 'scale(1)',
                      boxShadow: statut === 'active' ? '0 4px 20px rgba(0,0,0,0.1)' : 'none'
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-base"
                          style={{ color: statut === 'active' ? '#8B0000' : '#1c1b1b' }}>
                          Étape {index + 1} : {etape.titre}
                        </h4>
                        <p className="text-sm text-secondary mt-1">
                          {statut === 'completed' ? '✅ Complétée' :
                           statut === 'active' ? '📍 Destination actuelle' :
                           '🔒 Verrouillée'}
                        </p>
                      </div>
                      {statut === 'active' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded"
                          style={{ backgroundColor: '#ffdad4', color: '#410000' }}>
                          En cours
                        </span>
                      )}
                    </div>

                    {statut === 'active' && etape.videoUrl && (
                      <div className="mt-3 w-full h-32 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                        <span className="material-symbols-outlined text-4xl text-gray-300">
                          play_circle
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

      </div>

      {/* Bouton Continuer */}
      <div className="fixed bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-background via-background/80 to-transparent z-40">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={handleContinuer}
            className="w-full text-white h-14 rounded-2xl font-semibold text-base flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all hover:opacity-90"
            style={{ backgroundColor: '#8B0000' }}
          >
            <span className="material-symbols-outlined">navigation</span>
            {premiereNonComplete === -1
              ? 'Voir les résultats'
              : nbCompletees === 0
              ? 'Commencer la visite'
              : 'Continuer la visite'
            }
          </button>
        </div>
      </div>

    </div>
  )
}

export default ParcourDetail