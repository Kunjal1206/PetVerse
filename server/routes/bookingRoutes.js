const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, bookingController.getMyBookings);
router.post('/checkout', authMiddleware, bookingController.createStripeCheckout);
router.get('/verify', authMiddleware, bookingController.verifyStripeCheckout);
router.post('/create-order', authMiddleware, bookingController.createOrder);
router.post('/verify-payment', authMiddleware, bookingController.verifyPayment);

module.exports = router;
