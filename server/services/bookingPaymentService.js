const crypto = require('crypto');
const Razorpay = require('razorpay');
const Stripe = require('stripe');
const db = require('../config/db');
const mockData = require('../seed/mockData');

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey || secretKey === 'sk_test_xxx' || !secretKey.startsWith('sk_')) {
    const err = new Error(
      'Stripe test secret key is not configured. Set STRIPE_SECRET_KEY in server/.env.'
    );
    err.statusCode = 503;
    throw err;
  }
  return new Stripe(secretKey);
}

function resolveClientBaseUrl(clientOrigin) {
  if (typeof clientOrigin === 'string' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(clientOrigin)) {
    return clientOrigin.replace(/\/+$/, '');
  }
  return (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
}

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId.includes('yourKeyIdHere') || keySecret.includes('yourSecret')) {
    const err = new Error(
      'Razorpay test credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.'
    );
    err.statusCode = 503;
    throw err;
  }

  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret
  };
}

function safeCompareHex(expectedHex, providedHex) {
  if (!expectedHex || !providedHex || typeof providedHex !== 'string') return false;
  const a = Buffer.from(expectedHex, 'utf8');
  const b = Buffer.from(providedHex, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const NEARBY_VENUE_PROVIDERS = {
  n2: {
    id: 'n2',
    name: 'Dr. Chawla Pet Clinic & Diagnostic',
    type: 'vet',
    price: 600.0,
    location: 'Delhi'
  },
  n3: {
    id: 'n3',
    name: 'Groom & Glow Pet Spa',
    type: 'grooming',
    price: 950.0,
    location: 'Delhi'
  },
  n6: {
    id: 'n6',
    name: 'Care 24x7 Veterinary Hospital',
    type: 'vet',
    price: 600.0,
    location: 'Bangalore'
  },
  n8: {
    id: 'n8',
    name: 'Karan Homestay Boarding',
    type: 'boarding',
    price: 700.0,
    location: 'Mumbai'
  }
};

async function resolveProvider(serviceId) {
  if (!db.getIsFallback()) {
    try {
      const res = await db.pool.query('SELECT * FROM service_providers WHERE id = $1', [serviceId]);
      if (res.rows[0]) return res.rows[0];
    } catch (err) {
      console.warn('Service provider DB lookup fallback:', err.message);
    }
  }
  return (
    mockData.serviceProviders.find((p) => p.id === serviceId) ||
    NEARBY_VENUE_PROVIDERS[serviceId] ||
    null
  );
}

function computeBookingDays(checkIn, checkOut) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    const err = new Error('Valid check-in and check-out dates are required.');
    err.statusCode = 400;
    throw err;
  }
  const diffMs = end.getTime() - start.getTime();
  if (diffMs <= 0) {
    const err = new Error('Check-out date must be after check-in date.');
    err.statusCode = 400;
    throw err;
  }
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

async function prepareBookingDetails(userId, { serviceId, petSpecies, petName, checkIn, checkOut, notes, idempotencyKey }) {
  if (!serviceId) {
    const err = new Error('Service ID is required.');
    err.statusCode = 400;
    throw err;
  }
  if (!petName || !String(petName).trim()) {
    const err = new Error('Pet name is required.');
    err.statusCode = 400;
    throw err;
  }

  const provider = await resolveProvider(serviceId);
  if (!provider) {
    const err = new Error('Selected service provider not found.');
    err.statusCode = 404;
    throw err;
  }

  const days = computeBookingDays(checkIn, checkOut);
  const ratePerDay = Number(provider.price);
  const amountRupees = Number((days * ratePerDay).toFixed(2));
  const amountPaise = Math.round(amountRupees * 100);

  const normalizedKey =
    idempotencyKey ||
    crypto
      .createHash('sha256')
      .update(`${userId}:${serviceId}:${checkIn}:${checkOut}:${petName.trim().toLowerCase()}`)
      .digest('hex')
      .slice(0, 32);

  return {
    provider,
    days,
    ratePerDay,
    amountRupees,
    amountPaise,
    normalizedKey,
    petSpecies: petSpecies || 'dog',
    trimmedPetName: petName.trim(),
    cleanedNotes: notes || ''
  };
}

async function createOrder(userId, { serviceId, petSpecies, petName, checkIn, checkOut, notes, idempotencyKey }) {
  const {
    amountRupees,
    amountPaise,
    normalizedKey
  } = await prepareBookingDetails(userId, { serviceId, petSpecies, petName, checkIn, checkOut, notes, idempotencyKey });

  // Idempotency check: reuse existing PENDING_PAYMENT booking + Razorpay order
  if (db.getIsFallback()) {
    const existing = mockData.bookings.find(
      (b) => b.user_id === userId && b.idempotency_key === normalizedKey
    );
    if (existing && existing.razorpay_order_id && existing.status === 'PENDING_PAYMENT') {
      const { keyId } = getRazorpayClient();
      return {
        orderId: existing.razorpay_order_id,
        amount: Math.round(Number(existing.amount) * 100),
        amountRupees: Number(existing.amount),
        currency: 'INR',
        keyId,
        bookingId: existing.id
      };
    }
  } else {
    try {
      const existingRes = await db.pool.query(
        'SELECT * FROM bookings WHERE user_id = $1 AND idempotency_key = $2 LIMIT 1',
        [userId, normalizedKey]
      );
      const existing = existingRes.rows[0];
      if (existing && existing.razorpay_order_id && existing.status === 'PENDING_PAYMENT') {
        const { keyId } = getRazorpayClient();
        return {
          orderId: existing.razorpay_order_id,
          amount: Math.round(Number(existing.amount) * 100),
          amountRupees: Number(existing.amount),
          currency: existing.currency || 'INR',
          keyId,
          bookingId: existing.id
        };
      }
    } catch (err) {
      console.warn('Idempotency DB lookup skipped:', err.message);
    }
  }

  const { client, keyId } = getRazorpayClient();
  const bookingId = crypto.randomUUID();

  // Create Razorpay order on backend (amount in paise)
  const rzpOrder = await client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: bookingId,
    notes: {
      bookingId,
      serviceId,
      userId,
      petName: petName.trim()
    }
  });

  const now = new Date().toISOString();
  const bookingRow = {
    id: bookingId,
    user_id: userId,
    service_id: serviceId,
    pet_species: petSpecies || 'dog',
    pet_name: petName.trim(),
    check_in: checkIn,
    check_out: checkOut,
    notes: notes || '',
    amount: amountRupees,
    currency: 'INR',
    status: 'PENDING_PAYMENT',
    payment_status: 'PENDING',
    razorpay_order_id: rzpOrder.id,
    idempotency_key: normalizedKey,
    created_at: now,
    updated_at: now
  };

  if (db.getIsFallback()) {
    mockData.bookings.unshift(bookingRow);
  } else {
    await db.pool.query(
      `INSERT INTO bookings (
        id, user_id, service_id, pet_species, pet_name, check_in, check_out,
        notes, amount, currency, status, payment_status, razorpay_order_id, idempotency_key
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'INR','PENDING_PAYMENT','PENDING',$10,$11)`,
      [
        bookingId,
        userId,
        serviceId,
        bookingRow.pet_species,
        bookingRow.pet_name,
        checkIn,
        checkOut,
        bookingRow.notes,
        amountRupees,
        rzpOrder.id,
        normalizedKey
      ]
    );
  }

  return {
    orderId: rzpOrder.id,
    amount: amountPaise,
    amountRupees,
    currency: rzpOrder.currency || 'INR',
    keyId,
    bookingId
  };
}

