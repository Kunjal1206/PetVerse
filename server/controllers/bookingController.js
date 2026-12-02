const bookingPaymentService = require('../services/bookingPaymentService');

async function createOrder(req, res, next) {
  try {
    const idempotencyKey = req.header('X-Idempotency-Key') || req.body.idempotencyKey;
    const { serviceId, petSpecies, petName, checkIn, checkOut, notes } = req.body;

    const orderResult = await bookingPaymentService.createOrder(req.user.id, {
      serviceId,
      petSpecies,
      petName,
      checkIn,
      checkOut,
      notes,
      idempotencyKey
    });

    res.status(201).json(orderResult);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
}

async function createStripeCheckout(req, res, next) {
  try {
    const idempotencyKey = req.header('X-Idempotency-Key') || req.body.idempotencyKey;
    const { serviceId, petSpecies, petName, checkIn, checkOut, notes } = req.body;
    const clientOrigin = req.header('origin');

    const checkoutResult = await bookingPaymentService.createStripeCheckoutSession(req.user.id, {
      serviceId,
      petSpecies,
      petName,
      checkIn,
      checkOut,
      notes,
      idempotencyKey,
      clientOrigin
    });

    res.status(201).json(checkoutResult);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
}

async function verifyStripeCheckout(req, res, next) {
  try {
    const sessionId = req.query.session_id || req.body?.session_id;
    const booking = await bookingPaymentService.verifyStripeSession(req.user.id, sessionId);

    res.json({
      success: true,
      verified: true,
      booking,
      paymentId: booking.payment_id || booking.stripe_session_id
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
}

async function verifyPayment(req, res, next) {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    const booking = await bookingPaymentService.verifyPayment(req.user.id, {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    res.json({ verified: true, booking });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const list = await bookingPaymentService.getUserBookings(req.user.id);
    res.json(list);
  } catch (error) {
    next(error);
  }
}

async function handleWebhook(req, res, next) {
  try {
    const stripeSig = req.header('stripe-signature');
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(JSON.stringify(req.body || {}), 'utf8');

    if (stripeSig) {
      const result = await bookingPaymentService.handleStripeWebhook(rawBody, stripeSig);
      return res.json(result);
    }

    const signature = req.header('x-razorpay-signature');
    const result = await bookingPaymentService.handleWebhook(rawBody, signature);
    res.json(result);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
}

module.exports = {
  createOrder,
  createStripeCheckout,
  verifyPayment,
  verifyStripeCheckout,
  getMyBookings,
  handleWebhook
};
