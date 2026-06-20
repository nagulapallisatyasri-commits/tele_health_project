const express = require('express');
const {
  getAdminDashboardStats,
  getDoctorDashboardStats,
  getPatientDashboardStats
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.get('/admin', protect, authorize('admin'), getAdminDashboardStats);
router.get('/doctor', protect, authorize('doctor'), getDoctorDashboardStats);
router.get('/patient', protect, authorize('patient'), getPatientDashboardStats);

module.exports = router;
