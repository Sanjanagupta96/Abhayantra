import React from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'
import MainLayout from './components/MainLayout.jsx'
import HomeScreen from './components/HomeScreen.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import RegisterScreen from './components/RegisterScreen.jsx'
import VerifyAccountScreen from './components/VerifyAccountScreen.jsx'
import DashboardScreen from './components/DashboardScreen.jsx'
import ContactsScreen from './components/ContactsScreen.jsx'
import SafetyTipsScreen from './components/SafetyTipsScreen.jsx'
import ProfileScreen from './components/ProfileScreen.jsx'
import AboutScreen from './components/AboutScreen.jsx'
import AdminPanelScreen from './components/AdminPanelScreen.jsx'
export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-slate-950 to-fuchsia-800 px-4 py-6">
        <MainLayout>
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomeScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/register" element={<RegisterScreen />} />
            <Route path="/verify" element={<VerifyAccountScreen />} />
            <Route path="/dashboard" element={<DashboardScreen />} />
            <Route path="/contacts" element={<ContactsScreen />} />
            <Route path="/tips" element={<SafetyTipsScreen />} />
            <Route path="/about" element={<AboutScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
            <Route path="/admin" element={<AdminPanelScreen />} />
          </Routes>
        </MainLayout>
      </div>
    </BrowserRouter>
  )
}

