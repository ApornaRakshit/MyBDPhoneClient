import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Tag, Lock, CheckCircle2, ArrowLeft, Wallet, Zap } from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export function UserCheckout() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const initialPkgId = searchParams.get('packageId');

  const [packages, setPackages] = useState([]);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [paymentSource, setPaymentSource] = useState('wallet_balance');
  const [couponCode, setCouponCode] = useState('');
  const [activeCouponCode, setActiveCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [couponError, setCouponError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    API.get('/packages?include_inactive=false')
      .then((res) => {
        const list = res.data?.packages || [];
        setPackages(list);
        const found = list.find((p) => String(p.id) === String(initialPkgId)) || list[0] || null;
        setSelectedPkg(found);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [initialPkgId]);

  const basePrice = Number(selectedPkg?.price || 0);
  const subtotal = billingCycle === 'yearly' ? Math.round(basePrice * 12 * 0.85) : basePrice;
  const discount = appliedCoupon ? Number(appliedCoupon.discount_amount || 0) : 0;
  const totalAmount = Math.max(0, subtotal - discount);

  useEffect(() => {
    if (!activeCouponCode || subtotal <= 0) {
      if (subtotal <= 0) {
        setAppliedCoupon(null);
        setCouponMsg('');
        setCouponError('');
      }
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await API.post('/coupons/validate', {
          code: activeCouponCode,
          amount: subtotal,
          context: 'package',
        });
        if (!cancelled) {
          setAppliedCoupon(res.data);
          setCouponMsg(res.data.message);
          setCouponError('');
        }
      } catch (err) {
        if (!cancelled) {
          setAppliedCoupon(null);
          setCouponMsg('');
          setCouponError(err.response?.data?.message || 'Invalid coupon');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [subtotal, activeCouponCode]);

  const handleApplyCoupon = async () => {
    setCouponMsg('');
    setCouponError('');
    const trimmed = couponCode.trim().toUpperCase();
    if (!trimmed) return;
    try {
      const res = await API.post('/coupons/validate', {
        code: trimmed,
        amount: subtotal,
        context: 'package',
      });
      setActiveCouponCode(trimmed);
      setAppliedCoupon(res.data);
      setCouponMsg(res.data.message);
      setCouponError('');
    } catch (err) {
      setActiveCouponCode('');
      setAppliedCoupon(null);
      setCouponMsg('');
      setCouponError(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setActiveCouponCode('');
    setAppliedCoupon(null);
    setCouponMsg('');
    setCouponError('');
  };

  const handleProceed = async () => {
    if (!selectedPkg) return;
    setSubmitting(true);
    try {
      const res = await API.post('/orders/checkout', {
        item_type: 'package',
        item_id: selectedPkg.id,
        payment_method: paymentSource,
        billing_cycle: billingCycle,
        coupon_code: appliedCoupon?.coupon?.code || undefined,
      });
      if (res.data?.payment_url) {
        window.location.href = res.data.payment_url;
        return;
      }
      alert(res.data?.message || 'Order placed successfully!');
      navigate('/user/subscriptions');
    } catch (err) {
      alert(err.response?.data?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-400">Loading checkout...</div>;
  }

  const paymentMethods = [
    { id: 'wallet_balance', label: 'Wallet Balance', desc: `Available: ৳${Number(user?.balance || 0).toLocaleString()}` },
    { id: 'dgepay', label: 'DGePay Online', desc: 'Secure hosted checkout' },
    { id: 'moneybag', label: 'Moneybag', desc: 'bKash, Nagad, Cards' },
    { id: 'nagad_online', label: 'Nagad Online', desc: 'Instant Nagad gateway' },
    { id: 'voucher', label: 'Voucher Payment', desc: 'Manual voucher / bank' },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#092328]">
            Plan Checkout &amp; Subscription
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review your plan details, select your billing cycle &amp; payment method, then proceed with your order.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/user/packages')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Plans
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Choose Your Plan */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#12544F]/10 text-[#12544F] font-black text-sm flex items-center justify-center">
                  1
                </span>
                <h2 className="text-lg font-bold text-[#092328]">Choose Your Plan</h2>
              </div>
              <span className="text-xs text-slate-400 font-medium">Select package</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {packages.map((pkg) => {
                const active = selectedPkg?.id === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      setSelectedPkg(pkg);
                      setAppliedCoupon(null);
                    }}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      active
                        ? 'border-[#12544F] bg-[#12544F]/5'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#092328]">{pkg.name}</span>
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          active ? 'border-[#12544F]' : 'border-slate-300'
                        }`}
                      >
                        {active && <span className="w-2 h-2 rounded-full bg-[#12544F]" />}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1 line-clamp-1">{pkg.description || 'Unified IP & AI Calling'}</div>
                    <div className="mt-2 font-black text-[#12544F]">
                      ৳{Number(pkg.price || 0).toLocaleString()} <span className="text-xs font-medium text-slate-400">/ mo</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Select Billing Cycle */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#12544F]/10 text-[#12544F] font-black text-sm flex items-center justify-center">
                  2
                </span>
                <h2 className="text-lg font-bold text-[#092328]">Select Billing Cycle</h2>
              </div>
              <span className="text-xs text-slate-400 font-medium">Monthly / Yearly</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setBillingCycle('monthly');
                  setAppliedCoupon(null);
                }}
                className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'border-[#12544F] bg-[#12544F]/5'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="font-bold text-[#092328]">Monthly Billing</div>
                <div className="text-xs text-slate-500 mt-0.5">Pay month-to-month, cancel anytime</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBillingCycle('yearly');
                  setAppliedCoupon(null);
                }}
                className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                  billingCycle === 'yearly'
                    ? 'border-[#12544F] bg-[#12544F]/5'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#092328]">Yearly Billing</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                    Save 15%
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Billed annually in 1 invoice</div>
              </button>
            </div>
          </div>

          {/* 3. Payment Method */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#12544F]/10 text-[#12544F] font-black text-sm flex items-center justify-center">
                  3
                </span>
                <h2 className="text-lg font-bold text-[#092328]">Payment Method</h2>
              </div>
              <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> Instant Gateway
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {paymentMethods.map((pm) => {
                const active = paymentSource === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentSource(pm.id)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                      active
                        ? 'border-[#12544F] bg-[#12544F]/5'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-[#092328] flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-[#12544F]" />
                        {pm.label}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{pm.desc}</div>
                    </div>
                    {active && <CheckCircle2 className="w-5 h-5 text-[#12544F]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5 sticky top-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-[#092328]">Order Summary</h2>
            <span className="px-2.5 py-1 rounded-full bg-[#12544F]/10 text-[#12544F] text-xs font-bold capitalize">
              {billingCycle}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Plan:</span>
              <span className="font-bold text-[#092328]">{selectedPkg?.name || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Billing Cycle:</span>
              <span className="font-bold text-[#12544F] uppercase">{billingCycle}</span>
            </div>
          </div>

          {/* Promo / Coupon Code */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">Promo / Coupon Code</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="ENTER COUPON CODE"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="w-full pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono uppercase focus:bg-white focus:outline-none focus:border-[#12544F]"
                />
                <Tag className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Apply
              </button>
              {(appliedCoupon || activeCouponCode) && (
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="px-3 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
            {couponMsg && <div className="text-xs font-semibold text-emerald-700">{couponMsg}</div>}
            {couponError && <div className="text-xs font-semibold text-rose-600">{couponError}</div>}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-bold">৳{subtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Coupon Discount:</span>
                <span className="font-bold">-৳{discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <div>
                <div className="font-black text-[#092328]">Total Amount</div>
                <div className="text-[11px] text-slate-400">Billed {billingCycle}</div>
              </div>
              <div className="text-2xl font-black text-[#12544F]">
                ৳{totalAmount.toLocaleString()}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting || !selectedPkg}
            onClick={handleProceed}
            className="w-full py-3.5 rounded-2xl bg-[#12544F] hover:bg-[#092328] disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Lock className="w-4 h-4" />
            {submitting ? 'Processing...' : 'Proceed to Payment →'}
          </button>

          <div className="text-center text-[11px] text-slate-400">
            Guaranteed safe and encrypted payment
          </div>
        </div>
      </div>
    </div>
  );
}
