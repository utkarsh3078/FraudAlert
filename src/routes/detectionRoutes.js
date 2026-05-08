const express = require('express');

const { detectFraud, getDetectionStatus } = require('../controllers/detectionController');
const { authenticate } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', authenticate, detectFraud);
router.post('/status', authenticate, getDetectionStatus);

module.exports = router;
