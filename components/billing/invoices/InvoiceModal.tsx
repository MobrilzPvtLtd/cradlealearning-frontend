"use client";

import React, { useState, useEffect } from "react";
import { X, Save, Calendar, DollarSign, FileText, Loader2, Paperclip, Upload, Trash2, ExternalLink } from "lucide-react";
import api from "@/utils/axiosApi";

interface Student {
  id: number;
  name: string;
  class: {
    id: number;
    name: string;
  };
  status: "ACTIVE" | "INACTIVE";
}

interface FeePlan {
  id: number;
  name: string;
  category: string;
  amount: number;
  status: "ACTIVE" | "INACTIVE";
}

interface InvoiceFormData {
  studentId: number;
  feePlanId?: number;
  category?: string;
  notes?: string;
  attachmentUrl?: string | null;
  attachmentType?: string | null;
  amount: number;
  dueDate?: string;
  startDate?: string;
  endDate?: string;
  status: "PENDING" | "PAID" | "OVERDUE" | "CANCELLED";
}

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    invoice: InvoiceFormData;
    id?: number;
  }) => Promise<boolean>;
  initialData?: Partial<InvoiceFormData> & { id?: number };
  isEdit: boolean;
}

const categoryOptions = ["Tuition", "Activity", "Transport", "Other"] as const;
const receiptMimeTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf"];
const maxReceiptSize = 10 * 1024 * 1024;

