import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import useParcours from '../hooks/useParcours'
import api from '../services/api'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { user, deconnecter } = useAuth()
  const { parcours, loading, getAllParcours } = useParcours()

  async function handleDelete(id) {
    if (!confirm('Supprimer ce parcours ?')) return
    try {
      await api.delete(`/parcours/delete-post/${id}`)
      getAllParcours()
    } catch(err) {
      console.log(err.response?.data)
      alert('Erreur suppression')
    }
  }

  async function handleDeconnexion() {
    await deconnecter()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-background text-on-surface">

      {/* sidebar */}
      <aside className="hidden md:flex h-screen w-64 border-r border-gray-100 bg-white flex-col p-6 sticky top-0">
        <p className="font-black text-2xl mb-8" style={{ color: '#8B0000' }}>Campus Tour</p>

        <div className="flex items-center gap-3 mb-8 p-2">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white"
            style={{ backgroundColor: '#8B0000' }}>
            <span className="material-symbols-outlined">person</span>
          </div>
          <div>
            <p className="text-sm font-bold">{user?.nom || 'Admin'}</p>
            <p className="text-xs text-secondary">{user?.email}</p>
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          <button
            onClick={() => document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' })}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold"
            style={{ backgroundColor: '#FAF9F6', color: '#8B0000' }}
          >
            <span className="material-symbols-outlined">dashboard</span>
            <span className="text-sm">Tableau de bord</span>
          </button>

          <button
            onClick={() => document.getElementById('parcours')?.scrollIntoView({ behavior: 'smooth' })}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-gray-50 transition-all"
          >
            <span className="material-symbols-outlined">route</span>
            <span className="text-sm">Parcours</span>
          </button>
        </nav>

        <button
          onClick={handleDeconnexion}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-500 transition-all"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="text-sm">Déconnexion</span>
        </button>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">

        {/* header */}
        <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-40">
          <div className="flex items-center justify-between px-5 h-16 max-w-7xl mx-auto w-full">
            <h1 className="font-semibold text-lg" style={{ color: '#8B0000' }}>
              Tableau de bord
            </h1>
            <button
              onClick={handleDeconnexion}
              className="md:hidden flex items-center gap-2 text-sm text-gray-500 hover:text-red-500"
            >
              <span className="material-symbols-outlined">logout</span>
            </button>
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto w-full space-y-8">

          {/* stats */}
          <div id="stats" className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { icon: 'route', label: 'Parcours', value: parcours.length },
              { icon: 'location_on', label: 'Étapes', value: parcours.reduce((acc, p) => acc + (p.etapes?.length || 0), 0) },
              { icon: 'quiz', label: 'Quiz', value: parcours.filter(p => p.quiz).length },
            ].map(({ icon, label, value }) => (
              <div key={label} className={`bg-white rounded-2xl p-5 shadow-sm border border-gray-50 ${label === 'Quiz' ? 'col-span-2 md:col-span-1' : ''}`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: '#ffdad4' }}>
                    <span className="material-symbols-outlined"
                      style={{ color: '#8B0000', fontVariationSettings: "'FILL' 1" }}>
                      {icon}
                    </span>
                  </div>
                  <span className="text-sm text-secondary">{label}</span>
                </div>
                <p className="text-3xl font-bold">{loading ? '...' : value}</p>
              </div>
            ))}
          </div>

          {/* liste parcours */}
          <section id="parcours" className="bg-white rounded-2xl shadow-sm border border-gray-50 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-xl flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ color: '#8B0000' }}>route</span>
                Gestion des Parcours
              </h2>
              <button
                onClick={() => navigate('/admin/parcours/nouveau')}
                className="flex items-center gap-2 px-4 py-2 text-white rounded-xl text-sm font-medium hover:opacity-90"
                style={{ backgroundColor: '#8B0000' }}
              >
                <span className="material-symbols-outlined text-lg">add</span>
                Nouveau
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-4 rounded-full animate-spin"
                  style={{ borderColor: '#8B0000', borderTopColor: 'transparent' }} />
              </div>
            ) : parcours.length === 0 ? (
              <div className="text-center py-12 text-secondary">
                <span className="material-symbols-outlined text-5xl text-gray-300 block mb-3">route</span>
                Aucun parcours pour le moment
              </div>
            ) : (
              <div className="space-y-3">
                {parcours.map(p => (
                  <div key={p._id}
                    onClick={() => navigate(`/admin/parcours/${p._id}`)}
                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all cursor-pointer"
                  >
                    {/* image */}
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                      {p.image
                        ? <img src={p.image} alt={p.titre} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center">
                            <span className="material-symbols-outlined text-gray-300">map</span>
                          </div>
                      }
                    </div>

                    {/* infos */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{p.titre}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-secondary">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">schedule</span>
                          {p.duree}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">steps</span>
                          {p.etapes?.length || 0} étapes
                        </span>
                        <span>{p.quiz ? '✅ Quiz' : '❌ Pas de quiz'}</span>
                      </div>
                    </div>

                    {/* actions */}
                    <div className="flex items-center gap-2 flex-shrink-0"
                      onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => navigate(`/admin/parcours/${p._id}`)}
                        className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium text-white hover:opacity-90"
                        style={{ backgroundColor: '#8B0000' }}
                      >
                        <span className="material-symbols-outlined text-sm">edit</span>
                        <span className="hidden md:inline">Modifier</span>
                      </button>
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium text-red-500 bg-red-50 hover:bg-red-100 transition-all"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}