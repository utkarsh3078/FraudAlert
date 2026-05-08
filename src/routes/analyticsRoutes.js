const express = require('express');

const { getOverview, getTrends } = require('../controllers/analyticsController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/overview', authenticate, authorizeRoles('admin'), getOverview);
router.get('/trends', authenticate, authorizeRoles('admin'), getTrends);

module.exports = router;