async function createStripeCheckoutSession(
  userId,
  { serviceId, petSpecies, petName, checkIn, checkOut, notes, idempotencyKey, clientOrigin }
) {
  const {
    provider,
    days,
    amountRupees,
    amountPaise,
    normalizedKey,
    petSpecies: normalizedSpecies,
    trimmedPetName,
    cleanedNotes
  } = await prepareBookingDetails(userId, { serviceId, petSpecies, petName, checkIn, checkOut, notes, idempotencyKey });

  const stripe = getStripeClient();
  const clientBaseUrl = resolveClientBaseUrl(clientOrigin);

  // Reuse an open PENDING_PAYMENT Stripe Checkout session if idempotencyKey matches
  let existingBooking = null;
  if (db.getIsFallback()) {
    existingBooking = mockData.bookings.find(
      (b) => b.user_id === userId && b.idempotency_key === normalizedKey
    );
  } else {
    try {
      const existingRes = await db.pool.query(
        'SELECT * FROM bookings WHERE user_id = $1 AND idempotency_key = $2 LIMIT 1',
        [userId, normalizedKey]
      );
      existingBooking = existingRes.rows[0] || null;
    } catch (err) {
      console.warn('Stripe idempotency DB lookup skipped:', err.message);
    }
  }

  if (existingBooking && existingBooking.stripe_session_id && existingBooking.status === 'PENDING_PAYMENT') {
    try {
      const existingSession = await stripe.checkout.sessions.retrieve(existingBooking.stripe_session_id);
      if (existingSession && existingSession.status === 'open' && existingSession.url) {
        return {
          url: existingSession.url,
          sessionId: existingSession.id,
          bookingId: existingBooking.id,
          amount: Math.round(Number(existingBooking.amount) * 100),
          amountRupees: Number(existingBooking.amount),
          currency: 'inr'
        };
      }
    } catch (err) {
      console.warn('Existing Stripe session reuse skipped:', err.message);
    }
  }

  const bookingId = crypto.randomUUID();

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    allowed_payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'inr',
          product_data: {
            name: `${provider.name} — ${trimmedPetName} (${days} day${days > 1 ? 's' : ''})`,
            description: `${String(provider.type || 'Pet Care').toUpperCase()} • ${checkIn} to ${checkOut}`
          },
          unit_amount: amountPaise
        },
        quantity: 1
      }
    ],
    metadata: {
      bookingId,
      serviceId: String(serviceId),
      userId: String(userId),
      petName: trimmedPetName
    },
    success_url: `${clientBaseUrl}/booking-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientBaseUrl}/booking-cancelled?booking_id=${bookingId}`
  });

  const now = new Date().toISOString();
  const bookingRow = {
    id: bookingId,
    user_id: userId,
    service_id: serviceId,
    pet_species: normalizedSpecies,
    pet_name: trimmedPetName,
    check_in: checkIn,
    check_out: checkOut,
    notes: cleanedNotes,
    amount: amountRupees,
    currency: 'INR',
    status: 'PENDING_PAYMENT',
    payment_status: 'PENDING',
    stripe_session_id: session.id,
    idempotency_key: normalizedKey,
    created_at: now,
    updated_at: now
  };

  if (db.getIsFallback()) {
    mockData.bookings.unshift(bookingRow);
  } else {
    await db.pool.query(
      `INSERT INTO bookings (
        id, user_id, service_id, pet_species, pet_name, check_in, check_out,
        notes, amount, currency, status, payment_status, stripe_session_id, idempotency_key
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'INR','PENDING_PAYMENT','PENDING',$10,$11)`,
      [
        bookingId,
        userId,
        serviceId,
        normalizedSpecies,
        trimmedPetName,
        checkIn,
        checkOut,
        cleanedNotes,
        amountRupees,
        session.id,
        normalizedKey
      ]
    );
  }

  return {
    url: session.url,
    sessionId: session.id,
    bookingId,
    amount: amountPaise,
    amountRupees,
    currency: 'inr'
  };
}

