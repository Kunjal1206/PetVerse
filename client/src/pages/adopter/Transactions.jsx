import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import {
  getTransactions,
  downloadTransactionReceipt
} from '../../services/transactionService';
import { getMyBookings } from '../../services/providerService';
import {
  Receipt,
  Download,
  CheckCircle2,
  IndianRupee,
  CreditCard,
  Heart,
  Home,
  Search,
  Calendar
} from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'service_booking' | 'sponsorship'

  useEffect(() => {
    const fetchTxns = async () => {
      try {
        setLoading(true);
        const [txData, bkData] = await Promise.all([
          getTransactions(),
          getMyBookings().catch(() => [])
        ]);
        setTransactions(txData);
        setBookings(Array.isArray(bkData) ? bkData : []);
      } catch (err) {
        console.error('Failed to load transactions:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTxns();
  }, []);

  const filtered = transactions.filter((t) =>
    filter === 'all' ? true : t.category === filter
  );

  const totalSpent = transactions.reduce(
    (sum, t) => sum + Number(t.total_amount || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-cream-300 shadow-premium">
        <div>
          <span className="text-xs font-bold text-brand-accent uppercase tracking-wider">
            Card Payments & Billing
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-charcoal-900">
            Transactions & Invoices
          </h1>
          <p className="text-xs text-charcoal-600 mt-0.5">
            Track your verified card service reservations, shelter sponsorships, and download digital receipts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/services">
            <Button variant="primary" size="sm" icon={Home}>
              Book Care Service
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-brand-accent flex items-center justify-center shrink-0">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-charcoal-500">
              Total Verified Spend
            </span>
            <p className="font-display font-extrabold text-2xl text-charcoal-900">
              ₹{totalSpent.toLocaleString('en-IN')}
            </p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-charcoal-500">
              Completed Invoices
            </span>
            <p className="font-display font-extrabold text-2xl text-charcoal-900">
              {transactions.length}
            </p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase text-charcoal-500">
              Primary Payment Rail
            </span>
            <p className="font-display font-extrabold text-xl text-charcoal-900">
              Stripe & Card Checkout
            </p>
          </div>
        </Card>
      </div>

      {/* My Service Bookings (Stripe Card Checkout) */}
      {bookings.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display font-bold text-lg text-charcoal-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-forest" />
            <span>My Service Bookings</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bookings.map((bk) => (
              <Card key={bk.id} className="p-4 border-cream-300 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display font-bold text-sm text-charcoal-900">
                      {bk.provider_name} — {bk.pet_name}
                    </h4>
                    <p className="text-xs text-charcoal-600">
                      {bk.check_in} to {bk.check_out}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      bk.status === 'CONFIRMED'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-900 border-amber-200'
                    }`}
                  >
                    {bk.status}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-cream-200 text-xs">
                  <span className="font-mono text-charcoal-500">
                    {bk.payment_id ? `Payment: ${bk.payment_id}` : `Order: ${bk.razorpay_order_id || bk.id.slice(0, 8)}`}
                  </span>
                  <span className="font-bold text-forest">₹{Number(bk.amount).toLocaleString('en-IN')}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all', label: 'All Transactions' },
          { id: 'service_booking', label: 'Service Bookings' },
          { id: 'sponsorship', label: 'Shelter Sponsorships' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filter === tab.id
                ? 'bg-brand-500 text-white shadow-sm'
                : 'bg-white border border-cream-300 text-charcoal-700 hover:bg-cream-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Transaction History List */}
      {loading ? (
        <div className="py-16 text-center text-sm text-charcoal-500">
          Loading transaction records...
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <Search className="w-8 h-8 text-charcoal-400 mx-auto" />
          <h3 className="font-display font-bold text-lg text-charcoal-900">
            No transactions found in this category
          </h3>
          <p className="text-xs text-charcoal-600 max-w-md mx-auto">
            Book a verified homestay, vet visit, grooming session, or sponsor a shelter pet by card to generate an instant invoice.
          </p>
          <div className="pt-2">
            <Link to="/services">
              <Button variant="primary" size="sm">
                Explore Pet Services
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((txn) => (
            <Card
              key={txn.id || txn.transaction_ref}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-cream-300 hover:border-brand-300 transition-all"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    txn.category === 'sponsorship'
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-teal-50 text-brand-accent'
                  }`}
                >
                  {txn.category === 'sponsorship' ? (
                    <Heart className="w-5 h-5" />
                  ) : (
                    <Home className="w-5 h-5" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-display font-bold text-base text-charcoal-900">
                      {txn.title}
                    </h4>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold uppercase">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{txn.status || 'completed'}</span>
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-600">
                    <strong>{txn.provider_name || 'PetVerse Network'}</strong> • {txn.date_label}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-charcoal-500">
                    <span className="font-mono font-bold text-charcoal-700">
                      {txn.transaction_ref}
                    </span>
                    <span>•</span>
                    <span>
                      {txn.upi_app || 'Card'} ({txn.upi_id || '•••• 4242'})
                    </span>
                    <span>•</span>
                    <span>
                      {new Date(txn.timestamp || txn.created_at).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-cream-200 shrink-0">
                <div className="text-left md:text-right">
                  <span className="text-[10px] font-bold uppercase text-charcoal-400 block">
                    Amount Paid
                  </span>
                  <span className="font-display font-extrabold text-lg text-charcoal-900">
                    ₹{Number(txn.total_amount || txn.amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={Download}
                  onClick={() => downloadTransactionReceipt(txn)}
                  className="font-bold border-cream-400 text-charcoal-800 hover:bg-cream-100"
                >
                  Receipt
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Transactions;
