import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-sky-700 text-white shadow-sm'
      : 'text-slate-700 hover:bg-slate-100'
  }`

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="text-xl font-semibold tracking-tight text-sky-800">
              SkyDrop
            </span>
            <span className="hidden text-sm text-slate-500 sm:inline">
              Delivery console
            </span>
          </div>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/" className={linkClass} end>
              Dashboard
            </NavLink>
            <NavLink to="/deliveries" className={linkClass}>
              Deliveries
            </NavLink>
            <NavLink to="/deliveries/new" className={linkClass}>
              New delivery
            </NavLink>
            <NavLink to="/drones" className={linkClass}>
              Drones
            </NavLink>
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-[200px] truncate text-sm text-slate-600 sm:inline">
              {user?.name ? `${user.name} · ` : ''}
              {user?.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
