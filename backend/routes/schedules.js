const express = require('express');
const { protect, authorize } = require('../middlewares/auth');
const Schedule = require('../models/Schedule');
const Doctor = require('../models/Doctor');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      query.doctor = doctor._id;
    }
    const schedules = await Schedule.find(query).populate('doctor');
    res.json({ success: true, data: schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
