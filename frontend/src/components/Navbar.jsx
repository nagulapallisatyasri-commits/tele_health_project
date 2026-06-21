import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../redux/authSlice'
import { Menu, X, User, HeartPulse, Bell } from 'lucide-react'
import { Popover, List, Spin } from 'antd'
import axios from 'axios'

const getProfilePhotoUrl = (photoPath) => {
  if (!photoPath) return null;
  if (photoPath.startsWith('blob:') || photoPath.startsWith('http://') || photoPath.startsWith('https://')) return photoPath;
  return photoPath.startsWith('/') ? photoPath : '/' + photoPath;
};

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState([])
  const [notifLoading, setNotifLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchNotifications = async () => {
    if (!isAuthenticated) return
    setNotifLoading(true)
    try {
      const res = await axios.get('/api/notifications')
      if (res.data.success) {
        setNotifications(res.data.data)
        setUnreadCount(res.data.data.filter(n => !n.isRead).length)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setNotifLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications()
      const handleNewNotification = () => {
        fetchNotifications()
      }
      window.addEventListener('new-notification', handleNewNotification)
      return () => {
        window.removeEventListener('new-notification', handleNewNotification)
      }
    }
  }, [isAuthenticated])

  const handleMarkAsRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`)
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (error) {
      console.error(error)
    }
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
  }

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin'
    if (user?.role === 'doctor') return '/doctor'
    if (user?.role === 'patient') return '/patient'
    return '/'
  }

  const notifContent = (
    <div className="w-80 max-h-96 overflow-y-auto">
      <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-100">
        <h4 className="font-bold text-gray-800">Notifications</h4>
        {unreadCount > 0 && <span className="text-xs text-blue-600 font-semibold">{unreadCount} unread</span>}
      </div>
      {notifLoading && notifications.length === 0 ? (
        <div className="text-center py-4"><Spin size="small" /></div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-6 text-gray-500 text-sm">No notifications yet</div>
      ) : (
        <List
          itemLayout="horizontal"
          dataSource={notifications}
          renderItem={(item) => (
            <div 
              className={`p-3 hover:bg-slate-50 transition-colors rounded-lg cursor-pointer my-1 border-none ${!item.isRead ? 'bg-blue-50/50' : ''}`}
              onClick={() => {
                if (!item.isRead) handleMarkAsRead(item._id)
                if (item.type === 'appointment') {
                  navigate(user?.role === 'doctor' ? '/doctor/appointments' : '/patient/appointments')
                }
              }}
            >
              <div className="flex justify-between items-start">
                <span className={`text-sm block ${!item.isRead ? 'font-bold text-slate-800' : 'text-slate-600'}`}>{item.title}</span>
                {!item.isRead && <span className="w-2 h-2 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />}
              </div>
              <div className="text-xs text-slate-500 space-y-1 mt-0.5">
                <p>{item.message}</p>
                <p className="text-[10px] text-slate-400">{new Date(item.createdAt).toLocaleTimeString()}</p>
              </div>
            </div>
          )}
        />
      )}
    </div>
  )

  return (
    <nav className="bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl flex items-center justify-center">
                <HeartPulse className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                TeleHealth
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
              Home
            </Link>
            <Link to="/doctors" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
              Doctors
            </Link>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-5">
                <Link
                  to={getDashboardLink()}
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                >
                  Dashboard
                </Link>

                <Popover content={notifContent} trigger="click" placement="bottomRight">
                  <button className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-slate-50 rounded-xl transition-all">
                    <Bell className="w-6 h-6" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center font-bold border-2 border-white animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </Popover>

                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-semibold overflow-hidden">
                    {user?.profilePhoto ? (
                      <img src={getProfilePhotoUrl(user.profilePhoto)} alt="" className="w-full h-full object-cover" />
                    ) : (
                      user?.fullName?.charAt(0) || 'U'
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-gray-600 hover:text-red-600 font-medium transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg shadow-blue-500/25"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isOpen ? <X className="h-6 w-6 text-gray-700" /> : <Menu className="h-6 w-6 text-gray-700" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-6 py-6 space-y-4">
            <Link
              to="/"
              className="block text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/doctors"
              className="block text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Doctors
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardLink()}
                  className="block text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout()
                    setIsOpen(false)
                  }}
                  className="block text-red-600 font-medium py-2 w-full text-left"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl font-semibold text-center mt-4"
                  onClick={() => setIsOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
