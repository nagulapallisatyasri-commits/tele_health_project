import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Routes, Route, Navigate } from 'react-router-dom'
import { loadUser } from './redux/authSlice'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Doctors from './pages/Doctors'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/admin/AdminDashboard'
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import PatientDashboard from './pages/patient/PatientDashboard'
import VideoConsultation from './pages/VideoConsultation'
import { io } from 'socket.io-client'
import { notification } from 'antd'

function App() {
  const dispatch = useDispatch()
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      dispatch(loadUser())
    }
  }, [dispatch])

  useEffect(() => {
    if (isAuthenticated && user) {
      const socket = io('http://localhost:5001', {
        transports: ['websocket', 'polling']
      })

      socket.on('connect', () => {
        console.log('Connected to socket server')
        socket.emit('join-user', user.id || user._id)
      })

      socket.on('notification', (data) => {
        console.log('Received notification:', data)
        notification.open({
          message: data.title,
          description: data.message,
          placement: 'topRight',
          duration: 6,
          style: {
            borderRadius: '16px',
            border: '1px solid #f0f0f0',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          }
        })
        if (data.title === 'Account Approved' || data.title === 'Account Rejected') {
          dispatch(loadUser())
        }
        window.dispatchEvent(new CustomEvent('new-notification'))
      })

      return () => {
        socket.disconnect()
      }
    }
  }, [isAuthenticated, user])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <Register />} />
        
        <Route 
          path="/admin/*" 
          element={isAuthenticated && user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} 
        />
        
        <Route 
          path="/doctor/*" 
          element={isAuthenticated && user?.role === 'doctor' ? <DoctorDashboard /> : <Navigate to="/login" />} 
        />
        
        <Route 
          path="/patient/*" 
          element={isAuthenticated && user?.role === 'patient' ? <PatientDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/video-consultation/:roomId" 
          element={isAuthenticated ? <VideoConsultation /> : <Navigate to="/login" />} 
        />
      </Routes>
    </div>
  )
}

export default App
