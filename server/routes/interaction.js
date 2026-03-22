const express = require('express');
const auth = require('../middleware/auth');
const { processVoiceLog } = require('../controllers/interactionController');

const router = express.Router();

router.post('/voice', auth, processVoiceLog);

module.exports = router;
