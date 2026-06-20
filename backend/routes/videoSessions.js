const express = require('express');
const { protect } = require('../middlewares/auth');
const VideoSession = require('../models/VideoSession');

const router = express.Router();

router.get('/:roomId', protect, async (req, res) => {
  try {
    const session = await VideoSession.findOne({ roomId: req.params.roomId })
      .populate('patient')
      .populate('doctor')
      .populate('appointment');
    res.json({ success: true, data: session });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
