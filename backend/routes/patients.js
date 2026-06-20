const express = require('express');
const {
  getAllPatients,
  getPatientById,
  getPatientMedicalRecords,
  deletePatient
} = require('../controllers/patientController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.get('/', protect, authorize('admin', 'doctor'), getAllPatients);
router.get('/:id', protect, authorize('admin', 'doctor', 'patient'), getPatientById);
router.get('/:id/medical-records', protect, authorize('admin', 'doctor', 'patient'), getPatientMedicalRecords);
router.delete('/:id', protect, authorize('admin'), deletePatient);

module.exports = router;
