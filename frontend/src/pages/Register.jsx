import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register, clearError, clearSuccessMessage } from '../redux/authSlice';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Lock,
  Phone,
  Stethoscope,
  Upload,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  HeartPulse,
  Calendar,
  Droplets,
  UserPlus,
  FileText,
  Activity,
  Briefcase
} from 'lucide-react';

const Register = () => {
  const [role, setRole] = useState('patient');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    mobileNumber: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    address: '',
    specialization: '',
    experience: '',
    qualification: '',
    licenseNumber: '',
    profilePhoto: null,
    bio: '',
    consultationFee: '',
    workingDays: 'Mon-Fri',
    workingHours: '9AM-6PM'
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, error, loading, successMessage, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated && user) {
      const timer = setTimeout(() => {
        if (user.role === 'admin') navigate('/admin');
        else if (user.role === 'doctor') navigate('/doctor');
        else navigate('/patient');
      }, 2000);
      return () => clearTimeout(timer);
    }
    if (error) {
      const timer = setTimeout(() => dispatch(clearError()), 5000);
      return () => clearTimeout(timer);
    }
    if (successMessage) {
      const timer = setTimeout(() => dispatch(clearSuccessMessage()), 5000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, user, error, successMessage, navigate, dispatch]);

  const handleChange = (e) => {
    if (e.target.name === 'profilePhoto') {
      setFormData({ ...formData, profilePhoto: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    
    const submitData = {
      role,
      fullName: formData.fullName,
      email: formData.email,
      password: formData.password,
      mobileNumber: formData.mobileNumber
    };

    if (role === 'patient') {
      submitData.dateOfBirth = formData.dateOfBirth;
      submitData.gender = formData.gender;
      submitData.bloodGroup = formData.bloodGroup;
      submitData.address = formData.address;
    } else {
      submitData.specialization = formData.specialization;
      submitData.experience = formData.experience;
      submitData.qualification = formData.qualification;
      submitData.licenseNumber = formData.licenseNumber;
      submitData.profilePhoto = formData.profilePhoto;
      submitData.bio = formData.bio;
      submitData.consultationFee = formData.consultationFee;
      submitData.workingDays = formData.workingDays;
      submitData.workingHours = formData.workingHours;
    }

    dispatch(register(submitData));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <Link to="/" className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-emerald-600 rounded-2xl flex items-center justify-center">
              <HeartPulse className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
              TeleHealth
            </span>
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            Join Our Healthcare Family
          </h1>
          <p className="text-xl text-gray-600">
            Quality healthcare starts with you
          </p>
        </motion.div>

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-6xl mx-auto"
        >
          <div className="grid md:grid-cols-5">
            {/* Left Side - Decorative */}
            <div className="md:col-span-2 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full blur-3xl opacity-20" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500 rounded-full blur-3xl opacity-20" />
              
              <div className="relative z-10 h-full flex flex-col justify-between">
                <div>
                  <div className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6">
                    <HeartPulse className="w-10 h-10" />
                  </div>
                  <h2 className="text-3xl font-bold mb-4">Welcome!</h2>
                  <p className="text-blue-100 text-lg leading-relaxed">
                    Create your account and start your journey to better health today.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-white/10 backdrop-blur-sm rounded-xl">
                    <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                    <span className="text-sm">Secure and private</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-white/10 backdrop-blur-sm rounded-xl">
                    <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                    <span className="text-sm">24/7 support</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-white/10 backdrop-blur-sm rounded-xl">
                    <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                    <span className="text-sm">Free to join</span>
                  </div>
                </div>

                <div className="pt-8">
                  <p className="text-blue-200 mb-3">Already have an account?</p>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-all"
                  >
                    <UserPlus className="w-5 h-5" />
                    Sign In
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Side - Form */}
            <div className="md:col-span-3 p-8 md:p-10">
              {/* Success/Error Messages */}
              <AnimatePresence>
                {successMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-emerald-50 border-2 border-emerald-200 text-emerald-800 px-6 py-4 rounded-2xl mb-8 flex items-center gap-3"
                  >
                    <CheckCircle2 className="w-7 h-7 text-emerald-500 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-lg">Success!</p>
                      <p className="text-sm">{successMessage}</p>
                    </div>
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-red-50 border-2 border-red-200 text-red-800 px-6 py-4 rounded-2xl mb-8 flex items-center gap-3"
                  >
                    <XCircle className="w-7 h-7 text-red-500 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-lg">Oops!</p>
                      <p className="text-sm">{error}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Role Selection */}
              <div className="mb-8">
                <p className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  Choose your role <span className="text-red-500 text-xl">*</span>
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setRole('patient')}
                    className={`group p-5 rounded-2xl border-2 transition-all ${
                      role === 'patient'
                        ? 'border-blue-500 bg-blue-50 shadow-lg'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <User className={`w-10 h-10 mb-3 mx-auto transition-colors ${
                      role === 'patient' ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-500'
                    }`} />
                    <p className={`font-semibold ${
                      role === 'patient' ? 'text-blue-900' : 'text-gray-700'
                    }`}>Patient</p>
                    <p className="text-xs text-gray-500 mt-1">Looking for care</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('doctor')}
                    className={`group p-5 rounded-2xl border-2 transition-all ${
                      role === 'doctor'
                        ? 'border-emerald-500 bg-emerald-50 shadow-lg'
                        : 'border-gray-200 hover:border-emerald-300 hover:bg-gray-50'
                    }`}
                  >
                    <Stethoscope className={`w-10 h-10 mb-3 mx-auto transition-colors ${
                      role === 'doctor' ? 'text-emerald-600' : 'text-gray-400 group-hover:text-emerald-500'
                    }`} />
                    <p className={`font-semibold ${
                      role === 'doctor' ? 'text-emerald-900' : 'text-gray-700'
                    }`}>Doctor</p>
                    <p className="text-xs text-gray-500 mt-1">Providing care</p>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Common Fields */}
                <div className="grid md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-semibold text-gray-700">
                      Full Name
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-gray-800"
                        placeholder="Dr. John Doe"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-semibold text-gray-700">
                      Email Address
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-gray-800"
                        placeholder="john@example.com"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-semibold text-gray-700">
                      Mobile Number
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="tel"
                        name="mobileNumber"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-gray-800"
                        placeholder="+1 234 567 890"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-semibold text-gray-700">
                      Password
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-gray-800"
                        placeholder="••••••••"
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="flex items-center text-sm font-semibold text-gray-700">
                      Confirm Password
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-gray-800"
                        placeholder="••••••••"
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Patient Fields */}
                <AnimatePresence mode="wait">
                  {role === 'patient' && (
                    <motion.div
                      key="patient-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-6 bg-gradient-to-r from-blue-50 to-blue-100/50 rounded-2xl mb-5 border border-blue-100">
                        <h3 className="text-lg font-bold text-blue-900 mb-5 flex items-center gap-2">
                          <User className="w-5 h-5" />
                          Patient Details
                        </h3>
                        <div className="grid md:grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Date of Birth
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input
                                type="date"
                                name="dateOfBirth"
                                value={formData.dateOfBirth}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-gray-800 bg-white"
                                required
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Gender
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <select
                              name="gender"
                              value={formData.gender}
                              onChange={handleChange}
                              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-gray-800 bg-white"
                              required
                            >
                              <option value="">Select gender</option>
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                            </select>
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Blood Group
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <Droplets className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <select
                                name="bloodGroup"
                                value={formData.bloodGroup}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-gray-800 bg-white"
                                required
                              >
                                <option value="">Select blood group</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                              </select>
                            </div>
                          </div>

                          <div className="space-y-2 md:col-span-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Address
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <textarea
                              name="address"
                              value={formData.address}
                              onChange={handleChange}
                              rows={3}
                              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-gray-800 bg-white resize-none"
                              placeholder="Enter your full address"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Doctor Fields */}
                  {role === 'doctor' && (
                    <motion.div
                      key="doctor-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-6 bg-gradient-to-r from-emerald-50 to-emerald-100/50 rounded-2xl mb-5 border border-emerald-100">
                        <h3 className="text-lg font-bold text-emerald-900 mb-5 flex items-center gap-2">
                          <Stethoscope className="w-5 h-5" />
                          Professional Details
                        </h3>
                        <div className="grid md:grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Specialization
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <Activity className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input
                                type="text"
                                name="specialization"
                                value={formData.specialization}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all text-gray-800 bg-white"
                                placeholder="Cardiology, Neurology, etc."
                                required
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Years of Experience
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input
                                type="number"
                                name="experience"
                                value={formData.experience}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all text-gray-800 bg-white"
                                placeholder="5"
                                required
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Qualification
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                              <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input
                                type="text"
                                name="qualification"
                                value={formData.qualification}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all text-gray-800 bg-white"
                                placeholder="MD, MBBS, etc."
                                required
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              License Number
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <input
                              type="text"
                              name="licenseNumber"
                              value={formData.licenseNumber}
                              onChange={handleChange}
                              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all text-gray-800 bg-white"
                              placeholder="LIC123456"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Consultation Fee ($)
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <input
                              type="number"
                              name="consultationFee"
                              value={formData.consultationFee}
                              onChange={handleChange}
                              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all text-gray-800 bg-white"
                              placeholder="150"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Working Days
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <input
                              type="text"
                              name="workingDays"
                              value={formData.workingDays}
                              onChange={handleChange}
                              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all text-gray-800 bg-white"
                              placeholder="Mon-Fri"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Working Hours
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <input
                              type="text"
                              name="workingHours"
                              value={formData.workingHours}
                              onChange={handleChange}
                              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all text-gray-800 bg-white"
                              placeholder="9AM-6PM"
                              required
                            />
                          </div>

                          <div className="space-y-2 md:col-span-2">
                            <label className="flex items-center text-sm font-semibold text-gray-700">
                              Short Description / Bio
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <textarea
                              name="bio"
                              value={formData.bio}
                              onChange={handleChange}
                              rows={3}
                              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all text-gray-800 bg-white resize-none"
                              placeholder="Briefly describe your specialties and approach..."
                              required
                            />
                          </div>

                          <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold text-gray-700">Profile Photo</label>
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-emerald-400 transition-all bg-white">
                              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                              <input
                                type="file"
                                name="profilePhoto"
                                accept="image/*"
                                onChange={handleChange}
                                className="hidden"
                                id="profile-photo"
                              />
                              <label
                                htmlFor="profile-photo"
                                className="cursor-pointer text-emerald-600 hover:text-emerald-700 font-medium"
                              >
                                {formData.profilePhoto ? formData.profilePhoto.name : 'Click to upload your photo'}
                              </label>
                              <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating Account...
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-gray-100">
                <p className="text-center text-sm text-gray-600">
                  Forgot your password?{' '}
                  <a href="#" className="text-blue-600 font-semibold hover:text-blue-800 hover:underline">
                    Reset it here
                  </a>
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
