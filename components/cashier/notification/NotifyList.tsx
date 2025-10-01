'use client';

import { useState } from 'react';
import { Search, Send, CheckSquare, Square } from 'lucide-react';
import ReminderModal from './ReminderModal';


interface Payment {
  id: string;
  parent: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  amount: number;
  dueDate: string; // ISO date string (e.g., '2025-10-05')
  status: 'Upcoming' | 'Overdue' | 'Paid';
  outstandingBalance: number;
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

function calculateStatus(dueDate: string, outstandingBalance: number): 'Upcoming' | 'Overdue' | 'Paid' {
  if (outstandingBalance === 0) return 'Paid';
  const today = new Date('2025-10-01');
  const due = new Date(dueDate);
  const diffDays = (due.getTime() - today.getTime()) / (1000 * 3600 * 24);
  return diffDays < 0 ? 'Overdue' : diffDays <= 7 ? 'Upcoming' : 'Paid';
}

export default function NotificationList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [payments, setPayments] = useState<Payment[]>([
    {
      id: '1',
      parent: { name: 'Alice Johnson', email: 'alice@company.com', initials: 'AJ', color: 'bg-blue-100 text-blue-600' },
      amount: 5000,
      dueDate: '2025-09-28', // Overdue
      status: 'Overdue',
      outstandingBalance: 5000,
    },
    {
      id: '2',
      parent: { name: 'Bob Martinez', email: 'bob@company.com', initials: 'BM', color: 'bg-pink-100 text-pink-600' },
      amount: 3000,
      dueDate: '2025-10-03', // Upcoming
      status: 'Upcoming',
      outstandingBalance: 3000,
    },
    {
      id: '3',
      parent: { name: 'Carol Lee', email: 'carol@company.com', initials: 'CL', color: 'bg-cyan-100 text-cyan-600' },
      amount: 4500,
      dueDate: '2025-10-05', // Upcoming
      status: 'Upcoming',
      outstandingBalance: 4500,
    },
    {
      id: '4',
      parent: { name: 'David Wilson', email: 'david@company.com', initials: 'DW', color: 'bg-orange-100 text-orange-600' },
      amount: 6000,
      dueDate: '2025-09-15', // Overdue
      status: 'Overdue',
      outstandingBalance: 0,
    },
  ]);
  const [modalAction, setModalAction] = useState<'manual' | 'bulk' | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Toggle selection for bulk reminders
  const toggleSelection = (id: string) => {
    setSelectedPayments(prev =>
      prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
    );
  };

  // Select all overdue or upcoming payments
  const selectAllPending = () => {
    const pendingIds = payments
      .filter(p => p.status === 'Overdue' || p.status === 'Upcoming')
      .map(p => p.id);
    setSelectedPayments(pendingIds);
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedPayments([]);
  };

  // Handle sending reminders (simulated)
  const handleSendReminder = (recipients: { name: string; email: string; amount: number; dueDate: string }[], message: string) => {
    console.log('Sending reminders:', { recipients, message }); // Replace with API call (e.g., email/SMS service)
    setSelectedPayment(null);
    setModalAction(null);
    setSelectedPayments([]);
  };

  // Filter payments
  const filteredPayments = payments.filter(p =>
    p.parent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.parent.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.amount.toString().includes(searchTerm) ||
    p.dueDate.includes(searchTerm) ||
    p.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {(modalAction && (modalAction === 'bulk' || selectedPayment)) && (
        <ReminderModal
          action={modalAction}
          payment={modalAction === 'manual' ? selectedPayment! : null}
          selectedPayments={modalAction === 'bulk' ? payments.filter(p => selectedPayments.includes(p.id)) : []}
          onClose={() => {
            setModalAction(null);
            setSelectedPayment(null);
          }}
          onSend={handleSendReminder}
        />
      )}
      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Notifications</h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search payments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={selectAllPending}
                  className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                >
                  Select All Pending
                </button>
                {selectedPayments.length > 0 && (
                  <>
                    <button
                      onClick={() => setModalAction('bulk')}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-medium transition-colors"
                    >
                      <Send className="w-5 h-5" />
                      Send Bulk ({selectedPayments.length})
                    </button>
                    <button
                      onClick={clearSelection}
                      className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium transition-colors"
                    >
                      Clear
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-12">
                  <input
                    type="checkbox"
                    checked={selectedPayments.length === payments.length}
                    onChange={() => {
                      if (selectedPayments.length === payments.length) {
                        setSelectedPayments([]);
                      } else {
                        setSelectedPayments(payments.map(p => p.id));
                      }
                    }}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Parent</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Due Date</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Balance</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedPayments.includes(payment.id)}
                      onChange={() => toggleSelection(payment.id)}
                      className="rounded border-gray-300"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${payment.parent.color} flex items-center justify-center font-medium text-sm`}>
                        {payment.parent.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{payment.parent.name}</div>
                        <div className="text-sm text-gray-500">{payment.parent.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">₹{payment.amount.toLocaleString()}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{new Date(payment.dueDate).toLocaleDateString()}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      payment.status === 'Paid' ? 'bg-green-100 text-green-700' :
                      payment.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">₹{payment.outstandingBalance.toLocaleString()}</td>
                  <td className="px-4 py-4">
                    {(payment.status === 'Upcoming' || payment.status === 'Overdue') && (
                      <button
                        className="flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                        onClick={() => {
                          setSelectedPayment(payment);
                          setModalAction('manual');
                        }}
                      >
                        <Send className="w-5 h-5" />
                        Send
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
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
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedPayments.includes(payment.id)}
                    onChange={() => toggleSelection(payment.id)}
                    className="mr-3 rounded border-gray-300"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-full ${payment.parent.color} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                        {payment.parent.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">{payment.parent.name}</div>
                        <div className="text-sm text-gray-500 truncate">{payment.parent.email}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Amount</span>
                        <span className="ml-1 text-gray-900 block truncate">₹{payment.amount.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Due Date</span>
                        <span className="ml-1 text-gray-900 block truncate">{new Date(payment.dueDate).toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Status</span>
                        <span className={`ml-1 inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          payment.status === 'Paid' ? 'bg-green-100 text-green-700' :
                          payment.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {payment.status}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Balance</span>
                        <span className="ml-1 text-gray-900 block truncate">₹{payment.outstandingBalance.toLocaleString()}</span>
                      </div>
                    </div>
                    {(payment.status === 'Upcoming' || payment.status === 'Overdue') && (
                      <button
                        className="w-full flex items-center justify-center gap-2 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                        onClick={() => {
                          setSelectedPayment(payment);
                          setModalAction('manual');
                        }}
                      >
                        <Send className="w-5 h-5" />
                        Send Reminder
                      </button>
                    )}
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