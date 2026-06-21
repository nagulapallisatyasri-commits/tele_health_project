const express = require('express');
const { body } = require('express-validator');
const {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorSchedule,
  updateDoctorSchedule,
  approveDoctor
} = require('../controllers/doctorController');
const { protect, authorize, optionalProtect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const router = express.Router();

router.get('/', optionalProtect, getAllDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/schedule', getDoctorSchedule);

router.post('/', [
  protect,
  authorize('admin'),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('fullName').notEmpty(),
  body('mobileNumber').notEmpty(),
  body('specialization').notEmpty(),
  body('experience').isNumeric(),
  body('qualification').notEmpty(),
  body('licenseNumber').notEmpty()
], upload.single('profilePhoto'), createDoctor);

router.put('/:id', protect, authorize('admin', 'doctor'), upload.single('profilePhoto'), updateDoctor);
router.put('/:id/approve', protect, authorize('admin'), approveDoctor);
router.delete('/:id', protect, authorize('admin'), deleteDoctor);
router.put('/:id/schedule', protect, authorize('admin', 'doctor'), updateDoctorSchedule);

module.exports = router;
