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
  UserCheck,
  Search,
  Plus,
  Award,
  Mail,
  Phone,
  Activity,
  DollarSign,
  XCircle
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { logout, updateProfile, clearError, clearSuccessMessage } from '../../redux/authSlice'
import axios from 'axios'
import { message } from 'antd'
import { motion, AnimatePresence } from 'framer-motion'

const getProfilePhotoUrl = (photoPath) => {
  if (!photoPath) return null;
  if (photoPath.startsWith('blob:') || photoPath.startsWith('http://') || photoPath.startsWith('https://')) return photoPath;
  return photoPath.startsWith('/') ? photoPath : '/' + photoPath;
};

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
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold overflow-hidden">
                      {doctor.user?.profilePhoto ? (
                        <img src={getProfilePhotoUrl(doctor.user.profilePhoto)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        doctor.user?.fullName?.charAt(0) || 'D'
                      )}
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
  const [search, setSearch] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalLoading, setModalLoading] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    mobileNumber: '',
    specialization: '',
    experience: '',
    qualification: '',
    licenseNumber: '',
    consultationFee: '',
    workingDays: 'Mon-Fri',
    workingHours: '9AM-6PM',
    bio: '',
    profilePhoto: null,
    isApproved: true
  })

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
        message.success(`Doctor status updated successfully!`)
        fetchDoctors()
      }
    } catch (err) {
      message.error('Failed to update doctor status')
    }
  }

  useEffect(() => {
    fetchDoctors()
  }, [])

  const handleFormChange = (e) => {
    if (e.target.name === 'profilePhoto') {
      setFormData({ ...formData, profilePhoto: e.target.files[0] })
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value })
    }
  }

  const handleAddDoctorSubmit = async (e) => {
    e.preventDefault()
    setModalLoading(true)
    try {
      const submitData = new FormData()
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined) {
          submitData.append(key, formData[key])
        }
      })
      const res = await axios.post('/api/doctors', submitData)
      if (res.data.success) {
        message.success('Doctor registered successfully!')
        setIsModalOpen(false)
        setFormData({
          fullName: '',
          email: '',
          password: '',
          mobileNumber: '',
          specialization: '',
          experience: '',
          qualification: '',
          licenseNumber: '',
          consultationFee: '',
          workingDays: 'Mon-Fri',
          workingHours: '9AM-6PM',
          bio: '',
          profilePhoto: null,
          isApproved: true
        })
        fetchDoctors()
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to add doctor')
    } finally {
      setModalLoading(false)
    }
  }

  const filteredDoctors = doctors.filter(doctor => {
    const nameMatch = (doctor.user?.fullName || '').toLowerCase().includes(search.toLowerCase()) || 
                      (doctor.specialization || '').toLowerCase().includes(search.toLowerCase()) ||
                      (doctor.licenseNumber || '').toLowerCase().includes(search.toLowerCase())
    const specMatch = specialization ? doctor.specialization === specialization : true
    return nameMatch && specMatch
  })

  const specializations = [...new Set(doctors.map(d => d.specialization))].filter(Boolean)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Doctors Management</h1>
          <p className="text-gray-500 mt-1">Manage registration approvals, suspend accounts, and register new doctors</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white px-5 py-3 rounded-xl font-semibold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Add Doctor
        </button>
      </div>

      {/* Filter Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search doctors by name, license, specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-gray-800 text-sm"
          />
        </div>
        <select
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 bg-white text-sm"
        >
          <option value="">All Specializations</option>
          {specializations.map(spec => (
            <option key={spec} value={spec}>{spec}</option>
          ))}
        </select>
      </div>

      {/* Doctors Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredDoctors.map((doctor) => (
          <div key={doctor._id} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden flex flex-col justify-between hover:shadow-xl transition-all duration-300">
            <div>
              {/* Doctor Card Top Banner */}
              <div className="bg-gradient-to-br from-blue-50 to-emerald-50/50 p-5 border-b border-gray-100 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 flex items-center justify-center text-white text-2xl font-bold overflow-hidden shadow-md flex-shrink-0">
                  {doctor.user?.profilePhoto ? (
                    <img src={getProfilePhotoUrl(doctor.user.profilePhoto)} alt="" className="w-full h-full object-cover" />
                  ) : (
                    doctor.user?.fullName?.charAt(0) || 'D'
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-800">Dr. {doctor.user?.fullName}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">{doctor.specialization}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      doctor.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {doctor.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Doctor Details Body */}
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
                  <div className="space-y-1">
                    <span className="text-gray-400 block uppercase tracking-wider">Qualification</span>
                    <span className="font-bold text-gray-800 text-sm flex items-center gap-1">
                      <Award className="w-4 h-4 text-blue-500" />
                      {doctor.qualification}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-gray-400 block uppercase tracking-wider">Experience</span>
                    <span className="font-bold text-gray-800 text-sm flex items-center gap-1">
                      <Activity className="w-4 h-4 text-emerald-500" />
                      {doctor.experience} years
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-gray-400 block uppercase tracking-wider">Consultation Fee</span>
                    <span className="font-bold text-gray-800 text-sm flex items-center gap-0.5">
                      <DollarSign className="w-4 h-4 text-purple-500" />
                      ${doctor.consultationFee}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-gray-400 block uppercase tracking-wider">License Number</span>
                    <span className="font-semibold text-gray-800 text-sm">{doctor.licenseNumber}</span>
                  </div>
                </div>

                <div className="border-t border-gray-50 pt-4 space-y-2 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span><strong>Hours:</strong> {doctor.workingHours} ({doctor.workingDays})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <a href={`mailto:${doctor.user?.email}`} className="hover:text-blue-600 font-medium">{doctor.user?.email}</a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <a href={`tel:${doctor.user?.mobileNumber}`} className="hover:text-blue-600 font-medium">{doctor.user?.mobileNumber}</a>
                  </div>
                </div>

                {doctor.bio && (
                  <div className="border-t border-gray-50 pt-4">
                    <span className="text-gray-400 text-xs block uppercase tracking-wider mb-1">Biography</span>
                    <p className="text-xs text-gray-600 italic line-clamp-3 leading-relaxed">{doctor.bio}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Doctor Actions */}
            <div className="p-5 pt-0 border-t border-gray-50/50 mt-auto flex gap-3">
              {doctor.isApproved ? (
                <button
                  onClick={() => handleApprove(doctor._id, false)}
                  className="w-full border-2 border-red-200 text-red-600 hover:bg-red-50 py-2.5 rounded-xl font-semibold text-sm transition-all"
                >
                  Revoke Approval
                </button>
              ) : (
                <>
                  <button
                    onClick={() => handleApprove(doctor._id, true)}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white py-2.5 rounded-xl font-semibold text-sm shadow-md shadow-blue-500/10 transition-all active:scale-95"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleApprove(doctor._id, false)}
                    className="flex-1 border-2 border-gray-300 text-gray-600 hover:bg-gray-50 py-2.5 rounded-xl font-semibold text-sm transition-all"
                  >
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* No results empty state */}
      {filteredDoctors.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-700">No doctors match your query</h3>
          <p className="text-gray-500 mt-1">Try adjusting your filters or search terms.</p>
        </div>
      )}

      {/* Add Doctor Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl relative z-10 w-full max-w-2xl my-8 overflow-hidden border border-slate-100"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-blue-600 to-emerald-600 p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold">Add Doctor Profile</h3>
                  <p className="text-blue-100 text-sm mt-0.5">Register a verified medical professional profile</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleAddDoctorSubmit} className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
                <h4 className="font-bold text-gray-700 text-sm border-b pb-2">Account Details</h4>
                <div className="grid md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleFormChange}
                      placeholder="Dr. Sarah Mitchell"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleFormChange}
                      placeholder="sarah.m@telehealth.com"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Password *</label>
                    <input
                      type="password"
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleFormChange}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Mobile Number *</label>
                    <input
                      type="tel"
                      name="mobileNumber"
                      required
                      value={formData.mobileNumber}
                      onChange={handleFormChange}
                      placeholder="9876543210"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                </div>

                <h4 className="font-bold text-gray-700 text-sm border-b pb-2 pt-2">Professional Details</h4>
                <div className="grid md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Specialization *</label>
                    <input
                      type="text"
                      name="specialization"
                      required
                      value={formData.specialization}
                      onChange={handleFormChange}
                      placeholder="Cardiology, Neurology, Pediatrics..."
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Years of Experience *</label>
                    <input
                      type="number"
                      name="experience"
                      required
                      value={formData.experience}
                      onChange={handleFormChange}
                      placeholder="10"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Qualification *</label>
                    <input
                      type="text"
                      name="qualification"
                      required
                      value={formData.qualification}
                      onChange={handleFormChange}
                      placeholder="MD, MBBS, FRCP"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">License Number *</label>
                    <input
                      type="text"
                      name="licenseNumber"
                      required
                      value={formData.licenseNumber}
                      onChange={handleFormChange}
                      placeholder="CAR-001"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Consultation Fee ($) *</label>
                    <input
                      type="number"
                      name="consultationFee"
                      required
                      value={formData.consultationFee}
                      onChange={handleFormChange}
                      placeholder="150"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Working Days *</label>
                    <input
                      type="text"
                      name="workingDays"
                      required
                      value={formData.workingDays}
                      onChange={handleFormChange}
                      placeholder="Mon-Fri"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Working Hours *</label>
                    <input
                      type="text"
                      name="workingHours"
                      required
                      value={formData.workingHours}
                      onChange={handleFormChange}
                      placeholder="9AM-6PM"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Approved Immediately?</label>
                    <select
                      name="isApproved"
                      value={formData.isApproved}
                      onChange={(e) => setFormData({ ...formData, isApproved: e.target.value === 'true' })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 bg-white text-sm"
                    >
                      <option value="true">Yes, Approve & Publish</option>
                      <option value="false">No, Keep Pending Approval</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-gray-700">Biography / Short Description *</label>
                  <textarea
                    name="bio"
                    required
                    rows={3}
                    value={formData.bio}
                    onChange={handleFormChange}
                    placeholder="Provide a summary of medical specialties and professional biography..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-all text-gray-800 resize-none text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-gray-700 font-medium">Profile Photo</label>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-blue-500 transition-all bg-slate-50/50">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <input
                      type="file"
                      name="profilePhoto"
                      accept="image/*"
                      onChange={handleFormChange}
                      className="hidden"
                      id="modal-profile-photo"
                    />
                    <label
                      htmlFor="modal-profile-photo"
                      className="cursor-pointer text-blue-600 hover:text-blue-700 font-semibold text-sm"
                    >
                      {formData.profilePhoto ? formData.profilePhoto.name : 'Select profile photo'}
                    </label>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {modalLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Registering Doctor...
                    </>
                  ) : (
                    'Add Doctor Profile'
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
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