function recordFallbackConfirmation({
  booking,
  paymentRef,
  gatewayName,
  gatewayApp,
  notificationTitle,
  method,
  paymentFields,
  now
}) {
  mockData.payments.unshift({
    id: crypto.randomUUID(),
    booking_id: booking.id,
    user_id: booking.user_id,
    amount: booking.amount,
    currency: booking.currency || 'INR',
    method,
    status: 'captured',
    paid_at: now,
    created_at: now,
    ...paymentFields
  });

  const provider = mockData.serviceProviders.find((p) => p.id === booking.service_id);
  mockData.transactions.unshift({
    id: `txn-${crypto.randomUUID().slice(0, 8)}`,
    booking_id: booking.id,
    user_id: booking.user_id,
    pet_id: null,
    title: `${provider?.type ? provider.type.toUpperCase() : 'Service'} Reservation — ${booking.pet_name}`,
    category: 'service_booking',
    provider_name: provider?.name || 'PetVerse Partner',
    date_label: `${booking.check_in} to ${booking.check_out}`,
    amount: booking.amount,
    tax_amount: 0,
    total_amount: booking.amount,
    payment_method: gatewayName,
    upi_id: gatewayName === 'Stripe Card Checkout' ? 'Card •••• 4242' : 'Card •••• 4242',
    upi_app: gatewayApp,
    transaction_ref: paymentRef,
    status: 'completed',
    timestamp: now
  });

  mockData.notifications.unshift({
    id: crypto.randomUUID(),
    user_id: booking.user_id,
    title: notificationTitle,
    message: `Reservation for ${booking.pet_name} is confirmed! Payment ID: ${paymentRef}.`,
    read: false,
    created_at: now
  });
}

