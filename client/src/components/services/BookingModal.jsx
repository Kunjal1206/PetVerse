import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import { createStripeCheckout } from '../../services/providerService';
import {
  ShieldCheck,
  Sparkles,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Info,
  RotateCcw,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const BookingModal = ({ provider, isOpen, onClose, initialBookingValues }) => {
  const navigate = useNavigate();
  const { isAuthenticated, quickLogin } = useAuth();

  const [bookingForm, setBookingForm] = useState({
    pet_type: initialBookingValues?.pet_type || 'dog',
    start_date: initialBookingValues?.start_date || new Date().toISOString().split('T')[0],
    end_date:
      initialBookingValues?.end_date ||
      new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    pet_name: '',
    special_instructions: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [statusError, setStatusError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [paying, setPaying] = useState(false);

  // Payment lifecycle state: 'form' | 'success' | 'failed' | 'dismissed'
  const [paymentState, setPaymentState] = useState('form');
  const [confirmedDetails, setConfirmedDetails] = useState(null);
  const [pendingBookingId, setPendingBookingId] = useState(null);

  // Per-attempt idempotency key so retries/double-clicks never create duplicate bookings
  const idempotencyKeyRef = useRef('');

  useEffect(() => {
    if (isOpen) {
      idempotencyKeyRef.current =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setFieldErrors({});
      setStatusError('');
      setPaying(false);
      setPaymentState('form');
      setConfirmedDetails(null);
      setPendingBookingId(null);
      if (initialBookingValues) {
        setBookingForm((prev) => ({
          ...prev,
          pet_type: initialBookingValues.pet_type || prev.pet_type,
          start_date: initialBookingValues.start_date || prev.start_date,
          end_date: initialBookingValues.end_date || prev.end_date
        }));
      }
    }
  }, [isOpen, provider?.id, initialBookingValues]);

  // Live day calculation (check-out strictly after check-in)
  const startMs = new Date(bookingForm.start_date).getTime();
  const endMs = new Date(bookingForm.end_date).getTime();
  const hasValidRange = !isNaN(startMs) && !isNaN(endMs) && endMs > startMs;
  const days = hasValidRange
    ? Math.max(1, Math.ceil((endMs - startMs) / (1000 * 60 * 60 * 24)))
    : 0;
  const dailyRate = Number(provider?.price) || 700;
  const totalAmount = days * dailyRate;

  const validateForm = () => {
    const errors = {};
    if (!bookingForm.pet_name.trim()) {
      errors.pet_name = 'Pet name is required.';
    }
    if (!bookingForm.start_date) {
      errors.start_date = 'Check-in date is required.';
    }
    if (!bookingForm.end_date) {
      errors.end_date = 'Check-out date is required.';
    } else if (!hasValidRange) {
      errors.end_date = 'Check-out date must be after check-in date.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const launchStripeCheckout = async () => {
    setPaying(true);
    setStatusError('');

    try {
      const sessionData = await createStripeCheckout(
        {
          serviceId: provider.id,
          petSpecies: bookingForm.pet_type,
          petName: bookingForm.pet_name.trim(),
          checkIn: bookingForm.start_date,
          checkOut: bookingForm.end_date,
          notes: bookingForm.special_instructions
        },
        idempotencyKeyRef.current
      );

      if (sessionData.bookingId) {
        setPendingBookingId(sessionData.bookingId);
      }

      if (!sessionData.url) {
        throw new Error('Stripe checkout URL was not returned by the server.');
      }

      window.location.href = sessionData.url;
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Could not start Stripe checkout. Please try again.';
      setStatusError(msg);
      setPaying(false);
    }
  };

  const handleQuickLoginAndResume = async () => {
    try {
      setAuthLoading(true);
      setStatusError('');
      await quickLogin('adopter');
      if (validateForm()) {
        await launchStripeCheckout();
      }
    } catch (err) {
      console.error(err);
      setStatusError('Auto-login failed. Please sign in via the Login page.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (paying) return;

    if (!validateForm()) return;

    if (!isAuthenticated) {
      setStatusError('Please sign in first using the info banner above to complete your booking.');
      return;
    }

    await launchStripeCheckout();
  };

  const handleCloseAll = () => {
    setPaymentState('form');
    setStatusError('');
    setFieldErrors({});
    setPaying(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCloseAll}
      title={
        paymentState === 'success'
          ? 'Booking Confirmed!'
          : `Book with ${provider?.name || 'Happy Tails Grooming Spa'}`
      }
      subtitle={
        paymentState === 'success'
          ? 'Your card payment has been verified and saved.'
          : `${(provider?.type || 'care').toUpperCase()} Care • ₹${dailyRate}/day`
      }
      maxWidth="max-w-lg"
    >
      {/* STATE 1: SUCCESS SCREEN */}
      {paymentState === 'success' && confirmedDetails && (
        <div className="py-4 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto border-4 border-emerald-200">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h4 className="font-display font-bold text-xl text-charcoal-900">
              Reservation Confirmed!
            </h4>
            <p className="text-xs text-charcoal-600 max-w-sm mx-auto">
              Thank you! Your booking for <strong>{confirmedDetails.petName}</strong> at{' '}
              <strong>{confirmedDetails.providerName}</strong> is confirmed.
            </p>
          </div>

          <div className="rounded-xl bg-cream-100 border border-cream-300 p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-charcoal-500 font-medium">Booking ID</span>
              <span className="font-mono font-bold text-charcoal-900">
                {confirmedDetails.bookingId.slice(0, 14)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-500 font-medium">Payment ID</span>
              <span className="font-mono font-bold text-forest">
                {confirmedDetails.paymentId}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-500 font-medium">Dates ({confirmedDetails.days}d)</span>
              <span className="font-semibold text-charcoal-900">
                {confirmedDetails.checkIn} to {confirmedDetails.checkOut}
              </span>
            </div>
            <div className="pt-2 border-t border-cream-300 flex justify-between text-sm font-bold text-charcoal-900">
              <span>Amount Paid</span>
              <span className="text-emerald-700">₹{confirmedDetails.amount}</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" size="md" onClick={handleCloseAll}>
              Close
            </Button>
            <Button
              variant="primary"
              size="md"
              icon={Calendar}
              onClick={() => {
                if (onSuccess) onSuccess(confirmedDetails);
                handleCloseAll();
                navigate('/my-bookings');
              }}
            >
              View my bookings
            </Button>
          </div>
        </div>
      )}

      {/* STATE 2: PAYMENT FAILED */}
      {paymentState === 'failed' && (
        <div className="py-4 space-y-5">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-rose-900">Payment Failed</h4>
              <p className="text-xs text-rose-700 leading-relaxed">
                {statusError || 'The payment could not be authorized. Your booking remains pending.'}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="ghost" size="md" onClick={() => setPaymentState('form')}>
              Edit Details
            </Button>
            <Button
              variant="primary"
              size="md"
              icon={RotateCcw}
              loading={paying}
              onClick={() => {
                setPaymentState('form');
                launchStripeCheckout();
              }}
            >
              Retry payment
            </Button>
          </div>
        </div>
      )}

      {/* STATE 3: POPUP DISMISSED BY USER */}
      {paymentState === 'dismissed' && (
        <div className="py-4 space-y-5">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-charcoal-900">
                Payment Window Closed
              </h4>
              <p className="text-xs text-charcoal-700 leading-relaxed">
                No money was deducted. Your reservation{pendingBookingId ? ` (${pendingBookingId.slice(0, 8)})` : ''} is saved as{' '}
                <strong>PENDING_PAYMENT</strong> so you can retry whenever you are ready.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="ghost" size="md" onClick={handleCloseAll}>
              Close
            </Button>
            <Button
              variant="primary"
              size="md"
              icon={RotateCcw}
              loading={paying}
              onClick={() => {
                setPaymentState('form');
                launchStripeCheckout();
              }}
            >
              Retry payment
            </Button>
          </div>
        </div>
      )}

      {/* STATE 4: BOOKING FORM */}
      {paymentState === 'form' && (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Subtle Login Info Banner */}
          {!isAuthenticated && (
            <div className="p-3 rounded-xl bg-cream-100 border border-cream-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2 text-xs text-charcoal-700">
                <Info className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                <span>Sign in to reserve your slot and pay securely by card.</span>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={authLoading}
                onClick={handleQuickLoginAndResume}
                icon={Sparkles}
                className="shrink-0"
              >
                1-Click Fast Login as Adopter
              </Button>
            </div>
          )}

          {statusError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusError}</span>
            </div>
          )}

          {/* Row 1: Pet Species + Pet Name (Same 2-Column Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Pet Species"
              value={bookingForm.pet_type}
              onChange={(e) => setBookingForm({ ...bookingForm, pet_type: e.target.value })}
              helperText="Select your pet category"
              options={[
                { value: 'dog', label: 'Dog' },
                { value: 'cat', label: 'Cat' },
                { value: 'other', label: 'Other Pet' }
              ]}
            />

            <Input
              label="Pet Name"
              required
              placeholder="e.g. Bruno"
              value={bookingForm.pet_name}
              error={fieldErrors.pet_name}
              helperText="Printed on your booking pass"
              onChange={(e) => {
                setBookingForm({ ...bookingForm, pet_name: e.target.value });
                if (fieldErrors.pet_name) {
                  setFieldErrors((prev) => ({ ...prev, pet_name: '' }));
                }
              }}
            />
          </div>

          {/* Row 2: Check-in Date + Check-out Date (Same 2-Column Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Check-in Date"
              type="date"
              required
              value={bookingForm.start_date}
              error={fieldErrors.start_date}
              helperText="Drop-off / session start"
              onChange={(e) => {
                setBookingForm({ ...bookingForm, start_date: e.target.value });
                if (fieldErrors.start_date || fieldErrors.end_date) {
                  setFieldErrors((prev) => ({ ...prev, start_date: '', end_date: '' }));
                }
              }}
            />

            <Input
              label="Check-out Date"
              type="date"
              required
              value={bookingForm.end_date}
              error={fieldErrors.end_date}
              helperText="Must be after check-in"
              onChange={(e) => {
                setBookingForm({ ...bookingForm, end_date: e.target.value });
                if (fieldErrors.end_date) {
                  setFieldErrors((prev) => ({ ...prev, end_date: '' }));
                }
              }}
            />
          </div>

          {/* Row 3: Special Instructions / Diet Notes (No required asterisk) */}
          <Input
            label="Special Instructions / Diet Notes"
            placeholder="e.g. Fed twice a day, friendly with other dogs, medication required"
            value={bookingForm.special_instructions}
            helperText="Optional allergies, feeding schedule, or care preferences"
            onChange={(e) =>
              setBookingForm({ ...bookingForm, special_instructions: e.target.value })
            }
          />

          {/* Price Summary Card */}
          <div className="p-4 rounded-xl bg-cream-100 border border-cream-300 space-y-2 text-xs">
            <div className="flex justify-between text-charcoal-600">
              <span>
                Rate (₹{dailyRate} × {days} {days === 1 ? 'day' : 'days'})
              </span>
              <span className="font-semibold text-charcoal-900">
                ₹{hasValidRange ? totalAmount : 0}
              </span>
            </div>
            <div className="flex justify-between text-charcoal-600">
              <span>Safety & Pet Protection Coverage</span>
              <span className="text-emerald-700 font-semibold">Included FREE</span>
            </div>
            <div className="pt-2 border-t border-cream-300 flex justify-between items-center text-sm font-bold text-charcoal-900">
              <span>Total Payable</span>
              <span className="text-base font-display font-extrabold text-forest">
                ₹{hasValidRange ? totalAmount : 0}
              </span>
            </div>
          </div>

          {/* Stripe Card Checkout Note */}
          <div className="flex items-center gap-2 text-xs text-charcoal-600">
            <ShieldCheck className="w-4 h-4 text-forest shrink-0" />
            <span>
              Secure Stripe Card Checkout (test mode) — pay by Credit or Debit Card.
            </span>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-cream-200 flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              size="md"
              disabled={paying}
              onClick={handleCloseAll}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={paying}
              disabled={paying}
              icon={CreditCard}
            >
              Confirm Reservation & Pay by Card
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default BookingModal;
