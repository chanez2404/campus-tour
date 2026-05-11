import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import useQuiz from '../hooks/useQuiz'

export default function Quiz() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { quiz, loading, score, reponses, getQuiz, repondre, calculerScore, getScoreMessage } = useQuiz(id)

  const [questionActuelle, setQuestionActuelle] = useState(0)
  const [phase, setPhase] = useState('quiz')
  const [reponseSelectionnee, setReponseSelectionnee] = useState(null)
  const [langue, setLangue] = useState(null)

  useEffect(() => { getQuiz() }, [id])

  function handleReponse(i) {
    if (reponseSelectionnee !== null) return
    setReponseSelectionnee(i)
    repondre(questionActuelle, i)
  }

  function handleSuivant() {
    if (questionActuelle < quiz.questions.length - 1) {
      setQuestionActuelle(p => p + 1)
      setReponseSelectionnee(null)
    } else {
      calculerScore()
      setPhase('resultat')
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-4 rounded-full animate-spin"
        style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
    </div>
  )
  if (quiz?.typeQuiz === "googleForm" && quiz.googleFormUrl) {
    window.open(quiz.googleFormUrl, "_blank")
    navigate(`/parcours/${id}/fin`)
    return null
  }
  if (!quiz || quiz.questions?.length === 0) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
      <span className="material-symbols-outlined text-5xl text-gray-300">quiz</span>
      <p className="text-secondary">Aucun quiz disponible</p>
      <button onClick={() => navigate(`/parcours/${id}/fin`)}
        className="px-6 py-3 text-white rounded-xl font-medium"
        style={{ backgroundColor: '#8B0000' }}>
        Retour
      </button>
    </div>
  )
  if (!langue) return (
  <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4 px-5">
    <h1 className="text-2xl font-bold" style={{ color: '#8B0000' }}>
      Choisir la langue du quiz
    </h1>

    <button onClick={() => setLangue('fr')}
      className="w-full max-w-sm h-14 text-white rounded-2xl font-semibold"
      style={{ backgroundColor: '#8B0000' }}>
      Français
    </button>

    <button onClick={() => setLangue('en')}
      className="w-full max-w-sm h-14 rounded-2xl font-semibold border border-gray-200 bg-white">
      English
    </button>
  </div>
)
  // résultats
  if (phase === 'resultat') {
    const bonnes = quiz.questions.filter((q, i) => reponses[i] === q.bonneReponse).length
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
          <div className="flex items-center px-5 h-16 max-w-xl mx-auto w-full">
            <button onClick={() => navigate('/')}
              className="p-2 rounded-full hover:bg-gray-100"
              style={{ color: '#8B0000' }}>
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="font-semibold text-lg ml-3" style={{ color: '#8B0000' }}>Résultats</h1>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center px-5 py-10 max-w-xl mx-auto w-full gap-8">

          {/* score */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="w-28 h-28 rounded-full flex items-center justify-center relative"
              style={{ backgroundColor: score >= 80 ? '#dcfce7' : score >= 50 ? '#fef9c3' : '#ffdad4' }}>
              <span className="text-4xl font-black"
                style={{ color: score >= 80 ? '#16a34a' : score >= 50 ? '#ca8a04' : '#8B0000' }}>
                {score}%
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold">{getScoreMessage()}</h2>
              <p className="text-secondary mt-1 text-sm">
                {bonnes} / {quiz.questions.length} bonnes réponses
              </p>
            </div>
          </div>

          {/* recap */}
          <div className="w-full space-y-3">
            {quiz.questions.map((q, i) => {
              const correct = reponses[i] === q.bonneReponse
              return (
                <div key={q._id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-lg flex-shrink-0 mt-0.5"
                      style={{ color: correct ? '#16a34a' : '#8B0000', fontVariationSettings: "'FILL' 1" }}>
                      {correct ? 'check_circle' : 'cancel'}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{q.texte?.[langue] || q.texte}</p>
                      
                      {!correct && (
                        <p className="text-xs text-secondary mt-1">
                          Bonne réponse : <span className="font-semibold text-green-600">{(q.reponses?.[langue] || q.reponses)[q.bonneReponse]}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* boutons */}
          <div className="w-full space-y-3">
            <button onClick={() => navigate('/')}
              className="w-full h-14 flex items-center justify-center gap-2 text-white rounded-2xl font-semibold shadow-lg hover:opacity-90 active:scale-95 transition-all"
              style={{ backgroundColor: '#8B0000' }}>
              <span className="material-symbols-outlined">home</span>
              Retour à l'accueil
            </button>
            <button
              onClick={() => {
                setQuestionActuelle(0)
                setReponseSelectionnee(null)
                setPhase('quiz')
              }}
              className="w-full h-14 flex items-center justify-center gap-2 rounded-2xl font-semibold border border-gray-200 hover:bg-gray-50 active:scale-95 transition-all"
              style={{ color: '#8B0000' }}>
              <span className="material-symbols-outlined">replay</span>
              Recommencer
            </button>
          </div>
        </div>
      </div>
    )
  }

  // quiz
  const q = quiz.questions[questionActuelle]
  const questionTexte = q.texte?.[langue] || q.texte
const questionReponses = q.reponses?.[langue] || q.reponses
  const progress = ((questionActuelle + 1) / quiz.questions.length) * 100

  return (
    <div className="min-h-screen bg-background flex flex-col pb-32">

      {/* header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-5 h-16 max-w-xl mx-auto w-full">
          <button onClick={() => navigate(`/parcours/${id}/fin`)}
            className="p-2 rounded-full hover:bg-gray-100"
            style={{ color: '#8B0000' }}>
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="font-semibold text-lg" style={{ color: '#8B0000' }}>Quiz</h1>
          <span className="text-sm text-secondary font-medium">
            {questionActuelle + 1} / {quiz.questions.length}
          </span>
        </div>
      </header>

      {/* progress */}
      <div className="w-full h-1.5 bg-gray-100">
        <div className="h-full transition-all duration-500 rounded-full"
          style={{ width: `${progress}%`, backgroundColor: '#8B0000' }} />
      </div>

      <div className="max-w-xl mx-auto px-5 pt-8 w-full space-y-6">

        {/* question card */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-50">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
            style={{ backgroundColor: '#ffdad4' }}>
            <span className="material-symbols-outlined" style={{ color: '#8B0000' }}>quiz</span>
          </div>
          <p className="text-xs font-bold text-secondary uppercase tracking-wider mb-2">
            Question {questionActuelle + 1}
          </p>
          <h3 className="text-xl font-bold text-on-surface leading-snug">{questionTexte}</h3>
        </div>

        {/* réponses */}
        <div className="space-y-3">
          {questionReponses.map((r, i) => {
            let bg = 'white'
            let border = 'transparent'
            let textColor = '#1c1b1b'
            let labelBg = '#f6f3f2'
            let labelColor = '#5d5f5f'

            if (reponseSelectionnee !== null) {
              if (i === q.bonneReponse) {
                bg = '#dcfce7'
                border = '#16a34a'
                textColor = '#16a34a'
                labelBg = '#16a34a'
                labelColor = 'white'
              } else if (i === reponseSelectionnee) {
                bg = '#ffdad4'
                border = '#8B0000'
                textColor = '#8B0000'
                labelBg = '#8B0000'
                labelColor = 'white'
              }
            } else if (reponseSelectionnee === i) {
              border = '#8B0000'
              bg = '#faf9f6'
            }

            return (
              <button key={i}
                onClick={() => handleReponse(i)}
                disabled={reponseSelectionnee !== null}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all active:scale-[0.98]"
                style={{ backgroundColor: bg, borderColor: border }}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 transition-all"
                  style={{ backgroundColor: labelBg, color: labelColor }}>
                  {String.fromCharCode(65 + i)}
                </div>
                <span className="font-medium flex-1 transition-all" style={{ color: textColor }}>
                  {r}
                </span>
                {reponseSelectionnee !== null && i === q.bonneReponse && (
                  <span className="material-symbols-outlined text-green-500"
                    style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                )}
                {reponseSelectionnee === i && i !== q.bonneReponse && (
                  <span className="material-symbols-outlined"
                    style={{ color: '#8B0000', fontVariationSettings: "'FILL' 1" }}>cancel</span>
                )}
              </button>
            )
          })}
        </div>

      </div>

      {/* bouton suivant */}
      {reponseSelectionnee !== null && (
        <div className="fixed bottom-0 left-0 right-0 px-5 pb-8 pt-4 bg-gradient-to-t from-background to-transparent">
          <div className="max-w-xl mx-auto">
            <button onClick={handleSuivant}
              className="w-full h-14 flex items-center justify-center gap-2 text-white rounded-2xl font-semibold shadow-lg hover:opacity-90 active:scale-95 transition-all"
              style={{ backgroundColor: '#8B0000' }}>
              {questionActuelle < quiz.questions.length - 1
                ? <>Suivant <span className="material-symbols-outlined">chevron_right</span></>
                : <>Voir les résultats <span className="material-symbols-outlined">emoji_events</span></>
              }
            </button>
          </div>
        </div>
      )}

    </div>
  )
}