async function confirmBookingAndRecordPayment({
  bookingId,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  method = 'upi'
}) {
  const now = new Date().toISOString();

  if (db.getIsFallback()) {
    const booking = mockData.bookings.find(
      (b) => (bookingId && b.id === bookingId) || b.razorpay_order_id === razorpay_order_id
    );
    if (!booking) {
      const err = new Error('Booking record not found for order verification.');
      err.statusCode = 404;
      throw err;
    }

    const existingPay = mockData.payments.find(
      (p) => p.razorpay_payment_id === razorpay_payment_id
    );
    if (!existingPay) {
      recordFallbackConfirmation({
        booking,
        paymentRef: razorpay_payment_id,
        gatewayName: 'Razorpay UPI',
        gatewayApp: 'Razorpay Checkout',
        notificationTitle: 'Booking Confirmed via Razorpay',
        method,
        paymentFields: {
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature: razorpay_signature || null
        },
        now
      });
    }

    booking.status = 'CONFIRMED';
    booking.payment_status = 'PAID';
    booking.updated_at = now;

    const provider = mockData.serviceProviders.find((p) => p.id === booking.service_id);
    return {
      ...booking,
      provider_name: provider?.name || 'PetVerse Care Partner',
      razorpay_payment_id
    };
  }

  // PostgreSQL flow
  const bookingRes = await db.pool.query(
    'SELECT * FROM bookings WHERE id = $1 OR razorpay_order_id = $2 LIMIT 1',
    [bookingId || null, razorpay_order_id]
  );
  const booking = bookingRes.rows[0];
  if (!booking) {
    const err = new Error('Booking record not found for order verification.');
    err.statusCode = 404;
    throw err;
  }

  await db.pool.query(
    `UPDATE bookings SET status = 'CONFIRMED', payment_status = 'PAID', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
    [booking.id]
  );

  await db.pool.query(
    `INSERT INTO payments (
      booking_id, user_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, currency, method, status
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'captured')
    ON CONFLICT (razorpay_payment_id) DO NOTHING`,
    [
      booking.id,
      booking.user_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature || null,
      booking.amount,
      booking.currency || 'INR',
      method
    ]
  );

  const updatedRes = await db.pool.query(
    `SELECT b.*, p.name AS provider_name
     FROM bookings b
     LEFT JOIN service_providers p ON b.service_id = p.id
     WHERE b.id = $1`,
    [booking.id]
  );

  return {
    ...updatedRes.rows[0],
    razorpay_payment_id
  };
}

async function verifyPayment(userId, { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    const err = new Error('Missing Razorpay payment verification fields.');
    err.statusCode = 400;
    throw err;
  }

  const { keySecret } = getRazorpayClient();
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (!safeCompareHex(expectedSignature, razorpay_signature)) {
    const err = new Error('Invalid Razorpay payment signature.');
    err.statusCode = 400;
    throw err;
  }

  // Ensure the booking belongs to the calling user
  if (db.getIsFallback()) {
    const booking = mockData.bookings.find(
      (b) => (bookingId && b.id === bookingId) || b.razorpay_order_id === razorpay_order_id
    );
    if (booking && booking.user_id !== userId) {
      const err = new Error('Forbidden: Booking belongs to another account.');
      err.statusCode = 403;
      throw err;
    }
  } else {
    const ownerCheck = await db.pool.query(
      'SELECT user_id FROM bookings WHERE id = $1 OR razorpay_order_id = $2 LIMIT 1',
      [bookingId || null, razorpay_order_id]
    );
    if (ownerCheck.rows[0] && ownerCheck.rows[0].user_id !== userId) {
      const err = new Error('Forbidden: Booking belongs to another account.');
      err.statusCode = 403;
      throw err;
    }
  }

  return await confirmBookingAndRecordPayment({
    bookingId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    method: 'upi'
  });
}

async function handleWebhook(rawBodyBuffer, signatureHeader) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    const err = new Error('RAZORPAY_WEBHOOK_SECRET is not configured.');
    err.statusCode = 503;
    throw err;
  }

  const expectedSig = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBodyBuffer)
    .digest('hex');

  if (!safeCompareHex(expectedSig, signatureHeader)) {
    const err = new Error('Invalid webhook signature.');
    err.statusCode = 400;
    throw err;
  }

  const eventPayload = JSON.parse(rawBodyBuffer.toString('utf8'));
  const eventType = eventPayload.event;
  const paymentEntity = eventPayload.payload?.payment?.entity;

  if (!paymentEntity) {
    return { received: true, ignored: true };
  }

  const razorpay_order_id = paymentEntity.order_id;
  const razorpay_payment_id = paymentEntity.id;
  const bookingId = paymentEntity.notes?.bookingId || null;

  if (eventType === 'payment.captured') {
    await confirmBookingAndRecordPayment({
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature: signatureHeader,
      method: paymentEntity.method || 'upi'
    });
    return { received: true, event: eventType, status: 'CONFIRMED' };
  }

  if (eventType === 'payment.failed') {
    if (db.getIsFallback()) {
      const booking = mockData.bookings.find(
        (b) => (bookingId && b.id === bookingId) || b.razorpay_order_id === razorpay_order_id
      );
      if (booking && booking.status !== 'CONFIRMED') {
        booking.payment_status = 'FAILED';
        booking.updated_at = new Date().toISOString();
      }
    } else {
      await db.pool.query(
        `UPDATE bookings SET payment_status = 'FAILED', updated_at = CURRENT_TIMESTAMP
         WHERE (id = $1 OR razorpay_order_id = $2) AND status <> 'CONFIRMED'`,
        [bookingId, razorpay_order_id]
      );
    }
    return { received: true, event: eventType, status: 'FAILED' };
  }

  return { received: true, event: eventType };
}

async function confirmStripeBookingAndRecordPayment({
  bookingId,
  sessionId,
  paymentIntentId,
  method = 'card'
}) {
  const now = new Date().toISOString();
  const paymentRef = paymentIntentId || sessionId;

  if (db.getIsFallback()) {
    let booking = mockData.bookings.find(
      (b) => (bookingId && b.id === bookingId) || (sessionId && b.stripe_session_id === sessionId)
    );
    if (!booking) {
      const err = new Error('Booking record not found for Stripe session verification.');
      err.statusCode = 404;
      throw err;
    }

    const existingPay = mockData.payments.find(
      (p) =>
        (sessionId && p.stripe_session_id === sessionId) ||
        (paymentIntentId && p.stripe_payment_intent_id === paymentIntentId)
    );
    if (!existingPay) {
      recordFallbackConfirmation({
        booking,
        paymentRef,
        gatewayName: 'Stripe Card Checkout',
        gatewayApp: 'Credit / Debit Card',
        notificationTitle: 'Booking Confirmed via Card Payment',
        method,
        paymentFields: {
          stripe_session_id: sessionId,
          stripe_payment_intent_id: paymentRef
        },
        now
      });
    }

    booking.status = 'CONFIRMED';
    booking.payment_status = 'PAID';
    booking.stripe_session_id = booking.stripe_session_id || sessionId;
    booking.updated_at = now;

    const provider = mockData.serviceProviders.find((p) => p.id === booking.service_id);
    return {
      ...booking,
      provider_name: provider?.name || 'PetVerse Care Partner',
      payment_id: paymentRef,
      stripe_session_id: sessionId
    };
  }

  const bookingRes = await db.pool.query(
    'SELECT * FROM bookings WHERE id = $1 OR stripe_session_id = $2 LIMIT 1',
    [bookingId || null, sessionId]
  );
  const booking = bookingRes.rows[0];
  if (!booking) {
    const err = new Error('Booking record not found for Stripe session verification.');
    err.statusCode = 404;
    throw err;
  }

  await db.pool.query(
    `UPDATE bookings
     SET status = 'CONFIRMED',
         payment_status = 'PAID',
         stripe_session_id = COALESCE(stripe_session_id, $2),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [booking.id, sessionId]
  );

  await db.pool.query(
    `INSERT INTO payments (
      booking_id, user_id, stripe_session_id, stripe_payment_intent_id, amount, currency, method, status
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,'captured')
    ON CONFLICT (stripe_payment_intent_id) DO NOTHING`,
    [
      booking.id,
      booking.user_id,
      sessionId,
      paymentRef,
      booking.amount,
      booking.currency || 'INR',
      method
    ]
  );

  const updatedRes = await db.pool.query(
    `SELECT b.*, p.name AS provider_name
     FROM bookings b
     LEFT JOIN service_providers p ON b.service_id = p.id
     WHERE b.id = $1`,
    [booking.id]
  );

  return {
    ...updatedRes.rows[0],
    payment_id: paymentRef,
    stripe_session_id: sessionId
  };
}

