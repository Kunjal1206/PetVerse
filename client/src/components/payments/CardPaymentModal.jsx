import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import {
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  Download,
  Lock,
  Loader2,
  Receipt
} from 'lucide-react';
import {
  recordUpiTransaction,
  downloadTransactionReceipt
} from '../../services/transactionService';

function detectCardBrand(digits) {
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82)/.test(digits)) return 'RuPay';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

const CardPaymentModal = ({ isOpen, onClose, orderDetails, onPaymentComplete }) => {
  const navigate = useNavigate();
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [formError, setFormError] = useState('');
  const [step, setStep] = useState('checkout'); // 'checkout' | 'verifying' | 'success'
  const [completedTxn, setCompletedTxn] = useState(null);

  const baseAmount = Number(orderDetails?.baseAmount || 700);
  const isSponsorship = orderDetails?.category === 'sponsorship';
  const platformFee = isSponsorship ? 0 : Math.round(baseAmount * 0.03);
  const taxAmount = isSponsorship ? 0 : Math.round(baseAmount * 0.05);
  const totalAmount = baseAmount + platformFee + taxAmount;

  useEffect(() => {
    if (!isOpen) return;
    setStep('checkout');
    setCompletedTxn(null);
    setFormError('');
  }, [isOpen, orderDetails?.title]);

  const rawDigits = cardNumber.replace(/\D/g, '');
  const brand = detectCardBrand(rawDigits);

  const handleCardPay = async (e) => {
    e.preventDefault();
    if (!cardholderName.trim()) {
      setFormError('Enter the cardholder name printed on your card.');
      return;
    }
    if (rawDigits.length < 13) {
      setFormError('Enter a valid 16-digit debit or credit card number.');
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      setFormError('Enter expiry in MM/YY format.');
      return;
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      setFormError('Enter a valid 3 or 4 digit CVV.');
      return;
    }

    setStep('verifying');
    setFormError('');

    const last4 = rawDigits.slice(-4) || '4242';
    const txnRef = `TXN-CARD-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const [saved] = await Promise.all([
        recordUpiTransaction({
          booking_id: orderDetails?.bookingId || null,
          pet_id: orderDetails?.petId || null,
          title: orderDetails?.title || 'PetVerse Care Contribution',
          category: orderDetails?.category || 'sponsorship',
          provider_name: orderDetails?.providerName || 'PetVerse Partner',
          date_label: orderDetails?.dateLabel || new Date().toLocaleDateString('en-IN'),
          amount: baseAmount,
          tax_amount: platformFee + taxAmount,
          total_amount: totalAmount,
          payment_method: 'Credit / Debit Card',
          upi_app: `${brand} Card`,
          upi_id: `•••• ${last4}`,
          transaction_ref: txnRef
        }),
        new Promise((resolve) => setTimeout(resolve, 1200))
      ]);

      setCompletedTxn(saved);
      setStep('success');
      if (onPaymentComplete) onPaymentComplete(saved);
    } catch (err) {
      console.error('Card verification error:', err);
      setStep('checkout');
      setFormError('Card authorization could not complete. Please retry.');
    }
  };

  const handleCloseModal = () => {
    setStep('checkout');
    setFormError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCloseModal}
      title={
        step === 'success'
          ? 'Card Payment Successful!'
          : step === 'verifying'
          ? 'Authorizing Card Payment'
          : 'Secure Card Checkout'
      }
      subtitle={
        step === 'success'
          ? 'Your payment & digital receipt are confirmed.'
          : 'Encrypted Credit & Debit Card payment (Visa, Mastercard, RuPay)'
      }
      maxWidth="max-w-lg"
    >
      {step === 'verifying' && (
        <div className="py-14 text-center space-y-5">
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-cream-300 border-t-forest animate-spin" />
            <Loader2 className="w-8 h-8 text-forest animate-spin" />
          </div>
          <div className="space-y-1.5">
            <h4 className="font-display font-bold text-xl text-charcoal-900">
              Authorizing {brand} Card...
            </h4>
            <p className="text-xs text-charcoal-600 max-w-sm mx-auto">
              Confirming ₹{totalAmount} securely. Please do not close this window.
            </p>
          </div>
        </div>
      )}

      {step === 'success' && completedTxn && (
        <div className="py-4 space-y-6">
          <div className="text-center space-y-3">
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-md border-4 border-emerald-200"
            >
              <CheckCircle2 className="w-11 h-11" />
            </motion.div>
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold uppercase tracking-wider">
                Card Transaction Confirmed
              </span>
              <h4 className="font-display font-extrabold text-2xl text-charcoal-900 mt-2">
                ₹{Number(completedTxn.total_amount).toFixed(0)} Paid Successfully
              </h4>
              <p className="text-xs text-charcoal-600 mt-0.5">
                {completedTxn.title} • {completedTxn.provider_name}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-cream-100 border border-cream-300 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-charcoal-500 font-semibold">Transaction ID</span>
              <span className="font-extrabold text-charcoal-900 font-mono">
                {completedTxn.transaction_ref}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-500 font-semibold">Payment Method</span>
              <span className="font-bold text-forest">
                {completedTxn.upi_app} ({completedTxn.upi_id})
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-cream-300 text-sm">
              <span className="font-bold text-charcoal-800">Amount Paid</span>
              <span className="font-extrabold text-emerald-700">
                ₹{Number(completedTxn.total_amount).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              variant="outline"
              size="md"
              icon={Download}
              className="flex-1 font-bold"
              onClick={() => downloadTransactionReceipt(completedTxn)}
            >
              Download Receipt
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              icon={Receipt}
              className="flex-1 font-bold"
              onClick={() => {
                handleCloseModal();
                navigate('/dashboard/transactions');
              }}
            >
              View in Dashboard
            </Button>
          </div>
        </div>
      )}

      {step === 'checkout' && (
        <form onSubmit={handleCardPay} className="space-y-4">
          {/* Order Summary */}
          <div className="p-4 rounded-2xl bg-cream-100 border border-cream-300 space-y-2 text-xs">
            <div className="flex items-start justify-between gap-3 pb-2 border-b border-cream-300">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                  Order Summary
                </span>
                <h4 className="font-display font-bold text-sm text-charcoal-900">
                  {orderDetails?.title || 'PetVerse Payment'}
                </h4>
                <p className="text-charcoal-600 mt-0.5">
                  {orderDetails?.providerName} • {orderDetails?.dateLabel}
                </p>
              </div>
              <span className="font-display font-extrabold text-lg text-forest shrink-0">
                ₹{totalAmount}
              </span>
            </div>

            {!isSponsorship ? (
              <div className="flex justify-between text-charcoal-600">
                <span>Platform Care Fee (3%) & GST (5%)</span>
                <span className="font-semibold text-charcoal-800">₹{platformFee + taxAmount}</span>
              </div>
            ) : (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Shelter Zero-Fee Guarantee</span>
                <span>100% goes to shelter</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-cream-300 text-sm font-extrabold text-charcoal-900">
              <span>Total Payable (INR)</span>
              <span className="text-forest">₹{totalAmount}</span>
            </div>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {formError}
            </div>
          )}

          {/* Card Details Form */}
          <Input
            label="Cardholder Name"
            required
            placeholder="Name on card"
            value={cardholderName}
            onChange={(e) => setCardholderName(e.target.value)}
          />

          <Input
            label={`Card Number (${brand})`}
            required
            icon={CreditCard}
            placeholder="4242 4242 4242 4242"
            value={cardNumber}
            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Expiry Date"
              required
              placeholder="MM/YY"
              value={expiry}
              onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            />
            <Input
              label="CVV"
              required
              type="password"
              placeholder="424"
              maxLength={4}
              value={cvv}
              onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full font-bold"
            icon={ShieldCheck}
          >
            Pay ₹{totalAmount} by Card
          </Button>

          <div className="flex items-center justify-center gap-2 text-[11px] text-charcoal-500">
            <Lock className="w-3.5 h-3.5 text-forest" />
            <span>Card Payment Only • Demo test card: 4242 4242 4242 4242</span>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default CardPaymentModal;
