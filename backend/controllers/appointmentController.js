const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Notification = require('../models/Notification');
const VideoSession = require('../models/VideoSession');
const crypto = require('crypto');

const getAllAppointments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      })
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(query);

    res.json({
      success: true,
      data: appointments,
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

const getAppointmentsByUser = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      query.patient = patient._id;
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      query.doctor = doctor._id;
    }
    
    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      })
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(query);

    res.json({
      success: true,
      data: appointments,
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

const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      });
    
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const createAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, symptoms, isVideoConsultation } = req.body;
    
    let patient;
    if (req.user.role === 'patient') {
      patient = await Patient.findOne({ user: req.user._id });
    } else {
      patient = await Patient.findById(req.body.patientId);
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctor._id,
      date,
      timeSlot,
      symptoms: symptoms || '',
      isVideoConsultation: isVideoConsultation || false
    });

    const notification = await Notification.create({
      user: doctor.user,
      title: 'New Appointment Request',
      message: `You have a new appointment request from ${req.user.fullName}`,
      type: 'appointment',
      data: { appointmentId: appointment._id }
    });

    if (req.io) {
      req.io.to(doctor.user.toString()).emit('notification', notification);
    }

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      });

    res.status(201).json({ success: true, data: populatedAppointment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateAppointment = async (req, res) => {
  try {
    const { status, notes, cancellationReason } = req.body;
    
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (status) {
      appointment.status = status;
      
      if (status === 'approved' && appointment.isVideoConsultation) {
        const roomId = crypto.randomBytes(16).toString('hex');
        const videoSession = await VideoSession.create({
          appointment: appointment._id,
          patient: appointment.patient,
          doctor: appointment.doctor,
          roomId
        });
        appointment.meetingLink = roomId;
      }

      const patient = await Patient.findById(appointment.patient).populate('user');
      const doctor = await Doctor.findById(appointment.doctor).populate('user');

      const notification = await Notification.create({
        user: patient.user._id,
        title: `Appointment ${status}`,
        message: `Your appointment with Dr. ${doctor.user.fullName} has been ${status}`,
        type: 'appointment',
        data: { appointmentId: appointment._id }
      });

      if (req.io) {
        req.io.to(patient.user._id.toString()).emit('notification', notification);
      }

      if (cancellationReason) {
        appointment.cancellationReason = cancellationReason;
        appointment.cancelledBy = req.user.role;
      }
    }

    if (notes) {
      appointment.notes = notes;
    }

    await appointment.save();

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate({
        path: 'patient',
        populate: { path: 'user' }
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user' }
      });

    res.json({ success: true, data: populatedAppointment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getAllAppointments,
  getAppointmentsByUser,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment
};
