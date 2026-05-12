import { useState, useEffect } from 'react'

const useProgress = (parcoursId, totalEtapes) => {
  const key = `progress_${parcoursId}`
  const etapesKey = `etapes_${parcoursId}`

  const [etapeActuelle, setEtapeActuelle] = useState(() => {
    const saved = localStorage.getItem(key)
    return saved ? parseInt(saved) : 0
  })

  const [etapesCompletees, setEtapesCompletees] = useState(() => {
    try {
      const saved = localStorage.getItem(etapesKey)
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })

  const [termine, setTermine] = useState(false)

  useEffect(() => {
    localStorage.setItem(key, etapeActuelle)
    if (totalEtapes > 0 && etapeActuelle >= totalEtapes) {
      setTermine(true)
    }
  }, [etapeActuelle, totalEtapes])

  useEffect(() => {
    localStorage.setItem(etapesKey, JSON.stringify(etapesCompletees))
  }, [etapesCompletees])

  function etapeSuivante() {
    if (etapeActuelle < totalEtapes) {
      setEtapeActuelle(prev => prev + 1)
    }
  }

  function etapePrecedente() {
    if (etapeActuelle > 0) {
      setEtapeActuelle(prev => prev - 1)
    }
  }

  function marquerEtapeComplete(etapeId) {
    if (!etapeId) return
    if (!etapesCompletees.includes(etapeId)) {
      setEtapesCompletees(prev => [...prev, etapeId])
    }
  }

  function etapeEstComplete(etapeId) {
    return etapesCompletees.includes(etapeId)
  }

  function etapeEstDebloquee(index) {
    if (index === 0) return true
    return etapeActuelle >= index
  }

  function resetProgress() {
    localStorage.removeItem(key)
    localStorage.removeItem(etapesKey)
    setEtapeActuelle(0)
    setEtapesCompletees([])
    setTermine(false)
  }

  const progressPercent = totalEtapes > 0
    ? Math.round((etapeActuelle / totalEtapes) * 100)
    : 0

  return {
    etapeActuelle,
    termine,
    progressPercent,
    etapesCompletees,
    etapeSuivante,
    etapePrecedente,
    marquerEtapeComplete,
    etapeEstComplete,
    etapeEstDebloquee,
    resetProgress
  }
}

export default useProgress