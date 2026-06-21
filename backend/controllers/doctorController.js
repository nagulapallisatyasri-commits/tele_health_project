const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Schedule = require('../models/Schedule');
const Notification = require('../models/Notification');
const { body, validationResult } = require('express-validator');

const getAllDoctors = async (req, res) => {
  try {
    const { search, specialization, page, limit, showAll } = req.query;
    
    const query = { isAvailable: true };
    if (showAll && req.user?.role === 'admin') {
      // If admin and showAll is true, don't filter by isApproved
    } else {
      query.isApproved = true;
    }
    
    if (specialization) {
      query.specialization = specialization;
    }

    if (search) {
      // Find matching users by fullName
      const matchingUsers = await User.find({
        fullName: { $regex: search, $options: 'i' }
      }).select('_id');
      
      const userIds = matchingUsers.map(user => user._id);
      
      query.$or = [
        { user: { $in: userIds } },
        { specialization: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Doctor.countDocuments(query);

    let doctorsQuery = Doctor.find(query).populate('user');

    // Only apply pagination if page or limit query parameters are explicitly provided
    if (page || limit) {
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 10;
      doctorsQuery = doctorsQuery.limit(limitNum).skip((pageNum - 1) * limitNum);
    }

    const doctors = await doctorsQuery;

    res.json({
      success: true,
      data: doctors,
      pagination: {
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : total,
        total,
        pages: limit ? Math.ceil(total / Number(limit)) : 1
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getAdminDashboardStats = async (req, res) => {
  try {
    const totalDoctors = await Doctor.countDocuments();
    const approvedDoctors = await Doctor.countDocuments({ isApproved: true });
    const pendingDoctors = await Doctor.countDocuments({ isApproved: false });
    const totalPatients = await Patient.countDocuments();
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });

    const recentAppointments = await Appointment.find()
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      })
      .sort({ createdAt: -1 })
      .limit(5);

    const pendingDoctorApprovals = await Doctor.find({ isApproved: false })
      .populate('user')
      .limit(5);

    res.json({
      success: true,
      data: {
        totalDoctors,
        approvedDoctors,
        pendingDoctors,
        totalPatients,
        totalAppointments,
        pendingAppointments,
        completedAppointments,
        recentAppointments,
        pendingDoctorApprovals
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDoctorDashboardStats = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const totalAppointments = await Appointment.countDocuments({ doctor: doctor._id });
    const pendingAppointments = await Appointment.countDocuments({ doctor: doctor._id, status: 'pending' });
    const approvedAppointments = await Appointment.countDocuments({ doctor: doctor._id, status: 'approved' });
    const completedAppointments = await Appointment.countDocuments({ doctor: doctor._id, status: 'completed' });

    const recentAppointments = await Appointment.find({ doctor: doctor._id })
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalAppointments,
        pendingAppointments,
        approvedAppointments,
        completedAppointments,
        recentAppointments
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getPatientDashboardStats = async (req, res) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id });
    const totalAppointments = await Appointment.countDocuments({ patient: patient._id });
    const pendingAppointments = await Appointment.countDocuments({ patient: patient._id, status: 'pending' });
    const approvedAppointments = await Appointment.countDocuments({ patient: patient._id, status: 'approved' });
    const completedAppointments = await Appointment.countDocuments({ patient: patient._id, status: 'completed' });

    const recentAppointments = await Appointment.find({ patient: patient._id })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalAppointments,
        pendingAppointments,
        approvedAppointments,
        completedAppointments,
        recentAppointments
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const approveDoctor = async (req, res) => {
  try {
    const { isApproved } = req.body;
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    doctor.isApproved = isApproved;
    await doctor.save();

    const populatedDoctor = await Doctor.findById(req.params.id).populate('user');

    // Send notification to doctor about approval/rejection
    const notification = await Notification.create({
      user: doctor.user,
      title: isApproved ? 'Account Approved' : 'Account Rejected',
      message: isApproved 
        ? `Your doctor account has been approved! You can now accept patients now.` 
        : `Your doctor account registration has been rejected.`,
      type: 'system'
    });

    if (req.io) {
      req.io.to(doctor.user.toString()).emit('notification', notification);
    }

    res.json({ success: true, data: populatedDoctor });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.json({ success: true, data: doctor });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const createDoctor = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    let profilePhoto = '';
    if (req.file) {
      profilePhoto = `/uploads/${req.file.filename}`;
    }

    const user = await User.create({
      email: req.body.email,
      password: req.body.password,
      role: 'doctor',
      fullName: req.body.fullName,
      mobileNumber: req.body.mobileNumber,
      profilePhoto
    });

    const doctor = await Doctor.create({
        user: user._id,
        specialization: req.body.specialization,
        experience: req.body.experience,
        qualification: req.body.qualification,
        licenseNumber: req.body.licenseNumber,
        bio: req.body.bio || '',
        consultationFee: Number(req.body.consultationFee) || 0,
        workingDays: req.body.workingDays || 'Mon-Fri',
        workingHours: req.body.workingHours || '9AM-6PM',
        isApproved: req.body.isApproved !== undefined ? (req.body.isApproved === 'true' || req.body.isApproved === true) : true
      });

    const populatedDoctor = await Doctor.findById(doctor._id).populate('user');

    res.status(201).json({ success: true, data: populatedDoctor });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    if (req.file) {
      req.body.profilePhoto = `/uploads/${req.file.filename}`;
      await User.findByIdAndUpdate(doctor.user, { profilePhoto: req.body.profilePhoto });
    }

    await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    const updatedDoctor = await Doctor.findById(req.params.id).populate('user');

    res.json({ success: true, data: updatedDoctor });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    await User.findByIdAndDelete(doctor.user);
    await Doctor.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDoctorSchedule = async (req, res) => {
  try {
    const schedules = await Schedule.find({ doctor: req.params.id });
    res.json({ success: true, data: schedules });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateDoctorSchedule = async (req, res) => {
  try {
    const { day, timeSlots } = req.body;
    
    let schedule = await Schedule.findOne({ doctor: req.params.id, day });
    
    if (schedule) {
      schedule.timeSlots = timeSlots;
    } else {
      schedule = new Schedule({
        doctor: req.params.id,
        day,
        timeSlots
      });
    }
    
    await schedule.save();
    res.json({ success: true, data: schedule });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorSchedule,
  updateDoctorSchedule,
  approveDoctor,
  getAdminDashboardStats,
  getDoctorDashboardStats,
  getPatientDashboardStats
};
