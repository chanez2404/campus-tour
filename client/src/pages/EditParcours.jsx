import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'
import { uploadImage, uploadVideo } from '../services/uploadService'

export default function EditParcours() {
  const params = useParams()
  const id = params.id
  const navigate = useNavigate()
  const isNew = !id || id === 'nouveau'

  const [info, setInfo] = useState({ titre: '', description: '', image: '', duree: '' })
  const [etapes, setEtapes] = useState([])
  const [quiz, setQuiz] = useState(null)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState(null)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [uploadingVid, setUploadingVid] = useState(null)
  const [qrData, setQrData] = useState({})
  const [loadingQr, setLoadingQr] = useState(null)
  const [quizType, setQuizType] = useState('interne')
  const [googleFormUrl, setGoogleFormUrl] = useState('')

  const [newEtape, setNewEtape] = useState({
    titre: '', description: '', videoURL: '', gps: { lat: '', lng: '' }
  })
  const [showEtapeForm, setShowEtapeForm] = useState(false)

  const [newQuestion, setNewQuestion] = useState({
    texte: { fr: '', en: '' },
    reponses: { fr: ['', '', '', ''], en: ['', '', '', ''] },
    bonneReponse: 0
  })
  const [showQuestionForm, setShowQuestionForm] = useState(false)

  useEffect(() => {
    if (id && id !== 'nouveau') load()
  }, [id])

  async function load() {
    if (!id || id === 'nouveau') return
    setLoading(true)
    try {
      const { data } = await api.get(`/parcours/${id}`)
      setInfo({
        titre: data.titre || '',
        description: data.description || '',
        image: data.image || '',
        duree: data.duree || ''
      })
      setEtapes(data.etapes || [])
      setQuiz(data.quiz || null)
      setQuizType(data.quiz?.typeQuiz || 'interne')
      setGoogleFormUrl(data.quiz?.googleFormUrl || '')
    } catch {
      toast('error', 'Impossible de charger le parcours')
    }
    setLoading(false)
  }

  function toast(type, text) {
    setMsg({ type, text })
    setTimeout(() => setMsg(null), 3000)
  }

  async function sauvegarder() {
    if (!info.titre) return toast('error', 'Le titre est obligatoire')
    setSaving(true)
    try {
      if (isNew) {
        const { data } = await api.post('/parcours/create-post', info)
        toast('success', 'Parcours créé')
        navigate(`/admin/parcours/${data._id}`, { replace: true })
      } else {
        await api.put(`/parcours/update-post/${id}`, info)
        toast('success', 'Sauvegardé')
      }
    } catch {
      toast('error', 'Erreur lors de la sauvegarde')
    }
    setSaving(false)
  }

  async function handleImg(e) {
    const file = e.target.files[0]
    if (!file) return
    setUploadingImg(true)
    try {
      const url = await uploadImage(file)
      setInfo(prev => ({ ...prev, image: url }))
      toast('success', 'Image uploadée')
    } catch {
      toast('error', "Erreur dans l'upload de l'image")
    }
    setUploadingImg(false)
  }

  async function handleVid(e, etapeId) {
    const file = e.target.files[0]
    if (!file) return
    setUploadingVid(etapeId)
    try {
      const url = await uploadVideo(file)
      if (etapeId === 'new') {
        setNewEtape(prev => ({ ...prev, videoURL: url }))
      } else {
        await updateEtape(etapeId, { videoURL: url })
      }
      toast('success', 'Vidéo uploadée')
    } catch {
      toast('error', 'Erreur dans l\'upload de la  vidéo')
    }
    setUploadingVid(null)
  }

  async function getQR(etapeId) {
    setLoadingQr(etapeId)
    try {
      const { data } = await api.get(`/qr/etape/${etapeId}?parcoursId=${id}`)
      setQrData(prev => ({ ...prev, [etapeId]: data }))
    } catch {
      toast('error', 'Erreur dans la  génération  du QR code')
    }
    setLoadingQr(null)
  }

  function downloadQR(etapeId, titre) {
    const link = document.createElement('a')
    link.href = qrData[etapeId].qr
    link.download = `qr-${titre}.png`
    link.click()
  }

  async function addEtape() {
    if (!newEtape.titre) return toast('error', 'Le titre est obligatoire')
    try {
      const { data } = await api.post(`/parcours/${id}/etapes`, {
        titre: newEtape.titre,
        description: newEtape.description,
        videoURL: newEtape.videoURL || '',
        ordre: etapes.length + 1,
        gps: {
          lat: parseFloat(newEtape.gps.lat) || 0,
          lng: parseFloat(newEtape.gps.lng) || 0
        }
      })
      setEtapes(prev => [...prev, data])
      setNewEtape({ titre: '', description: '', videoURL: '', gps: { lat: '', lng: '' } })
      setShowEtapeForm(false)
      toast('success', 'Étape ajoutée')
    } catch {
      toast('error', "Erreur ajout étape")
    }
  }

  async function updateEtape(etapeId, data) {
    try {
      await api.put(`/parcours/${id}/etapes/${etapeId}`, data)
      setEtapes(prev => prev.map(e => e._id === etapeId ? { ...e, ...data } : e))
    } catch {
      toast('error', 'Erreur dans la modification')
    }
  }

  async function deleteEtape(etapeId) {
    if (!confirm('Supprimer cette étape ?')) return
    try {
      await api.delete(`/parcours/${id}/etapes/${etapeId}`)
      setEtapes(prev => prev.filter(e => e._id !== etapeId))
      toast('success', 'Étape supprimée')
    } catch {
      toast('error', 'Erreur dans la suppression')
    }
  }

  async function createQuiz() {
    try {
      const { data } = await api.post(`/parcours/${id}/quiz`, {
        typeQuiz: quizType,
        googleFormUrl,
        questions: []
      })
      setQuiz(data)
      toast('success', 'Quiz créé')
    } catch {
      toast('error', 'Erreur dans la création  du quiz')
    }
  }

  async function updateQuizSettings() {
    try {
      const { data } = await api.put(`/parcours/${id}/quiz`, {
        typeQuiz: quizType,
        googleFormUrl
      })
      setQuiz(data)
      toast('success', 'Paramètres sauvegardés')
    } catch {
      toast('error', 'Erreur dasn la sauvegarde  du quiz')
    }
  }

  async function addQuestion() {
    if (!newQuestion.texte.fr) return toast('error', 'La question en français est obligatoire')
    try {
      const { data } = await api.post(`/parcours/${id}/quiz/questions`, {
        texte: { fr: newQuestion.texte.fr, en: newQuestion.texte.en },
        reponses: {
          fr: newQuestion.reponses.fr.filter(r => r.trim() !== ''),
          en: newQuestion.reponses.en.filter(r => r.trim() !== '')
        },
        bonneReponse: newQuestion.bonneReponse
      })
      setQuiz(data)
      setNewQuestion({
        texte: { fr: '', en: '' },
        reponses: { fr: ['', '', '', ''], en: ['', '', '', ''] },
        bonneReponse: 0
      })
      setShowQuestionForm(false)
      toast('success', 'Question ajoutée')
    } catch {
      toast('error', 'Erreur dans l\'ajout de la question')
    }
  }

  async function deleteQuestion(qId) {
    try {
      const { data } = await api.delete(`/parcours/${id}/quiz/questions/${qId}`)
      setQuiz(data)
    } catch {
      toast('error', 'Erreur dans la  suppression')
    }
  }

  async function deleteQuiz() {
    if (!confirm('Supprimer le quiz ?')) return
    try {
      await api.delete(`/parcours/${id}/quiz`)
      setQuiz(null)
      toast('success', 'Quiz supprimé')
    } catch {
      toast('error', 'Erreur dans la suppression du quiz')
    }
  }

  const inputCls = "w-full px-4 py-3 rounded-xl border border-gray-200 outline-none text-base transition-all"
  const focus = {
    onFocus: e => e.target.style.borderColor = '#8B0000',
    onBlur: e => e.target.style.borderColor = '#e5e7eb'
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 rounded-full animate-spin"
        style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
    </div>
  )

  return (
    <div className="flex min-h-screen bg-background">

      {/* sidebar */}
      <aside className="hidden md:flex w-64 border-r border-gray-100 bg-white flex-col p-6 sticky top-0 h-screen">
        <p className="font-black text-2xl mb-8" style={{ color: '#8B0000' }}>Campus Tour</p>
        <nav className="space-y-1 flex-1">
          <button onClick={() => navigate('/admin')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-gray-50 transition-all text-sm">
            <span className="material-symbols-outlined">dashboard</span>
            Tableau de bord
          </button>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold"
            style={{ backgroundColor: '#faf9f6', color: '#8B0000' }}>
            <span className="material-symbols-outlined">route</span>
            Parcours
          </div>
        </nav>
        <button onClick={() => navigate('/admin')}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-500 transition-all text-sm">
          <span className="material-symbols-outlined">logout</span>
          Retour
        </button>
      </aside>

      <main className="flex-1 flex flex-col">

        {/* header */}
        <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 h-16 max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/admin')}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                style={{ color: '#8B0000' }}>
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
              <h1 className="font-semibold text-lg" style={{ color: '#8B0000' }}>
                {isNew ? 'Nouveau parcours' : 'Modifier le parcours'}
              </h1>
            </div>
            <button onClick={sauvegarder} disabled={saving}
              className="flex items-center gap-2 px-4 py-2 text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: '#8B0000' }}>
              <span className="material-symbols-outlined text-lg">save</span>
              {saving ? 'En cours...' : 'Sauvegarder'}
            </button>
          </div>
        </header>

        {msg && (
          <div className={`mx-6 mt-4 px-4 py-3 rounded-xl text-sm font-medium ${
            msg.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-100'
              : 'bg-red-50 text-red-600 border border-red-100'
          }`}>
            {msg.text}
          </div>
        )}

        <div className="p-6 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* gauche */}
            <div className="lg:col-span-5 space-y-6">

              {/* infos */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
                <h2 className="font-semibold text-lg">Informations</h2>

                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">Titre</label>
                  <input {...focus} className={inputCls} value={info.titre}
                    onChange={e => setInfo(p => ({ ...p, titre: e.target.value }))}
                    placeholder="Ex: Histoire & Patrimoine" />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">Description</label>
                  <textarea {...focus} className={`${inputCls} resize-none`} rows={4}
                    value={info.description}
                    onChange={e => setInfo(p => ({ ...p, description: e.target.value }))}
                    placeholder="Décrivez le parcours..." />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">Image de couverture</label>
                  {info.image && (
                    <div className="relative h-40 rounded-xl overflow-hidden mb-3">
                      <img src={info.image} className="w-full h-full object-cover" alt="cover" />
                      <button onClick={() => setInfo(p => ({ ...p, image: '' }))}
                        className="absolute top-2 right-2 w-7 h-7 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70">
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    </div>
                  )}
                  <label className="flex flex-col items-center gap-2 py-6 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#8B0000] transition-colors text-gray-400 hover:text-[#8B0000]">
                    <input type="file" accept="image/*" className="hidden" onChange={handleImg} />
                    {uploadingImg
                      ? <div className="w-7 h-7 border-2 rounded-full animate-spin"
                          style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
                      : <>
                          <span className="material-symbols-outlined text-3xl">photo_camera</span>
                          <span className="text-sm">{info.image ? "Changer l'image" : 'Uploader une image'}</span>
                        </>
                    }
                  </label>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">Durée</label>
                  <div className="relative">
                    <input {...focus} className={inputCls} value={info.duree}
                      onChange={e => setInfo(p => ({ ...p, duree: e.target.value }))}
                      placeholder="Ex: 45 min" />
                    <span className="material-symbols-outlined absolute right-3 top-3 text-gray-400">schedule</span>
                  </div>
                </div>
              </div>

              {/* quiz */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-semibold text-lg flex items-center gap-2">
                    <span className="material-symbols-outlined" style={{ color: '#8B0000' }}>quiz</span>
                    Quiz
                  </h2>
                  {quiz && (
                    <button onClick={deleteQuiz}
                      className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg transition-colors">
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  )}
                </div>

                {isNew
                  ? <p className="text-sm text-gray-400 text-center py-4">Sauvegardez d'abord pour créer un quiz</p>
                  : !quiz
                    ? <div className="space-y-3">
                        <div className="space-y-3 mb-4">
                          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Type de quiz</label>
                          <select value={quizType} onChange={e => setQuizType(e.target.value)} className={inputCls}>
                            <option value="interne">Quiz interne QCM</option>
                            <option value="googleForm">Google Forms</option>
                          </select>
                          {quizType === 'googleForm' && (
                            <input {...focus} className={inputCls}
                              placeholder="Lien Google Forms"
                              value={googleFormUrl}
                              onChange={e => setGoogleFormUrl(e.target.value)} />
                          )}
                        </div>
                        <button onClick={createQuiz}
                          className="w-full py-6 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 hover:text-[#8B0000] hover:border-[#8B0000]/30 transition-all flex flex-col items-center gap-2">
                          <span className="material-symbols-outlined text-3xl">add_circle</span>
                          <span className="text-sm font-medium">Créer un quiz</span>
                        </button>
                      </div>
                    : <div className="space-y-3">

                        {/* settings quiz */}
                        <div className="space-y-3 p-4 bg-gray-50 rounded-xl border border-gray-100 mb-2">
                          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Type de quiz</label>
                          <select value={quizType} onChange={e => setQuizType(e.target.value)} className={inputCls}>
                            <option value="interne">Quiz interne QCM</option>
                            <option value="googleForm">Google Forms</option>
                          </select>
                          {quizType === 'googleForm' && (
                            <input {...focus} className={inputCls}
                              placeholder="Lien Google Forms"
                              value={googleFormUrl}
                              onChange={e => setGoogleFormUrl(e.target.value)} />
                          )}
                          <button onClick={updateQuizSettings}
                            className="w-full py-2.5 text-white rounded-xl text-sm font-medium hover:opacity-90"
                            style={{ backgroundColor: '#8B0000' }}>
                            Sauvegarder le type
                          </button>
                        </div>

                        {/* questions */}
                        {quiz.questions?.map((q, i) => (
                          <div key={q._id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 group">
                            <div className="flex justify-between mb-2">
                              <span className="text-xs font-bold text-gray-400 uppercase">Q{i + 1}</span>
                              <button onClick={() => deleteQuestion(q._id)}
                                className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all">
                                <span className="material-symbols-outlined text-sm">delete</span>
                              </button>
                            </div>
                            <p className="text-sm font-medium">{q.texte?.fr || q.texte}</p>
                            {q.texte?.en && <p className="text-xs text-gray-400 mb-2">{q.texte.en}</p>}
                            <div className="space-y-1.5 mt-2">
                              {(q.reponses?.fr || q.reponses || []).map((r, j) => (
                                <div key={j}
                                  className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg border text-sm"
                                  style={{ borderColor: j === q.bonneReponse ? '#8B0000' : '#f3f4f6' }}>
                                  <span className="material-symbols-outlined text-sm"
                                    style={{
                                      color: j === q.bonneReponse ? '#8B0000' : '#d1d5db',
                                      fontVariationSettings: j === q.bonneReponse ? "'FILL' 1" : "'FILL' 0"
                                    }}>
                                    {j === q.bonneReponse ? 'check_circle' : 'radio_button_unchecked'}
                                  </span>
                                  {r}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}

                        {showQuestionForm
                          ? <div className="p-4 border-2 border-dashed rounded-xl space-y-3"
                              style={{ borderColor: '#8B0000' }}>
                              <p className="text-sm font-semibold">Nouvelle question</p>

                              <input {...focus} className={inputCls}
                                placeholder="Question en français..."
                                value={newQuestion.texte.fr}
                                onChange={e => setNewQuestion(p => ({ ...p, texte: { ...p.texte, fr: e.target.value } }))} />

                              <input {...focus} className={inputCls}
                                placeholder="Question en anglais (optionnel)"
                                value={newQuestion.texte.en}
                                onChange={e => setNewQuestion(p => ({ ...p, texte: { ...p.texte, en: e.target.value } }))} />

                              <p className="text-xs font-bold text-gray-400 uppercase">Réponses FR</p>
                              <div className="space-y-2">
                                {newQuestion.reponses.fr.map((r, i) => (
                                  <div key={i} className="flex items-center gap-2">
                                    <button onClick={() => setNewQuestion(p => ({ ...p, bonneReponse: i }))}>
                                      <span className="material-symbols-outlined text-lg"
                                        style={{
                                          color: i === newQuestion.bonneReponse ? '#8B0000' : '#d1d5db',
                                          fontVariationSettings: i === newQuestion.bonneReponse ? "'FILL' 1" : "'FILL' 0"
                                        }}>
                                        {i === newQuestion.bonneReponse ? 'check_circle' : 'radio_button_unchecked'}
                                      </span>
                                    </button>
                                    <input {...focus}
                                      className="flex-1 px-3 py-2 rounded-lg border border-gray-200 outline-none text-sm"
                                      placeholder={`Réponse ${i + 1}`} value={r}
                                      onChange={e => {
                                        const arr = [...newQuestion.reponses.fr]
                                        arr[i] = e.target.value
                                        setNewQuestion(p => ({ ...p, reponses: { ...p.reponses, fr: arr } }))
                                      }} />
                                  </div>
                                ))}
                              </div>

                              <p className="text-xs font-bold text-gray-400 uppercase">Réponses EN (optionnel)</p>
                              <div className="space-y-2">
                                {newQuestion.reponses.en.map((r, i) => (
                                  <div key={i} className="flex items-center gap-2">
                                    <span className="text-xs text-gray-400 w-4">{String.fromCharCode(65 + i)}</span>
                                    <input {...focus}
                                      className="flex-1 px-3 py-2 rounded-lg border border-gray-200 outline-none text-sm"
                                      placeholder={`Answer ${i + 1}`} value={r}
                                      onChange={e => {
                                        const arr = [...newQuestion.reponses.en]
                                        arr[i] = e.target.value
                                        setNewQuestion(p => ({ ...p, reponses: { ...p.reponses, en: arr } }))
                                      }} />
                                  </div>
                                ))}
                              </div>

                              <div className="flex gap-2 pt-1">
                                <button onClick={addQuestion}
                                  className="flex-1 py-2.5 text-white rounded-xl text-sm font-medium hover:opacity-90"
                                  style={{ backgroundColor: '#8B0000' }}>Ajouter</button>
                                <button onClick={() => setShowQuestionForm(false)}
                                  className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200">Annuler</button>
                              </div>
                            </div>
                          : <button onClick={() => setShowQuestionForm(true)}
                              className="w-full py-4 border-2 border-dashed border-gray-100 rounded-xl text-gray-400 hover:text-[#8B0000] hover:border-[#8B0000]/20 transition-all flex items-center justify-center gap-2 text-sm">
                              <span className="material-symbols-outlined">add</span>
                              Ajouter une question
                            </button>
                        }
                      </div>
                }
              </div>
            </div>

            {/* droite etapes */}
            <div className="lg:col-span-7">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-lg flex items-center gap-2">
                    <span className="material-symbols-outlined" style={{ color: '#8B0000' }}>map</span>
                    Étapes
                  </h2>
                  <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full">
                    {etapes.length} étape{etapes.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {isNew
                  ? <p className="text-sm text-gray-400 text-center py-10">Sauvegardez d'abord pour ajouter des étapes</p>
                  : <div className="space-y-4">
                      {etapes.map((et, i) => (
                        <div key={et._id} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="w-9 h-9 rounded-full text-white text-sm flex items-center justify-center font-bold flex-shrink-0"
                              style={{ backgroundColor: '#8B0000' }}>{i + 1}</div>
                            {i < etapes.length - 1 && (
                              <div className="w-px flex-1 bg-gray-100 mt-1" style={{ minHeight: 24 }} />
                            )}
                          </div>
                          <div className="flex-1 pb-5">
                            <div className="p-5 border border-gray-100 rounded-2xl hover:shadow-sm transition-shadow">

                              <div className="flex items-center justify-between mb-4">
                                <input
                                  defaultValue={et.titre}
                                  onBlur={e => updateEtape(et._id, { titre: e.target.value })}
                                  className="font-semibold bg-transparent border-b border-transparent focus:border-gray-200 outline-none flex-1"
                                />
                                <button onClick={() => deleteEtape(et._id)}
                                  className="p-1.5 text-gray-300 hover:text-red-500 transition-colors ml-2">
                                  <span className="material-symbols-outlined text-lg">delete</span>
                                </button>
                              </div>

                              <textarea
                                defaultValue={et.description}
                                onBlur={e => {
                                  updateEtape(et._id, { description: e.target.value })
                                  e.target.style.borderColor = '#f3f4f6'
                                }}
                                rows={2} placeholder="Description..."
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-100 rounded-lg outline-none resize-none mb-4"
                                onFocus={e => e.target.style.borderColor = '#8B0000'}
                              />

                              <div className="grid grid-cols-2 gap-3">

                                {/* video */}
                                <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Vidéo</p>
                                  {et.videoURL && (
                                    <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg mb-1.5 text-xs text-gray-500">
                                      <span className="material-symbols-outlined text-sm" style={{ color: '#8B0000' }}>play_circle</span>
                                      <span className="flex-1 truncate">Vidéo ✅</span>
                                      <button onClick={() => updateEtape(et._id, { videoURL: '' })}>
                                        <span className="material-symbols-outlined text-sm text-gray-300 hover:text-red-500">close</span>
                                      </button>
                                    </div>
                                  )}
                                  <label className="flex items-center justify-center gap-2 py-2.5 border border-dashed border-gray-200 rounded-lg cursor-pointer hover:border-[#8B0000] text-gray-400 hover:text-[#8B0000] transition-colors text-xs">
                                    <input type="file" accept="video/*" className="hidden"
                                      onChange={e => handleVid(e, et._id)} />
                                    {uploadingVid === et._id
                                      ? <div className="w-4 h-4 border-2 rounded-full animate-spin"
                                          style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
                                      : <>
                                          <span className="material-symbols-outlined text-base">videocam</span>
                                          <span>{et.videoURL ? 'Changer' : 'Uploader'}</span>
                                        </>
                                    }
                                  </label>
                                </div>

                                {/* gps */}
                                <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">GPS</p>
                                  <div className="flex gap-2">
                                    <input type="number" placeholder="Lat"
                                      defaultValue={et.gps?.lat || ''}
                                      onBlur={e => updateEtape(et._id, { gps: { ...et.gps, lat: parseFloat(e.target.value) } })}
                                      className="w-1/2 px-2 py-2 text-sm bg-gray-50 border border-gray-100 rounded-lg outline-none"
                                      onFocus={e => e.target.style.borderColor = '#8B0000'}
                                    />
                                    <input type="number" placeholder="Lng"
                                      defaultValue={et.gps?.lng || ''}
                                      onBlur={e => updateEtape(et._id, { gps: { ...et.gps, lng: parseFloat(e.target.value) } })}
                                      className="w-1/2 px-2 py-2 text-sm bg-gray-50 border border-gray-100 rounded-lg outline-none"
                                      onFocus={e => e.target.style.borderColor = '#8B0000'}
                                    />
                                  </div>
                                </div>

                                {/* QR Code */}
                                <div className="col-span-2 mt-2 pt-3 border-t border-gray-100">
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">QR Code</p>
                                  {qrData[et._id] ? (
                                    <div className="flex items-center gap-3">
                                      <img src={qrData[et._id].qr} alt="QR"
                                        className="w-16 h-16 rounded-lg border border-gray-100" />
                                      <div className="flex flex-col gap-1.5">
                                        <button
                                          onClick={() => downloadQR(et._id, et.titre)}
                                          className="flex items-center gap-1.5 px-3 py-1.5 text-white rounded-lg text-xs font-medium hover:opacity-90"
                                          style={{ backgroundColor: '#8B0000' }}>
                                          <span className="material-symbols-outlined text-sm">download</span>
                                          Télécharger
                                        </button>
                                        <button
                                          onClick={() => setQrData(prev => {
                                            const copy = { ...prev }
                                            delete copy[et._id]
                                            return copy
                                          })}
                                          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-500 rounded-lg text-xs hover:bg-gray-200">
                                          <span className="material-symbols-outlined text-sm">close</span>
                                          Fermer
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => getQR(et._id)}
                                      disabled={loadingQr === et._id}
                                      className="flex items-center gap-2 px-3 py-2 border border-dashed border-gray-200 rounded-lg text-gray-400 hover:border-[#8B0000] hover:text-[#8B0000] transition-colors text-xs">
                                      {loadingQr === et._id
                                        ? <div className="w-4 h-4 border-2 rounded-full animate-spin"
                                            style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
                                        : <span className="material-symbols-outlined text-base">qr_code</span>
                                      }
                                      <span>Générer le QR code</span>
                                    </button>
                                  )}
                                </div>

                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {showEtapeForm
                        ? <div className="p-5 border-2 border-dashed rounded-2xl space-y-3"
                            style={{ borderColor: '#8B0000' }}>
                            <p className="font-semibold text-sm">Nouvelle étape</p>
                            <input {...focus} className={inputCls} placeholder="Titre"
                              value={newEtape.titre}
                              onChange={e => setNewEtape(p => ({ ...p, titre: e.target.value }))} />
                            <textarea {...focus} className={`${inputCls} resize-none`} rows={3}
                              placeholder="Description"
                              value={newEtape.description}
                              onChange={e => setNewEtape(p => ({ ...p, description: e.target.value }))} />

                            {newEtape.videoURL
                              ? <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl text-sm text-green-700">
                                  <span className="material-symbols-outlined" style={{ color: '#8B0000' }}>play_circle</span>
                                  <span className="flex-1">Vidéo prête✅</span>
                                  <button onClick={() => setNewEtape(p => ({ ...p, videoURL: '' }))}>
                                    <span className="material-symbols-outlined text-sm text-gray-400 hover:text-red-500">close</span>
                                  </button>
                                </div>
                              : <label className="flex items-center justify-center gap-2 py-3 border border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#8B0000] text-gray-400 hover:text-[#8B0000] transition-colors text-sm">
                                  <input type="file" accept="video/*" className="hidden"
                                    onChange={e => handleVid(e, 'new')} />
                                  {uploadingVid === 'new'
                                    ? <div className="w-5 h-5 border-2 rounded-full animate-spin"
                                        style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
                                    : <>
                                        <span className="material-symbols-outlined">videocam</span>
                                        <span>Uploader une vidéo</span>
                                      </>
                                  }
                                </label>
                            }

                            <div className="flex gap-2">
                              <input {...focus}
                                className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 outline-none text-sm"
                                placeholder="Latitude" type="number"
                                value={newEtape.gps.lat}
                                onChange={e => setNewEtape(p => ({ ...p, gps: { ...p.gps, lat: e.target.value } }))} />
                              <input {...focus}
                                className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 outline-none text-sm"
                                placeholder="Longitude" type="number"
                                value={newEtape.gps.lng}
                                onChange={e => setNewEtape(p => ({ ...p, gps: { ...p.gps, lng: e.target.value } }))} />
                            </div>

                            <div className="flex gap-2 pt-1">
                              <button onClick={addEtape}
                                className="flex-1 py-3 text-white rounded-xl text-sm font-medium hover:opacity-90"
                                style={{ backgroundColor: '#8B0000' }}>Ajouter l'étape</button>
                              <button onClick={() => setShowEtapeForm(false)}
                                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200">Annuler</button>
                            </div>
                          </div>
                        : <button onClick={() => setShowEtapeForm(true)}
                            className="w-full py-8 border-2 border-dashed border-gray-100 rounded-2xl text-gray-400 hover:text-[#8B0000] hover:border-[#8B0000]/20 transition-all flex flex-col items-center gap-3">
                            <div className="w-11 h-11 rounded-full flex items-center justify-center"
                              style={{ backgroundColor: '#ffdad4' }}>
                              <span className="material-symbols-outlined" style={{ color: '#8B0000' }}>add_location_alt</span>
                            </div>
                            <div className="text-center">
                              <p className="font-medium text-sm">Ajouter une étape</p>
                              <p className="text-xs text-gray-400 mt-0.5">Nouveau point d'intérêt</p>
                            </div>
                          </button>
                      }
                    </div>
                }
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}