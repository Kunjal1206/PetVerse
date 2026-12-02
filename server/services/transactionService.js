const db = require('../config/db');
const mockData = require('../seed/mockData');
const crypto = require('crypto');

async function getTransactions(userId) {
  if (db.getIsFallback()) {
    return mockData.transactions
      .filter((t) => t.user_id === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  try {
    const res = await db.pool.query(
      'SELECT * FROM transactions WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return res.rows.map((row) => ({
      ...row,
      timestamp: row.created_at
    }));
  } catch (err) {
    console.warn('Transactions DB query fallback:', err.message);
    return mockData.transactions.filter((t) => t.user_id === userId);
  }
}

async function createTransaction(userId, payload) {
  const id = crypto.randomUUID();
  const transactionRef =
    payload.transaction_ref ||
    `TXN-PV-${Math.floor(100000 + Math.random() * 900000)}`;
  const timestamp = new Date().toISOString();

  const amount = parseFloat(payload.amount || 0);
  const taxAmount = parseFloat(payload.tax_amount || 0);
  const totalAmount = parseFloat(payload.total_amount || amount + taxAmount);

  const newTxn = {
    id,
    booking_id: payload.booking_id || null,
    user_id: userId,
    pet_id: payload.pet_id || null,
    title: payload.title || 'PetVerse Care Service Payment',
    category: payload.category || 'service_booking',
    provider_name: payload.provider_name || 'PetVerse Partner',
    date_label: payload.date_label || new Date().toLocaleDateString('en-IN'),
    amount,
    tax_amount: taxAmount,
    total_amount: totalAmount,
    payment_method: payload.payment_method || 'UPI',
    upi_id: payload.upi_id || 'user@okicici',
    upi_app: payload.upi_app || 'UPI App',
    transaction_ref: transactionRef,
    status: 'completed',
    timestamp
  };

  if (db.getIsFallback()) {
    mockData.transactions.unshift(newTxn);

    if (newTxn.booking_id) {
      const booking = mockData.serviceBookings.find((b) => b.id === newTxn.booking_id);
      if (booking) booking.status = 'confirmed';
    }

    mockData.notifications.unshift({
      id: crypto.randomUUID(),
      user_id: userId,
      title: 'UPI Payment Verified',
      message: `₹${totalAmount.toFixed(0)} paid via ${newTxn.upi_app} (${transactionRef}).`,
      read: false,
      created_at: timestamp
    });

    return newTxn;
  }

  try {
    const queryText = `
      INSERT INTO transactions (
        id, booking_id, user_id, pet_id, title, category, provider_name,
        amount, tax_amount, total_amount, payment_method, upi_id, upi_app,
        transaction_ref, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'completed')
      RETURNING *
    `;
    const result = await db.pool.query(queryText, [
      id,
      newTxn.booking_id,
      userId,
      newTxn.pet_id,
      newTxn.title,
      newTxn.category,
      newTxn.provider_name,
      amount,
      taxAmount,
      totalAmount,
      newTxn.payment_method,
      newTxn.upi_id,
      newTxn.upi_app,
      transactionRef
    ]);

    if (newTxn.booking_id) {
      await db.pool.query("UPDATE service_bookings SET status = 'confirmed' WHERE id = $1", [
        newTxn.booking_id
      ]);
    }

    return { ...result.rows[0], date_label: newTxn.date_label, timestamp: result.rows[0].created_at };
  } catch (err) {
    console.warn('Transactions DB insert fallback:', err.message);
    mockData.transactions.unshift(newTxn);
    return newTxn;
  }
}

module.exports = {
  getTransactions,
  createTransaction
};
