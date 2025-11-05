"use client";

import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { X } from "lucide-react";
import api from "@/utils/axiosApi";

interface Parent {
  id: number;
  name: string;
  email: string;
  contact: string;
  address?: string;
  status?: 'Active' | 'Inactive';
  userId: number;
}

interface User {
  id: number;
  name: string;
  email: string;
  contactNumber?: string;
  address?: string;
}

interface Props {
  studentId: number; 
  currentParent?: Parent | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AssignParentModal({
  studentId, 
  currentParent,
  onClose,
  onSuccess,
}: Props) {
  const isEditing = !!currentParent;
  const [activeTab, setActiveTab] = useState<"add" | "search">("search");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchedParents, setSearchedParents] = useState<Parent[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    password: "",
    contact: "",
    address: "",
  });

  useEffect(() => {
    if (isEditing && currentParent) {
      setAddForm({
        name: currentParent.name,
        email: currentParent.email,
        password: "",
        contact: currentParent.contact,
        address: currentParent.address || "",
      });
    } else {
      setAddForm({
        name: "",
        email: "",
        password: "",
        contact: "",
        address: "",
      });
    }
  }, [isEditing, currentParent]);

  const handleAddChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedSearchTerm = searchTerm.trim();
    if (!trimmedSearchTerm) {
      toast.error("Please enter a search term");
      return;
    }
    try {
      const response = await api.get(`/users/search?query=${encodeURIComponent(trimmedSearchTerm)}&role=PARENT`);
      const users: User[] = response.data.data || [];
      const parentUsers = users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        contact: u.contactNumber || '',
        address: u.address,
        status: 'Active' as const,
        userId: u.id,
      }));
      setSearchedParents(parentUsers);
    } catch (error: unknown) {
      toast.error("Failed to search parents");
      setSearchedParents([]);
    }
  };

  const handleSelectParent = async (parentId: number) => {
    setIsSubmitting(true);
    try {
      await api.post(`/students/${studentId}/assign-parent`, { parentId });
      toast.success("Parent assigned successfully!");
      onSuccess();
      onClose();
    } catch (error: unknown) {
      toast.error("Failed to assign parent");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateParent = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, email, password, contact, address } = addForm;
    if (!name || !email || !password || !contact) {
      toast.error("Please fill all required fields");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (address && (address.length < 5 || address.length > 200)) {
      toast.error("Address must be between 5 and 200 characters if provided");
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post(`/students/${studentId}/assign-parent`, {
        name,
        email,
        password,
        contactNumber: contact,
        address: address || null,
      });
      toast.success("New parent created and assigned!");
      setAddForm({
        name: "",
        email: "",
        password: "",
        contact: "",
        address: "",
      });
      onSuccess();
      onClose();
    } catch (error: unknown) {
      const errMsg = error && typeof error === 'object' && 'response' in error 
        ? (error as { response?: { data?: { error?: string } } }).response?.data?.error 
        : "Failed to create parent";
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateParent = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, email, contact, address } = addForm;
    if (!name || !email || !contact) {
      toast.error("Please fill all required fields");
      return;
    }
    if (!currentParent) return;
    if (address && (address.length < 5 || address.length > 200)) {
      toast.error("Address must be between 5 and 200 characters if provided");
      return;
    }
    setIsSubmitting(true);
    try {
      await api.put(`/users/${currentParent.userId}`, {
        name,
        email,
        address: address || null,
        contactNumber: contact,
      }); 
      toast.success("Parent updated successfully!");
      onSuccess();
      onClose();
    } catch (error: unknown) {
      const errMsg = error && typeof error === 'object' && 'response' in error 
        ? (error as { response?: { data?: { error?: string } } }).response?.data?.error 
        : "Failed to update parent";
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleFormSubmit = isEditing ? handleUpdateParent : handleCreateParent;

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
      onClick={handleOverlayClick}
    >
      
      <div
        className="bg-white rounded-xl p-8 w-full max-w-lg shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold mb-6 text-center">{isEditing ? 'Edit Parent' : 'Assign Parent'}</h2>

        {isEditing ? (
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                type="text"
                placeholder="Name"
                value={addForm.name}
                onChange={handleAddChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                name="email"
                type="email"
                placeholder="Email"
                value={addForm.email}
                onChange={handleAddChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contact <span className="text-red-500">*</span>
              </label>
              <input
                name="contact"
                type="text"
                placeholder="Contact"
                value={addForm.contact}
                onChange={handleAddChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <textarea
                name="address"
                placeholder="Address"
                value={addForm.address}
                onChange={handleAddChange}
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Updating...' : 'Update'}
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex mb-6 border-b border-gray-200">
              <button
                className={`flex-1 py-2 px-4 font-medium rounded-t-lg transition-colors ${
                  activeTab === "search"
                    ? "bg-blue-500 text-white border-b-2 border-blue-500"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                onClick={() => setActiveTab("search")}
              >
                Search Existing
              </button>
              <button
                className={`flex-1 py-2 px-4 font-medium rounded-t-lg transition-colors ${
                  activeTab === "add"
                    ? "bg-blue-500 text-white border-b-2 border-blue-500"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                onClick={() => setActiveTab("add")}
              >
                Add New
              </button>
            </div>

            {activeTab === "search" && (
              <div>
                <form onSubmit={handleSearchSubmit} className="mb-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Search by email or contact number..."
                      value={searchTerm}
                      onChange={handleSearchChange}
                      className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors flex items-center gap-2"
                    >
                      Search
                    </button>
                  </div>
                </form>
                {searchedParents.length > 0 ? (
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {searchedParents.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 border border-gray-200 rounded-lg bg-gray-50"
                      >
                        <div className="font-medium text-gray-900">{p.name}</div>
                        <div className="text-sm text-gray-600">{p.email}</div>
                        <div className="text-sm text-gray-600">{p.contact}</div>
                        {p.address && (
                          <div className="text-sm text-gray-600">{p.address}</div>
                        )}
                        <button
                          className="mt-2 w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={() => handleSelectParent(p.id)}
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? 'Loading...' : 'Select'}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : searchTerm ? (
                  <p className="text-center text-gray-500 py-8">
                    No parents found matching your search.
                  </p>
                ) : (
                  <p className="text-center text-gray-500 py-8">
                    Enter a search term to find existing parents.
                  </p>
                )}
              </div>
            )}

            {activeTab === "add" && (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4" >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="name"
                    type="text"
                    placeholder="Name"
                    value={addForm.name}
                    onChange={handleAddChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={addForm.email}
                    onChange={handleAddChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="password"
                    type="text"
                    placeholder="Password"
                    value={addForm.password}
                    onChange={handleAddChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                    minLength={6}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="contact"
                    type="text"
                    placeholder="Contact"
                    value={addForm.contact}
                    onChange={handleAddChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <textarea
                    name="address"
                    placeholder="Address"
                    value={addForm.address}
                    onChange={handleAddChange}
                    rows={3}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Creating...' : 'Create & Assign'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}