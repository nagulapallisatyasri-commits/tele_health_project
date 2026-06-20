const Prescription = require('../models/Prescription');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Notification = require('../models/Notification');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const getAllPrescriptions = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      query.patient = patient._id;
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      query.doctor = doctor._id;
    }

    const prescriptions = await Prescription.find(query)
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      })
      .populate('appointment')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Prescription.countDocuments(query);

    res.json({
      success: true,
      data: prescriptions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      })
      .populate('appointment');
    
    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }
    res.json({ success: true, data: prescription });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const createPrescription = async (req, res) => {
  try {
    const { patientId, appointmentId, medications, diagnosis, advice, followUpDate } = req.body;
    
    const doctor = await Doctor.findOne({ user: req.user._id });
    const patient = await Patient.findById(patientId);

    const prescription = await Prescription.create({
      patient: patient._id,
      doctor: doctor._id,
      appointment: appointmentId,
      medications,
      diagnosis,
      advice: advice || '',
      followUpDate: followUpDate || null
    });

    await Notification.create({
      user: patient.user,
      title: 'New Prescription',
      message: 'You have a new prescription from your doctor',
      type: 'prescription',
      data: { prescriptionId: prescription._id }
    });

    const populatedPrescription = await Prescription.findById(prescription._id)
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      })
      .populate('appointment');

    res.status(201).json({ success: true, data: populatedPrescription });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const generatePrescriptionPDF = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      });

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    const doc = new PDFDocument();
    const filename = `prescription-${prescription._id}.pdf`;
    const filepath = path.join(__dirname, '../uploads', filename);

    res.setHeader('Content-disposition', 'inline; filename="' + filename + '"');
    res.setHeader('Content-type', 'application/pdf');

    doc.pipe(res);

    doc.fontSize(20).text('PRESCRIPTION', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Date: ${new Date(prescription.createdAt).toLocaleDateString()}`);
    doc.moveDown();

    doc.fontSize(14).text('Patient Information:');
    doc.fontSize(12).text(`Name: ${prescription.patient.user.fullName}`);
    doc.text(`Age: ${Math.floor((new Date() - new Date(prescription.patient.dateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000))}`);
    doc.text(`Blood Group: ${prescription.patient.bloodGroup}`);
    doc.moveDown();

    doc.fontSize(14).text('Doctor Information:');
    doc.fontSize(12).text(`Dr. ${prescription.doctor.user.fullName}`);
    doc.text(`Specialization: ${prescription.doctor.specialization}`);
    doc.text(`Qualification: ${prescription.doctor.qualification}`);
    doc.moveDown();

    doc.fontSize(14).text('Diagnosis:');
    doc.fontSize(12).text(prescription.diagnosis);
    doc.moveDown();

    doc.fontSize(14).text('Medications:');
    prescription.medications.forEach((med, index) => {
      doc.fontSize(12).text(`${index + 1}. ${med.name}`);
      doc.text(`   Dosage: ${med.dosage}`);
      doc.text(`   Frequency: ${med.frequency}`);
      doc.text(`   Duration: ${med.duration}`);
      doc.moveDown(0.5);
    });

    if (prescription.advice) {
      doc.fontSize(14).text('Advice:');
      doc.fontSize(12).text(prescription.advice);
      doc.moveDown();
    }

    if (prescription.followUpDate) {
      doc.fontSize(12).text(`Follow-up Date: ${new Date(prescription.followUpDate).toLocaleDateString()}`);
    }

    doc.end();

    prescription.pdfUrl = `/uploads/${filename}`;
    await prescription.save();

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getAllPrescriptions,
  getPrescriptionById,
  createPrescription,
  generatePrescriptionPDF
};
