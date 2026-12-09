"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Search, Plus, Edit, Trash2, Eye, FileText, ExternalLink, X } from "lucide-react";
import InvoiceModal from "./InvoiceModal"; // Adjust path as needed
import ConfirmationModel from "@/components/ui/model/ConfirmationModel";
import api from "@/utils/axiosApi";
import Loader from "../../common/Loader";

interface Invoice {
  id: number;
  student: {
    id: number;
    name: string;
    classId: number;
    class: {
      id: number;
      name: string;
    };
    status: "ACTIVE" | "INACTIVE";
    address?: string;
    dateOfBirth?: string;
    gender?: "MALE" | "FEMALE" | "OTHER";
  };
  feePlanId?: number;
  feePlan?: {
    id: number;
    name: string;
    category: string;
    amount: number;
    frequency: "WEEKLY" | "MONTHLY";
    paymentPreference: "WEEKLY" | "MONTHLY";
    status: "ACTIVE" | "INACTIVE";
    startDate?: string;
    endDate?: string;
    notes?: string;
  };
  category?: string;
  notes?: string;
  attachmentUrl?: string | null;
  attachmentType?: string | null;
  amount: number;
  dueDate: string;
  startDate: string;
  endDate: string;
  status: "PENDING" | "PAID" | "OVERDUE" | "CANCELLED";
  paymentCount: number;
  createdAt: string;
  updatedAt: string;
}

interface Meta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface InvoiceParams {
  page: number;
  limit: number;
  category?: string;
  status?: string;
}

