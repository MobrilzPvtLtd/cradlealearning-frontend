'use client';

import { useState, useEffect } from 'react';
import { Search, Send, Loader2, Check } from 'lucide-react';
import ReminderModal from './ReminderModal';
import api from '@/utils/axiosApi';


interface Payment {
  id: string;
  studentId?: number | null;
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


  

export default function NotificationList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [modalAction, setModalAction] = useState<'manual' | 'bulk' | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Sending/sent status per payment id for UI feedback
  const [sendingIds, setSendingIds] = useState<string[]>([]);
  const [sentIds, setSentIds] = useState<string[]>([]);

  const [meta, setMeta] = useState<{ total: number; page: number; limit: number; pages: number }>({ total: 0, page: 1, limit: 10, pages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'PAID' | 'OVERDUE'>('PENDING');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const tabs = ['PENDING', 'PAID', 'OVERDUE'] as const;

  const fetchNotifications = async (page = 1, search = '', status = 'PENDING') => {
    setLoading(true);
    setError(null);
    try {
      const params: any = { page, limit: itemsPerPage };
      if (search) params.search = search;
      if (status) params.status = status;
      const res = await api.get('/invoices', { params });
      const data = res.data?.data || res.data || [];
      const metaRes = res.data?.meta || { total: data.length, page, limit: itemsPerPage, pages: 1 };
      const mapped: Payment[] = data.map((inv: any) => {
        const name = inv.student?.name ?? 'Unknown';
        const email = inv.student?.email ?? '';
        const initials = name.split(' ').map((s: string) => s[0]).slice(0,2).join('').toUpperCase() || 'NA';
        return {
          id: String(inv.id),
          studentId: inv.student?.id ?? inv.studentId ?? null,
          parent: { name, email, initials, color: 'bg-blue-100 text-blue-600' },
          amount: inv.amount ?? 0,
          dueDate: inv.dueDate ?? inv.startDate ?? '',
          status: inv.status === 'PAID' ? 'Paid' : inv.status === 'OVERDUE' ? 'Overdue' : 'Upcoming',
          outstandingBalance: inv.amount ?? 0,
        } as Payment;
      });
      setPayments(mapped);
      setMeta(metaRes);
      setCurrentPage(metaRes.page);
    } catch (err: unknown) {
      setError('Failed to load notifications.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchTerm), 350);
    return () => clearTimeout(id);
  }, [searchTerm]);

  useEffect(() => {
    fetchNotifications(1, debouncedSearch, activeTab);
  }, [debouncedSearch, activeTab]);

  const getStatusLabel = (status: 'PENDING' | 'PAID' | 'OVERDUE') => {
    switch (status) {
      case 'PENDING':
        return 'Upcoming';
      case 'PAID':
        return 'Paid';
      case 'OVERDUE':
        return 'Overdue';
      default:
        return status;
    }
  };

  const handlePageChange = (page: number) => {
    fetchNotifications(page, debouncedSearch, activeTab);
  };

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

  // Handle sending reminders (calls FCM endpoints inline)
  // Returns a Promise so ReminderModal can await and show its own loader
  const handleSendReminder = async (recipients: { name: string; email: string; amount: number; dueDate: string }[], message: string) => {
    const title = message.split('\n')[0] || 'Reminder';
    const body = message;

    try {
      // Manual send (single recipient and selectedPayment has studentId)
      if (recipients.length === 1 && selectedPayment && selectedPayment.studentId) {
        const studentId = Number(selectedPayment.studentId);
        const id = selectedPayment.id;
        setSendingIds(prev => Array.from(new Set([...prev, id])));
        try {
          const res = await api.post('/fcm/send-to-student', { studentId, title, body, data: {} });
          if (res?.data?.success) {
            // Mark as sent
            setSentIds(prev => Array.from(new Set([...prev, id])));
            // Auto-clear the sent indicator after 4s
            setTimeout(() => setSentIds(prev => prev.filter(x => x !== id)), 4000);
          } else {
            console.error('FCM send failed', res?.data);
          }
        } catch (err) {
          console.error('FCM send failed', err);
        } finally {
          setSendingIds(prev => prev.filter(x => x !== id));
        }
      } else {
        // Bulk send: resolve studentIds from selectedPayments
        const selected = payments.filter(p => selectedPayments.includes(p.id) && p.studentId);
        const studentIds = selected.map(p => Number(p.studentId)) as number[];
        if (studentIds.length === 0) {
          console.warn('No valid recipients selected.');
          return;
        }

        const ids = selected.map(p => p.id);
        // Mark all as sending
        setSendingIds(prev => Array.from(new Set([...prev, ...ids])));
        try {
          const res = await api.post('/fcm/send-to-students', { studentIds, title, body, data: {} });
          if (res?.data) {
            const successCount = res.data.successCount ?? studentIds.length;
            // Mark all as sent
            setSentIds(prev => Array.from(new Set([...prev, ...ids])));
            setTimeout(() => setSentIds(prev => prev.filter(x => !ids.includes(x))), 4000);
            // Clear selection
            setSelectedPayments([]);
          } else {
            console.error('FCM bulk send failed', res?.data);
          }
        } catch (err) {
          console.error('FCM bulk send failed', err);
        } finally {
          setSendingIds(prev => prev.filter(x => !ids.includes(x)));
        }
      }
    } catch (err) {
      console.error('Failed to send reminders', err);
    }
  };

  // Filter payments
  const filteredPayments = payments.filter(p =>
    p.parent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.parent.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.amount.toString().includes(searchTerm) ||
    p.dueDate.includes(searchTerm) ||
    p.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="w-full p-4 md:p-6 bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full p-4 md:p-6 bg-gray-50 flex items-center justify-center text-red-600">
        {error}{' '}
        <button onClick={() => fetchNotifications()} className="ml-2 underline">Retry</button>
      </div>
    );
  }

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

          {/* Tabs */}
          <div className="flex border-b border-gray-200 mt-4">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={`px-4 py-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {getStatusLabel(tab)}
              </button>
            ))}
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
                  <td className="px-4 py-4 text-sm text-gray-900">${payment.amount.toLocaleString()}</td>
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
                  <td className="px-4 py-4 text-sm text-gray-900">${payment.outstandingBalance.toLocaleString()}</td>
                  <td className="px-4 py-4">
                    {(payment.status === 'Upcoming' || payment.status === 'Overdue') && (
                      sendingIds.includes(payment.id) ? (
                        <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                      ) : sentIds.includes(payment.id) ? (
                        <Check className="w-5 h-5 text-green-600" />
                      ) : (
                        <Send
                          className="w-5 h-5 text-blue-600 hover:cursor-pointer hover:text-blue-700"
                          onClick={() => {
                            setSelectedPayment(payment);
                            setModalAction('manual');
                          }}
                        />
                      )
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
                        <span className="ml-1 text-gray-900 block truncate">${payment.amount.toLocaleString()}</span>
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
                        <span className="ml-1 text-gray-900 block truncate">${payment.outstandingBalance.toLocaleString()}</span>
                      </div>
                    </div>
                    {(payment.status === 'Upcoming' || payment.status === 'Overdue') && (
                      sendingIds.includes(payment.id) ? (
                        <div className="w-full flex items-center justify-center gap-2 px-3 py-1 rounded-lg bg-blue-500 text-white font-medium">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Sending...
                        </div>
                      ) : sentIds.includes(payment.id) ? (
                        <div className="w-full flex items-center justify-center gap-2 px-3 py-1 rounded-lg bg-green-600 text-white font-medium">
                          <Check className="w-5 h-5" />
                          Sent
                        </div>
                      ) : (
                        <button
                          className="w-full flex items-center justify-center gap-2 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                          onClick={() => {
                            setSelectedPayment(payment);
                            setModalAction('manual');
                          }}
                        >
                          <Send className="w-5 h-5" />
                          Send
                        </button>
                      )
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

        {/* Pagination */}
        {meta.pages > 1 && (
          <div className="px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{(meta.page - 1) * meta.limit + 1}</span> to <span className="font-medium">{Math.min(meta.page * meta.limit, meta.total)}</span> of <span className="font-medium">{meta.total}</span> results
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(Math.max(1, meta.page - 1))}
                  disabled={meta.page === 1}
                  className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <div className="hidden sm:flex items-center space-x-1">
                  {(() => {
                    const pages: number[] = [];
                    const maxButtons = 3;
                    let start = Math.max(1, meta.page - Math.floor(maxButtons / 2));
                    let end = start + maxButtons - 1;
                    if (end > meta.pages) {
                      end = meta.pages;
                      start = Math.max(1, end - maxButtons + 1);
                    }
                    for (let p = start; p <= end; p++) pages.push(p);
                    return pages.map((p) => (
                      <button
                        key={p}
                        onClick={() => handlePageChange(p)}
                        className={`px-3 py-1 text-sm font-medium border rounded-md ${p === meta.page ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'} hover:bg-gray-50`}
                      >
                        {p}
                      </button>
                    ));
                  })()}
                </div>
                <button
                  onClick={() => handlePageChange(Math.min(meta.pages, meta.page + 1))}
                  disabled={meta.page === meta.pages}
                  className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}