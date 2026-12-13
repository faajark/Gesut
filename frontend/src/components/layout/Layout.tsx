import { NavLink, Outlet } from 'react-router-dom'

const YEAR = new Date().getFullYear()

const links = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/desain', label: 'Mulai Desain' },
  { to: '/tentang', label: 'Tentang Kami' },
]

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <NavLink to="/" className="flex items-center">
            <img src="/logo.png" alt="Logo" className="h-16 w-auto object-contain"/>
            {/* <span className="ml-2 text-lg font-semibold text-gray-800">Kota Metro</span> */}
          </NavLink>
          <ul className="flex flex-wrap gap-1 text-sm">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-1.5 ${isActive ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100'}`
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-gray-200 bg-white py-4 text-center text-sm text-gray-500">
        &copy; {YEAR} Gesut2 | Screen printing &middot;{' '}
        
      </footer>
    </div>
  )
}
