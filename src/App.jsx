import './App.css'
import CheckoutForm, { CheckoutReturn } from './components/checkoutForm'
import Navigation from './components/nav'
import { Routes, Route, Navigate } from 'react-router-dom'
import RequireAuth from './components/RequireAuth'
import Home from './pages/Home'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Profile from './pages/Profile'
import CartPage from './pages/CartPage'
import ProductPage from './pages/ProductInfoPage'
import ProductBuilder from './pages/ProductBuilder'
import AdminPortal from './pages/Admin/AdminPortal'
import StockMgmt from './pages/Admin/StockMgmt'
import UserOrders from './pages/Admin/UserOrders'
import Orders from './pages/Orders'

function App() {
  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/" element={<Home />} />
        <Route path="*" element={<Navigate to="/" />} />
        <Route path="/product/:name" element={<ProductPage />} />

        <Route element={<RequireAuth />}>
        <Route path="/product-builder" element={<ProductBuilder />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/checkout" element={<CheckoutForm />} />
          <Route path="/return" element={<CheckoutReturn />} />
          <Route path="/orders" element={<Orders />} />
        </Route>
        <Route element={<RequireAuth adminOnly />}>
          <Route path="/admin" element={<Navigate to="/admin/portal" replace />} />
          <Route path="/admin/portal" element={<AdminPortal />}>
            <Route index element={<Navigate to="orders" replace />} />
            <Route path="orders" element={<UserOrders />} />
            <Route path="stock" element={<StockMgmt />} />
          </Route>
        </Route>
      </Routes>
    </>
  )
}

export default App
