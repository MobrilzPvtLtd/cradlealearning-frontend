"use client";

import React, { useState, useEffect } from "react";
import { Search, Plus, Edit, Trash2, Loader2 } from "lucide-react";
import FeePlanModal from "./FeePlanModal";
import api from "@/utils/axiosApi";

interface Assignment {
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
}

interface FeePlan {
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
  studentCount?: number;
  assignments?: Assignment[];
}

export default function FeePlansBilling() {
  const [searchTerm, setSearchTerm] = useState("");
  const [feePlans, setFeePlans] = useState<FeePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFeePlanModal, setShowFeePlanModal] = useState(false);
  const [editFeePlan, setEditFeePlan] = useState<FeePlan | null>(null);

  // Fetch data on mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const feePlansRes = await api.get(`/fee-plans?page=1&limit=100`);
      setFeePlans(feePlansRes.data?.data || feePlansRes.data || []);
    } catch (err) {
      setError("Failed to load data. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Refresh data after mutations
  const refreshData = () => {
    fetchData();
  };

  // Handle fee plan submission
  const handleFeePlanSubmit = async (data: {
    feePlan: Partial<FeePlan> & { id?: number };
    studentIds: number[];
  }) => {
    try {
      console.log("Submitting fee plan:", data);
      let updatedPlans = [...feePlans];

      const payload = {
        ...data.feePlan,
        studentIds: data.studentIds,
      } as any;

      if (data.feePlan?.id) {
        // Update existing
        const res = await api.put(`/fee-plans/${data.feePlan.id}`, payload);
        const returned = res.data;
        updatedPlans = updatedPlans.map((p) =>
          p.id === data.feePlan!.id
            ? {
                ...p,
                ...returned,
                studentCount: returned.studentCount,
              }
            : p
        );
      } else {
        // Create new
        const res = await api.post(`/fee-plans/`, payload);
        const returned = res.data?.feePlan || res.data;
        if (returned) {
          updatedPlans.push({
            ...returned,
            studentCount: returned.studentCount,
          });
        }
      }

      setFeePlans(updatedPlans);
      refreshData();
      return true;
    } catch (err) {
      setError("Failed to save fee plan. Please try again.");
      console.error(err);
      return false;
    }
  };

  // Delete fee plan
  const handleDeleteFeePlan = async (id: number) => {
    if (!confirm("Are you sure you want to delete this fee plan?")) return;
    try {
      await api.delete(`/fee-plans/${id}`);
      setFeePlans((plans) => plans.filter((p) => p.id !== id));
      refreshData();
    } catch (err) {
      setError("Failed to delete fee plan. Please try again.");
      console.error(err);
    }
  };

  // Handle edit click - fetch full details
  const handleEditClick = async (plan: FeePlan) => {
    try {
      const res = await api.get(`/fee-plans/${plan.id}`);
      setEditFeePlan(res.data);
    } catch (err) {
      setError("Failed to load fee plan details. Please try again.");
      console.error(err);
      return;
    }
    setShowFeePlanModal(true);
  };

  // Filter fee plans
  const filteredFeePlans = (feePlans || []).filter(
    (p) =>
      (p.name || "")
        .toString()
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (p.category || "")
        .toString()
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      String(p.amount || "").includes(searchTerm) ||
      (p.frequency || "")
        .toString()
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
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
        {error}{" "}
        <button onClick={refreshData} className="ml-2 underline">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {showFeePlanModal && (
        <FeePlanModal
          onClose={() => {
            setShowFeePlanModal(false);
            setEditFeePlan(null);
          }}
          onSubmit={handleFeePlanSubmit}
          initialData={editFeePlan ?? undefined}
          isEdit={!!editFeePlan}
        />
      )}

      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
              Fee Plans
            </h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search fee plans..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                onClick={() => {
                  setEditFeePlan(null);
                  setShowFeePlanModal(true);
                }}
              >
                <Plus className="w-5 h-5" />
                Add Fee Plan
              </button>
            </div>
          </div>
        </div>

        {/* Fee Plans Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Amount
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Frequency
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Students
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredFeePlans.map((plan) => (
                <tr
                  key={plan.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {plan.name}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {plan.category}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    ₹{plan.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {plan.frequency}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        plan.status === "ACTIVE"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {plan.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {plan.studentCount || 0}
                  </td>
                  <td className="px-4 py-4 flex gap-2">
                    <Edit
                      className="w-5 h-5 text-green-600 hover:cursor-pointer hover:text-green-700"
                      onClick={() => handleEditClick(plan)}
                    />
                    <Trash2
                      className="w-5 h-5 text-red-600 hover:cursor-pointer hover:text-red-700"
                      onClick={() => handleDeleteFeePlan(plan.id)}
                    />
                  </td>
                </tr>
              ))}
              {filteredFeePlans.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No fee plans found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Fee Plans Mobile View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredFeePlans.map((plan) => (
            <div
              key={plan.id}
              className="p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 mb-2">
                  {plan.name}
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div>
                    <span className="text-gray-500">Category</span>
                    <span className="ml-1 text-gray-900 block">
                      {plan.category}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Amount</span>
                    <span className="ml-1 text-gray-900 block">
                      ₹{plan.amount.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Frequency</span>
                    <span className="ml-1 text-gray-900 block">
                      {plan.frequency}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Status</span>
                    <span className="ml-1 text-gray-900 block">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          plan.status === "ACTIVE"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {plan.status}
                      </span>
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-500">Students</span>
                    <span className="ml-1 text-gray-900 block">
                      {plan.studentCount || 0}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                    onClick={() => handleEditClick(plan)}
                  >
                    Edit
                  </button>
                  <button
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                    onClick={() => handleDeleteFeePlan(plan.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredFeePlans.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No fee plans found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}