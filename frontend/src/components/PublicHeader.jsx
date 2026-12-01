import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, GraduationCap } from 'lucide-react'

export function PublicHeader() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const isCatalog = pathname === '/catalogue'

  const currentUser = (() => {
    const raw = localStorage.getItem('user')
    const token = localStorage.getItem('access_token')
    return raw && token ? JSON.parse(raw) : null
  })()

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#5b4df6] to-[#7c3aed] text-white shadow-md shadow-indigo-500/25">
            <GraduationCap className="size-5" />
          </span>
          <div>
            <span className="block text-sm font-extrabold leading-tight tracking-tight text-slate-900">
              Cours-Alygne
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Académie &amp; Directs
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-xs font-bold text-slate-600 md:flex">
          <Link
            to="/"
            className={`transition hover:text-indigo-600 ${isHome ? 'text-indigo-600' : ''}`}
          >
            Accueil
          </Link>
          {isHome ? (
            <>
              <a href="#formations" className="transition hover:text-indigo-600">
                Formations
              </a>
              <a href="#atouts" className="transition hover:text-indigo-600">
                Pédagogie &amp; Live
              </a>
              <a href="#espaces" className="transition hover:text-indigo-600">
                Nos espaces
              </a>
            </>
          ) : (
            <>
              <Link to="/#formations" className="transition hover:text-indigo-600">
                Formations
              </Link>
              <Link to="/#atouts" className="transition hover:text-indigo-600">
                Pédagogie &amp; Live
              </Link>
              <Link to="/#espaces" className="transition hover:text-indigo-600">
                Nos espaces
              </Link>
            </>
          )}
          <Link
            to="/catalogue"
            className={`transition hover:text-indigo-600 ${isCatalog ? 'text-indigo-600' : ''}`}
          >
            Catalogue complet
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {currentUser ? (
            <Link
              to="/tableau-de-bord"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110"
            >
              <span>Accéder à mon espace</span>
              <ArrowRight className="size-3.5" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110"
              >
                <span>Inscription gratuite</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
