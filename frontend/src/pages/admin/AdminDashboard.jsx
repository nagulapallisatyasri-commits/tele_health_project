import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Calendar,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Save,
  Upload,
  CheckCircle,
  Clock,
  UserCheck
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { logout, updateProfile, clearError, clearSuccessMessage } from '../../redux/authSlice'
import axios from 'axios'
import { message } from 'antd'

const ProfileSettings = () => {
  const { user, loading, error, successMessage } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    profilePhoto: null
  })
  const [profilePreview, setProfilePreview] = useState(null)

  useEffect(() => {
    if (successMessage) {
      message.success(successMessage)
      setTimeout(() => dispatch(clearSuccessMessage()), 5000)
    }
    if (error) {
      message.error(error)
      setTimeout(() => dispatch(clearError()), 5000)
    }
  }, [successMessage, error, dispatch])

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        mobileNumber: user.mobileNumber || '',
        profilePhoto: null
      })
      setProfilePreview(user.profilePhoto)
    }
  }, [user])

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData({ ...formData, profilePhoto: file })
      setProfilePreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    dispatch(updateProfile(formData))
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Profile & Settings</h1>
      <div className="bg-white rounded-xl shadow-lg p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center mb-8">
            <div className="w-32 h-32 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 flex items-center justify-center text-white text-4xl font-bold overflow-hidden">
              {profilePreview ? (
                <img src={profilePreview} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                user?.fullName?.charAt(0) || 'U'
              )}
            </div>
            <label className="mt-4 flex items-center gap-2 text-blue-600 font-medium cursor-pointer">
              <Upload className="w-5 h-5" />
              Change Photo
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              disabled
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
            <input
              type="text"
              value={formData.mobileNumber}
              onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  )
}

