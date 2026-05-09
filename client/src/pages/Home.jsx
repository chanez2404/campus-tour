import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useParcours from '../hooks/useParcours'
import { useAuth } from '../context/AuthContext'

const Home = () => {
  const { parcours, loading, error } = useParcours()
  const [recherche, setRecherche] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()

  const parcoursFiltres = parcours.filter(p =>
    p.titre.toLowerCase().includes(recherche.toLowerCase())
  )

  return (
    <div className="bg-background text-on-background min-h-screen pb-24">

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-5 h-16 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <span
              className="material-symbols-outlined text-2xl"
              style={{ color: '#8B0000', fontVariationSettings: "'FILL' 1" }}
            >
              school
            </span>
            <h1 className="font-semibold text-lg" style={{ color: '#8B0000' }}>
              Campus Tour
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 pt-6 space-y-8">

        {/* Hero */}
        <section className="space-y-4">
          <div>
            <h2 className="text-3xl font-bold text-on-background">
              Explorez le Savoir
            </h2>
            <p className="text-secondary mt-1">
              Découvrez les secrets de notre campus à travers nos parcours thématiques.
            </p>
          </div>

          {/* Recherche */}
          <div className="relative">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-gray-400">search</span>
            </div>
            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un parcours..."
              className="w-full h-14 pl-12 pr-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:border-transparent outline-none transition-all shadow-sm"
              style={{ focusRingColor: '#8B0000' }}
            />
          </div>
        </section>

        {/* Liste des parcours */}
        <section>
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div
                className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
                style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }}
              />
            </div>
          )}

          {error && (
            <div className="text-center py-20 text-red-500">
              Erreur de chargement des parcours ❌
            </div>
          )}

          {!loading && !error && parcoursFiltres.length === 0 && (
            <div className="text-center py-20 text-secondary">
              Aucun parcours trouvé 😕
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {parcoursFiltres.map((parcours) => (
              <article
                key={parcours._id}
                className="bg-white rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-50 flex flex-col group transition-all hover:shadow-md"
              >
                {/* Image */}
                <div className="relative h-56 overflow-hidden bg-gray-100">
                  {parcours.image ? (
                    <img
                      src={parcours.image}
                      alt={parcours.titre}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-6xl text-gray-300">
                        map
                      </span>
                    </div>
                  )}
                </div>

                {/* Contenu */}
                <div className="p-6 flex-grow flex flex-col">
                  <h3 className="font-semibold text-xl text-on-background mb-2">
                    {parcours.titre}
                  </h3>

                  <p className="text-secondary text-base mb-4 line-clamp-2">
                    {parcours.description}
                  </p>

                  {/* Infos */}
                  <div className="flex items-center gap-4 mb-4 text-secondary">
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-lg">schedule</span>
                      <span className="text-sm font-medium">{parcours.duree}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-lg">steps</span>
                      <span className="text-sm font-medium">
                        {parcours.etapes?.length || 0} étapes
                      </span>
                    </div>
                  </div>

                  {/* Bouton */}
                  <button
                    onClick={() => navigate(`/parcours/${parcours._id}`)}
                    className="mt-auto w-full py-4 text-white rounded-2xl font-medium text-sm hover:opacity-90 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                    style={{ backgroundColor: '#8B0000' }}
                  >
                    Commencer le parcours
                    <span
                      className="material-symbols-outlined text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      play_arrow
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 h-20 bg-white/90 backdrop-blur-md border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] rounded-t-3xl">

        {/* Accueil */}
        <button
          onClick={() => navigate('/')}
          className="flex flex-col items-center justify-center transition-transform active:scale-95"
          style={{ color: '#8B0000' }}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            home
          </span>
          <span className="text-[11px] font-medium">Accueil</span>
        </button>

        {/* Carte */}
        <button
          onClick={() => navigate('/carte')}
          className="flex flex-col items-center justify-center text-gray-400 hover:text-[#8B0000] transition-all active:scale-95"
        >
          <span className="material-symbols-outlined">map</span>
          <span className="text-[11px] font-medium">Carte</span>
        </button>

        {/* Scanner QR */}
        <button
          onClick={() => navigate('/scanner')}
          className="flex flex-col items-center justify-center text-gray-400 hover:text-[#8B0000] transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-2xl">qr_code_scanner</span>
          <span className="text-[11px] font-medium">Scanner</span>
        </button>

        {/* Profil - UNIQUEMENT SUR MOBILE */}
        <button
          onClick={() => navigate('/login')}
          className="flex flex-col items-center justify-center text-gray-400 hover:text-[#8B0000] transition-all active:scale-95 md:hidden"
        >
          <span className="material-symbols-outlined">person</span>
          <span className="text-[11px] font-medium">Profil</span>
        </button>

        {/* Dashboard Admin - UNIQUEMENT SUR PC ET SI CONNECTÉ */}
        {user && (
          <button
  onClick={() => navigate('/admin')}
  className="hidden md:flex flex-col items-center justify-center text-gray-400 hover:text-[#8B0000] transition-all active:scale-95"
>
  <span className="material-symbols-outlined">dashboard</span>
  <span className="text-[11px] font-medium">Admin</span>
</button>
        )}

      </nav>
    </div>
  )
}

export default Home