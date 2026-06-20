const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/telehealth');
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Patient.deleteMany({});
    console.log('Cleared existing data');

    // Create Admin
    const admin = new User({
      email: 'admin@telehealth.com',
      password: 'admin123',
      role: 'admin',
      fullName: 'Admin User',
      mobileNumber: '9876543210'
    });
    await admin.save();

    console.log('✅ Admin created');

    // 20+ Doctors in various specializations
    const doctorsData = [
      { fullName: 'Sarah Mitchell', email: 'sarah.m@telehealth.com', specialization: 'Cardiology', experience: 12, qualification: 'MD, FRCP', licenseNumber: 'CAR-001', rating: 4.9, totalReviews: 324, bio: 'Specializes in interventional cardiology and preventive heart care.', consultationFee: 150 },
      { fullName: 'James Chen', email: 'james.c@telehealth.com', specialization: 'Neurology', experience: 15, qualification: 'MD, PhD', licenseNumber: 'NEU-002', rating: 4.8, totalReviews: 256, bio: 'Expert in treating neurological disorders with a patient-first approach.', consultationFee: 180 },
      { fullName: 'Emily Watson', email: 'emily.w@telehealth.com', specialization: 'Pediatrics', experience: 10, qualification: 'MD, FAAP', licenseNumber: 'PED-003', rating: 4.9, totalReviews: 412, bio: 'Dedicated to providing compassionate care for children of all ages.', consultationFee: 120 },
      { fullName: 'Michael Roberts', email: 'michael.r@telehealth.com', specialization: 'Orthopedics', experience: 18, qualification: 'MD, FAAOS', licenseNumber: 'ORT-004', rating: 4.7, totalReviews: 189, bio: 'Specializes in sports medicine and joint replacement surgery.', consultationFee: 200 },
      { fullName: 'Lisa Anderson', email: 'lisa.a@telehealth.com', specialization: 'Dermatology', experience: 8, qualification: 'MD, FAAD', licenseNumber: 'DER-005', rating: 4.9, totalReviews: 521, bio: 'Expert in medical and cosmetic dermatology treatments.', consultationFee: 140 },
      { fullName: 'David Kim', email: 'david.k@telehealth.com', specialization: 'Cardiology', experience: 20, qualification: 'MD, FACC', licenseNumber: 'CAR-006', rating: 4.9, totalReviews: 687, bio: 'Renowned cardiologist with expertise in heart failure management.', consultationFee: 170 },
      { fullName: 'Amanda Foster', email: 'amanda.f@telehealth.com', specialization: 'Gynecology', experience: 14, qualification: 'MD, FACOG', licenseNumber: 'GYN-007', rating: 4.8, totalReviews: 345, bio: 'Provides comprehensive women’s health services with empathy.', consultationFee: 135 },
      { fullName: 'Robert Johnson', email: 'robert.j@telehealth.com', specialization: 'Urology', experience: 16, qualification: 'MD, FACS', licenseNumber: 'URO-008', rating: 4.6, totalReviews: 234, bio: 'Specialist in minimally invasive urological surgery.', consultationFee: 160 },
      { fullName: 'Jennifer Lee', email: 'jennifer.l@telehealth.com', specialization: 'Ophthalmology', experience: 11, qualification: 'MD, FAAO', licenseNumber: 'Oph-009', rating: 4.8, totalReviews: 456, bio: 'Expert in cataract surgery and vision correction.', consultationFee: 145 },
      { fullName: 'Christopher Brown', email: 'chris.b@telehealth.com', specialization: 'ENT', experience: 13, qualification: 'MD, FACS', licenseNumber: 'ENT-010', rating: 4.7, totalReviews: 287, bio: 'Specializes in treating ear, nose, and throat conditions.', consultationFee: 130 },
      { fullName: 'Nicole Martinez', email: 'nicole.m@telehealth.com', specialization: 'Psychiatry', experience: 9, qualification: 'MD, FAPA', licenseNumber: 'PSY-011', rating: 4.9, totalReviews: 567, bio: 'Provides mental health treatment with a holistic approach.', consultationFee: 175 },
      { fullName: 'Daniel Wilson', email: 'daniel.w@telehealth.com', specialization: 'Gastroenterology', experience: 17, qualification: 'MD, FACG', licenseNumber: 'GAS-012', rating: 4.8, totalReviews: 312, bio: 'Expert in digestive health and liver diseases.', consultationFee: 190 },
      { fullName: 'Rachel Taylor', email: 'rachel.t@telehealth.com', specialization: 'Endocrinology', experience: 12, qualification: 'MD, FACE', licenseNumber: 'END-013', rating: 4.9, totalReviews: 423, bio: 'Specializes in diabetes and thyroid disorders.', consultationFee: 155 },
      { fullName: 'Kevin Anderson', email: 'kevin.a@telehealth.com', specialization: 'Nephrology', experience: 14, qualification: 'MD, ASN', licenseNumber: 'NEP-014', rating: 4.7, totalReviews: 256, bio: 'Expert in kidney diseases and hypertension management.', consultationFee: 165 },
      { fullName: 'Samantha White', email: 'samantha.w@telehealth.com', specialization: 'Pulmonology', experience: 11, qualification: 'MD, FCCP', licenseNumber: 'PUL-015', rating: 4.8, totalReviews: 334, bio: 'Specializes in respiratory health and sleep disorders.', consultationFee: 148 },
      { fullName: 'Anthony Harris', email: 'anthony.h@telehealth.com', specialization: 'Oncology', experience: 19, qualification: 'MD, FASCO', licenseNumber: 'ONC-016', rating: 4.9, totalReviews: 478, bio: 'Provides compassionate cancer care and treatment.', consultationFee: 220 },
      { fullName: 'Victoria Clark', email: 'victoria.c@telehealth.com', specialization: 'Rheumatology', experience: 10, qualification: 'MD, ACR', licenseNumber: 'RHE-017', rating: 4.7, totalReviews: 234, bio: 'Expert in autoimmune and inflammatory conditions.', consultationFee: 158 },
      { fullName: 'Benjamin Lee', email: 'benjamin.l@telehealth.com', specialization: 'Plastic Surgery', experience: 15, qualification: 'MD, FACS', licenseNumber: 'PLA-018', rating: 4.8, totalReviews: 389, bio: 'Specializes in reconstructive and cosmetic surgery.', consultationFee: 250 },
      { fullName: 'Megan Thompson', email: 'megan.t@telehealth.com', specialization: 'Family Medicine', experience: 8, qualification: 'MD, FAAFP', licenseNumber: 'FAM-019', rating: 4.9, totalReviews: 567, bio: 'Primary care physician for the whole family.', consultationFee: 110 },
      { fullName: 'Andrew Garcia', email: 'andrew.g@telehealth.com', specialization: 'Emergency Medicine', experience: 16, qualification: 'MD, FACEP', licenseNumber: 'EME-020', rating: 4.6, totalReviews: 189, bio: 'Expert in emergency and urgent care medicine.', consultationFee: 168 },
      { fullName: 'Sophia Rodriguez', email: 'sophia.r@telehealth.com', specialization: 'Allergy & Immunology', experience: 12, qualification: 'MD, ACAAI', licenseNumber: 'ALL-021', rating: 4.8, totalReviews: 312, bio: 'Specializes in treating allergies and immune disorders.', consultationFee: 142 },
      { fullName: 'Ryan Lewis', email: 'ryan.l@telehealth.com', specialization: 'Neurosurgery', experience: 21, qualification: 'MD, FAANS', licenseNumber: 'NES-022', rating: 4.9, totalReviews: 234, bio: 'Highly skilled neurosurgeon with extensive experience.', consultationFee: 300 },
    ];

    for (let i = 0; i < doctorsData.length; i++) {
      const user = new User({
        email: doctorsData[i].email,
        password: 'doctor123',
        role: 'doctor',
        fullName: doctorsData[i].fullName,
        mobileNumber: `98765432${10 + i}`
      });
      await user.save();

      await Doctor.create({
      user: user._id,
      specialization: doctorsData[i].specialization,
      experience: doctorsData[i].experience,
      qualification: doctorsData[i].qualification,
      licenseNumber: doctorsData[i].licenseNumber,
      bio: doctorsData[i].bio,
      consultationFee: doctorsData[i].consultationFee,
      isAvailable: true,
      isApproved: true,
      rating: doctorsData[i].rating,
      totalReviews: doctorsData[i].totalReviews
    });
    }

    console.log(`✅ ${doctorsData.length} doctors created`);

    // Create 5 patients
    const patientsData = [
      { fullName: 'John Doe', email: 'john.d@telehealth.com', gender: 'male', bloodGroup: 'O+', dateOfBirth: new Date(1990, 0, 15), address: '123 Main St, City' },
      { fullName: 'Jane Smith', email: 'jane.s@telehealth.com', gender: 'female', bloodGroup: 'A+', dateOfBirth: new Date(1992, 3, 22), address: '456 Oak Ave, Town' },
      { fullName: 'Mike Johnson', email: 'mike.j@telehealth.com', gender: 'male', bloodGroup: 'B+', dateOfBirth: new Date(1988, 7, 10), address: '789 Pine Rd, Village' },
      { fullName: 'Sarah Lee', email: 'sarah.l@telehealth.com', gender: 'female', bloodGroup: 'AB+', dateOfBirth: new Date(1995, 10, 5), address: '101 Cedar Ln, Borough' },
      { fullName: 'Tom Wilson', email: 'tom.w@telehealth.com', gender: 'male', bloodGroup: 'O-', dateOfBirth: new Date(1985, 5, 30), address: '202 Maple Dr, Hamlet' },
    ];

    for (let i = 0; i < patientsData.length; i++) {
      const user = new User({
        email: patientsData[i].email,
        password: 'patient123',
        role: 'patient',
        fullName: patientsData[i].fullName,
        mobileNumber: `98765433${10 + i}`
      });
      await user.save();

      await Patient.create({
        user: user._id,
        dateOfBirth: patientsData[i].dateOfBirth,
        gender: patientsData[i].gender,
        bloodGroup: patientsData[i].bloodGroup,
        address: patientsData[i].address,
        emergencyContact: `98765434${10 + i}`,
        medicalHistory: 'No major issues',
        allergies: 'None'
      });
    }

    console.log(`✅ ${patientsData.length} patients created`);
    console.log('\n🌱 Seed data completed successfully!');
    console.log('\n🔑 Test Credentials:');
    console.log('Admin: admin@telehealth.com / admin123');
    console.log('Doctors: any email from above / doctor123');
    console.log('Patients: any email from above / patient123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
