import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import campusImg from '../assets/campus.png'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth } from '../services/firebase'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [resetMsg, setResetMsg] = useState(null)
  const [resetLoading, setResetLoading] = useState(false)

  const { connecterAdmin } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const user = await connecterAdmin(email, password)
      if (user.role === 'admin') {
        navigate('/admin')
      } else {
        setError('Accès refusé. Vous n\'êtes pas administrateur')
      }
    } catch (err) {
      setError('Email ou mot de passe incorrect')
    } finally {
      setLoading(false)
    }
  }

  async function handleForgotPassword() {
    if (!email) return setResetMsg({ type: 'error', text: 'Entrez votre email d\'abord' })
    setResetLoading(true)
    try {
      await sendPasswordResetEmail(auth, email)
      setResetMsg({ type: 'success', text: 'Email de réinitialisation envoyé  Vérifiez votre boîte mail' })
    } catch {
      setResetMsg({ type: 'error', text: 'Email introuvable ' })
    }
    setResetLoading(false)
    setTimeout(() => setResetMsg(null), 5000)
  }

  return (
    <div className="relative bg-surface-container-low min-h-screen flex items-center justify-center p-4 md:p-0">

      <button
        type="button"
        onClick={() => navigate('/')}
        className="absolute top-5 left-5 z-50 flex items-center gap-2 px-2 py-1.5 rounded-xl bg-white shadow-sm border border-gray-100 text-sm font-medium hover:bg-gray-50"
        style={{ color: '#8B0000' }}
      >
        <span className="material-symbols-outlined">arrow_back</span>
        Retour à l'accueil
      </button>

      <div className="flex flex-col md:flex-row w-full max-w-6xl min-h-[870px] bg-white rounded-[32px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-surface-container-highest">

        {/* Left Side: Branding */}
        <div className="hidden md:flex md:w-1/2 relative p-8 flex-col justify-between overflow-hidden"
          style={{ backgroundColor: '#8B0000' }}>
          <div className="z-10">
            <div className="flex items-center space-x-2 mb-8">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
                <span className="material-symbols-outlined text-3xl"
                  style={{ color: '#8b0000', fontVariationSettings: "'FILL' 1" }}>
                  school
                </span>
              </div>
              <span className="text-white text-2xl font-semibold tracking-tight">
                Campus Tour
              </span>
            </div>
            <h1 className="text-white text-5xl font-bold leading-tight max-w-md">
              Gérez l'excellence académique en un clic.
            </h1>
            <p className="text-white/80 mt-6 max-w-sm text-lg leading-relaxed">
              Accédez à votre tableau de bord administrateur pour superviser
              les parcours, les étapes et l'engagement des étudiants.
            </p>
          </div>
          <div className="absolute bottom-0 right-0 w-full h-2/3 overflow-hidden opacity-20 pointer-events-none">
            <img src={campusImg} alt="Campus" className="absolute bottom-0 right-0 w-full h-auto object-cover" />
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full md:w-1/2 flex flex-col justify-center px-6 py-8 md:px-24">

          {/* Mobile Brand */}
          <div className="flex items-center space-x-2 mb-8 md:hidden">
            <span className="material-symbols-outlined text-3xl" style={{ color: '#8b0000' }}>school</span>
            <span className="text-2xl font-semibold" style={{ color: '#8b0000' }}>Campus Tour</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-on-surface mb-1">
              Connexion Administrateur
            </h2>
            <p className="text-secondary text-base">
              Veuillez entrer vos identifiants pour accéder à la gestion du campus.
            </p>
          </div>

          {/* Erreur login */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* Message reset */}
          {resetMsg && (
            <div className={`mb-4 p-4 rounded-xl text-sm border ${
              resetMsg.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-700'
                : 'bg-red-50 border-red-200 text-red-600'
            }`}>
              {resetMsg.text}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>

            {/* Email */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-on-surface ml-1" htmlFor="email">
                Email
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-secondary text-xl">mail</span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@campustour.fr"
                  required
                  className="w-full pl-12 pr-4 py-4 bg-surface-container-low border border-outline-variant/30 rounded-xl text-base text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-medium text-on-surface" htmlFor="password">
                  Mot de passe
                </label>
                {/* ← bouton mot de passe oublié */}
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetLoading}
                  className="text-xs font-semibold hover:underline disabled:opacity-50 transition-colors"
                  style={{ color: '#8b0000' }}
                >
                  {resetLoading ? 'Envoi...' : 'Mot de passe oublié ?'}
                </button>
              </div>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-secondary text-xl">lock</span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-12 pr-12 py-4 bg-surface-container-low border border-outline-variant/30 rounded-xl text-base text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-secondary hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center px-1">
              <input
                id="remember"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-5 h-5 rounded border-outline-variant cursor-pointer"
                style={{ accentColor: '#8b0000' }}
              />
              <label htmlFor="remember" className="ml-3 text-base text-on-surface-variant cursor-pointer">
                Rester connecté
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 text-white font-semibold text-lg rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
              style={{ backgroundColor: '#8b0000' }}
            >
              {loading ? (
                <span>Connexion en cours...</span>
              ) : (
                <>
                  <span>Se connecter</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </>
              )}
            </button>

          </form>

          {/* Footer */}
          <div className="mt-auto pt-8 flex flex-wrap justify-center gap-4 text-secondary text-xs">
            <a className="hover:text-on-surface transition-colors" href="#">
              Politique de confidentialité
            </a>
            <span className="text-outline-variant">•</span>
            <a className="hover:text-on-surface transition-colors" href="#">
              Conditions d'utilisation
            </a>
            <span className="text-outline-variant">•</span>
            <a className="hover:text-on-surface transition-colors" href="#">
              Support
            </a>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Login