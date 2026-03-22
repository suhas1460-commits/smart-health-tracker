const express = require('express');
const auth = require('../middleware/auth');
const { handleChat } = require('../controllers/chatController');

const router = express.Router();

router.post('/', auth, handleChat);

module.exports = router;
