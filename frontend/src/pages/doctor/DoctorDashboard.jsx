import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  Users,
  Video,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Clock,
  Save,
  Upload,
  CheckCircle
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
    profilePhoto: null,
    specialization: '',
    experience: '',
    qualification: '',
    licenseNumber: '',
    consultationFee: 0,
    bio: '',
    workingDays: '',
    workingHours: ''
  })
  const [profilePreview, setProfilePreview] = useState(null)

  const getProfilePhotoUrl = (photoPath) => {
    if (!photoPath) return null;
    if (photoPath.startsWith('blob:') || photoPath.startsWith('http://') || photoPath.startsWith('https://')) return photoPath;
    return photoPath.startsWith('/') ? photoPath : '/' + photoPath;
  };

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
        profilePhoto: null,
        specialization: user.doctor?.specialization || '',
        experience: user.doctor?.experience || '',
        qualification: user.doctor?.qualification || '',
        licenseNumber: user.doctor?.licenseNumber || '',
        consultationFee: user.doctor?.consultationFee || 0,
        bio: user.doctor?.bio || '',
        workingDays: user.doctor?.workingDays || 'Mon-Fri',
        workingHours: user.doctor?.workingHours || '9AM-6PM'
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
                <img src={getProfilePhotoUrl(profilePreview)} alt="Profile" className="w-full h-full object-cover" />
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
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value})}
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
              onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value})}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Specialization / Category</label>
              <input
                type="text"
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Years of Experience</label>
              <input
                type="number"
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Qualification</label>
              <input
                type="text"
                value={formData.qualification}
                onChange={(e) => setFormData({ ...formData, qualification: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
              <input
                type="text"
                value={formData.licenseNumber}
                onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Consultation Fee ($)</label>
              <input
                type="number"
                value={formData.consultationFee}
                onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Working Days</label>
              <input
                type="text"
                value={formData.workingDays}
                onChange={(e) => setFormData({ ...formData, workingDays: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Working Hours</label>
              <input
                type="text"
                value={formData.workingHours}
                onChange={(e) => setFormData({ ...formData, workingHours: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Short Description / Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value})}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 resize-none"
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

const DoctorHome = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/dashboard/doctor')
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
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-blue-600">{stats?.totalAppointments}</span>
          </div>
          <p className="text-gray-600">Total Appointments</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-yellow-600">{stats?.pendingAppointments}</span>
          </div>
          <p className="text-gray-600">Pending Requests</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-emerald-600">{stats?.approvedAppointments}</span>
          </div>
          <p className="text-gray-600">Approved</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-purple-600">{stats?.completedAppointments}</span>
          </div>
          <p className="text-gray-600">Completed</p>
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Appointments</h2>
        <div className="space-y-4">
          {stats?.recentAppointments?.length > 0 ? (
            stats.recentAppointments.map((appt) => (
              <div key={appt._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                    {appt.patient?.user?.fullName?.charAt(0) || 'P'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{appt.patient?.user?.fullName}</p>
                    <p className="text-xs text-gray-500">{new Date(appt.date).toLocaleDateString()} at {appt.timeSlot}</p>
                  </div>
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
    </div>
  )
}

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchAppointments = async () => {
    try {
      const res = await axios.get('/api/appointments/my')
      if (res.data.success) {
        setAppointments(res.data.data)
      }
    } catch (error) {
      console.error(error)
      message.error('Failed to fetch appointments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await axios.put(`/api/appointments/${id}`, { status })
      if (res.data.success) {
        message.success(`Appointment ${status} successfully`)
        fetchAppointments()
      }
    } catch (error) {
      console.error(error)
      message.error(error.response?.data?.message || 'Failed to update appointment status')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'approved': return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'completed': return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'cancelled': return 'bg-red-50 text-red-700 border-red-200'
      case 'rejected': return 'bg-gray-50 text-gray-700 border-gray-200'
      default: return 'bg-slate-50 text-slate-700 border-slate-200'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Appointments</h1>
      </div>

      {appointments.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-700">No appointments found</h3>
          <p className="text-gray-500 mt-1">When patients book appointments, they will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {appointments.map((appt) => (
            <div key={appt._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 font-bold text-lg">
                      {appt.patient?.user?.fullName?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-lg">{appt.patient?.user?.fullName}</h4>
                      <p className="text-xs text-gray-500">
                        {appt.patient?.gender ? appt.patient.gender.charAt(0).toUpperCase() + appt.patient.gender.slice(1) : ''}
                        {appt.patient?.dateOfBirth ? `, DOB: ${new Date(appt.patient.dateOfBirth).toLocaleDateString()}` : ''}
                        {appt.patient?.bloodGroup ? `, Blood: ${appt.patient.bloodGroup}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(appt.status)}`}>
                    {appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}
                  </span>
                </div>

                <div className="space-y-2.5 my-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4.5 h-4.5 text-gray-400" />
                    <span>{new Date(appt.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4.5 h-4.5 text-gray-400" />
                    <span>{appt.timeSlot}</span>
                  </div>
                  {appt.symptoms && (
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 mt-2 text-xs">
                      <strong className="text-slate-700 block mb-0.5">Symptoms:</strong>
                      <p className="text-slate-600 line-clamp-2">{appt.symptoms}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-50 pt-4 flex gap-3 items-center mt-4">
                {appt.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleUpdateStatus(appt._id, 'approved')}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-2.5 rounded-xl font-bold transition-all shadow-md shadow-blue-500/20"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(appt._id, 'rejected')}
                      className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 py-2.5 rounded-xl font-semibold transition-all"
                    >
                      Reject
                    </button>
                  </>
                )}
                {appt.status === 'approved' && appt.isVideoConsultation && appt.meetingLink && (
                  <Link
                    to={`/video-consultation/${appt.meetingLink}`}
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20 text-center text-sm"
                  >
                    <Video className="w-4.5 h-4.5" />
                    Start Video Call
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const DoctorDashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const dispatch = useDispatch()
  const location = useLocation()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = () => {
    dispatch(logout())
  }

  const navItems = [
    { path: '', icon: LayoutDashboard, label: 'Dashboard' },
    { path: 'appointments', icon: Calendar, label: 'Appointments' },
    { path: 'patients', icon: Users, label: 'Patients' },
    { path: 'video-consultation', icon: Video, label: 'Video Consultation' },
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
          <h2 className="text-2xl font-bold text-blue-600">Doctor Panel</h2>
        </div>
        <nav className="mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === `/doctor/${item.path}` || 
                           (item.path === '' && location.pathname === '/doctor')
            return (
              <Link
                key={item.path}
                to={`/doctor/${item.path}`}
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
          {user?.doctor && !user.doctor.isApproved && (
            <div className="mb-8 p-5 bg-amber-50/80 border-l-4 border-amber-500 rounded-2xl shadow-sm backdrop-blur-md flex items-start gap-4 transition-all">
              <div className="p-2 bg-amber-100 rounded-xl text-amber-600">
                <Clock className="w-6 h-6 animate-pulse" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-amber-900 text-lg">Account Pending Administrative Approval</h4>
                <p className="text-amber-700 text-sm mt-1 leading-relaxed">
                  Your registration is currently under review by our medical directors. During this time, patients will not be able to find you or book appointments with you. You will receive an immediate notification as soon as your account is approved.
                </p>
              </div>
            </div>
          )}
          <Routes>
            <Route path="/" element={<DoctorHome />} />
            <Route path="appointments" element={<DoctorAppointments />} />
            <Route path="patients" element={<div className="text-2xl font-bold">Patients</div>} />
            <Route path="video-consultation" element={<div className="text-2xl font-bold">Video Consultation</div>} />
            <Route path="prescriptions" element={<div className="text-2xl font-bold">Prescriptions</div>} />
            <Route path="settings" element={<ProfileSettings />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default DoctorDashboard