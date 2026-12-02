const transactionService = require('../services/transactionService');

async function getTransactions(req, res, next) {
  try {
    const list = await transactionService.getTransactions(req.user.id);
    res.json(list);
  } catch (error) {
    next(error);
  }
}

async function createTransaction(req, res, next) {
  try {
    const { amount, total_amount, upi_id } = req.body;
    if (!amount && !total_amount) {
      return res.status(400).json({ message: 'Transaction amount is required.' });
    }
    if (upi_id && !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upi_id)) {
      return res.status(400).json({ message: 'Please provide a valid UPI ID.' });
    }

    const txn = await transactionService.createTransaction(req.user.id, req.body);
    res.status(201).json(txn);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTransactions,
  createTransaction
};
