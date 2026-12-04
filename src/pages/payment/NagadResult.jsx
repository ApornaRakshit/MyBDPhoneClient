import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock3, XCircle, RefreshCw, ArrowLeft } from 'lucide-react';
import API from '../../services/api';

const NagadResult = () => {
  const [searchParams] = useSearchParams();
  const [state, setState] = useState('checking');
  const [message, setMessage] = useState('Checking your Nagad payment status...');
  const [details, setDetails] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const timerRef = useRef(null);

  const orderId = searchParams.get('order_id') || searchParams.get('orderId');
  const paymentRefId = searchParams.get('payment_ref_id') || searchParams.get('paymentRefId');
  const callbackStatus = searchParams.get('status') || searchParams.get('callback_result');
  const callbackStatusCode = searchParams.get('status_code') || searchParams.get('statusCode');

  const verify = useCallback(async () => {
    if (!orderId && !paymentRefId) {
      setState('failed');
      setMessage('Nagad did not return the required order_id or payment_ref_id. Please contact support if money was deducted.');
      return 'terminal';
    }

    setState('checking');
    try {
      const res = await API.post('/nagad/verify-result', {
        order_id: orderId || undefined,
        payment_ref_id: paymentRefId || undefined,
        callback_result: callbackStatus || undefined,
        callback_status_code: callbackStatusCode || undefined,
      });

      const data = res.data?.data || null;
      setDetails(data);

      const localStatus = String(data?.payment_status || data?.status || '').toLowerCase();
      const gatewayStatus = String(data?.gateway_status || '').toLowerCase();
      const rechargeStatus = String(data?.recharge_status || '').toLowerCase();

      if (
        localStatus === 'approved' ||
        gatewayStatus === 'approved' ||
        localStatus === 'completed' ||
        rechargeStatus === 'completed'
      ) {
        setState('success');
        setMessage('Payment verified successfully. Your order / wallet recharge has been updated.');
        return 'terminal';
      }

      if (['failed', 'cancelled', 'refunded'].includes(localStatus) || ['failed', 'cancelled'].includes(rechargeStatus)) {
        setState('failed');
        setMessage(localStatus === 'cancelled' || rechargeStatus === 'cancelled'
          ? 'Nagad payment was cancelled.'
          : 'Nagad payment failed.');
        return 'terminal';
      }

      setState('pending');
      setMessage(res.data?.message || 'Nagad returned your payment session. Server-side verification is still processing.');
      return 'pending';
    } catch (error) {
      setState('pending');
      setMessage(error.response?.data?.message || 'Payment return received. Verification is pending; please check again.');
      return 'pending';
    }
  }, [orderId, paymentRefId, callbackStatus, callbackStatusCode]);

  useEffect(() => {
    let cancelled = false;
    let tries = 0;
    const run = async () => {
      if (cancelled) return;
      tries += 1;
      setAttempt(tries);
      const result = await verify();
      if (!cancelled && result === 'pending' && tries < 4) {
        timerRef.current = setTimeout(run, 5000);
      }
    };
    run();
    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [verify]);

  const icon = state === 'pending' || state === 'checking'
    ? <Clock3 className="w-16 h-16 text-amber-500" />
    : state === 'success'
      ? <CheckCircle2 className="w-16 h-16 text-emerald-500" />
      : <XCircle className="w-16 h-16 text-rose-500" />;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 shadow-xl p-8 sm:p-10 text-center">
        <div className="flex justify-center">{icon}</div>
        <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-[-0.02em] text-[#092328] mt-5">
          {state === 'pending' || state === 'checking' ? 'Payment Pending' : state === 'success' ? 'Payment Successful' : 'Payment Not Completed'}
        </h1>
        <p className="mt-2 text-slate-500">{message}</p>

        {details && (
          <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-left text-sm space-y-2">
            {details.order_ref && <div className="flex justify-between gap-4"><span className="text-slate-500">Order / Reference</span><strong className="font-mono text-sm break-all">{details.order_ref}</strong></div>}
            {details.payment_id && <div className="flex justify-between gap-4"><span className="text-slate-500">Payment ID</span><strong>{details.payment_id}</strong></div>}
            <div className="flex justify-between gap-4"><span className="text-slate-500">Payment Status</span><strong className="uppercase">{details.payment_status || details.status || 'pending'}</strong></div>
            {details.gateway_status && <div className="flex justify-between gap-4"><span className="text-slate-500">Gateway Status</span><strong className="uppercase">{details.gateway_status}</strong></div>}
            {details.transaction_id && <div className="flex justify-between gap-4"><span className="text-slate-500">Transaction</span><strong className="font-mono text-xs break-all">{details.transaction_id}</strong></div>}
            {details.recharge_status && <div className="flex justify-between gap-4"><span className="text-slate-500">Recharge</span><strong className="uppercase">{details.recharge_status}</strong></div>}
          </div>
        )}

        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          {(state === 'pending' || state === 'checking') && (
            <button onClick={verify} className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#12544F] text-white font-bold">
              <RefreshCw className="w-4 h-4" /> Check Again
            </button>
          )}
          <Link to="/user/orders" className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold">
            <ArrowLeft className="w-4 h-4" /> My Orders
          </Link>
        </div>
        {attempt > 1 && <p className="mt-4 text-[11px] text-slate-400">Verification check #{attempt}</p>}
      </div>
    </div>
  );
};

export default NagadResult;
