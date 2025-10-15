"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Search, Trash2, Loader2 } from "lucide-react";
import api from "@/utils/axiosApi";

interface Payment {
  id: number;
  invoice: {
    id: number;
    student: {
      id: number;
      name: string;
    };
  };
  parent: {
    id: number;
    name: string;
    email: string;
  };
  amount: number;
  paymentMethod: "STRIPE" | "MANUAL";
  stripePaymentId?: string;
  manualProofUrl?: string;
  manualProofType?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  updatedAt: string;
  refund?: {
    id: number;
    amount: number;
    reason?: string;
    createdAt: string;
  };
}

interface Meta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface PaymentParams {
  page: number;
  limit: number;
  recipient?: string;
  status?: string;
}

export default function TransactionList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, pages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const tabs = ["ALL", "PENDING", "APPROVED", "REJECTED"] as const;

  // Fetch payments
  const fetchPayments = useCallback(async (page = 1, search = '', status = '') => {
    setLoading(true);
    setError(null);
    try {
      const params: PaymentParams = { page, limit: itemsPerPage };
      if (search) params.recipient = search; // Assuming server-side search on parent name
      if (status && status !== "ALL") params.status = status;
      const response = await api.get('/payments', { params });
      const data = response.data.data || response.data || [];
      const metaRes = response.data.meta || { total: data.length, page, limit: itemsPerPage, pages: 1 };
      setPayments(data);
      setMeta(metaRes);
      setCurrentPage(page);
    } catch (err: unknown) {
      setError("Failed to load transactions. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [itemsPerPage]);

  // Debounce search input
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchTerm), 350);
    return () => clearTimeout(id);
  }, [searchTerm]);

  // Fetch payments when debounced search, status, or page changes
  useEffect(() => {
    fetchPayments(1, debouncedSearch, activeTab);
  }, [debouncedSearch, activeTab, fetchPayments]);

  const handlePageChange = (page: number) => {
    fetchPayments(page, debouncedSearch, activeTab);
  };

  // Handle approve/reject for pending
  const handleAction = async (id: number, newStatus: "APPROVED" | "REJECTED") => {
    if (!confirm(`Are you sure you want to ${newStatus.toLowerCase()} this transaction?`)) return;
    try {
      const res = await api.put(`/payments/${id}`, { status: newStatus });
      const returned = res.data;
      setPayments((prev) =>
        prev.map((pay) => (pay.id === id ? { ...pay, ...returned } : pay))
      );
    } catch (err: unknown) {
      setError(`Failed to update transaction status. Please try again.`);
      console.error(err);
    }
  };

  // Delete payment
  const handleDeletePayment = async (id: number) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;
    try {
      await api.delete(`/payments/${id}`);
      // Refresh with current page and search
      fetchPayments(currentPage, debouncedSearch, activeTab);
    } catch (err: unknown) {
      setError("Failed to delete transaction. Please try again.");
      console.error(err);
    }
  };

  const getStatusLabel = (status: Payment['status']) => {
    switch (status) {
      case 'PENDING': return 'Pending';
      case 'APPROVED': return 'Approved';
      case 'REJECTED': return 'Rejected';
      default: return status;
    }
  };

  const getStatusColor = (status: Payment['status']) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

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
        {error}{" "}
        <button onClick={() => fetchPayments(currentPage, debouncedSearch, activeTab)} className="ml-2 underline">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
              Transactions
            </h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by recipient..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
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
                {tab === "ALL" ? "All" : getStatusLabel(tab)}
              </button>
            ))}
          </div>
        </div>

        {/* Transactions Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Recipient
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Amount
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Student
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Proof
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payments.length > 0 ? (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {payment.parent.name}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">
                      ${payment.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {payment.invoice.student.name}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      {payment.manualProofUrl ? (
                        <a
                          href={payment.manualProofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          View Proof
                        </a>
                      ) : payment.stripePaymentId ? (
                        <span className="text-gray-500">Stripe ID: {payment.stripePaymentId.slice(-8)}</span>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                        {getStatusLabel(payment.status)}
                      </span>
                    </td>
                    <td className="px-4 py-4 flex gap-2">
                      {payment.status === 'PENDING' && (
                        <>
                          <button
                            className="px-2 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
                            onClick={() => handleAction(payment.id, 'APPROVED')}
                          >
                            Approve
                          </button>
                          <button
                            className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                            onClick={() => handleAction(payment.id, 'REJECTED')}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <Trash2
                        className="w-5 h-5 text-red-600 hover:cursor-pointer hover:text-red-700"
                        onClick={() => handleDeletePayment(payment.id)}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No transactions found for this status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {payments.map((payment) => (
            <div key={payment.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 mb-2">
                  {payment.parent.name}
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div>
                    <span className="text-gray-500">Amount</span>
                    <span className="ml-1 text-gray-900 block">
                      ${payment.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Student</span>
                    <span className="ml-1 text-gray-900 block">
                      {payment.invoice.student.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Proof</span>
                    <span className="ml-1 text-gray-900 block">
                      {payment.manualProofUrl ? (
                        <a
                          href={payment.manualProofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          View
                        </a>
                      ) : payment.stripePaymentId ? (
                        <span className="text-gray-500">Stripe</span>
                      ) : (
                        'N/A'
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Status</span>
                    <span className="ml-1 text-gray-900 block">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                        {getStatusLabel(payment.status)}
                      </span>
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {payment.status === 'PENDING' && (
                    <>
                      <button
                        className="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                        onClick={() => handleAction(payment.id, 'APPROVED')}
                      >
                        Approve
                      </button>
                      <button
                        className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                        onClick={() => handleAction(payment.id, 'REJECTED')}
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                    onClick={() => handleDeletePayment(payment.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {payments.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No transactions found for this status.
            </div>
          )}
        </div>

        {/* Pagination */}
        {meta.pages > 1 && (
          <div className="px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{(meta.page - 1) * meta.limit + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(meta.page * meta.limit, meta.total)}</span> of{' '}
                  <span className="font-medium">{meta.total}</span> results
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