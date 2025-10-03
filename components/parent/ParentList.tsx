"use client";

import { useState } from "react";
import { Search, Trash2, Edit, Plus } from "lucide-react";
import ParentModal from "./ParentModal";
import { ToastContainer, toast } from "react-toastify"; // Added Toastify imports
import 'react-toastify/dist/ReactToastify.css'; // Added default styles for Toastify

interface Parent {
  id: string;
  customer: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  contact: string;
  address: string;
  status: "Active" | "Inactive";
}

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

export default function ParentList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [parents, setParents] = useState<Parent[]>([
    {
      id: "1",
      customer: {
        name: "Alice Johnson",
        email: "alice@gmail.com",
        initials: "AJ",
        color: "bg-blue-100 text-blue-600",
      },
      contact: "9876543210",
      address: "Kanpur",
      status: "Active",
    },
    {
      id: "2",
      customer: {
        name: "Bob Smith",
        email: "bob@gmail.com",
        initials: "BS",
        color: "bg-pink-100 text-pink-600",
      },
      contact: "9876543211",
      address: "Guna",
      status: "Active",
    },
    {
      id: "3",
      customer: {
        name: "Clara Davis",
        email: "clara@gmail.com",
        initials: "CD",
        color: "bg-cyan-100 text-cyan-600",
      },
      contact: "9876543212",
      address: "Noida",
      status: "Inactive",
    },
    {
      id: "4",
      customer: {
        name: "David Wilson",
        email: "david@gmail.com",
        initials: "DW",
        color: "bg-orange-100 text-orange-600",
      },
      contact: "9876543213",
      address: "Delhi",
      status: "Active",
    },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [editParent, setEditParent] = useState<Parent | null>(null);

  // Add or Update parent
  const handleSubmit = (data: {
    id?: string;
    name: string;
    email: string;
    contact: string;
    address: string;
    status: string;
  }) => {
    if (data.id) {
      // Update
      setParents((parents) =>
        parents.map((p) =>
          p.id === data.id
            ? {
                ...p,
                customer: {
                  name: data.name,
                  email: data.email,
                  initials: getInitials(data.name),
                  color: p.customer.color,
                },
                contact: data.contact,
                address: data.address,
                status: data.status as "Active" | "Inactive",
              }
            : p
        )
      );
      toast.success("Parent updated successfully!"); // Added toast for update
    } else {
      // Add
      const newId = (parents.length + 1).toString();
      setParents([
        ...parents,
        {
          id: newId,
          customer: {
            name: data.name,
            email: data.email,
            initials: getInitials(data.name),
            color: getColor(parents.length),
          },
          contact: data.contact,
          address: data.address,
          status: data.status as "Active" | "Inactive",
        },
      ]);
      toast.success("Parent added successfully!"); // Added toast for add
    }
    setEditParent(null);
    setShowModal(false);
  };

  // Delete parent
  const handleDelete = (id: string) => {
    setParents((parents) => parents.filter((p) => p.id !== id));
    toast.error("Parent deleted successfully!"); // Added toast for delete (red)
  };

  // Filter parents
  const filteredParents = parents.filter(
    (p) =>
      p.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.contact.includes(searchTerm) ||
      p.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {(showModal || editParent) && (
        <ParentModal
          onClose={() => {
            setShowModal(false);
            setEditParent(null);
          }}
          onSubmit={handleSubmit}
          initialData={
            editParent
              ? {
                  id: editParent.id,
                  name: editParent.customer.name,
                  email: editParent.customer.email,
                  contact: editParent.contact,
                  address: editParent.address,
                  status: editParent.status,
                }
              : undefined
          }
        />
      )}
      <ToastContainer position="top-right" autoClose={3000} /> {/* Added ToastContainer */}
      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
              Parents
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

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Contact
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Address
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredParents.map((parent) => (
                <tr
                  key={parent.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full ${parent.customer.color} flex items-center justify-center font-medium text-sm`}
                      >
                        {parent.customer.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {parent.customer.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {parent.customer.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {parent.contact}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {parent.address}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                        parent.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {parent.status}
                    </span>
                  </td>
                  <td className="flex px-4 py-4">
                    <Edit
                      className="w-5 h-5 text-green-600 me-2 hover:cursor-pointer"
                      onClick={() => setEditParent(parent)}
                    />
                    <Trash2
                      className="w-5 h-5 text-red-600 hover:cursor-pointer"
                      onClick={() => handleDelete(parent.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredParents.map((parent) => (
            <div
              key={parent.id}
              className="p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-full ${parent.customer.color} flex items-center justify-center font-medium text-sm flex-shrink-0`}
                    >
                      {parent.customer.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {parent.customer.name}
                      </div>
                      <div className="text-sm text-gray-500 truncate">
                        {parent.customer.email}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Contact</span>
                      <span className="ml-1 text-gray-900">
                        {parent.contact}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Address</span>
                      <span className="ml-1 text-gray-900">
                        {parent.address}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                        parent.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {parent.status}
                    </span>
                    <button
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      onClick={() => handleDelete(parent.id)}
                    >
                      <Trash2 className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                  <button
                    className="mt-2 px-3 py-1 bg-green-500 text-white rounded"
                    onClick={() => setEditParent(parent)}
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}