export default function Invoices() {
  const [searchTerm, setSearchTerm] = useState("");
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, pages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"PENDING" | "PAID" | "OVERDUE" | "CANCELLED">("PENDING");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [editInvoice, setEditInvoice] = useState<Invoice | null>(null);
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);
  const viewAttachmentIsPdf =
    viewInvoice?.attachmentType === "pdf" ||
    /\.pdf(?:[?#]|$)/i.test(viewInvoice?.attachmentUrl ?? "");
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteInvoiceId, setDeleteInvoiceId] = useState<number | null>(null);

  const tabs = ["PENDING", "PAID", "OVERDUE", "CANCELLED"] as const;

  // Fetch invoices
  const fetchInvoices = useCallback(async (page = 1, search = '', status = 'PENDING', showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const params: InvoiceParams = { page, limit: itemsPerPage };
      if (search) params.category = search; // Adjust based on backend; assuming search on category or student name
      if (status) params.status = status;
      const response = await api.get('/invoices', { params });
      const data = response.data.data || response.data || [];
      const metaRes = response.data.meta || { total: data.length, page, limit: itemsPerPage, pages: 1 };
      setInvoices(data);
      setMeta(metaRes);
      setCurrentPage(metaRes.page);
    } catch (err: unknown) {
      setError("Failed to load invoices. Please try again.");
      console.error(err);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [itemsPerPage]);

  // Debounce search input
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchTerm), 350);
    return () => clearTimeout(id);
  }, [searchTerm]);

  // Fetch invoices when debounced search, status, or page changes
  useEffect(() => {
    fetchInvoices(1, debouncedSearch, activeTab);
  }, [debouncedSearch, activeTab, fetchInvoices]);

  const handlePageChange = (page: number) => {
    fetchInvoices(page, debouncedSearch, activeTab);
  };

  // Handle invoice submission
  const handleInvoiceSubmit = async (data: { invoice: Partial<Invoice> & { id?: number } }) => {
    try {
      console.log("Submitting invoice:", data);
      let updatedInvoices = [...invoices];

      const payload = data.invoice;

      if (payload.id) {
        // Update existing
        const res = await api.put(`/invoices/${payload.id}`, payload);
        const returned = res.data;
        updatedInvoices = updatedInvoices.map((inv) =>
          inv.id === payload.id
            ? {
                ...inv,
                ...returned,
                paymentCount: returned.paymentCount,
              }
            : inv
        );
      } else {
        // Create new
        const res = await api.post(`/invoices`, payload);
        const returned = res.data;
        if (returned) {
          updatedInvoices.push({
            ...returned,
            paymentCount: returned.paymentCount,
          });
        }
      }

      setInvoices(updatedInvoices);
      // Refresh with current page and search
      fetchInvoices(currentPage, debouncedSearch, activeTab);
      return true;
    } catch (err) {
      setError("Failed to save invoice. Please try again.");
      console.error(err);
      return false;
    }
  };

  // Delete invoice
  const handleDeleteInvoice = (id: number) => {
    setDeleteInvoiceId(id);
    setShowDeleteModal(true);
  };

  // Confirm delete invoice
  const confirmDeleteInvoice = async () => {
    if (deleteInvoiceId == null) return;
    const idToDelete = deleteInvoiceId;
    try {
      await api.delete(`/invoices/${idToDelete}`);
      // close modal and clear id
      setShowDeleteModal(false);
      setDeleteInvoiceId(null);
      // optimistically remove from current list
      setInvoices((prev) => prev.filter((inv) => inv.id !== idToDelete));
      // re-fetch current page silently to ensure consistency
      fetchInvoices(currentPage, debouncedSearch, activeTab, false);
    } catch (err) {
      setError("Failed to delete invoice. Please try again.");
      console.error(err);
    }
  };

  // Handle edit click - fetch full details
  const handleEditClick = async (invoice: Invoice) => {
    try {
      const res = await api.get(`/invoices/${invoice.id}`);
      // API may return the invoice under `data` or directly in `res.data`.
      const invoicePayload = res.data?.data ?? res.data;
      setEditInvoice(invoicePayload);
    } catch (err) {
      setError("Failed to load invoice details. Please try again.");
      console.error(err);
      return;
    }
    setShowInvoiceModal(true);
  };

  // Handle view click - fetch full invoice details & attachment
  const handleViewClick = async (invoice: Invoice) => {
    try {
      const res = await api.get(`/invoices/${invoice.id}`);
      const invoicePayload = res.data?.data ?? res.data;
      setViewInvoice(invoicePayload);
      setShowViewModal(true);
    } catch (err) {
      setError("Failed to load invoice details. Please try again.");
      console.error(err);
    }
  };

  const getStatusLabel = (status: Invoice['status']) => {
    switch (status) {
      case 'PENDING': return 'Upcoming';
      case 'PAID': return 'Paid';
      case 'OVERDUE': return 'Overdue';
      case 'CANCELLED': return 'Cancelled';
      default: return status;
    }
  };

  const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800';
      case 'OVERDUE': return 'bg-red-100 text-red-800';
      case 'PENDING': return 'bg-blue-100 text-blue-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {showInvoiceModal && (
        <InvoiceModal
          isOpen={showInvoiceModal}
          onClose={() => {
            setShowInvoiceModal(false);
            setEditInvoice(null);
          }}
          onSubmit={handleInvoiceSubmit}
          initialData={editInvoice ?? undefined}
          isEdit={!!editInvoice}
        />
      )}

      {showDeleteModal && (
        <ConfirmationModel
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={confirmDeleteInvoice}
          title="Delete Invoice"
          message="Are you sure you want to delete this invoice? This action cannot be undone."
          confirmLabel="Delete"
          variant="danger"
        />
      )}

      {showViewModal && viewInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Invoice #{viewInvoice.id} Details
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowViewModal(false);
                  setViewInvoice(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm text-gray-700 mb-4">
              <div>
                <span className="font-medium text-gray-500 block">Student</span>
                <span className="text-gray-900">{viewInvoice.student?.name ?? "N/A"}</span>
              </div>
              <div>
                <span className="font-medium text-gray-500 block">Class</span>
                <span className="text-gray-900">{viewInvoice.student?.class?.name ?? "N/A"}</span>
              </div>
              <div>
                <span className="font-medium text-gray-500 block">Category</span>
                <span className="text-gray-900">
                  {viewInvoice.category || viewInvoice.feePlan?.category || "N/A"}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-500 block">Amount</span>
                <span className="text-gray-900 font-semibold">
                  ${viewInvoice.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-500 block">Due Date</span>
                <span className="text-gray-900">
                  {new Date(viewInvoice.dueDate).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-500 block">Status</span>
                <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(viewInvoice.status)}`}>
                  {getStatusLabel(viewInvoice.status)}
                </span>
              </div>
              {viewInvoice.notes && (
                <div className="col-span-2">
                  <span className="font-medium text-gray-500 block">Notes</span>
                  <span className="text-gray-900">{viewInvoice.notes}</span>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Attached Receipt / Document
                </span>
                {viewInvoice.attachmentUrl && (
                  <a
                    href={
                      viewAttachmentIsPdf
                        ? `/receipt-preview?url=${encodeURIComponent(viewInvoice.attachmentUrl)}`
                        : viewInvoice.attachmentUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                  >
                    Open in new tab <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {viewInvoice.attachmentUrl ? (
                viewAttachmentIsPdf ? (
                  <div className="border rounded-md p-4 bg-gray-50 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <FileText className="w-6 h-6 text-red-500" />
                      <span>PDF Receipt Attached</span>
                    </div>
                    <a
                      href={`/receipt-preview?url=${encodeURIComponent(viewInvoice.attachmentUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                    >
                      View PDF
                    </a>
                  </div>
                ) : (
                  <div className="border rounded-md p-2 bg-gray-50 flex justify-center">
                    <img
                      src={viewInvoice.attachmentUrl}
                      alt="Invoice attachment"
                      className="max-h-72 object-contain rounded"
                    />
                  </div>
                )
              ) : (
                <p className="text-sm text-gray-500 italic">
                  No receipt or attachment uploaded for this invoice.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
              Student Invoices
            </h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by student name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                onClick={() => {
                  setEditInvoice(null);
                  setShowInvoiceModal(true);
                }}
              >
                <Plus className="w-5 h-5" />
                Add Invoice
              </button>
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

        {/* Invoices Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Student Name
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Class
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Amount
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Due Date
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Payments
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center">
                    <Loader />
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-red-600">
                    {error}{" "}
                    <button onClick={() => fetchInvoices(currentPage, debouncedSearch, activeTab)} className="ml-2 underline">
                      Retry
                    </button>
                  </td>
                </tr>
              ) : (
                invoices.length > 0 ? (
                  invoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {invoice.student.name}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {invoice.student.class?.name ?? 'N/A'}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {invoice.category || invoice.feePlan?.category || 'N/A'}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        ${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {new Date(invoice.dueDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                          {getStatusLabel(invoice.status)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {invoice.paymentCount}
                      </td>
                      <td className="px-4 py-4 flex gap-2">
                        <Eye
                          className="w-5 h-5 text-blue-600 hover:cursor-pointer hover:text-blue-700"
                          onClick={() => handleViewClick(invoice)}
                        />
                        <Edit
                          className="w-5 h-5 text-green-600 hover:cursor-pointer hover:text-green-700"
                          onClick={() => handleEditClick(invoice)}
                        />
                        <Trash2
                          className="w-5 h-5 text-red-600 hover:cursor-pointer hover:text-red-700"
                          onClick={() => handleDeleteInvoice(invoice.id)}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      No invoices found for this status.
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {loading ? (
            <div className="py-8 text-center">
              <Loader />
            </div>
          ) : error ? (
            <div className="py-8 text-center text-red-600">
              {error}{" "}
              <button onClick={() => fetchInvoices(currentPage, debouncedSearch, activeTab)} className="ml-2 underline">
                Retry
              </button>
            </div>
          ) : (
            <>
              {invoices.map((invoice) => (
                <div key={invoice.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 mb-2">
                      {invoice.student.name}{' '}
                      {invoice.student.class?.name ? (
                        <span className="text-gray-500">({invoice.student.class.name})</span>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Category</span>
                        <span className="ml-1 text-gray-900 block">
                          {invoice.category || invoice.feePlan?.category || 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Class</span>
                        <span className="ml-1 text-gray-900 block">
                          {invoice.student.class?.name ?? 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Amount</span>
                        <span className="ml-1 text-gray-900 block">
                          ${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Due Date</span>
                        <span className="ml-1 text-gray-900 block">
                          {new Date(invoice.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Status</span>
                        <span className="ml-1 text-gray-900 block">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                            {getStatusLabel(invoice.status)}
                          </span>
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-500">Payments</span>
                        <span className="ml-1 text-gray-900 block">
                          {invoice.paymentCount}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                        onClick={() => handleViewClick(invoice)}
                      >
                        View
                      </button>
                      <button
                        className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                        onClick={() => handleEditClick(invoice)}
                      >
                        Edit
                      </button>
                      <button
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                        onClick={() => handleDeleteInvoice(invoice.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {invoices.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No invoices found for this status.
                </div>
              )}
            </>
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
