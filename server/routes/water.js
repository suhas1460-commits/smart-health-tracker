const express = require('express');
const auth = require('../middleware/auth');
const { getWaterToday, updateWater } = require('../controllers/waterController');

const router = express.Router();

router.get('/today', auth, getWaterToday);
router.put('/update', auth, updateWater);

module.exports = router;
