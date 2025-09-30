import React, { useState, useEffect } from "react";

interface Props {
  onClose: () => void;
  onSubmit: (data: {
    id?: string;
    name: string;
    grade: string;
    address: string;
    email: string;
    contact: string;
    status?: string;
  }) => void;
  initialData?: {
    id?: string;
    name: string;
    grade: string;
    address: string;
    email: string;
    contact: string;
    status?: string;
  };
}

const gradeOptions = ["5", "6", "7", "8", "9", "10", "11", "12"];
const statusOptions = ["Complete", "Pending"];

export default function AddModal({ onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState({
    name: "",
    grade: "",
    address: "",
    email: "",
    contact: "",
    status: "",
  });

  useEffect(() => {
    if (initialData) setForm({ ...form, ...initialData });
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...form, id: initialData?.id });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl border border-gray-200">
        <h2 className="text-xl font-bold mb-6 text-center">
          {initialData ? "Edit Student" : "Add Student"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name & Email */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                placeholder="Name"
                value={form.name}
                onChange={handleChange}
                className="w-full border-b   py-2"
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
                value={form.email}
                onChange={handleChange}
                className="w-full border-b  py-2 "
                required
              />
            </div>
                   <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contact <span className="text-red-500">*</span>
              </label>
              <input
                name="contact"
                placeholder="Contact*"
                value={form.contact}
                onChange={handleChange}
                className="w-full border-b  py-2  focus:ring-blue-500"
                required
              />
            </div>
          </div>
          {/* Contact & Grade */}
          <div className="grid grid-cols-2 gap-4">
     
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grade <span className="text-red-500">*</span>
              </label>
              <select
                name="grade"
                value={form.grade}
                onChange={handleChange}
                className="w-full border-b   py-2  focus:ring-blue-500"
                required
              >
                <option value="" disabled>Select grade</option>
                {gradeOptions.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
               <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border-b   py-2 "
                required
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          {/* Address & Status */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address <span className="text-red-500">*</span>
              </label>
              <textarea
                name="address"
                placeholder="Write Your Address"
                value={form.address}
                onChange={handleChange}
                className="w-full border-b   py-2 "
                required
              ></textarea>
            </div>
         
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
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              {initialData ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}