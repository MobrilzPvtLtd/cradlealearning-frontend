'use client';

import { useState } from 'react';
import { Search, Eye, Download, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import PaymentActionModal from './PaymentModal';


interface Payment {
  id: string;
  customer: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  amount: number;
  paymentMethod: 'Bank Transfer' | 'UPI' | 'Cash' | 'Card';
  status: 'Pending' | 'Approved' | 'Rejected' | 'Refunded';
  outstandingBalance: number;
  proofUrl?: string; // Placeholder for payment proof (e.g., image/PDF URL)
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

function getColor(index: number) {
  const colors = [
    'bg-blue-100 text-blue-600',
    'bg-pink-100 text-pink-600',
    'bg-cyan-100 text-cyan-600',
    'bg-orange-100 text-orange-600'
  ];
  return colors[index % colors.length];
}

export default function PaymentList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [payments, setPayments] = useState<Payment[]>([
    {
      id: '1',
      customer: { name: 'Alice Johnson', email: 'alice@company.com', initials: 'AJ', color: 'bg-blue-100 text-blue-600' },
      amount: 5000,
      paymentMethod: 'Bank Transfer',
      status: 'Pending',
      outstandingBalance: 2000,
      proofUrl: 'https://example.com/proof1.jpg',
    },
    {
      id: '2',
      customer: { name: 'Bob Martinez', email: 'bob@company.com', initials: 'BM', color: 'bg-pink-100 text-pink-600' },
      amount: 3000,
      paymentMethod: 'UPI',
      status: 'Approved',
      outstandingBalance: 0,
      proofUrl: 'https://example.com/proof2.pdf',
    },
    {
      id: '3',
      customer: { name: 'Carol Lee', email: 'carol@company.com', initials: 'CL', color: 'bg-cyan-100 text-cyan-600' },
      amount: 4500,
      paymentMethod: 'Cash',
      status: 'Pending',
      outstandingBalance: 1500,
      proofUrl: 'https://example.com/proof3.jpg',
    },
    {
      id: '4',
      customer: { name: 'David Wilson', email: 'david@company.com', initials: 'DW', color: 'bg-orange-100 text-orange-600' },
      amount: 6000,
      paymentMethod: 'Card',
      status: 'Refunded',
      outstandingBalance: 0,
    },
  ]);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [modalAction, setModalAction] = useState<'verify' | 'refund' | null>(null);

  // Handle payment actions (approve, reject, refund)
  const handlePaymentAction = (action: 'approve' | 'reject' | 'refund', paymentId: string) => {
    setPayments(payments =>
      payments.map(p =>
        p.id === paymentId
          ? {
              ...p,
              status:
                action === 'approve' ? 'Approved' :
                action === 'reject' ? 'Rejected' :
                'Refunded',
              outstandingBalance: action === 'refund' ? 0 : p.outstandingBalance,
            }
          : p
      )
    );
    setSelectedPayment(null);
    setModalAction(null);
  };

  // Generate receipt (simulated as a text blob download)
  const handleGenerateReceipt = (payment: Payment) => {
    const receiptContent = `
      Payment Receipt
      ---------------
      Customer: ${payment.customer.name}
      Email: ${payment.customer.email}
      Amount: ₹${payment.amount}
      Payment Method: ${payment.paymentMethod}
      Status: ${payment.status}
      Date: ${new Date().toLocaleDateString()}
      Receipt ID: ${payment.id}
    `;
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt_${payment.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter payments
  const filteredPayments = payments.filter(p =>
    p.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.amount.toString().includes(searchTerm)
  );

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {selectedPayment && modalAction && (
        <PaymentActionModal
          payment={selectedPayment}
          action={modalAction}
          onClose={() => {
            setSelectedPayment(null);
            setModalAction(null);
          }}
          onAction={handlePaymentAction}
        />
      )}
      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Payments</h1>
            <div className="relative flex-1 md:flex-initial">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search payments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full md:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Customer</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Method</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Balance</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${payment.customer.color} flex items-center justify-center font-medium text-sm`}>
                        {payment.customer.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{payment.customer.name}</div>
                        <div className="text-sm text-gray-500">{payment.customer.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">₹{payment.amount.toLocaleString()}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{payment.paymentMethod}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      payment.status === 'Approved' ? 'bg-green-100 text-green-700' :
                      payment.status === 'Pending' ? 'bg-orange-100 text-orange-700' :
                      payment.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">₹{payment.outstandingBalance.toLocaleString()}</td>
                  <td className="px-4 py-4 flex gap-2">
                    {payment.status === 'Pending' && payment.proofUrl && (
                      <Eye
                        className="w-5 h-5 text-blue-600 hover:cursor-pointer hover:text-blue-700"
                        onClick={() => {
                          setSelectedPayment(payment);
                          setModalAction('verify');
                        }}
                      />
                    )}
                    {payment.status === 'Approved' && (
                      <Download
                        className="w-5 h-5 text-green-600 hover:cursor-pointer hover:text-green-700"
                        onClick={() => handleGenerateReceipt(payment)}
                      />
                    )}
                    {(payment.status === 'Approved' || payment.status === 'Pending') && (
                      <RefreshCw
                        className="w-5 h-5 text-orange-600 hover:cursor-pointer hover:text-orange-700"
                        onClick={() => {
                          setSelectedPayment(payment);
                          setModalAction('refund');
                        }}
                      />
                    )}
                  </td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No payments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredPayments.map((payment) => (
            <div key={payment.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full ${payment.customer.color} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                      {payment.customer.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{payment.customer.name}</div>
                      <div className="text-sm text-gray-500 truncate">{payment.customer.email}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Amount</span>
                      <span className="ml-1 text-gray-900 block truncate">₹{payment.amount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Method</span>
                      <span className="ml-1 text-gray-900 block truncate">{payment.paymentMethod}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Balance</span>
                      <span className="ml-1 text-gray-900 block truncate">₹{payment.outstandingBalance.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      payment.status === 'Approved' ? 'bg-green-100 text-green-700' :
                      payment.status === 'Pending' ? 'bg-orange-100 text-orange-700' :
                      payment.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {payment.status}
                    </span>
                    <div className="flex gap-2">
                      {payment.status === 'Pending' && payment.proofUrl && (
                        <button
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          onClick={() => {
                            setSelectedPayment(payment);
                            setModalAction('verify');
                          }}
                        >
                          <Eye className="w-5 h-5 text-blue-600" />
                        </button>
                      )}
                      {payment.status === 'Approved' && (
                        <button
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          onClick={() => handleGenerateReceipt(payment)}
                        >
                          <Download className="w-5 h-5 text-green-600" />
                        </button>
                      )}
                      {(payment.status === 'Approved' || payment.status === 'Pending') && (
                        <button
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          onClick={() => {
                            setSelectedPayment(payment);
                            setModalAction('refund');
                          }}
                        >
                          <RefreshCw className="w-5 h-5 text-orange-600" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredPayments.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No payments found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}