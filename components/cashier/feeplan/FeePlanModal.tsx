"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, Loader2, Users, Calendar } from "lucide-react";
import api from "@/utils/axiosApi";

interface Student {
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
}

interface Assignment {
  id: number;
  student: Student;
}

type Frequency = "WEEKLY" | "MONTHLY";

interface FeePlanData {
  id?: number;
  name: string;
  category: string;
  amount: number;
  frequency: Frequency;
  startDate?: string;
  endDate?: string;
  notes?: string;
  paymentPreference?: Frequency;
  status?: "ACTIVE" | "INACTIVE";
}

interface FeePlanFormData extends Omit<FeePlanData, "frequency"> {
  frequency: string;
}

interface Props {
  onClose: () => void;
  onSubmit: (data: {
    feePlan: FeePlanData;
    studentIds: number[];
  }) => Promise<boolean>;
  initialData?: FeePlanData & {
    assignments?: Assignment[];
    studentCount?: number;
  };
  isEdit?: boolean;
}

const categoryOptions = ["Tuition", "Activity", "Transport", "Other"] as const;
const frequencyOptions = ["WEEKLY", "MONTHLY"] as const;
const paymentPreferenceOptions = ["WEEKLY", "MONTHLY"] as const;
const statusOptions = ["ACTIVE", "INACTIVE"] as const;
type Category = (typeof categoryOptions)[number];

