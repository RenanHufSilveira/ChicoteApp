import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ManagerView from './pages/ManagerView'
import UserView from './pages/UserView'
import Home from './pages/Home'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gerente" element={<ManagerView />} />
        <Route path="/usuario" element={<UserView />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
