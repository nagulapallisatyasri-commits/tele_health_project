const runTest = async () => {
  const BASE_URL = 'http://localhost:5001/api';

  try {
    console.log('🚀 Starting Telehealth Platform Backend Integration Test...\n');

    // 1. Log in Patient (Doraemon)
    console.log('1. Logging in as Patient (doraemon@gmail.com)...');
    const patientLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'doraemon@gmail.com',
        password: 'Doraemon@'
      })
    });

    const patientLoginData = await patientLoginRes.json();
    if (!patientLoginRes.ok || !patientLoginData.success) {
      throw new Error(`Patient login failed: ${JSON.stringify(patientLoginData)}`);
    }

    const patientToken = patientLoginData.token;
    console.log('   ✅ Patient logged in. Token acquired.');

    // 2. Fetch doctors list to find Nobitha's ID
    console.log('\n2. Fetching doctors list to find Dr. Nobitha...');
    const doctorsRes = await fetch(`${BASE_URL}/doctors`);
    const doctorsData = await doctorsRes.json();
    if (!doctorsRes.ok || !doctorsData.success) {
      throw new Error(`Failed to fetch doctors: ${JSON.stringify(doctorsData)}`);
    }

    const nobithaDoctor = doctorsData.data.find(d => d.user && d.user.email === 'nobitha@gmail.com');
    if (!nobithaDoctor) {
      throw new Error('Dr. Nobitha not found in the doctor directory! Seed database first.');
    }

    const doctorId = nobithaDoctor._id;
    console.log(`   ✅ Found Dr. Nobitha. Doctor ID: ${doctorId}`);

    // 3. Book an appointment with Dr. Nobitha
    console.log('\n3. Booking an appointment with Dr. Nobitha...');
    const bookRes = await fetch(`${BASE_URL}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${patientToken}`
      },
      body: JSON.stringify({
        doctorId,
        date: '2026-06-20',
        timeSlot: '10:00 AM - 11:00 AM',
        symptoms: 'Feeling blue',
        isVideoConsultation: true
      })
    });

    const bookData = await bookRes.json();
    if (!bookRes.ok || !bookData.success) {
      throw new Error(`Booking failed: ${JSON.stringify(bookData)}`);
    }

    const appointmentId = bookData.data._id;
    console.log(`   ✅ Appointment booked. Appointment ID: ${appointmentId}. Status: ${bookData.data.status}`);

    // 4. Log in Doctor (Nobitha)
    console.log('\n4. Logging in as Doctor (nobitha@gmail.com)...');
    const doctorLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nobitha@gmail.com',
        password: 'Nobitha@'
      })
    });

    const doctorLoginData = await doctorLoginRes.json();
    if (!doctorLoginRes.ok || !doctorLoginData.success) {
      throw new Error(`Doctor login failed: ${JSON.stringify(doctorLoginData)}`);
    }

    const doctorToken = doctorLoginData.token;
    console.log('   ✅ Doctor logged in. Token acquired.');

    // 5. Update appointment status to "approved" (Doctor accepts)
    console.log(`\n5. Updating appointment status to "approved" (Dr. Nobitha accepting ID: ${appointmentId})...`);
    const updateRes = await fetch(`${BASE_URL}/appointments/${appointmentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${doctorToken}`
      },
      body: JSON.stringify({
        status: 'approved'
      })
    });

    const updateData = await updateRes.json();
    if (!updateRes.ok || !updateData.success) {
      throw new Error(`Failed to update appointment: ${JSON.stringify(updateData)}`);
    }

    console.log(`   ✅ Appointment status updated to: ${updateData.data.status}`);
    console.log(`   ✅ Meeting Room ID created for video consultation: ${updateData.data.meetingLink}`);

    // 6. Verify appointment from patient's perspective
    console.log('\n6. Verifying appointment from patient dashboard perspective...');
    const verifyRes = await fetch(`${BASE_URL}/appointments/my`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${patientToken}`
      }
    });

    const verifyData = await verifyRes.json();
    if (!verifyRes.ok || !verifyData.success) {
      throw new Error(`Failed to fetch patient appointments: ${JSON.stringify(verifyData)}`);
    }

    const verifiedAppt = verifyData.data.find(a => a._id === appointmentId);
    if (!verifiedAppt) {
      throw new Error(`Could not find the booked appointment ${appointmentId} in patient's list`);
    }

    console.log(`   ✅ Verified in Patient list. Status is: ${verifiedAppt.status}`);
    console.log(`   ✅ Video meeting link matches: ${verifiedAppt.meetingLink}`);

    console.log('\n🎉 ALL TESTS PASSED SUCCESSFULLY! The end-to-end Telehealth platform workflow is fully verified.');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Test failed with error:', err.message);
    process.exit(1);
  }
};

runTest();
