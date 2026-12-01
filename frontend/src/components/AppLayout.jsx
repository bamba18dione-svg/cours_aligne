import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Search,
  Shield,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react'
import { http } from '../api/http'

const ROLE_LABELS = {
  learner: 'Apprenant',
  teacher: 'Formateur',
  admin: 'Administrateur',
}

const ROLE_NAV_ITEMS = {
  learner: [
    { label: 'Tableau de bord', to: '/tableau-de-bord', icon: LayoutDashboard },
    { label: 'Mes formations', to: '/mes-formations', icon: BookOpen },
    { label: 'Catalogue public', to: '/catalogue', icon: Compass },
  ],
  teacher: [
    { label: 'Tableau de bord', to: '/tableau-de-bord', icon: LayoutDashboard },
    { label: 'Mes formations', to: '/formateur/cours', icon: BookOpen },
    { label: 'Gérer les directs', to: '/formateur/directs', icon: Radio },
    { label: 'Catalogue public', to: '/catalogue', icon: Compass },
  ],
  admin: [
    { label: 'Tableau de bord', to: '/tableau-de-bord', icon: LayoutDashboard },
    { label: 'Utilisateurs', to: '/admin/utilisateurs', icon: Users },
    { label: 'Catalogue public', to: '/catalogue', icon: Compass },
  ],
}

export function AppLayout({ children }) {
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')

  const user = (() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })()

  const role = user?.role || 'learner'
  const navItems = ROLE_NAV_ITEMS[role] || ROLE_NAV_ITEMS.learner

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refresh_token')
    try {
      if (refreshToken) {
        await http.post('/auth/logout', { refresh_token: refreshToken })
      }
    } catch {
      // Nettoyage local même en cas d'erreur réseau
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      navigate('/', { replace: true })
    }
  }

  const handleGlobalSearch = (e) => {
    e.preventDefault()
    const q = globalSearch.trim()
    navigate(q ? `/catalogue?recherche=${encodeURIComponent(q)}` : '/catalogue')
  }

  const renderSidebarContent = (isCompact = false) => (
    <div className="flex h-full flex-col">
      {/* Logo + bouton réduire */}
      <div className="flex h-[72px] items-center justify-between border-b border-slate-200/80 px-4">
        <Link
          to="/tableau-de-bord"
          onClick={() => setMobileOpen(false)}
          className="flex min-w-0 items-center gap-2.5"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#5b4df6] to-[#7c3aed] text-white shadow-md shadow-indigo-500/25">
            <GraduationCap className="size-5" />
          </span>
          {!isCompact && (
            <div className="min-w-0">
              <span className="block truncate text-sm font-extrabold leading-tight tracking-tight text-slate-900">
                Cours-Alygne
              </span>
              <span className="block truncate text-[10px] font-semibold uppercase tracking-widest text-indigo-600">
                {ROLE_LABELS[role] || 'Espace membre'}
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Agrandir le menu' : 'Réduire le menu'}
          className="hidden size-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-indigo-300 hover:text-indigo-600 lg:grid"
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-500 lg:hidden"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Badge d'espace */}
      {!isCompact && (
        <div className="px-4 pt-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
            <Shield className="size-3" />
            Espace {ROLE_LABELS[role] || role}
          </div>
        </div>
      )}

      {/* Navigation principale spécifique au rôle */}
      <nav aria-label="Navigation principale" className="mt-4 flex-1 space-y-1.5 px-3">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              title={isCompact ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold transition ${
                  isCompact ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-[inset_4px_0_0_#5b4df6]'
                    : 'text-slate-600 hover:translate-x-0.5 hover:bg-slate-100/80 hover:text-slate-900'
                }`
              }
            >
              <Icon className="size-4 shrink-0" />
              {!isCompact && <span className="truncate">{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      {/* Navigation du compte (fixée en bas) */}
      <div className="mt-auto space-y-1 border-t border-slate-200/80 p-3">
        <NavLink
          to="/profil"
          onClick={() => setMobileOpen(false)}
          title={isCompact ? 'Mon profil' : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
              isCompact ? 'justify-center px-0' : ''
            } ${
              isActive
                ? 'bg-indigo-50 text-indigo-700 shadow-[inset_4px_0_0_#5b4df6]'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`
          }
        >
          <UserIcon className="size-4 shrink-0" />
          {!isCompact && <span>Mon profil</span>}
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          title={isCompact ? 'Se déconnecter' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50 ${
            isCompact ? 'justify-center px-0' : ''
          }`}
        >
          <LogOut className="size-4 shrink-0" />
          {!isCompact && <span>Se déconnecter</span>}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900">
      {/* SIDEBAR DESKTOP FIXE À GAUCHE */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-slate-200/80 bg-white shadow-[4px_0_24px_rgba(15,23,42,0.04)] transition-all duration-200 lg:block ${
          collapsed ? 'w-[84px]' : 'w-[252px]'
        }`}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {/* SIDEBAR MOBILE (DRAWER) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] bg-white shadow-2xl">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* CONTENU PRINCIPAL DÉCALÉ SELON LA LARGEUR DE LA SIDEBAR */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          collapsed ? 'lg:pl-[84px]' : 'lg:pl-[252px]'
        }`}
      >
        {/* TOPBAR STICKY (72px) : RECHERCHE GLOBALE + PROFILE CHIP */}
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
              className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
            >
              <Menu className="size-5" />
            </button>

            <form onSubmit={handleGlobalSearch} className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-3 size-4 text-slate-400" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Rechercher un cours..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              />
            </form>
          </div>

          {/* Profile Chip (cliquable vers /profil) */}
          {user && (
            <Link
              to="/profil"
              className="flex items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white px-2.5 py-1.5 shadow-2xs transition hover:border-indigo-300"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-900 text-xs font-extrabold text-white">
                {(user.name || 'U')[0]?.toUpperCase()}
              </span>
              <div className="hidden pr-1 text-left leading-tight sm:block">
                <p className="max-w-[130px] truncate text-xs font-extrabold text-slate-900">
                  {user.name}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  {ROLE_LABELS[role] || role}
                </p>
              </div>
            </Link>
          )}
        </header>

        {/* ZONE DE PAGE */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  )
}
