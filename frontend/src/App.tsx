import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './components/admin/AdminLayout'
import { RequireAuth } from './components/admin/RequireAuth'
import { Layout } from './components/layout/Layout'
import { About } from './pages/About'
import { AdminLogin } from './pages/AdminLogin'
import { AdminPassword } from './pages/AdminPassword'
import { AdminUsers } from './pages/AdminUsers'
import { AdminOrders } from './pages/AdminOrders'
import { ChooseProduct } from './pages/ChooseProduct'
import { Designer } from './pages/Designer'
import { Home } from './pages/Home'
import { Placeholder } from './pages/Placeholder'
import { useProducts } from './lib/useProducts'

export default function App() {
  useProducts()
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman publik — pakai Layout dengan navbar user */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="produk" element={<Navigate to="/desain" replace />} />
          <Route path="desain" element={<ChooseProduct />} />
          <Route path="desain/:type" element={<Designer />} />
          <Route path="tentang" element={<About />} />
          <Route path="*" element={<Placeholder title="Halaman tidak ditemukan" description="Periksa kembali alamat." />} />
        </Route>

        {/* Halaman admin — tanpa navbar user */}
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin" element={<RequireAuth />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminOrders />} />
            <Route path="sandi" element={<AdminPassword />} />
            <Route element={<RequireAuth role="owner" />}>
              <Route path="pengguna" element={<AdminUsers />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
