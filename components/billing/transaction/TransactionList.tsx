"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Search, Trash2, Loader2, FileText, ExternalLink } from "lucide-react";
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

interface InvoiceDetail {
  id?: number;
  studentName?: string;
  parentName?: string;
  feePlan?: {
    id?: number;
    name?: string;
    category?: string;
    amount?: number;
    frequency?: string;
    paymentPreference?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    notes?: string;
  };
  category?: string;
  notes?: string;
  attachmentUrl?: string | null;
  attachmentType?: string | null;
  amount?: number;
  dueDate?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  paymentCount?: number;
  payments?: Array<{
    id?: number;
    invoiceId?: number;
    parentId?: number;
    parent?: { id?: number; name?: string; email?: string; contactNumber?: string };
    amount?: number;
    paymentMethod?: string;
    stripePaymentId?: string | null;
    manualProofUrl?: string | null;
    manualProofType?: string | null;
    status?: string;
    createdAt?: string;
  }>;
  items?: Array<{ name?: string; description?: string; quantity?: number; price?: number }>;
  createdAt?: string;
  updatedAt?: string;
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDetail | null>(null);
  const [isInvoiceLoading, setIsInvoiceLoading] = useState(false);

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
    // No confirmation for approve or reject; actions are immediate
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

  const openModal = async (url?: string | null, payment?: Payment) => {
    if (!url || !payment) return;
    setSelectedImageUrl(url);
    setSelectedPayment(payment);
    setIsModalOpen(true);
    setSelectedInvoice(null);
    setIsInvoiceLoading(true);
    try {
      const res = await api.get(`/invoices/${payment.invoice.id}`);
      const data = res.data?.data || res.data;
      setSelectedInvoice(data);
    } catch (err: unknown) {
      console.error(err);
    } finally {
      setIsInvoiceLoading(false);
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
                        <button
                          onClick={() => openModal(payment.manualProofUrl, payment)}
                          className="text-blue-600 hover:underline"
                        >
                          View Proof
                        </button>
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
                        <button
                          onClick={() => openModal(payment.manualProofUrl, payment)}
                          className="text-blue-600 hover:underline"
                        >
                          View
                        </button>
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

      {/* Modal for viewing proof image */}
      {isModalOpen && selectedImageUrl && (
        <div className="fixed inset-0 backdrop-blur bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white border p-4 rounded-lg max-w-5xl w-full max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Proof & Invoice</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                &times;
              </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-4">
              {/* Invoice details (left) */}
              <div className="w-full lg:w-1/2 border rounded p-4">
                <h3 className="text-sm font-medium mb-2">Invoice Details</h3>
                {isInvoiceLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                  </div>
                ) : (
                  <div className="text-sm text-gray-700 space-y-3">
                    <div>
                      <span className="font-medium">Invoice ID:</span>{' '}
                      <span>{selectedInvoice?.id ?? selectedPayment?.invoice.id}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="font-medium">Student:</span>{' '}
                        <div className="text-gray-800">{selectedInvoice?.studentName ?? selectedPayment?.invoice.student.name}</div>
                      </div>
                      <div>
                        <span className="font-medium">Parent:</span>{' '}
                        <div className="text-gray-800">{selectedInvoice?.parentName ?? selectedPayment?.parent.name}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="font-medium">Fee Plan:</span>
                        <div className="text-gray-800">{selectedInvoice?.feePlan?.name ?? selectedInvoice?.category ?? '-'}</div>
                      </div>
                      <div>
                        <span className="font-medium">Category:</span>
                        <div className="text-gray-800">{selectedInvoice?.category ?? selectedInvoice?.feePlan?.category ?? '-'}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="font-medium">Amount:</span>{' '}
                        <div className="text-gray-800">${(selectedInvoice?.amount ?? selectedPayment?.amount ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                      </div>
                      <div>
                        <span className="font-medium">Status:</span>
                        <div className="text-gray-800">{selectedInvoice?.status ?? selectedPayment?.status}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="font-medium">Start:</span>
                        <div className="text-gray-800">{selectedInvoice?.startDate ? new Date(selectedInvoice.startDate).toLocaleString() : (selectedInvoice?.createdAt ? new Date(selectedInvoice.createdAt).toLocaleString() : '-')}</div>
                      </div>
                      <div>
                        <span className="font-medium">Due / End:</span>
                        <div className="text-gray-800">{selectedInvoice?.dueDate ? new Date(selectedInvoice.dueDate).toLocaleString() : (selectedInvoice?.endDate ? new Date(selectedInvoice.endDate).toLocaleString() : '-')}</div>
                      </div>
                    </div>

                    {selectedInvoice?.notes && (
                      <div>
                        <span className="font-medium">Notes:</span>
                        <div className="mt-1 text-gray-600">{selectedInvoice.notes}</div>
                      </div>
                    )}

                    {selectedInvoice?.attachmentUrl && (
                      <div className="pt-2 border-t">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">Invoice Receipt / Attachment:</span>
                          <a
                            href={selectedInvoice.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                          >
                            Open <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        {selectedInvoice.attachmentType === 'pdf' ||
                        selectedInvoice.attachmentUrl.toLowerCase().endsWith('.pdf') ? (
                          <div className="border rounded p-2 bg-gray-50 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-gray-700">
                              <FileText className="w-5 h-5 text-red-500" />
                              <span>PDF Receipt Attached</span>
                            </div>
                            <a
                              href={`/receipt-preview?url=${encodeURIComponent(selectedInvoice.attachmentUrl)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                            >
                              View PDF
                            </a>
                          </div>
                        ) : (
                          <img
                            src={selectedInvoice.attachmentUrl}
                            alt="Invoice attachment"
                            className="max-w-full max-h-48 object-contain rounded border"
                          />
                        )}
                      </div>
                    )}
 
                  </div>
                )}
              </div>

              {/* Image and actions (right) */}
              <div className="w-full lg:w-1/2 border rounded p-4 flex flex-col">
                <div className="flex-1 flex items-center justify-center mb-4">
                  <img
                    src={selectedImageUrl}
                    alt="Proof"
                    className="max-w-full max-h-[48vh] object-contain"
                  />
                </div>

                <div className="flex items-center gap-2 justify-center">
                  {selectedPayment?.status === 'PENDING' && (
                    <>
                      <button
                        className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                        onClick={async () => {
                          if (!selectedPayment) return;
                          await handleAction(selectedPayment.id, 'APPROVED');
                          setIsModalOpen(false);
                        }}
                      >
                        Approve
                      </button>
                      <button
                        className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                        onClick={async () => {
                          if (!selectedPayment) return;
                          await handleAction(selectedPayment.id, 'REJECTED');
                          setIsModalOpen(false);
                        }}
                      >
                        Reject
                      </button>
                    </>
                  )} 
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