async function verifyStripeSession(userId, sessionId) {
  if (!sessionId || typeof sessionId !== 'string') {
    const err = new Error('Missing Stripe checkout session_id.');
    err.statusCode = 400;
    throw err;
  }

  const stripe = getStripeClient();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (!session) {
    const err = new Error('Stripe checkout session not found.');
    err.statusCode = 404;
    throw err;
  }

  const metaUserId = session.metadata?.userId;
  const bookingId = session.metadata?.bookingId || null;

  if (metaUserId && String(metaUserId) !== String(userId)) {
    const err = new Error('Forbidden: Booking belongs to another account.');
    err.statusCode = 403;
    throw err;
  }

  // Fallback ownership check against booking record
  if (db.getIsFallback()) {
    const booking = mockData.bookings.find(
      (b) => (bookingId && b.id === bookingId) || b.stripe_session_id === sessionId
    );
    if (booking && String(booking.user_id) !== String(userId)) {
      const err = new Error('Forbidden: Booking belongs to another account.');
      err.statusCode = 403;
      throw err;
    }
  } else {
    const ownerCheck = await db.pool.query(
      'SELECT user_id FROM bookings WHERE id = $1 OR stripe_session_id = $2 LIMIT 1',
      [bookingId || null, sessionId]
    );
    if (ownerCheck.rows[0] && String(ownerCheck.rows[0].user_id) !== String(userId)) {
      const err = new Error('Forbidden: Booking belongs to another account.');
      err.statusCode = 403;
      throw err;
    }
  }

  if (session.payment_status !== 'paid') {
    const err = new Error('Payment has not been completed yet for this checkout session.');
    err.statusCode = 400;
    throw err;
  }

  const paymentIntentId =
    typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent?.id || session.id;

  return await confirmStripeBookingAndRecordPayment({
    bookingId,
    sessionId: session.id,
    paymentIntentId,
    method: session.payment_method_types?.[0] || 'card'
  });
}

