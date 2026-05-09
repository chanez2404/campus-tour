import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'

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
      { fps: 10, qrbox: { width: 250, height: 250 } },
      (text) => {
        // text = URL du parcours ou de l'étape
        scanner.stop().then(() => {
          setScanning(false)
          // on essaie de parser l'url scannée
          try {
            const url = new URL(text)
            navigate(url.pathname)
          } catch {
            // si c'est pas une URL complète on navigue directement
            navigate(text)
          }
        })
      },
      () => {} // erreur de scan ignorée
    ).catch(err => {
      setErreur('Impossible d\'accéder à la caméra. Vérifiez les permissions.')
      console.log(err)
    })

    return () => {
      scanner.isScanning && scanner.stop().catch(() => {})
    }
  }, [])

  return (
    <div className="min-h-screen bg-black flex flex-col">

      {/* header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center px-5 h-16 max-w-xl mx-auto w-full">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-full transition-colors"
            style={{ color: 'white' }}
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="font-semibold text-lg ml-3 text-white">Scanner QR</h1>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-5 gap-8">

        {erreur ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'rgba(139,0,0,0.2)' }}>
              <span className="material-symbols-outlined text-4xl" style={{ color: '#8B0000' }}>
                no_photography
              </span>
            </div>
            <p className="text-white/80 text-sm max-w-xs">{erreur}</p>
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
            {/* zone scanner */}
            <div className="relative">
              {/* cadre animé */}
              <div className="absolute inset-0 z-10 pointer-events-none">
                {/* coins */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 rounded-tl-lg"
                  style={{ borderColor: '#8B0000' }} />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 rounded-tr-lg"
                  style={{ borderColor: '#8B0000' }} />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 rounded-bl-lg"
                  style={{ borderColor: '#8B0000' }} />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 rounded-br-lg"
                  style={{ borderColor: '#8B0000' }} />

                {/* ligne de scan animée */}
                <div className="absolute left-2 right-2 h-0.5 animate-bounce"
                  style={{ backgroundColor: '#8B0000', top: '50%' }} />
              </div>

              <div id="qr-reader" className="w-72 h-72 rounded-2xl overflow-hidden" />
            </div>

            <div className="text-center space-y-2">
              <p className="text-white font-semibold">
                Scannez un QR code
              </p>
              <p className="text-white/50 text-sm">
                Pointez la caméra vers le QR code pour commencer votre visite
              </p>
            </div>
          </>
        )}

      </div>

      {/* bottom nav */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 h-20 bg-black/80 backdrop-blur-md border-t border-white/10 rounded-t-3xl">
        <button
          onClick={() => navigate('/')}
          className="flex flex-col items-center gap-1 text-white/50 hover:text-white transition-colors active:scale-95"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[11px]">Accueil</span>
        </button>

        <button
          onClick={() => navigate('/carte')}
          className="flex flex-col items-center gap-1 text-white/50 hover:text-white transition-colors active:scale-95"
        >
          <span className="material-symbols-outlined">map</span>
          <span className="text-[11px]">Carte</span>
        </button>

        <button
          className="flex flex-col items-center gap-1 active:scale-95"
          style={{ color: '#8B0000' }}
        >
          <span className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}>
            qr_code_scanner
          </span>
          <span className="text-[11px] font-bold">Scanner</span>
        </button>

        <button
          onClick={() => navigate('/login')}
          className="hidden md:flex flex-col items-center gap-1 text-white/50 hover:text-white transition-colors active:scale-95"
        >
          <span className="material-symbols-outlined">admin_panel_settings</span>
          <span className="text-[11px]">Admin</span>
        </button>
      </nav>

    </div>
  )
}