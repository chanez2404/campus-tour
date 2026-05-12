import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import Navbar from '../components/Navbar'

export default function QRScanner() {
  const navigate = useNavigate()
  const scannerRef = useRef(null)
  const [erreur, setErreur] = useState(null)
  const [scanning, setScanning] = useState(true)

  useEffect(() => {
    const scanner = new Html5Qrcode('qr-reader')
    scannerRef.current = scanner

    scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 260, height: 260 } },
      (text) => {
        scanner.stop().catch(() => {}).finally(() => {
          setScanning(false)
          try {
            const url = new URL(text)
            const pathname = url.pathname
            const etapeMatch = pathname.match(/\/parcours\/([^/]+)\/etape\/([^/]+)/)

            if (etapeMatch) {
              const parcoursId = etapeMatch[1]
              const etapeId = etapeMatch[2]

              fetch(`${import.meta.env.VITE_API_URL}/api/parcours/${parcoursId}`)
                .then(r => r.json())
                .then(data => {
                  const idx = data.etapes?.findIndex(e => e._id === etapeId)

                  // étape 1 toujours accessible
                  if (idx === 0) {
                    const etapesVisitees = JSON.parse(
                      localStorage.getItem(`etapes_${parcoursId}`) || '[]'
                    )
                    if (!etapesVisitees.includes(data.etapes[0]._id)) {
                      localStorage.setItem(
                        `etapes_${parcoursId}`,
                        JSON.stringify([...etapesVisitees, data.etapes[0]._id])
                      )
                    }
                    setTimeout(() => navigate(pathname), 100)
                    return
                  }

                  const etapesVisitees = JSON.parse(
                    localStorage.getItem(`etapes_${parcoursId}`) || '[]'
                  )
                  const etapePrecedente = data.etapes[idx - 1]
                  const precedenteVisitee = etapesVisitees.includes(etapePrecedente?._id)

                  if (precedenteVisitee) {
                    // marque cette étape comme visitée
                    if (!etapesVisitees.includes(etapeId)) {
                      localStorage.setItem(
                        `etapes_${parcoursId}`,
                        JSON.stringify([...etapesVisitees, etapeId])
                      )
                    }
                    setTimeout(() => navigate(pathname), 100)
                  } else {
                    setTimeout(() => navigate(
                      `/parcours/${parcoursId}/etape/${etapeId}/bloquee`
                    ), 100)
                  }
                })
                .catch(() => setTimeout(() => navigate(pathname), 100))
            } else {
              setTimeout(() => navigate(pathname), 100)
            }
          } catch {
            setTimeout(() => navigate(text), 100)
          }
        })
      },
      () => {}
    ).catch(() => {
      setErreur("Impossible d'accéder à la caméra. Vérifiez les permissions.")
    })

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {})
      }
    }
  }, [])

  return (
    <div className="bg-black min-h-screen overflow-hidden relative">

      <header className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-5 h-16">
        <button
          onClick={() => navigate('/')}
          className="w-10 h-10 flex items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
          style={{ backgroundColor: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(8px)' }}
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="font-semibold text-white tracking-tight">Campus Tour</h1>
        <div className="w-10 h-10" />
      </header>

      <div className="absolute inset-0 z-10 bg-black/50 pointer-events-none" />

      <main className="relative z-20 h-screen flex flex-col items-center justify-center px-5 gap-8">

        {erreur ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'rgba(139,0,0,0.2)' }}>
              <span className="material-symbols-outlined text-4xl" style={{ color: '#8B0000' }}>
                no_photography
              </span>
            </div>
            <p className="text-white/70 text-sm max-w-xs">{erreur}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 text-white rounded-xl font-medium text-sm"
              style={{ backgroundColor: '#8B0000' }}
            >
              Réessayer
            </button>
          </div>
        ) : (
          <>
            <p className="text-white font-semibold text-lg text-center drop-shadow-lg">
              Scannez un QR code pour commencer votre visite
            </p>

            <div className="relative w-64 h-64">
              <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 rounded-tl-2xl"
                style={{ borderColor: '#8B0000', filter: 'drop-shadow(0 0 8px #8B0000)' }} />
              <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 rounded-tr-2xl"
                style={{ borderColor: '#8B0000', filter: 'drop-shadow(0 0 8px #8B0000)' }} />
              <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 rounded-bl-2xl"
                style={{ borderColor: '#8B0000', filter: 'drop-shadow(0 0 8px #8B0000)' }} />
              <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 rounded-br-2xl"
                style={{ borderColor: '#8B0000', filter: 'drop-shadow(0 0 8px #8B0000)' }} />
              <div className="absolute left-0 right-0 h-0.5 opacity-80 animate-pulse"
                style={{
                  background: 'linear-gradient(to right, transparent, #8B0000, transparent)',
                  top: '50%'
                }} />
              <div className="absolute inset-4 border border-white/20 rounded-xl" />
              <div id="qr-reader" className="w-full h-full rounded-xl overflow-hidden" />
            </div>

            <div className="py-2 px-5 rounded-full border border-white/10"
              style={{ backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(12px)' }}>
              <span className="text-white/70 text-sm font-medium">
                {scanning ? "Recherche d'un code..." : 'Code détecté !'}
              </span>
            </div>

            <div className="absolute bottom-28 left-5 right-5">
              <div className="rounded-2xl p-4 flex items-start gap-4 border border-white/20"
                style={{ backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: '#ffdad4' }}>
                  <span className="material-symbols-outlined" style={{ color: '#8B0000' }}>
                    qr_code_2
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-sm" style={{ color: '#8B0000' }}>
                    Positionnez le code
                  </p>
                  <p className="text-secondary text-xs mt-0.5 leading-relaxed">
                    Placez le QR code dans le cadre pour scanner automatiquement.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Navbar />
    </div>
  )
}