import api from './api';

const STORAGE_KEY = 'petverse_local_transactions';

const DEFAULT_TRANSACTIONS = [
  {
    id: 'txn-seed-1',
    booking_id: 'sb2',
    title: 'Cage-Free Homestay Boarding (2 Days)',
    category: 'service_booking',
    provider_name: 'Karan Homestay Boarding',
    date_label: 'Oct 18 – Oct 20, 2026',
    amount: 1400,
    tax_amount: 112,
    total_amount: 1512,
    payment_method: 'Credit / Debit Card',
    upi_id: '•••• 4242',
    upi_app: 'Visa Card',
    transaction_ref: 'TXN-PV-892410',
    status: 'completed',
    timestamp: '2026-10-15T09:16:00.000Z'
  },
  {
    id: 'txn-seed-2',
    booking_id: null,
    title: 'Monthly Nutrition & Vaccine Sponsorship for Rocky',
    category: 'sponsorship',
    provider_name: 'Delhi Paws Haven',
    date_label: 'October 2026 Care Cycle',
    amount: 1200,
    tax_amount: 0,
    total_amount: 1200,
    payment_method: 'Credit / Debit Card',
    upi_id: '•••• 4242',
    upi_app: 'Mastercard',
    transaction_ref: 'TXN-PV-741055',
    status: 'completed',
    timestamp: '2026-10-08T14:40:00.000Z'
  }
];

export const getStoredTransactions = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TRANSACTIONS));
      return DEFAULT_TRANSACTIONS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_TRANSACTIONS;
  }
};

const saveStoredTransactions = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Could not persist transactions locally:', err);
  }
};

export const getTransactions = async () => {
  const local = getStoredTransactions();
  try {
    const response = await api.get('/transactions');
    if (Array.isArray(response.data)) {
      const serverIds = new Set(response.data.map((t) => t.transaction_ref || t.id));
      const localOnly = local.filter((t) => !serverIds.has(t.transaction_ref || t.id));
      const merged = [...response.data, ...localOnly].sort(
        (a, b) => new Date(b.timestamp || b.created_at) - new Date(a.timestamp || a.created_at)
      );
      return merged;
    }
    return local;
  } catch {
    return local;
  }
};

export const recordUpiTransaction = async (txnPayload) => {
  const transaction_ref =
    txnPayload.transaction_ref ||
    `TXN-PV-${Math.floor(100000 + Math.random() * 900000)}`;

  const localRecord = {
    id: `txn-local-${Date.now()}`,
    booking_id: txnPayload.booking_id || null,
    pet_id: txnPayload.pet_id || null,
    title: txnPayload.title || 'PetVerse Service Booking',
    category: txnPayload.category || 'service_booking',
    provider_name: txnPayload.provider_name || 'PetVerse Care Partner',
    date_label: txnPayload.date_label || new Date().toLocaleDateString('en-IN'),
    amount: Number(txnPayload.amount || 0),
    tax_amount: Number(txnPayload.tax_amount || 0),
    total_amount: Number(txnPayload.total_amount || txnPayload.amount || 0),
    payment_method: txnPayload.payment_method || 'Credit / Debit Card',
    upi_id: txnPayload.upi_id || '•••• 4242',
    upi_app: txnPayload.upi_app || 'Card Checkout',
    transaction_ref,
    status: 'completed',
    timestamp: new Date().toISOString()
  };

  try {
    const response = await api.post('/transactions', localRecord);
    const saved = { ...localRecord, ...response.data };
    const existing = getStoredTransactions().filter(
      (t) => t.transaction_ref !== saved.transaction_ref
    );
    saveStoredTransactions([saved, ...existing]);
    return saved;
  } catch {
    const existing = getStoredTransactions();
    saveStoredTransactions([localRecord, ...existing]);
    return localRecord;
  }
};

export const downloadTransactionReceipt = (txn) => {
  const dateFormatted = new Date(txn.timestamp || txn.created_at || Date.now()).toLocaleString(
    'en-IN',
    { dateStyle: 'medium', timeStyle: 'short' }
  );

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>PetVerse Receipt - ${txn.transaction_ref}</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #faf9f5; padding: 32px; color: #1a1a1a; }
  .card { max-width: 640px; margin: 0 auto; background: #fff; border: 1px solid #eae5d9; border-radius: 16px; padding: 32px; box-shadow: 0 8px 24px rgba(0,0,0,0.06); }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f4f1ea; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { font-size: 24px; font-weight: 800; color: #1e3f3b; }
  .brand span { color: #0d9488; }
  .badge { background: #d1fae5; color: #065f46; padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
  .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f4f1ea; font-size: 14px; }
  .label { color: #6d6d6d; font-weight: 600; }
  .val { font-weight: 700; text-align: right; }
  .total { font-size: 18px; color: #1e3f3b; border-top: 2px solid #eae5d9; margin-top: 12px; padding-top: 14px; border-bottom: none; }
  .footer { margin-top: 28px; font-size: 12px; color: #888; text-align: center; }
</style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <div class="brand">Pet<span>Verse</span></div>
        <div style="font-size:12px;color:#6d6d6d;">Official Digital Payment Receipt</div>
      </div>
      <div class="badge">✓ Payment Verified</div>
    </div>
    <div class="row"><span class="label">Transaction Reference</span><span class="val">${txn.transaction_ref}</span></div>
    <div class="row"><span class="label">Date & Time</span><span class="val">${dateFormatted}</span></div>
    <div class="row"><span class="label">Service / Sponsorship</span><span class="val">${txn.title}</span></div>
    <div class="row"><span class="label">Partner / Caregiver</span><span class="val">${txn.provider_name || 'PetVerse Network'}</span></div>
    <div class="row"><span class="label">Schedule / Cycle</span><span class="val">${txn.date_label || 'Immediate'}</span></div>
    <div class="row"><span class="label">Payment Method</span><span class="val">${txn.payment_method || 'Credit / Debit Card'} (${txn.upi_app || 'Card'})</span></div>
    <div class="row"><span class="label">Card / Reference</span><span class="val">${txn.upi_id || 'N/A'}</span></div>
    <div class="row"><span class="label">Subtotal</span><span class="val">₹${Number(txn.amount || 0).toFixed(2)}</span></div>
    <div class="row"><span class="label">Platform Fee & GST</span><span class="val">₹${Number(txn.tax_amount || 0).toFixed(2)}</span></div>
    <div class="row total"><span class="label">Total Paid</span><span class="val">₹${Number(txn.total_amount || 0).toFixed(2)}</span></div>
    <div class="footer">Thank you for supporting ethical pet care and rescue welfare on PetVerse India.</div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `PetVerse-Receipt-${txn.transaction_ref}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
