const express = require('express');

const { createReport, getReports } = require('../controllers/reportController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', authenticate, createReport);
router.get('/', authenticate, authorizeRoles('admin'), getReports);

module.exports = router;
