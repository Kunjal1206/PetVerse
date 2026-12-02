const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

router.post('/webhook', bookingController.handleWebhook);

module.exports = router;
