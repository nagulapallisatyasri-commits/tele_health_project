const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Notification = require('../models/Notification');
const { body, validationResult } = require('express-validator');

const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { role, email, password, fullName, mobileNumber } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = await User.create({
      email,
      password,
      role,
      fullName,
      mobileNumber
    });

    let createdDoctor = null;
    if (role === 'patient') {
      await Patient.create({
        user: user._id,
        dateOfBirth: req.body.dateOfBirth,
        gender: req.body.gender,
        bloodGroup: req.body.bloodGroup,
        address: req.body.address
      });
    } else if (role === 'doctor') {
      let profilePhoto = '';
      if (req.file) {
        profilePhoto = `/uploads/${req.file.filename}`;
      }

      // Update user with profile photo
      if (profilePhoto) {
        await User.findByIdAndUpdate(user._id, { profilePhoto });
      }

      createdDoctor = await Doctor.create({
        user: user._id,
        specialization: req.body.specialization,
        experience: req.body.experience,
        qualification: req.body.qualification,
        licenseNumber: req.body.licenseNumber,
        bio: req.body.bio || '',
        consultationFee: Number(req.body.consultationFee) || 0,
        workingDays: req.body.workingDays || 'Mon-Fri',
        workingHours: req.body.workingHours || '9AM-6PM',
        isApproved: false
      });

      // Send notification to admin about new doctor registration
      const adminUsers = await User.find({ role: 'admin' });
      for (const admin of adminUsers) {
        const notification = await Notification.create({
          user: admin._id,
          title: 'New Doctor Registration Request',
          message: `Dr. ${fullName} has registered and is waiting for approval`,
          type: 'system',
          data: { doctorId: createdDoctor._id }
        });
        
        if (req.io) {
          req.io.to(admin._id.toString()).emit('notification', notification);
        }
      }
    }

    const token = user.getSignedJwtToken();

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        fullName: user.fullName
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is inactive' });
    }

    const token = user.getSignedJwtToken();

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        mobileNumber: user.mobileNumber
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    let profileData = { user };
    
    if (user.role === 'patient') {
      const patient = await Patient.findOne({ user: user._id }).populate('user');
      profileData.patient = patient;
    } else if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: user._id }).populate('user');
      profileData.doctor = doctor;
    }

    res.json({ success: true, data: profileData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  register,
  login,
  getMe
};
