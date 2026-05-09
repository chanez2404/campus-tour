import { useNavigate, useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import api from '../services/api'
import useProgress from '../hooks/useProgress'

export default function FinParcours() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [parcours, setParcours] = useState(null)
  const [loading, setLoading] = useState(true)

  const { resetProgress } = useProgress(id, 0)

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get(`/parcours/${id}`)
        setParcours(data)
      } catch(err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-4 rounded-full animate-spin"
        style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
    </div>
  )

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">

      {/* header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="flex items-center px-5 h-16 max-w-3xl mx-auto w-full">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            style={{ color: '#8B0000' }}
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="font-semibold text-lg ml-3" style={{ color: '#8B0000' }}>
            Campus Tour
          </h1>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-5 py-12 max-w-3xl mx-auto w-full space-y-8">

        {/* icone félicitations */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-24 h-24 rounded-full flex items-center justify-center shadow-lg"
            style={{ backgroundColor: '#ffdad4' }}>
            <span className="material-symbols-outlined text-5xl"
              style={{ color: '#8B0000', fontVariationSettings: "'FILL' 1" }}>
              emoji_events
            </span>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-on-surface">Félicitations !</h2>
            <p className="text-secondary mt-2 text-base">
              Vous avez terminé le parcours
            </p>
            {parcours && (
              <p className="font-semibold mt-1" style={{ color: '#8B0000' }}>
                {parcours.titre}
              </p>
            )}
          </div>
        </div>

        {/* résumé */}
        {parcours && (
          <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-base mb-4 text-on-surface">Résumé du parcours</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-xl"
                style={{ backgroundColor: '#faf9f6' }}>
                <span className="material-symbols-outlined"
                  style={{ color: '#8B0000', fontVariationSettings: "'FILL' 1" }}>
                  steps
                </span>
                <div>
                  <p className="text-xs text-secondary">Étapes complétées</p>
                  <p className="font-bold text-lg">{parcours.etapes?.length || 0}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl"
                style={{ backgroundColor: '#faf9f6' }}>
                <span className="material-symbols-outlined"
                  style={{ color: '#8B0000', fontVariationSettings: "'FILL' 1" }}>
                  schedule
                </span>
                <div>
                  <p className="text-xs text-secondary">Durée</p>
                  <p className="font-bold text-lg">{parcours.duree}</p>
                </div>
              </div>
            </div>
          </div>
        )}

{/* question quiz */}
{parcours?.quiz && (
  <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
    <span className="material-symbols-outlined text-4xl mb-3 block"
      style={{ color: '#8B0000', fontVariationSettings: "'FILL' 1" }}>
      quiz
    </span>
    <h3 className="font-semibold text-lg text-on-surface mb-1">
      Prêt pour le quiz ?
    </h3>
    <p className="text-secondary text-sm">
      Testez vos connaissances sur ce parcours et obtenez votre score !
    </p>
  </div>
)}

        {/* boutons */}
        <div className="w-full space-y-3">
          {parcours?.quiz && (
            <button
              onClick={() => navigate(`/parcours/${id}/quiz`)}
              className="w-full h-14 flex items-center justify-center gap-3 text-white rounded-2xl font-semibold text-base shadow-lg hover:opacity-90 transition-all active:scale-95"
              style={{ backgroundColor: '#8B0000' }}
            >
              <span className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}>
                quiz
              </span>
              Passer au quiz
            </button>
          )}

          <button
            onClick={() => {
              resetProgress()
              navigate(`/parcours/${id}`)
            }}
            className="w-full h-14 flex items-center justify-center gap-3 rounded-2xl font-semibold text-base border border-gray-200 hover:bg-gray-50 transition-all active:scale-95"
            style={{ color: '#8B0000' }}
          >
            <span className="material-symbols-outlined">replay</span>
            Revoir le parcours
          </button>

          <button
            onClick={() => navigate('/')}
            className="w-full h-14 flex items-center justify-center gap-3 rounded-2xl font-semibold text-base text-gray-500 hover:bg-gray-50 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined">home</span>
            Retour à l'accueil
          </button>
        </div>

      </div>
    </div>
  )
}