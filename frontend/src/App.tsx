import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import Home from './components/Home'
import Register from './components/Register'
import Login from './components/Login'
import ProtectedResource from './components/ProtectedResource'
import './App.css'

function App() {
  const [token, setToken] = useState<string | null>(null)

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home token={token} setToken={setToken} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login setToken={setToken} />} />
        <Route path="/protected" element={<ProtectedResource token={token} setToken={setToken} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
