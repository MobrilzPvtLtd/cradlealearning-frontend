"use client";

import { useState, useEffect } from "react";
import { Search, Trash2, Edit, Plus } from "lucide-react";
import CashierModal from "./CashierModal";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import api from "@/utils/axiosApi";
import { AxiosError } from "axios";
import Loader from "@/components/common/Loader";
import ConfirmationModel from "@/components/ui/model/ConfirmationModel";

interface Cashier {
  id: string;
  user: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  phone: string;
  address: string;
  role: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  contactNumber?: string;
  address?: string;
  role: string;
}

interface ApiResponse {
  data: User[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

interface ApiError {
  error: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function getColorFromName(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = [
    "bg-blue-100 text-blue-600",
    "bg-pink-100 text-pink-600",
    "bg-cyan-100 text-cyan-600",
    "bg-orange-100 text-orange-600",
  ];
  return colors[Math.abs(hash) % colors.length];
}

export default function CashierList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editCashier, setEditCashier] = useState<Cashier | null>(null);
  const [loading, setLoading] = useState(true);
  const [loader, setLoader] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const limit = 10;

  const fetchData = async (page: number, search: string = "") => {
    try {
      setLoading(true);
      let url = `/users?role=CASHIER&page=${page}&limit=${limit}`;
      if (search.trim()) {
        url = `/users/search?query=${encodeURIComponent(
          search
        )}&role=CASHIER&page=${page}&limit=${limit}`;
      }
      const response = await api.get<ApiResponse>(url);
      const users = response.data.data;
      const mappedCashiers = users.map((u) => ({
        id: u.id.toString(),
        user: {
          name: u.name,
          email: u.email,
          initials: getInitials(u.name),
          color: getColorFromName(u.name),
        },
        phone: u.contactNumber || "",
        address: u.address || "",
        role: u.role,
      }));
      setLoader(false);
      setCashiers(mappedCashiers);
      setTotalPages(response.data.meta.pages);
      setTotalItems(response.data.meta.total);
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ApiError>;
      toast.error(
        axiosError.response?.data?.error || "Failed to fetch cashiers"
      );
    } finally {
      setLoading(false);
      setLoader(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    fetchData(currentPage, searchTerm);
  }, [currentPage, searchTerm]);

  // Add or Update cashier
  const handleSubmit = async (data: {
    id?: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    password?: string;
  }) => {
    try {
      if (data.id) {
        // Update
        await api.put(`/users/${data.id}`, {
          name: data.name,
          email: data.email,
          contactNumber: data.phone,
          address: data.address || null,
        });

        toast.success("Cashier Updated Successfully");
      } else {
        // Add
        await api.post("/users", {
          name: data.name,
          email: data.email,
          password: data.password!,
          role: "CASHIER",
          contactNumber: data.phone,
          address: data.address || null,
        });

        toast.success("Cashier Added Successfully");
      }
      setTimeout(() => {
        setEditCashier(null);
        setShowModal(false);
        setCurrentPage(1);
        fetchData(1, searchTerm);
      }, 1000); // 500ms is usually enough
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ApiError>;
      toast.error(axiosError.response?.data?.error || "Failed to save cashier");
    }
  };

  // Delete cashier
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/users/${id}`);
      toast.success("Delete Successful");
      setCurrentPage(1);
      fetchData(1, searchTerm);
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ApiError>;
      toast.error(
        axiosError.response?.data?.error || "Failed to delete cashier"
      );
      throw error; // re-throw to let confirmation modal handle
    }
  };

  // if (loading) {
  //   return <div className="w-full p-4 md:p-6 bg-gray-50">Loading...</div>;
  // }

  return (
    <>
      <div className="w-full p-4 md:p-6 bg-gray-50">
        {(showModal || editCashier) && (
          <CashierModal
            onClose={() => {
              setShowModal(false);
              setEditCashier(null);
            }}
            onSubmit={handleSubmit}
            initialData={
              editCashier
                ? {
                    id: editCashier.id,
                    name: editCashier.user.name,
                    email: editCashier.user.email,
                    phone: editCashier.phone,
                    address: editCashier.address,
                  }
                : undefined
            }
          />
        )}
        <ConfirmationModel
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={async () => {
            if (deleteId) {
              await handleDelete(deleteId);
              setShowDeleteConfirm(false);
              setDeleteId(null);
            }
          }}
          title="Delete Cashier"
          message="Are you sure you want to delete this cashier? This action cannot be undone."
          confirmLabel="Delete"
          variant="danger"
        />
        <div className="bg-white rounded-lg shadow-sm">
          {/* Header */}
          <div className="p-4 md:p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
                Cashiers
              </h1>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search cashiers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-blue-500 transition-colors hover:bg-blue-600"
                  onClick={() => setShowModal(true)}
                >
                  <Plus className="w-5 h-5 text-white" />
                  <span className="text-white font-medium">Add Cashier</span>
                </button>
              </div>
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Address
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loader ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center">
                      <Loader />
                    </td>
                  </tr>
                ) : (
                  cashiers.map((cashier) => (
                    <tr
                      key={cashier.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full ${cashier.user.color} flex items-center justify-center font-medium text-sm`}
                          >
                            {cashier.user.initials}
                          </div>
                          <div className="text-sm font-medium text-gray-900">
                            {cashier.user.name}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {cashier.user.email}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {cashier.phone}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {cashier.address}
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {cashier.role}
                        </span>
                      </td>
                      <td className="flex px-4 py-4 gap-2">
                        <Edit
                          className="w-5 h-5 text-green-600 hover:cursor-pointer hover:text-green-700"
                          onClick={() => setEditCashier(cashier)}
                        />
                        <Trash2
                          className="w-5 h-5 text-red-600 hover:cursor-pointer hover:text-red-700"
                          onClick={() => {
                            setDeleteId(cashier.id);
                            setShowDeleteConfirm(true);
                          }}
                        />
                      </td>
                    </tr>
                  ))
                )}
                {/* {cashiers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No cashiers found.
                  </td>
                </tr>
              )} */}
              </tbody>
            </table>
          </div>

          {/* Mobile/Tablet Card View */}
          <div className="lg:hidden divide-y divide-gray-200">
            {loader ? (
              <span className="py-8 text-center">
                <Loader />
              </span>
            ) : (
              cashiers.map((cashier) => (
                <div
                  key={cashier.id}
                  className="p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className={`w-10 h-10 rounded-full ${cashier.user.color} flex items-center justify-center font-medium text-sm flex-shrink-0`}
                        >
                          {cashier.user.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {cashier.user.name}
                          </div>
                          <div className="text-sm text-gray-500 truncate">
                            {cashier.user.email}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                        <div>
                          <span className="text-gray-500">Phone</span>
                          <span className="ml-1 text-gray-900 block truncate">
                            {cashier.phone}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Role</span>
                          <span className="ml-1 text-gray-900 block">
                            {cashier.role}
                          </span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 mb-3 truncate">
                        {cashier.address}
                      </div>
                      <div className="flex items-center justify-end mb-3">
                        <button
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          onClick={() => {
                            setDeleteId(cashier.id);
                            setShowDeleteConfirm(true);
                          }}
                        >
                          <Trash2 className="w-5 h-5 text-gray-600" />
                        </button>
                      </div>
                      <button
                        className="w-full px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                        onClick={() => setEditCashier(cashier)}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
            {/* {cashiers.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No cashiers found.
            </div>
          )} */}
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-gray-200 bg-white rounded-b-lg">
            <div className="flex items-center justify-between">
              <div className="flex flex-1 md:hidden">
                <span className="text-sm text-gray-700">
                  Showing{" "}
                  <span className="font-medium">
                    {(currentPage - 1) * limit + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-medium">
                    {Math.min(
                      (currentPage - 1) * limit + cashiers.length,
                      totalItems
                    )}
                  </span>{" "}
                  of <span className="font-medium">{totalItems}</span> results
                </span>
              </div>

              <div className="hidden md:flex flex-1 justify-between items-center">
                <span className="text-sm text-gray-700">
                  Showing{" "}
                  <span className="font-medium">
                    {(currentPage - 1) * limit + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-medium">
                    {Math.min(
                      (currentPage - 1) * limit + cashiers.length,
                      totalItems
                    )}
                  </span>{" "}
                  of <span className="font-medium">{totalItems}</span> results
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      if (currentPage > 1)
                        fetchData(currentPage - 1, searchTerm);
                    }}
                    disabled={currentPage === 1}
                    className="px-3 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>

                  {/* numbered pages - sliding window (max 3) */}
                  <div className="hidden sm:flex items-center space-x-1">
                    {(() => {
                      const pages: number[] = [];
                      const maxButtons = 3;
                      let start = Math.max(
                        1,
                        currentPage - Math.floor(maxButtons / 2)
                      );
                      let end = start + maxButtons - 1;
                      if (end > totalPages) {
                        end = totalPages;
                        start = Math.max(1, end - maxButtons + 1);
                      }
                      for (let p = start; p <= end; p++) pages.push(p);
                      return pages.map((p) => (
                        <button
                          key={p}
                          onClick={() => {
                            if (p !== currentPage) fetchData(p, searchTerm);
                          }}
                          className={`px-3 py-1 text-sm font-medium border rounded-md ${
                            p === currentPage
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-white text-gray-700 border-gray-300"
                          } hover:bg-gray-50`}
                        >
                          {p}
                        </button>
                      ));
                    })()}
                  </div>

                  <button
                    onClick={() => {
                      if (currentPage < totalPages)
                        fetchData(currentPage + 1, searchTerm);
                    }}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
