const express = require('express');
const multer = require('multer');
const auth = require('../middleware/auth');
const { addMeal, getTodayMeals, deleteMeal, photoDetect } = require('../controllers/dietController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.get('/today', auth, getTodayMeals);
router.post('/', auth, addMeal);
router.post('/photo-detect', auth, upload.single('image'), photoDetect);
router.delete('/:id', auth, deleteMeal);

module.exports = router;