const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isEdit,
}) => {
  const [formData, setFormData] = useState<InvoiceFormData>({
    studentId: 0,
    amount: 0,
    dueDate: undefined,
    startDate: undefined,
    endDate: undefined,
    status: "PENDING",
    feePlanId: undefined,
    category: "",
    notes: "",
    attachmentUrl: null,
    attachmentType: null,
  });
  const [students, setStudents] = useState<Student[]>([]);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentDropdownOpen, setStudentDropdownOpen] = useState(false);
  const [feePlans, setFeePlans] = useState<FeePlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [studentLoading, setStudentLoading] = useState(true);
  const [feePlanLoading, setFeePlanLoading] = useState(true);
  // removed debug UI state (was used for temporary debugging)

  // Helpers to convert between ISO date-time and date-only (YYYY-MM-DD) for the <input type="date">
  const isoToDateString = (iso?: unknown): string | undefined => {
    if (!iso) return undefined;
    try {
      // Accept strings like 2025-11-01T00:00:00.000Z or already 'YYYY-MM-DD'
      if (typeof iso === "string") {
        // If already in YYYY-MM-DD format return as-is
        if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
        // If ISO datetime, extract the date portion
        const m = iso.match(/^(\d{4}-\d{2}-\d{2})/);
        if (m) return m[1];
      }
      // If iso is number or Date or string, Date constructor handles it
      const d = new Date(iso as string | number | Date);
      if (isNaN(d.getTime())) return undefined;
      const pad = (n: number) => String(n).padStart(2, "0");
      const yyyy = d.getFullYear();
      const mm = pad(d.getMonth() + 1);
      const dd = pad(d.getDate());
      return `${yyyy}-${mm}-${dd}`;
    } catch (err) {
      console.warn("isoToDateString failed to parse", iso, err);
      return undefined;
    }
  };

  const localToISOString = (local?: string) => {
    if (!local) return undefined;
    try {
      // local is expected to be YYYY-MM-DD (date input). Convert to ISO at UTC midnight.
      if (/^\d{4}-\d{2}-\d{2}$/.test(local)) {
        // Use explicit UTC midnight to avoid timezone inconsistencies
        return new Date(local + "T00:00:00.000Z").toISOString();
      }
      const d = new Date(local);
      if (isNaN(d.getTime())) return undefined;
      return d.toISOString();
    } catch (err) {
      console.warn("localToISOString failed to parse", local, err);
      return undefined;
    }
  };

  // Fetch students and fee plans on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setStudentLoading(true);
        // initial load: fetch a small page of active students
        const params = new URLSearchParams({
          page: "1",
          limit: "10",
          status: "ACTIVE",
        });
        const studentRes = await api.get(`/students?${params.toString()}`);
        setStudents(studentRes.data.data || studentRes.data || []);

        setFeePlanLoading(true);
        const feePlanRes = await api.get("/fee-plans");
        setFeePlans(feePlanRes.data.data || feePlanRes.data || []);
      } catch (err: unknown) {
        console.error("Failed to fetch data:", err);
      } finally {
        setStudentLoading(false);
        setFeePlanLoading(false);
      }
    };

    if (isOpen) {
      setAttachmentError(null);
      fetchData();
    }
  }, [isOpen]);

  // Debounced search for students (create mode or when student field enabled)
  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setStudentLoading(true);
        const params = new URLSearchParams({
          page: "1",
          limit: "10",
          status: "ACTIVE",
        });
        if (studentSearch) params.append("search", studentSearch);
        const res = await api.get(`/students?${params.toString()}`, {
          signal: controller.signal,
        });
        setStudents(res.data?.data || res.data || []);
      } catch (err: unknown) {
        if (err instanceof Error && (err as Error).name === "AbortError") return;
        console.error("Failed to search students", err);
      } finally {
        setStudentLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [studentSearch, isOpen]);

  // close dropdown on outside click
  const studentDropdownRef = React.useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!studentDropdownRef.current) return;
      if (!(e.target instanceof Node)) return;
      if (!studentDropdownRef.current.contains(e.target)) {
        setStudentDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Populate form with initial data on edit
  useEffect(() => {
    if (isOpen && initialData) {
      // Defensive: initialData may be the invoice object or wrapped in different shapes
      const incomingRaw: unknown = initialData;
      const incoming =
        incomingRaw && typeof incomingRaw === "object"
          ? (incomingRaw as Record<string, unknown>)
          : ({} as Record<string, unknown>);

      const getField = (obj: Record<string, unknown>, path: string[]) => {
        let cur: unknown = obj;
        for (const p of path) {
          if (cur && typeof cur === "object" && p in (cur as Record<string, unknown>)) {
            cur = (cur as Record<string, unknown>)[p];
          } else {
            return undefined;
          }
        }
        return cur;
      };

      const incomingDue =
        getField(incoming, ["dueDate"]) ?? getField(incoming, ["invoice", "dueDate"]) ?? getField(incoming, ["data", "dueDate"]);
      const incomingStart =
        getField(incoming, ["startDate"]) ?? getField(incoming, ["invoice", "startDate"]) ?? getField(incoming, ["data", "startDate"]);
      const incomingEnd =
        getField(incoming, ["endDate"]) ?? getField(incoming, ["invoice", "endDate"]) ?? getField(incoming, ["data", "endDate"]);

      console.debug("InvoiceModal: populating initialData", {
        incomingDue,
        incomingStart,
        incomingEnd,
        initialData,
      });

      const converted = isoToDateString(incomingDue as unknown);

      setFormData({
        studentId: (getField(incoming, ["studentId"]) as number) || (getField(incoming, ["student", "id"]) as number) || 0,
        feePlanId: (getField(incoming, ["feePlanId"]) as number) ?? (getField(incoming, ["feePlan", "id"]) as number),
        category: (getField(incoming, ["category"]) as string) || "",
        notes: (getField(incoming, ["notes"]) as string) || "",
        attachmentUrl: (getField(incoming, ["attachmentUrl"]) as string) || null,
        attachmentType: (getField(incoming, ["attachmentType"]) as string) || null,
        amount: (getField(incoming, ["amount"]) as number) || 0,
        dueDate: (converted as string) || undefined,
        startDate: (incomingStart as string) || undefined,
        endDate: (incomingEnd as string) || undefined,
        status: (getField(incoming, ["status"]) as InvoiceFormData["status"]) || "PENDING",
      });
    } else if (isOpen) {
      // Reset for create
      setFormData({
        studentId: 0,
        amount: 0,
        dueDate: undefined,
        startDate: undefined,
        endDate: undefined,
        status: "PENDING",
        feePlanId: undefined,
        category: "",
        notes: "",
        attachmentUrl: null,
        attachmentType: null,
      });
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || uploadingAttachment) return;
    setLoading(true);
    setError(null);

    try {
      // Basic validation
      if (formData.studentId === 0) {
        setError("Please select a student.");
        return;
      }
      if (formData.amount <= 0) {
        setError("Amount must be greater than 0.");
        return;
      }

      // Build payload and normalize date to ISO if provided.
      const invoicePayload: Partial<InvoiceFormData & { id?: number }> = {
        ...formData,
        id: initialData?.id,
      };

      // Convert local `datetime-local` value to ISO if present
      if (invoicePayload.dueDate) {
        const iso = localToISOString(invoicePayload.dueDate);
        if (iso) invoicePayload.dueDate = iso;
      }

      if (!invoicePayload.dueDate) delete invoicePayload.dueDate;
      if (!invoicePayload.startDate) delete invoicePayload.startDate;
      if (!invoicePayload.endDate) delete invoicePayload.endDate;
      if (invoicePayload.feePlanId === 0) delete invoicePayload.feePlanId;

      const submitData = {
        invoice: invoicePayload as InvoiceFormData & { id?: number },
      };

      const success = await onSubmit(submitData);
      if (success) {
        onClose();
      }
    } catch (err: unknown) {
      setError("Failed to save invoice. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!receiptMimeTypes.includes(file.type)) {
      setAttachmentError("Choose a JPG, PNG, GIF, WEBP, or PDF file.");
      return;
    }
    if (file.size === 0) {
      setAttachmentError("This file is empty. Choose a different file.");
      return;
    }
    if (file.size > maxReceiptSize) {
      setAttachmentError("The attachment must be 10 MB or smaller.");
      return;
    }

    setUploadingAttachment(true);
    setAttachmentError(null);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);
      const res = await api.post<string[]>("/uploads/upload-files", uploadFormData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const uploadedUrl = Array.isArray(res.data) ? res.data[0] : null;
      if (!uploadedUrl) {
        throw new Error("No upload URL returned");
      }
      setFormData((prev) => ({
        ...prev,
        attachmentUrl: uploadedUrl,
        attachmentType: file.type === "application/pdf" ? "pdf" : "image",
      }));
    } catch (err: unknown) {
      console.error("Failed to upload attachment:", err);
      setAttachmentError("Could not upload the attachment. Please try again.");
    } finally {
      setUploadingAttachment(false);
    }
  };

  const handleRemoveAttachment = () => {
    setAttachmentError(null);
    setFormData((prev) => ({
      ...prev,
      attachmentUrl: null,
      attachmentType: null,
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name.includes("Id") || name === "amount" || name === "status"
          ? parseFloat(value) || parseInt(value) || value
          : value,
    }));
  };

  if (!isOpen) return null;

  const isPdfAttachment =
    formData.attachmentType === "pdf" ||
    /\.pdf(?:[?#]|$)/i.test(formData.attachmentUrl ?? "");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {isEdit ? "Edit Invoice" : "Create Invoice"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Student Select */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-1 gap-1">
              <FileText className="w-4 h-4" />
              Student *
            </label>
            {studentLoading && students.length === 0 ? (
              <div className="flex items-center justify-center p-3 text-gray-500">
                Loading students...
              </div>
            ) : (
              <div className="relative" ref={studentDropdownRef}>
                <input
                  type="text"
                  placeholder="Search student..."
                  value={
                    studentSearch ||
                    (students.find((s) => s.id === formData.studentId)?.name ??
                      "")
                  }
                  onChange={(e) => {
                    setStudentSearch(e.target.value);
                    setStudentDropdownOpen(true);
                  }}
                  onFocus={() => setStudentDropdownOpen(true)}
                  disabled={isEdit}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                {studentDropdownOpen && (
                  <ul className="absolute z-40 mt-1 w-full bg-white border border-gray-200 rounded shadow max-h-56 overflow-auto">
                    {students.length === 0 ? (
                      <li className="p-2 text-sm text-gray-500">
                        No students found
                      </li>
                    ) : (
                      students
                        .filter((s) => s.status === "ACTIVE")
                        .map((student) => (
                          <li
                            key={student.id}
                            onClick={() => {
                              setFormData((prev) => ({
                                ...prev,
                                studentId: student.id,
                              }));
                              setStudentSearch(student.name);
                              setStudentDropdownOpen(false);
                            }}
                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                          >
                            {student.name}{" "}
                            <span className="text-xs text-gray-500">
                              ({student.class.name})
                            </span>
                          </li>
                        ))
                    )}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Fee Plan Select */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-1 gap-1">
              <FileText className="w-4 h-4" />
              Fee Plan (Optional)
            </label>
            {feePlanLoading ? (
              <div className="flex items-center justify-center p-3 text-gray-500">
                Loading fee plans...
              </div>
            ) : (
              <select
                name="feePlanId"
                value={formData.feePlanId || ""}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">No fee plan</option>
                {feePlans
                  .filter((fp) => fp.status === "ACTIVE")
                  .map((feePlan) => (
                    <option key={feePlan.id} value={feePlan.id}>
                      {feePlan.name} - {feePlan.category} (${feePlan.amount})
                    </option>
                  ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-1 gap-1">
                <FileText className="w-4 h-4" />
                Category
              </label>
              <select
                name="category"
                value={formData.category || ""}
                onChange={handleChange}
                className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select category</option>
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            {/* Due Date */}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-1 gap-1">
                <Calendar className="w-4 h-4" />
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate ?? ""}
                onChange={handleChange}
                className="w-full p-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Select due date"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Amount */}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-1 gap-1">
                <DollarSign className="w-4 h-4" />
                Amount *
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className="w-full px-2 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="OVERDUE">Overdue</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>
          {/* Notes */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-1 gap-1">
              <FileText className="w-4 h-4" />
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={2}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Additional notes..."
            />
          </div>

          {/* Attachment / Receipt */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-1 gap-1">
              <Paperclip className="w-4 h-4" />
              Receipt / Attachment (Image or PDF)
            </label>

            {formData.attachmentUrl ? (
              <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {isPdfAttachment ? (
                      <FileText className="w-8 h-8 text-red-500 flex-shrink-0" />
                    ) : (
                      <img
                        src={formData.attachmentUrl}
                        alt="Invoice receipt preview"
                        className="w-12 h-12 object-cover rounded border flex-shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        Receipt Attached
                      </p>
                      <a
                        href={
                          isPdfAttachment
                            ? `/receipt-preview?url=${encodeURIComponent(formData.attachmentUrl)}`
                            : formData.attachmentUrl
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                      >
                        Open attachment <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveAttachment}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                    title="Remove attachment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 w-full p-3 border-2 border-dashed border-gray-300 rounded-md cursor-pointer hover:border-blue-400 hover:bg-blue-50/40 transition-colors">
                {uploadingAttachment ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span className="text-sm text-gray-600">Uploading receipt...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      Upload JPG, PNG, GIF, WEBP, or PDF (up to 10 MB)
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept={receiptMimeTypes.join(",")}
                  aria-describedby={attachmentError ? "invoice-attachment-error" : undefined}
                  onChange={handleAttachmentUpload}
                  disabled={uploadingAttachment || loading}
                  className="hidden"
                />
              </label>
            )}
            {attachmentError && (
              <p id="invoice-attachment-error" role="alert" className="mt-1 text-sm text-red-600">
                {attachmentError}
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploadingAttachment}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {isEdit ? "Update" : "Create"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InvoiceModal;
