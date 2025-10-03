"use client";

import { useState } from "react";
import { Search, Trash2, Edit, Plus } from "lucide-react";
import BillingModal from "./BillingModel";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

interface Billing {
  id: string;
  customer: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  category: string;
  amount: number;
  frequency: string;
  startDate: string;
  endDate: string;
  paymentStatus?: "Paid" | "Unpaid" | "Failed";
}

// Helpers
function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function getColor(index: number) {
  const colors = [
    "bg-blue-100 text-blue-600",
    "bg-pink-100 text-pink-600",
    "bg-cyan-100 text-cyan-600",
    "bg-orange-100 text-orange-600",
  ];
  return colors[index % colors.length];
}

export default function BillingList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [billings, setBillings] = useState<Billing[]>([
    {
      id: "1",
      customer: {
        name: "Alice Johnson",
        email: "alice@gmail.com",
        initials: "AJ",
        color: "bg-blue-100 text-blue-600",
      },
      category: "Addmission",
      amount: 499,
      frequency: "Yearly",
      startDate: "2023-01-01",
      endDate: "2024-01-01",
      paymentStatus: "Paid",
    },
    {
      id: "2",
      customer: {
        name: "Bob Smith",
        email: "bob@gmail.com",
        initials: "BS",
        color: "bg-pink-100 text-pink-600",
      },
      category: "Books",
      amount: 1200,
      frequency: "One-Time",
      startDate: "2023-02-15",
      endDate: "2024-02-15",
      paymentStatus: "Unpaid",
    },
    {
      id: "3",
      customer: {
        name: "Clara Davis",
        email: "clara@gmail.com",
        initials: "BS",
        color: "bg-pink-100 text-pink-600",
      },
      category: "Fee",
      amount: 1200,
      frequency: "Monthly",
      startDate: "2023-02-15",
      endDate: "2024-02-15",
      paymentStatus: "Failed",
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editBilling, setEditBilling] = useState<Billing | null>(null);

  // Add or Update billing record
  const handleSubmit = (data: {
    id?: string;
    name: string;
    email: string;
    category: string;
    amount: number;
    frequency: string;
    startDate: string;
    endDate: string;
    paymentStatus?: "Paid" | "Unpaid" | "Failed";
  }) => {
    if (data.id) {
      setBillings((billings) =>
        billings.map((b) =>
          b.id === data.id
            ? {
                ...b,
                customer: {
                  name: data.name,
                  email: data.email,
                  initials: getInitials(data.name),
                  color: b.customer.color,
                },
                category: data.category,
                amount: data.amount,
                frequency: data.frequency,
                startDate: data.startDate,
                endDate: data.endDate,
                paymentStatus: data.paymentStatus || "Unpaid",
              }
            : b
        )
      );
      toast.success("Billing updated successfully!");
    } else {
      const newId = (billings.length + 1).toString();
      setBillings([
        ...billings,
        {
          id: newId,
          customer: {
            name: data.name,
            email: data.email,
            initials: getInitials(data.name),
            color: getColor(billings.length),
          },
          category: data.category,
          amount: data.amount,
          frequency: data.frequency,
          startDate: data.startDate,
          endDate: data.endDate,
          paymentStatus: data.paymentStatus || "Unpaid",
        },
      ]);
      toast.success("Billing added successfully!");
    }
    setEditBilling(null);
    setShowModal(false);
  };

  // Delete record
  const handleDelete = (id: string) => {
    setBillings((billings) => billings.filter((b) => b.id !== id));
    toast.error("Billing deleted successfully!"); // Changed to toast.error for red color
  };

  // Search filter
  const filteredBillings = billings.filter(
    (b) =>
      b.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.frequency.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {(showModal || editBilling) && (
        <BillingModal
          onClose={() => {
            setShowModal(false);
            setEditBilling(null);
          }}
          onSubmit={handleSubmit}
          initialData={
            editBilling
              ? {
                  id: editBilling.id,
                  name: editBilling.customer.name,
                  email: editBilling.customer.email,
                  category: editBilling.category,
                  amount: editBilling.amount,
                  frequency: editBilling.frequency,
                  startDate: editBilling.startDate,
                  endDate: editBilling.endDate,
                  paymentStatus: editBilling.paymentStatus,
                }
              : undefined
          }
        />
      )}

      <ToastContainer position="top-right" autoClose={3000} />

      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
              Billing Records
            </h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-blue-500 transition-colors"
                onClick={() => setShowModal(true)}
              >
                <Plus className="w-5 h-5 text-white" />
                <span className="text-white font-medium">Add</span>
              </button>
            </div>
          </div>
        </div>

        {/* Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Person</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Category</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Frequency</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Start</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">End</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Payment Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredBillings.map((billing) => (
                <tr key={billing.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full ${billing.customer.color} flex items-center justify-center font-medium text-sm`}
                      >
                        {billing.customer.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{billing.customer.name}</div>
                        <div className="text-sm text-gray-500">{billing.customer.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{billing.category}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">₹{billing.amount}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{billing.frequency}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{billing.startDate}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{billing.endDate}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                        billing.paymentStatus === "Paid"
                          ? "bg-green-100 text-green-700"
                          : billing.paymentStatus === "Unpaid"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {billing.paymentStatus || "Unpaid"}
                    </span>
                  </td>
                  <td className="flex px-4 py-4">
                    <Edit
                      className="w-5 h-5 text-green-600 me-2 hover:cursor-pointer"
                      onClick={() => setEditBilling(billing)}
                    />
                    <Trash2
                      className="w-5 h-5 text-red-600 hover:cursor-pointer"
                      onClick={() => handleDelete(billing.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredBillings.map((billing) => (
            <div key={billing.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-full ${billing.customer.color} flex items-center justify-center font-medium text-sm`}
                >
                  {billing.customer.initials}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">{billing.customer.name}</div>
                  <div className="text-sm text-gray-500">{billing.customer.email}</div>

                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">Category</span>
                      <span className="ml-1 text-gray-900">{billing.category}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Amount</span>
                      <span className="ml-1 text-gray-900">₹{billing.amount}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Start</span>
                      <span className="ml-1 text-gray-900">{billing.startDate}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">End</span>
                      <span className="ml-1 text-gray-900">{billing.endDate}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Payment Status</span>
                      <span className="ml-1">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                            billing.paymentStatus === "Paid"
                              ? "bg-green-100 text-green-700"
                              : billing.paymentStatus === "Unpaid"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {billing.paymentStatus || "Unpaid"}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <button
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      onClick={() => handleDelete(billing.id)}
                    >
                      <Trash2 className="w-5 h-5 text-gray-600" />
                    </button>
                    <button
                      className="px-3 py-1 bg-green-500 text-white rounded"
                      onClick={() => setEditBilling(billing)}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}