const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billing.controller');
const { authMiddleware } = require('../middleware/auth');

router.get('/me', authMiddleware, billingController.getMyBilling);
router.post('/', authMiddleware, billingController.createBilling);

module.exports = router;
