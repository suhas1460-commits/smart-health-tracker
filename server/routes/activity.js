const express = require('express');
const auth = require('../middleware/auth');
const { addActivity, getActivities, getWeeklyActivities, deleteActivity } = require('../controllers/activityController');

const router = express.Router();

router.post('/', auth, addActivity);
router.get('/', auth, getActivities);
router.get('/weekly', auth, getWeeklyActivities);
router.delete('/:id', auth, deleteActivity);

module.exports = router;