async function handleStripeWebhook(rawBodyBuffer, signatureHeader) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    const err = new Error('STRIPE_WEBHOOK_SECRET is not configured.');
    err.statusCode = 503;
    throw err;
  }

  const stripe = getStripeClient();
  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBodyBuffer, signatureHeader, webhookSecret);
  } catch (err) {
    const error = new Error(`Invalid Stripe webhook signature: ${err.message}`);
    error.statusCode = 400;
    throw error;
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    if (session.payment_status === 'paid') {
      const paymentIntentId =
        typeof session.payment_intent === 'string'
          ? session.payment_intent
          : session.payment_intent?.id || session.id;
      await confirmStripeBookingAndRecordPayment({
        bookingId: session.metadata?.bookingId || null,
        sessionId: session.id,
        paymentIntentId,
        method: session.payment_method_types?.[0] || 'card'
      });
      return { received: true, event: event.type, status: 'CONFIRMED' };
    }
  }

  return { received: true, event: event.type };
}

async function getUserBookings(userId) {
  if (db.getIsFallback()) {
    return mockData.bookings
      .filter((b) => b.user_id === userId)
      .map((b) => {
        const provider = mockData.serviceProviders.find((p) => p.id === b.service_id);
        const payment = mockData.payments.find((pay) => pay.booking_id === b.id);
        return {
          ...b,
          provider_name: provider?.name || 'PetVerse Caregiver',
          provider_image: provider?.image_url || '',
          payment_id: payment?.stripe_payment_intent_id || payment?.razorpay_payment_id || null
        };
      });
  }

  const res = await db.pool.query(
    `SELECT b.*, p.name AS provider_name, p.image_url AS provider_image,
            COALESCE(pay.stripe_payment_intent_id, pay.razorpay_payment_id) AS payment_id
     FROM bookings b
     LEFT JOIN service_providers p ON b.service_id = p.id
     LEFT JOIN payments pay ON pay.booking_id = b.id
     WHERE b.user_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );
  return res.rows;
}

module.exports = {
  createOrder,
  createStripeCheckoutSession,
  verifyPayment,
  verifyStripeSession,
  handleWebhook,
  handleStripeWebhook,
  getUserBookings
};
