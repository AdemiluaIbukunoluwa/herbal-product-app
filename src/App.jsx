import './App.css'
import Navigation from './components/nav'
import { Routes, Route, Navigate } from 'react-router-dom'
import RequireAuth from './components/RequireAuth'
import Home from './pages/Home'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Profile from './pages/Profile'
import CartPage from './pages/CartPage'
import ProductPage from './pages/productInfoPage'
import ProductBuilder from './pages/ProductBuilder'
import AdminPortal from './pages/AdminPortal'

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
        </Route>
        <Route element={<RequireAuth adminOnly />}>
          <Route path="/admin" element={<AdminPortal />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
