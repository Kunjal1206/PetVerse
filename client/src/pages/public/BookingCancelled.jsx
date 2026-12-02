import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Info, ArrowLeft, Calendar } from 'lucide-react';
import Button from '../../components/common/Button';

const BookingCancelled = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('booking_id');

  return (
    <div className="min-h-[70vh] bg-cream-50 py-14 px-4 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white border border-cream-300 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto border-4 border-amber-200">
            <Info className="w-8 h-8" />
          </div>
          <h1 className="font-display font-bold text-2xl text-charcoal-900">
            Payment Cancelled
          </h1>
          <p className="text-sm text-charcoal-600 max-w-md mx-auto">
            No money was charged. Your reservation request
            {bookingId ? ` (${bookingId.slice(0, 8)}...)` : ''} remains saved as{' '}
            <strong className="text-charcoal-900">PENDING_PAYMENT</strong>.
          </p>
        </div>

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-charcoal-700 leading-relaxed flex items-start gap-2.5">
          <Calendar className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            You can return to Pet Services anytime to submit a new reservation or view your
            pending booking history.
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2 border-t border-cream-200">
          <Link to="/my-bookings" className="w-full sm:w-auto">
            <Button variant="ghost" size="md" className="w-full">
              View My Bookings
            </Button>
          </Link>
          <Link to="/services" className="w-full sm:w-auto">
            <Button variant="primary" size="md" icon={ArrowLeft} className="w-full">
              Back to Services
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookingCancelled;
