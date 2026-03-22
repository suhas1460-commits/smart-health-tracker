const express = require('express');
const auth = require('../middleware/auth');
const { getDetailedHealthReport, getWearableStats } = require('../controllers/healthController');

const router = express.Router();

router.get('/report', auth, getDetailedHealthReport);
router.get('/wearable', auth, getWearableStats);

module.exports = router;
