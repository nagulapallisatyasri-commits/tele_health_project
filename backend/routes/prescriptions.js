const express = require('express');
const {
  getAllPrescriptions,
  getPrescriptionById,
  createPrescription,
  generatePrescriptionPDF
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.get('/', protect, getAllPrescriptions);
router.get('/:id', protect, getPrescriptionById);
router.get('/:id/pdf', protect, generatePrescriptionPDF);
router.post('/', protect, authorize('doctor'), createPrescription);

module.exports = router;