const AdminHome = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/dashboard/admin')
      if (res.data.success) {
        setStats(res.data.data)
      }
    } catch (err) {
      message.error('Failed to fetch dashboard stats')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const handleApprove = async (doctorId, isApproved) => {
    try {
      const res = await axios.put(`/api/doctors/${doctorId}/approve`, { isApproved })
      if (res.data.success) {
        message.success(`Doctor ${isApproved ? 'approved' : 'rejected'} successfully!`)
        fetchStats()
      }
    } catch (err) {
      message.error('Failed to update doctor status')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard Overview</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-blue-600">{stats?.totalDoctors}</span>
          </div>
          <p className="text-gray-600">Total Doctors</p>
          <p className="text-sm text-green-600">Approved: {stats?.approvedDoctors}</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-emerald-600">{stats?.totalPatients}</span>
          </div>
          <p className="text-gray-600">Total Patients</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-purple-600">{stats?.totalAppointments}</span>
          </div>
          <p className="text-gray-600">Total Appointments</p>
          <p className="text-sm text-yellow-600">Pending: {stats?.pendingAppointments}</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-yellow-600">{stats?.pendingDoctors}</span>
          </div>
          <p className="text-gray-600">Pending Approvals</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Appointments */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Appointments</h2>
          <div className="space-y-4">
            {stats?.recentAppointments?.length > 0 ? (
              stats.recentAppointments.map((appt) => (
                <div key={appt._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-800">{appt.patient?.user?.fullName} → {appt.doctor?.user?.fullName}</p>
                    <p className="text-sm text-gray-500">{new Date(appt.date).toLocaleDateString()} at {appt.timeSlot}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    appt.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    appt.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                    appt.status === 'completed' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {appt.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent appointments</p>
            )}
          </div>
        </div>

        {/* Pending Doctor Approvals */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Pending Doctor Approvals</h2>
          <div className="space-y-4">
            {stats?.pendingDoctorApprovals?.length > 0 ? (
              stats.pendingDoctorApprovals.map((doctor) => (
                <div key={doctor._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                      {doctor.user?.fullName?.charAt(0) || 'D'}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">Dr. {doctor.user?.fullName}</p>
                      <p className="text-xs text-gray-500">{doctor.specialization}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(doctor._id, true)}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg text-xs font-semibold hover:bg-green-600 transition"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleApprove(doctor._id, false)}
                      className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg text-xs font-semibold hover:bg-gray-400 transition"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No pending doctor approvals</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const DoctorsManagement = () => {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchDoctors = async () => {
    try {
      const res = await axios.get('/api/doctors?showAll=true')
      if (res.data.success) {
        setDoctors(res.data.data)
      }
    } catch (err) {
      message.error('Failed to fetch doctors')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (doctorId, isApproved) => {
    try {
      const res = await axios.put(`/api/doctors/${doctorId}/approve`, { isApproved })
      if (res.data.success) {
        message.success(`Doctor ${isApproved ? 'approved' : 'rejected'} successfully!`)
        fetchDoctors()
      }
    } catch (err) {
      message.error('Failed to update doctor status')
    }
  }

  useEffect(() => {
    fetchDoctors()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Doctors Management</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {doctors.map((doctor) => (
          <div key={doctor._id} className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 flex items-center justify-center text-white text-2xl font-bold">
                {doctor.user?.fullName?.charAt(0) || 'D'}
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">Dr. {doctor.user?.fullName}</h3>
                <p className="text-sm text-gray-500">{doctor.specialization}</p>
              </div>
            </div>
            <div className="text-sm text-gray-600 space-y-1 mb-4">
              <p><strong>License:</strong> {doctor.licenseNumber}</p>
              <p><strong>Experience:</strong> {doctor.experience} years</p>
              <p><strong>Status:</strong> {doctor.isApproved ? 
                <span className="text-green-600 font-medium">Approved</span> : 
                <span className="text-yellow-600 font-medium">Pending Approval</span>}
              </p>
            </div>
            {!doctor.isApproved && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleApprove(doctor._id, true)}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-emerald-600 text-white py-2 rounded-lg font-semibold text-sm"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleApprove(doctor._id, false)}
                  className="flex-1 border-2 border-gray-300 text-gray-700 py-2 rounded-lg font-semibold text-sm"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

const AdminDashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const dispatch = useDispatch()
  const location = useLocation()

  const handleLogout = () => {
    dispatch(logout())
  }

  const navItems = [
    { path: '', icon: LayoutDashboard, label: 'Dashboard' },
    { path: 'doctors', icon: Users, label: 'Doctors' },
    { path: 'patients', icon: UserPlus, label: 'Patients' },
    { path: 'appointments', icon: Calendar, label: 'Appointments' },
    { path: 'prescriptions', icon: FileText, label: 'Prescriptions' },
    { path: 'settings', icon: Settings, label: 'Profile & Settings' },
  ]

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed top-20 left-4 z-50 md:hidden bg-white p-2 rounded-lg shadow-lg"
      >
        {isSidebarOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform transition-transform duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6">
          <h2 className="text-2xl font-bold text-blue-600">Admin Panel</h2>
        </div>
        <nav className="mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === `/admin/${item.path}` || 
                           (item.path === '' && location.pathname === '/admin')
            return (
              <Link
                key={item.path}
                to={`/admin/${item.path}`}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition ${
                  isActive ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600' : ''
                }`}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </Link>
            )
          })}
          <button
            onClick={handleLogout}
            className="flex items-center px-6 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 transition w-full"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-0 ml-0 p-6 md:p-8">
        <div className="md:ml-0">
          <Routes>
            <Route
              path="/"
              element={
                <AdminHome />
              }
            />
            <Route path="doctors" element={<DoctorsManagement />} />
            <Route path="patients" element={<div className="text-2xl font-bold">Patients Management</div>} />
            <Route path="appointments" element={<div className="text-2xl font-bold">Appointments</div>} />
            <Route path="prescriptions" element={<div className="text-2xl font-bold">Prescriptions</div>} />
            <Route path="settings" element={<ProfileSettings />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard
