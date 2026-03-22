const express = require('express');
const auth = require('../middleware/auth');
const { getWeeklySummary, getHealthScore, getAchievements, checkAndAwardAchievements } = require('../controllers/analyticsController');

const router = express.Router();

router.get('/weekly', auth, getWeeklySummary);
router.get('/score', auth, getHealthScore);
router.get('/achievements', auth, getAchievements);
router.post('/check-achievements', auth, async (req, res) => {
  try {
    const newAchievements = await checkAndAwardAchievements(req.userId);
    res.json(newAchievements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
