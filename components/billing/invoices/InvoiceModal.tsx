"use client";

import React, { useState, useEffect } from "react";
import { X, Save, Calendar, DollarSign, FileText, Loader2 } from "lucide-react";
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
  amount: number;
  dueDate: string;
  startDate: string;
  endDate: string;
  status: "PENDING" | "PAID" | "OVERDUE" | "CANCELLED";
}

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { invoice: InvoiceFormData; id?: number }) => Promise<boolean>;
  initialData?: Partial<InvoiceFormData> & { id?: number };
  isEdit: boolean;
}

const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, onSubmit, initialData, isEdit }) => {
  const [formData, setFormData] = useState<InvoiceFormData>({
    studentId: 0,
    amount: 0,
    dueDate: "",
    startDate: "",
    endDate: "",
    status: "PENDING",
    feePlanId: undefined,
    category: "",
    notes: "",
  });
  const [students, setStudents] = useState<Student[]>([]);
  const [feePlans, setFeePlans] = useState<FeePlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [studentLoading, setStudentLoading] = useState(true);
  const [feePlanLoading, setFeePlanLoading] = useState(true);

  // Fetch students and fee plans on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setStudentLoading(true);
        const studentRes = await api.get("/students"); // Assuming /students endpoint exists
        setStudents(studentRes.data.data || studentRes.data || []);

        setFeePlanLoading(true);
        const feePlanRes = await api.get("/fee-plans");
        setFeePlans(feePlanRes.data.data || feePlanRes.data || []);
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setStudentLoading(false);
        setFeePlanLoading(false);
      }
    };

    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  // Populate form with initial data on edit
  useEffect(() => {
    if (isOpen && initialData) {
      setFormData({
        studentId: initialData.studentId || 0,
        feePlanId: initialData.feePlanId,
        category: initialData.category || "",
        notes: initialData.notes || "",
        amount: initialData.amount || 0,
        dueDate: initialData.dueDate || "",
        startDate: initialData.startDate || "",
        endDate: initialData.endDate || "",
        status: initialData.status || "PENDING",
      });
    } else if (isOpen) {
      // Reset for create
      setFormData({
        studentId: 0,
        amount: 0,
        dueDate: "",
        startDate: "",
        endDate: "",
        status: "PENDING",
        feePlanId: undefined,
        category: "",
        notes: "",
      });
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      if (!formData.dueDate || !formData.startDate || !formData.endDate) {
        setError("Please fill in all date fields.");
        return;
      }

      const submitData = {
        invoice: {
          ...formData,
          id: initialData?.id,
        },
      };

      const success = await onSubmit(submitData);
      if (success) {
        onClose();
      }
    } catch (err) {
      setError("Failed to save invoice. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name.includes("Id") || name === "amount" || name === "status" ? parseFloat(value) || parseInt(value) || value : value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {isEdit ? "Edit Invoice" : "Create Invoice"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>}

          {/* Student Select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <FileText className="w-4 h-4" />
              Student *
            </label>
            {studentLoading ? (
              <div className="flex items-center justify-center p-3 text-gray-500">Loading students...</div>
            ) : (
              <select
                name="studentId"
                value={formData.studentId}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isEdit} // Optional: lock student on edit
              >
                <option value={0}>Select a student</option>
                {students
                  .filter((s) => s.status === "ACTIVE")
                  .map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} ({student.class.name})
                    </option>
                  ))}
              </select>
            )}
          </div>

          {/* Fee Plan Select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <FileText className="w-4 h-4" />
              Fee Plan (Optional)
            </label>
            {feePlanLoading ? (
              <div className="flex items-center justify-center p-3 text-gray-500">Loading fee plans...</div>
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

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <FileText className="w-4 h-4" />
              Category
            </label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Tuition Fee"
            />
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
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

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Start Date *
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                End Date *
              </label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Due Date *
              </label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="OVERDUE">Overdue</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <FileText className="w-4 h-4" />
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Additional notes..."
            />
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
              disabled={loading}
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