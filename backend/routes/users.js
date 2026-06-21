const express = require('express');
const { protect, authorize } = require('../middlewares/auth');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const upload = require('../middlewares/upload');

const router = express.Router();

router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find();
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.put('/profile', protect, upload.single('profilePhoto'), async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.profilePhoto = `/uploads/${req.file.filename}`;
    }
    delete updateData.password;
    delete updateData.role;
    
    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true });

    let doctor = null;
    let patient = null;

    if (user.role === 'doctor') {
      const doctorData = {};
      if (req.body.specialization !== undefined) doctorData.specialization = req.body.specialization;
      if (req.body.experience !== undefined) doctorData.experience = Number(req.body.experience) || 0;
      if (req.body.qualification !== undefined) doctorData.qualification = req.body.qualification;
      if (req.body.licenseNumber !== undefined) doctorData.licenseNumber = req.body.licenseNumber;
      if (req.body.bio !== undefined) doctorData.bio = req.body.bio;
      if (req.body.consultationFee !== undefined) doctorData.consultationFee = Number(req.body.consultationFee) || 0;
      if (req.body.workingDays !== undefined) doctorData.workingDays = req.body.workingDays;
      if (req.body.workingHours !== undefined) doctorData.workingHours = req.body.workingHours;

      doctor = await Doctor.findOneAndUpdate({ user: user._id }, doctorData, { new: true });
    } else if (user.role === 'patient') {
      const patientData = {};
      if (req.body.dateOfBirth !== undefined) patientData.dateOfBirth = req.body.dateOfBirth;
      if (req.body.gender !== undefined) patientData.gender = req.body.gender;
      if (req.body.bloodGroup !== undefined) patientData.bloodGroup = req.body.bloodGroup;
      if (req.body.address !== undefined) patientData.address = req.body.address;

      patient = await Patient.findOneAndUpdate({ user: user._id }, patientData, { new: true });
    }

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        doctor,
        patient
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
