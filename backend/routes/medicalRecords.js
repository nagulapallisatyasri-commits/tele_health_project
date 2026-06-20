const express = require('express');
const { protect, authorize } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const MedicalRecord = require('../models/MedicalRecord');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') {
      const Patient = require('../models/Patient');
      const patient = await Patient.findOne({ user: req.user._id });
      query.patient = patient._id;
    }
    const records = await MedicalRecord.find(query).populate('doctor').populate('patient');
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/', protect, upload.single('file'), async (req, res) => {
  try {
    const recordData = { ...req.body };
    if (req.file) {
      recordData.fileUrl = req.file.path;
    }
    const record = await MedicalRecord.create(recordData);
    const populatedRecord = await MedicalRecord.findById(record._id).populate('doctor').populate('patient');
    res.status(201).json({ success: true, data: populatedRecord });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
