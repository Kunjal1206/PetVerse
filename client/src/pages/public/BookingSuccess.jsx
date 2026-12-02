import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2, Calendar, ShieldCheck, ArrowRight, RotateCcw } from 'lucide-react';
import Button from '../../components/common/Button';
import { verifyStripeCheckout } from '../../services/providerService';
import { useAuth } from '../../context/AuthContext';

const BookingSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { isAuthenticated, quickLogin } = useAuth();

  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [booking, setBooking] = useState(null);
  const [paymentId, setPaymentId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const verifyPaymentSession = async () => {
    if (!sessionId) {
      setStatus('error');
      setErrorMessage('Missing Stripe checkout session ID in the return URL.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      const data = await verifyStripeCheckout(sessionId);
      setBooking(data.booking || null);
      setPaymentId(data.paymentId || data.booking?.payment_id || sessionId);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Unable to verify your Stripe payment right now.'
      );
    }
  };

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await verifyPaymentSession();
    };
    run();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const handleLoginAndRetry = async () => {
    try {
      await quickLogin('adopter');
      await verifyPaymentSession();
    } catch {
      setErrorMessage('Sign-in failed. Please log in and refresh this page.');
    }
  };

  return (
    <div className="min-h-[70vh] bg-cream-50 py-14 px-4 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white border border-cream-300 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
        {status === 'loading' && (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-cream-100 text-forest flex items-center justify-center mx-auto border border-cream-300">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <h1 className="font-display font-bold text-2xl text-charcoal-900">
              Confirming Your Booking...
            </h1>
            <p className="text-sm text-charcoal-600 max-w-sm mx-auto">
              We are verifying your Stripe test payment and finalizing your reservation.
            </p>
          </div>
        )}

        {status === 'success' && (
          <>
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto border-4 border-emerald-200">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h1 className="font-display font-bold text-2xl text-charcoal-900">
                Booking Confirmed!
              </h1>
              <p className="text-sm text-charcoal-600">
                Your Stripe payment succeeded and your reservation is locked in.
              </p>
            </div>

            <div className="rounded-xl bg-cream-100 border border-cream-300 p-4 space-y-2.5 text-xs">
              {booking?.id && (
                <div className="flex justify-between gap-4">
                  <span className="text-charcoal-600">Booking ID</span>
                  <span className="font-mono font-semibold text-charcoal-900">
                    {String(booking.id).slice(0, 12)}...
                  </span>
                </div>
              )}
              {paymentId && (
                <div className="flex justify-between gap-4">
                  <span className="text-charcoal-600">Stripe Payment Ref</span>
                  <span className="font-mono font-semibold text-forest truncate max-w-[230px]">
                    {paymentId}
                  </span>
                </div>
              )}
              {booking?.provider_name && (
                <div className="flex justify-between gap-4">
                  <span className="text-charcoal-600">Care Provider</span>
                  <span className="font-semibold text-charcoal-900 text-right">
                    {booking.provider_name}
                  </span>
                </div>
              )}
              {booking?.pet_name && (
                <div className="flex justify-between gap-4">
                  <span className="text-charcoal-600">Pet Name</span>
                  <span className="font-semibold text-charcoal-900">{booking.pet_name}</span>
                </div>
              )}
              {booking?.check_in && booking?.check_out && (
                <div className="flex justify-between gap-4">
                  <span className="text-charcoal-600 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Dates
                  </span>
                  <span className="font-semibold text-charcoal-900">
                    {booking.check_in} to {booking.check_out}
                  </span>
                </div>
              )}
              {booking?.amount !== undefined && (
                <div className="pt-2.5 border-t border-cream-300 flex justify-between items-center text-sm font-bold">
                  <span className="text-charcoal-900">Total Paid</span>
                  <span className="text-forest">₹{Number(booking.amount)}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-charcoal-600">
              <ShieldCheck className="w-4 h-4 text-forest shrink-0" />
              <span>Receipt saved to your PetVerse Transactions & Bookings history.</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2 border-t border-cream-200">
              <Link to="/services" className="w-full sm:w-auto">
                <Button variant="ghost" size="md" className="w-full">
                  Browse Services
                </Button>
              </Link>
              <Link to="/my-bookings" className="w-full sm:w-auto">
                <Button variant="primary" size="md" icon={ArrowRight} className="w-full">
                  View My Bookings
                </Button>
              </Link>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h1 className="text-sm font-bold text-red-900">
                  Could Not Verify Booking
                </h1>
                <p className="text-xs text-red-700 leading-relaxed">{errorMessage}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-end">
              <Link to="/my-bookings">
                <Button variant="ghost" size="md">
                  View My Bookings
                </Button>
              </Link>
              {!isAuthenticated ? (
                <Button variant="primary" size="md" onClick={handleLoginAndRetry}>
                  Sign in & Verify
                </Button>
              ) : (
                <Button variant="primary" size="md" icon={RotateCcw} onClick={verifyPaymentSession}>
                  Retry Verification
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BookingSuccess;