export default function FeePlanModal({
  onClose,
  onSubmit,
  initialData,
  isEdit = false,
}: Props) {
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [form, setForm] = useState<FeePlanFormData>({
    name: "",
    category: "",
    amount: 0,
    frequency: "",
    startDate: "",
    endDate: "",
    notes: "",
    paymentPreference: "MONTHLY",
    status: "ACTIVE",
  });
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [studentLoading, setStudentLoading] = useState(false);
  const [classesLoading, setClassesLoading] = useState(false);
  const [classes, setClasses] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const selectAllRef = useRef<HTMLInputElement | null>(null);

  // Computed displayed students for filtering (client-side for edit)
  const displayedStudents = students.filter((s) => {
    const matchesSearch =
      !searchTerm || s.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = !selectedClass || s.classId === selectedClass;
    return matchesSearch && matchesClass;
  });

  // IDs for students currently visible in the list
  const visibleStudentIds = displayedStudents.map((s) => s.id);
  const allVisibleSelected =
    visibleStudentIds.length > 0 &&
    visibleStudentIds.every((id) => selectedStudentIds.includes(id));
  const someVisibleSelected =
    visibleStudentIds.some((id) => selectedStudentIds.includes(id)) &&
    !allVisibleSelected;

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      // Deselect visible students
      setSelectedStudentIds((prev) =>
        prev.filter((id) => !visibleStudentIds.includes(id))
      );
    } else {
      // Select all visible students (merge with existing selections)
      setSelectedStudentIds((prev) => {
        const set = new Set(prev);
        visibleStudentIds.forEach((id) => set.add(id));
        return Array.from(set);
      });
    }
  };

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = !!someVisibleSelected;
    }
  }, [someVisibleSelected, visibleStudentIds.length]);

  // Initialize form and selections for edit
  useEffect(() => {
    if (initialData && isEdit) {
      const { assignments, studentCount, ...basic } = initialData;
      setForm({
        ...basic,
        startDate: initialData.startDate
          ? new Date(initialData.startDate).toISOString().split("T")[0]
          : "",
        endDate: initialData.endDate
          ? new Date(initialData.endDate).toISOString().split("T")[0]
          : "",
        frequency: initialData.frequency,
      } as FeePlanFormData);
      if (assignments) {
        const assignedStudents: Student[] = assignments
          .filter((a) => a.student && a.student.status === "ACTIVE")
          .map((a) => a.student!);
        setStudents(assignedStudents);
        const assignedIds = assignedStudents.map((s) => s.id);
        setSelectedStudentIds(assignedIds);
      }
    } else {
      setForm({
        name: "",
        category: "",
        amount: 0,
        frequency: "",
        startDate: "",
        endDate: "",
        notes: "",
        paymentPreference: "MONTHLY",
        status: "ACTIVE",
      } as FeePlanFormData);
      setSelectedStudentIds([]);
    }
  }, [initialData, isEdit]);

  // Load classes
  useEffect(() => {
    if (classes.length === 0 && !classesLoading) {
      fetchClasses();
    }
  }, [classes.length, classesLoading]);

  // Load students on step change
  useEffect(() => {
    if (currentStep === 1) {
      setCurrentPage(1);
      setHasMore(true);
      if (isEdit) {
        // For edit, load all students
        loadAllStudents();
      } else {
        // For create, load paginated
        setStudents([]);
        fetchStudents(1, false);
      }
    }
  }, [currentStep, isEdit]);

  // Handle search and class filter - only for create mode (edit filters client-side)
  useEffect(() => {
    if (
      currentStep === 1 &&
      !isEdit &&
      (searchTerm || selectedClass !== null)
    ) {
      setCurrentPage(1);
      setStudents([]);
      setHasMore(true);
      fetchStudents(1, false);
    }
  }, [searchTerm, selectedClass, currentStep, isEdit]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === "amount" ? parseFloat(value) || 0 : value,
    });
  };

  const fetchClasses = async () => {
    setClassesLoading(true);
    try {
      const params = new URLSearchParams({
        limit: "100",
      });
      const res = await api.get(`/classes?${params.toString()}`);
      setClasses(res.data?.data || res.data || []);
    } catch (err) {
      setError("Failed to load classes");
      console.error(err);
    } finally {
      setClassesLoading(false);
    }
  };

  const loadAllStudents = async () => {
    setStudentLoading(true);
    try {
      let page = 1;
      let allStudents: Student[] = [];
      while (true) {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "100",
          status: "ACTIVE",
        });
        const res = await api.get(`/students?${params.toString()}`);
        const newStudents = res.data?.data || res.data || [];
        allStudents = [...allStudents, ...newStudents];
        if (newStudents.length < 100) break;
        page++;
      }
      setStudents(allStudents);
      setHasMore(false);
    } catch (err) {
      setError("Failed to load students");
      console.error(err);
    } finally {
      setStudentLoading(false);
    }
  };

  const fetchStudents = async (page: number, append: boolean = false) => {
    setStudentLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        status: "ACTIVE",
      });
      if (searchTerm) {
        params.append("search", searchTerm);
      }
      if (selectedClass) {
        params.append("classId", selectedClass.toString());
      }
      const res = await api.get(`/students?${params.toString()}`);
      const newStudents = res.data?.data || res.data || [];
      if (append) {
        setStudents((prev) => {
          const merged = [...prev, ...newStudents];
          const unique = merged.filter(
            (student, index, self) =>
              index === self.findIndex((s) => s.id === student.id)
          );
          return unique;
        });
      } else {
        setStudents(newStudents);
      }
      setHasMore(newStudents.length === 10);
    } catch (err) {
      setError("Failed to load students");
      console.error(err);
    } finally {
      setStudentLoading(false);
    }
  };

  const loadMore = () => {
    if (!hasMore || studentLoading || isEdit) return;
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchStudents(nextPage, true);
  };

  const toggleStudent = (studentId: number) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleNextStep = () => {
    if (!isEdit && selectedStudentIds.length === 0) {
      setError("Please select at least one student");
      return;
    }
    setError(null);
    setCurrentStep(2);
  };

  const handleSubmit = async () => {
    // Validate form
    const requiredFields = [
      "name",
      "category",
      "amount",
      "frequency",
      "startDate",
    ];
    let isValid = true;
    for (const field of requiredFields) {
      if (
        !form[field as keyof FeePlanFormData] ||
        (field === "amount" && form.amount <= 0) ||
        (field === "frequency" && form.frequency === "")
      ) {
        isValid = false;
        break;
      }
    }
    if (!isValid) {
      setError("Please fill all required fields");
      return;
    }

    // Convert date-only strings to ISO
    const toUtcIso = (dateStr?: string) => {
      if (!dateStr) return undefined;
      const [y, m, d] = dateStr.split("-").map((s) => parseInt(s, 10));
      if (!y || !m || !d) return undefined;
      const dt = new Date(Date.UTC(y, m - 1, d, 0, 0, 0));
      return dt.toISOString();
    };

    setLoading(true);
    setError(null);
    try {
      const payload: FeePlanData = {
        ...form,
        frequency: form.frequency as Frequency,
        startDate: toUtcIso(form.startDate),
        endDate: toUtcIso(form.endDate),
      };

      const success = await onSubmit({
        feePlan: payload,
        studentIds: selectedStudentIds,
      });
      if (success) {
        onClose();
      }
    } catch (err) {
      setError("Failed to submit");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 w-full max-w-4xl shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4 text-center text-gray-900">
          {isEdit
            ? currentStep === 1
              ? "Edit Fee Plan - Adjust Students"
              : "Edit Fee Plan - Update Details"
            : currentStep === 1
            ? "Add Students"
            : "Set Rate & Add Details"}
        </h2>

        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <select
                  value={selectedClass || ""}
                  onChange={(e) =>
                    setSelectedClass(
                      e.target.value ? parseInt(e.target.value) : null
                    )
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isEdit}
                >
                  <option value="">All Classes</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search students"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isEdit}
                />
              </div>
            </div>
            <div className="border rounded-lg p-4 max-h-64 overflow-y-auto">
              {studentLoading && displayedStudents.length === 0 ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Loading students...
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Select Students{" "}
                      {isEdit ? "" : <span className="text-red-500">*</span>}
                    </label>
                    {displayedStudents.length > 0 && (
                      <label className="flex items-center text-sm text-gray-700 space-x-2">
                        <input
                          ref={selectAllRef}
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={toggleSelectAll}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span>Select all visible</span>
                      </label>
                    )}
                  </div>
                  {displayedStudents.length === 0 ? (
                    <p className="text-gray-500 text-sm">
                      {isEdit
                        ? "No students match the filter."
                        : "No students available."}
                    </p>
                  ) : (
                    displayedStudents.map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center justify-between p-2 border-b border-gray-200 last:border-b-0"
                      >
                        <label className="flex items-center space-x-2 flex-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedStudentIds.includes(student.id)}
                            onChange={() => toggleStudent(student.id)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-900">
                            {student.name}
                          </span>
                          <span className="text-xs text-gray-500 ml-1">
                            ({student.class.name})
                          </span>
                        </label>
                      </div>
                    ))
                  )}
                  {!isEdit && hasMore && !studentLoading && (
                    <div className="border-t pt-2 text-center">
                      <button
                        type="button"
                        onClick={loadMore}
                        className="text-sm text-blue-600 hover:text-blue-800 underline"
                      >
                        Load More
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {selectedStudentIds.length} students selected
            </p>
            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                disabled={!isEdit && selectedStudentIds.length === 0}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <form className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plan Name <span className="text-red-500">*</span>
                </label>
                <input
                  name="name"
                  type="text"
                  placeholder="Plan name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frequency <span className="text-red-500">*</span>
                </label>
                <select
                  name="frequency"
                  value={form.frequency}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="" disabled>
                    Select frequency
                  </option>
                  {frequencyOptions.map((freq) => (
                    <option key={freq} value={freq}>
                      {freq}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  name="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Amount"
                  value={form.amount || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div> 
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {statusOptions.map((stat) => (
                    <option key={stat} value={stat}>
                      {stat}
                    </option>
                  ))}
                </select>
              </div> 
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    name="startDate"
                    type="date"
                    value={form.startDate || ""}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                    required
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date <span className="text-gray-500">(optional)</span>
                </label>
                <div className="relative">
                  <input
                    name="endDate"
                    type="date"
                    value={form.endDate || ""}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (optional)
              </label>
              <textarea
                name="notes"
                placeholder="Add notes"
                value={form.notes || ""}
                onChange={handleChange}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium transition-colors"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2 inline" />
                    Saving...
                  </>
                ) : isEdit ? (
                  "Update"
                ) : (
                  "Create & Assign"
                )}
              </button>
            </div>
          </form>
        )}

        {error && (
          <div className="mt-2 p-2 bg-red-100 border border-red-400 text-red-700 text-sm rounded">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
