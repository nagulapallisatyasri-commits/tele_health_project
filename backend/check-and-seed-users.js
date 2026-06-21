const mongoose = require('mongoose');
const User = require('./models/User');
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
require('dotenv').config();

const setup = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/telehealth');
    console.log('Connected to MongoDB');

    // 1. Check patient Doraemon
    let doraemonUser = await User.findOne({ email: 'doraemon@gmail.com' });
    if (!doraemonUser) {
      doraemonUser = await User.create({
        email: 'doraemon@gmail.com',
        password: 'Doraemon@', // password will be hashed by pre-save hook
        role: 'patient',
        fullName: 'Doraemon',
        mobileNumber: '1234567890'
      });

      await Patient.create({
        user: doraemonUser._id,
        dateOfBirth: new Date(2000, 8, 3),
        gender: 'male',
        bloodGroup: 'O+',
        address: '22nd Century Tokyo'
      });
      console.log('Patient Doraemon created successfully');
    } else {
      console.log('Patient Doraemon already exists');
    }

    // 2. Check doctor Nobitha
    let nobithaUser = await User.findOne({ email: 'nobitha@gmail.com' });
    if (!nobithaUser) {
      nobithaUser = await User.create({
        email: 'nobitha@gmail.com',
        password: 'Nobitha@', // password will be hashed by pre-save hook
        role: 'doctor',
        fullName: 'Nobitha',
        mobileNumber: '9876543210'
      });

      await Doctor.create({
        user: nobithaUser._id,
        specialization: 'Pediatrics',
        experience: 5,
        qualification: 'MBBS',
        licenseNumber: 'LIC987654',
        bio: 'Compassionate pediatric care for kids.',
        consultationFee: 100,
        rating: 4.9,
        totalReviews: 10,
        isAvailable: true,
        isApproved: true
      });
      console.log('Doctor Nobitha created successfully');
    } else {
      console.log('Doctor Nobitha already exists');
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

setup();
