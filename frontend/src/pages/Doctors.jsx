import { useState, useEffect } from 'react'
import axios from 'axios'
import { Search, Star, Stethoscope, Calendar, Clock, Video, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { message } from 'antd'

const getProfilePhotoUrl = (photoPath) => {
  if (!photoPath) return null;
  if (photoPath.startsWith('blob:') || photoPath.startsWith('http://') || photoPath.startsWith('https://')) return photoPath;
  return photoPath.startsWith('/') ? photoPath : '/' + photoPath;
};

const sampleDoctors = [
  {
    _id: '1',
    user: {
      fullName: 'Sarah Mitchell',
      email: 'sarah@example.com'
    },
    specialization: 'Cardiology',
    qualification: 'MD, FRCP',
    experience: 12,
    rating: 4.9,
    totalReviews: 324,
    consultationFee: 150,
    bio: 'Specializes in interventional cardiology and preventive heart care.'
  },
  {
    _id: '2',
    user: {
      fullName: 'James Chen',
      email: 'james@example.com'
    },
    specialization: 'Neurology',
    qualification: 'MD, PhD',
    experience: 15,
    rating: 4.8,
    totalReviews: 256,
    consultationFee: 180,
    bio: 'Expert in treating neurological disorders with a patient-first approach.'
  },
  {
    _id: '3',
    user: {
      fullName: 'Emily Watson',
      email: 'emily@example.com'
    },
    specialization: 'Pediatrics',
    qualification: 'MD, FAAP',
    experience: 10,
    rating: 4.9,
    totalReviews: 412,
    consultationFee: 120,
    bio: 'Dedicated to providing compassionate care for children of all ages.'
  },
  {
    _id: '4',
    user: {
      fullName: 'Michael Roberts',
      email: 'michael@example.com'
    },
    specialization: 'Orthopedics',
    qualification: 'MD, FAAOS',
    experience: 18,
    rating: 4.7,
    totalReviews: 189,
    consultationFee: 200,
    bio: 'Specializes in sports medicine and joint replacement surgery.'
  },
  {
    _id: '5',
    user: {
      fullName: 'Lisa Anderson',
      email: 'lisa@example.com'
    },
    specialization: 'Dermatology',
    qualification: 'MD, FAAD',
    experience: 8,
    rating: 4.9,
    totalReviews: 521,
    consultationFee: 140,
    bio: 'Expert in medical and cosmetic dermatology treatments.'
  },
  {
    _id: '6',
    user: {
      fullName: 'David Kim',
      email: 'david@example.com'
    },
    specialization: 'Cardiology',
    qualification: 'MD, FACC',
    experience: 20,
    rating: 4.9,
    totalReviews: 687,
    consultationFee: 170,
    bio: 'Renowned cardiologist with expertise in heart failure management.'
  }
]

const doctorImages = [
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop'
]

const timeSlots = [
  '09:00 AM - 10:00 AM',
  '10:00 AM - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '02:00 PM - 03:00 PM',
  '03:00 PM - 04:00 PM',
  '04:00 PM - 05:00 PM'
]

const Doctors = () => {
  const [doctors, setDoctors] = useState([])
  const [search, setSearch] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [loading, setLoading] = useState(true)

  const { isAuthenticated, user } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingForm, setBookingForm] = useState({
    date: '',
    timeSlot: '',
    symptoms: '',
    isVideoConsultation: false
  })

  const handleBookClick = (doctor) => {
    if (!isAuthenticated) {
      message.error('Please log in to book an appointment')
      navigate('/login')
      return
    }
    if (user?.role !== 'patient') {
      message.error('Only patients can book appointments')
      return
    }
    setSelectedDoctor(doctor)
    setIsModalOpen(true)
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault()
    if (!bookingForm.date || !bookingForm.timeSlot) {
      message.error('Please select both a date and a time slot')
      return
    }

    setBookingLoading(true)
    try {
      const res = await axios.post('/api/appointments', {
        doctorId: selectedDoctor._id,
        date: bookingForm.date,
        timeSlot: bookingForm.timeSlot,
        symptoms: bookingForm.symptoms,
        isVideoConsultation: bookingForm.isVideoConsultation
      })
      if (res.data.success) {
        message.success('Appointment booked successfully!')
        setIsModalOpen(false)
        setBookingForm({
          date: '',
          timeSlot: '',
          symptoms: '',
          isVideoConsultation: false
        })
        navigate('/patient/appointments')
      }
    } catch (error) {
      console.error(error)
      message.error(error.response?.data?.message || 'Failed to book appointment')
    } finally {
      setBookingLoading(false)
    }
  }

  useEffect(() => {
    fetchDoctors()
  }, [search, specialization])

  const fetchDoctors = async () => {
    try {
      const params = {}
      if (search) params.search = search
      if (specialization) params.specialization = specialization
      
      const res = await axios.get('/api/doctors', { params })
      if (search || specialization) {
        setDoctors(res.data.data || [])
      } else {
        if (res.data.data && res.data.data.length > 0) {
          setDoctors(res.data.data)
        } else {
          setDoctors(sampleDoctors)
        }
      }
    } catch (error) {
      console.error('Error fetching doctors:', error)
      if (search || specialization) {
        setDoctors([])
      } else {
        setDoctors(sampleDoctors)
      }
    } finally {
      setLoading(false)
    }
  }

  // Since we're fetching filtered data from backend, no need to filter on frontend again
  const filteredDoctors = doctors

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Find Your Doctor</h1>
          <p className="text-xl text-gray-600">Connect with experienced medical professionals</p>
        </motion.div>

        {/* Search Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-10"
        >
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by name or specialization..."
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
            >
              <option value="">All Specializations</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Dermatology">Dermatology</option>
            </select>
            <button
              onClick={fetchDoctors}
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg shadow-blue-500/25"
            >
              Search
            </button>
          </div>
        </motion.div>

        {/* Doctors Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredDoctors.map((doctor, index) => (
            <motion.div
              key={doctor._id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100"
            >
              {/* Profile Image */}
              <div className="relative">
                <div className="h-56 bg-gradient-to-br from-blue-50 to-emerald-50 flex items-center justify-center">
                  <img
                    src={getProfilePhotoUrl(doctor.user?.profilePhoto) || doctorImages[index % doctorImages.length]}
                    alt={`Dr. ${doctor.user?.fullName}`}
                    className="w-40 h-40 rounded-full object-cover shadow-xl border-4 border-white"
                  />
                </div>
                <div className="absolute top-4 right-4 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  Available
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="text-center mb-4">
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">Dr. {doctor.user?.fullName}</h3>
                  <p className="text-blue-600 font-semibold text-lg">{doctor.specialization}</p>
                </div>

                <div className="flex items-center justify-center mb-4 gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${star <= Math.floor(doctor.rating || 4.8) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                    />
                  ))}
                  <span className="ml-2 text-gray-700 font-medium">{doctor.rating || 4.8}</span>
                  <span className="text-gray-500">({doctor.totalReviews || 0} reviews)</span>
                </div>

                <p className="text-gray-600 text-center mb-4">{doctor.qualification}</p>

                <div className="flex items-center justify-center gap-6 text-gray-600 mb-6">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-blue-500" />
                    <span>{doctor.experience} years</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-500" />
                    <span>{doctor.workingDays || 'Mon-Fri'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-500" />
                    <span>{doctor.workingHours || '9AM-6PM'}</span>
                  </div>
                </div>

                <p className="text-gray-600 text-center text-sm mb-6 leading-relaxed">{doctor.bio}</p>

                <div className="flex items-center justify-between mb-6 p-3 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">Consultation Fee</span>
                  <span className="text-2xl font-bold text-blue-600">${doctor.consultationFee || 150}</span>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => handleBookClick(doctor)}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
                  >
                    <Calendar className="w-5 h-5" />
                    Book Now
                  </button>
                  <button 
                    onClick={() => handleBookClick(doctor)}
                    className="px-4 py-3 border-2 border-blue-100 text-blue-600 rounded-xl hover:bg-blue-50 transition-all"
                  >
                    <Video className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredDoctors.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Stethoscope className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No doctors found</h3>
            <p className="text-gray-600">Try adjusting your search criteria</p>
          </motion.div>
        )}
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {isModalOpen && selectedDoctor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl relative z-10 w-full max-w-lg overflow-hidden border border-slate-100"
            >
              <div className="bg-gradient-to-r from-blue-600 to-emerald-600 p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold">Book an Appointment</h3>
                  <p className="text-blue-100 text-sm mt-0.5">Dr. {selectedDoctor.user?.fullName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleBookingSubmit} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-gray-700">Preferred Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800"
                    value={bookingForm.date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-gray-700">Time Slot</label>
                  <select
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800 bg-white"
                    value={bookingForm.timeSlot}
                    onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                  >
                    <option value="">Select a time slot</option>
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-gray-700">Symptoms / Message</label>
                  <textarea
                    rows={3}
                    placeholder="Briefly describe your symptoms or concern..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800 resize-none"
                    value={bookingForm.symptoms}
                    onChange={(e) => setBookingForm({ ...bookingForm, symptoms: e.target.value })}
                  />
                </div>

                <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-xl cursor-pointer hover:bg-slate-100/50 transition-colors">
                  <input
                    type="checkbox"
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    checked={bookingForm.isVideoConsultation}
                    onChange={(e) => setBookingForm({ ...bookingForm, isVideoConsultation: e.target.checked })}
                  />
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5 font-semibold">
                    <Video className="w-4 h-4 text-blue-500" />
                    Request Video Consultation
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {bookingLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Booking...
                    </>
                  ) : (
                    'Confirm Booking'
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

export default Doctors
