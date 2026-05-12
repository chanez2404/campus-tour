import { useNavigate, useLocation } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 h-20 rounded-t-3xl border-t border-gray-100"
      style={{ backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)' }}>

      <button
        onClick={() => navigate('/')}
        className="flex flex-col items-center gap-1 transition-all active:scale-95"
        style={{ color: isActive('/') ? '#8B0000' : '#9ca3af' }}
      >
        <span className="material-symbols-outlined"
          style={{ fontVariationSettings: isActive('/') ? "'FILL' 1" : "'FILL' 0" }}>
          home
        </span>
        <span className="text-[11px] font-medium">Accueil</span>
      </button>

      <button
        onClick={() => navigate('/carte')}
        className="flex flex-col items-center gap-1 transition-all active:scale-95"
        style={{ color: isActive('/carte') ? '#8B0000' : '#9ca3af' }}
      >
        <span className="material-symbols-outlined"
          style={{ fontVariationSettings: isActive('/carte') ? "'FILL' 1" : "'FILL' 0" }}>
          map
        </span>
        <span className="text-[11px] font-medium">Carte</span>
      </button>

      <button
        onClick={() => navigate('/scanner')}
        className="flex flex-col items-center gap-1 transition-all active:scale-95"
        style={{ color: isActive('/scanner') ? '#8B0000' : '#9ca3af' }}
      >
        <span className="material-symbols-outlined"
          style={{ fontVariationSettings: isActive('/scanner') ? "'FILL' 1" : "'FILL' 0" }}>
          qr_code_scanner
        </span>
        <span className="text-[11px] font-medium">Scanner</span>
      </button>

      <button
        onClick={() => navigate('/admin')}
        className="hidden md:flex flex-col items-center gap-1 transition-all active:scale-95"
        style={{ color: isActive('/admin') ? '#8B0000' : '#9ca3af' }}
      >
        <span className="material-symbols-outlined"
          style={{ fontVariationSettings: isActive('/admin') ? "'FILL' 1" : "'FILL' 0" }}>
          admin_panel_settings
        </span>
        <span className="text-[11px] font-medium">Admin</span>
      </button>

    </nav>
  )
}