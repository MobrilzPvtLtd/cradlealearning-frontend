'use client';

import React from 'react';
import { Eye, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

interface Payment {
  id: string;
  customer: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  amount: number;
  paymentMethod: string;
  status: string;
  outstandingBalance: number;
  proofUrl?: string;
}

interface Props {
  payment: Payment;
  action: 'verify' | 'refund';
  onClose: () => void;
  onAction: (action: 'approve' | 'reject' | 'refund', paymentId: string) => void;
}

export default function PaymentActionModal({ payment, action, onClose, onAction }: Props) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl border border-gray-200">
        <h2 className="text-xl font-bold mb-4 text-center text-gray-900">
          {action === 'verify' ? 'Verify Payment' : 'Process Refund'}
        </h2>
        <div className="space-y-4">
          {/* Payment Details */}
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-10 h-10 rounded-full ${payment.customer.color} flex items-center justify-center font-medium text-sm`}>
              {payment.customer.initials}
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900">{payment.customer.name}</div>
              <div className="text-sm text-gray-500">{payment.customer.email}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-500">Amount</span>
              <span className="ml-1 text-gray-900 block">₹{payment.amount.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-500">Method</span>
              <span className="ml-1 text-gray-900 block">{payment.paymentMethod}</span>
            </div>
            <div>
              <span className="text-gray-500">Status</span>
              <span className="ml-1 text-gray-900 block">{payment.status}</span>
            </div>
            <div>
              <span className="text-gray-500">Balance</span>
              <span className="ml-1 text-gray-900 block">₹{payment.outstandingBalance.toLocaleString()}</span>
            </div>
          </div>

          {/* Verification Section */}
          {action === 'verify' && payment.proofUrl && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Proof
              </label>
              <a
                href={payment.proofUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
              >
                <Eye className="w-5 h-5" />
                View Proof
              </a>
            </div>
          )}

          {/* Refund Confirmation */}
          {action === 'refund' && (
            <div className="mt-4 text-sm text-gray-700">
              Are you sure you want to refund ₹{payment.amount.toLocaleString()} to {payment.customer.name}?
              This will mark the payment as &quot;Refunded&quot; and set the outstanding balance to ₹0.
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium transition-colors"
          >
            Cancel
          </button>
          {action === 'verify' && (
            <>
              <button
                type="button"
                onClick={() => onAction('approve', payment.id)}
                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium transition-colors flex items-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                Approve
              </button>
              <button
                type="button"
                onClick={() => onAction('reject', payment.id)}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-colors flex items-center gap-2"
              >
                <XCircle className="w-5 h-5" />
                Reject
              </button>
            </>
          )}
          {action === 'refund' && (
            <button
              type="button"
              onClick={() => onAction('refund', payment.id)}
              className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium transition-colors flex items-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              Confirm Refund
            </button>
          )}
        </div>
      </div>
    </div>
  );
}