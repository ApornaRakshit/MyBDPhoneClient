import React from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function InvoiceModal({ invoice, onClose }) {
  if (!invoice) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative print:shadow-none">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 print:hidden">
          <h3 className="text-lg font-black text-[#092328]">Payment Invoice / Receipt</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#12544F] hover:bg-[#092328] text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Download PDF / Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <BrandLogo size="sm" showTagline={true} />
              <div className="text-xs text-slate-500 mt-2">
                MyBDPhone Technologies Ltd · Dhaka, Bangladesh
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {invoice.payment_status || 'PAID'}
              </span>
              <div className="text-xs font-mono font-bold text-slate-700 mt-2">
                {invoice.invoice_number}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
            <div>
              <div className="text-slate-400 font-bold uppercase">Customer</div>
              <div className="font-bold text-slate-900 mt-0.5">{invoice.customer_name}</div>
              <div className="text-slate-600">{invoice.customer_email}</div>
            </div>
            <div className="text-right">
              <div className="text-slate-400 font-bold uppercase">Transaction</div>
              <div className="font-mono font-bold text-[#12544F] mt-0.5">{invoice.transaction_id}</div>
              <div className="text-slate-600">{new Date(invoice.created_at).toLocaleString()}</div>
            </div>
          </div>

          <div className="text-sm space-y-2">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Service / Item</span>
              <span className="font-bold text-slate-900">
                {invoice.item_title}
                {invoice.mobile_number ? ` (${invoice.mobile_number})` : ''}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Payment Gateway</span>
              <span className="font-bold uppercase text-slate-700">{invoice.payment_gateway}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Original Amount</span>
              <span className="font-bold">৳{Number(invoice.original_amount).toFixed(2)}</span>
            </div>
            {invoice.coupon_code && (
              <div className="flex justify-between py-1 text-emerald-700">
                <span>Coupon ({invoice.coupon_code})</span>
                <span className="font-bold">-৳{Number(invoice.discount_amount).toFixed(2)}</span>
              </div>
            )}
            {Number(invoice.gateway_fee) > 0 && (
              <div className="flex justify-between py-1 text-slate-600">
                <span>Gateway Fee</span>
                <span>৳{Number(invoice.gateway_fee).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between pt-3 border-t-2 border-slate-200 text-base font-black text-[#12544F]">
              <span>Final Paid Amount</span>
              <span>৳{Number(invoice.final_paid_amount).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
