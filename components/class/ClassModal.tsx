'use client';

import React, { useState, useEffect } from 'react';

interface Props {
  onClose: () => void;
  onSubmit: (data: {
    id?: string;
    name: string;
    teacher: string;
    schedule: string;
    status: string;
  }) => void;
  initialData?: {
    id?: string;
    name: string;
    teacher: string;
    schedule: string;
    status: string;
  };
}

const statusOptions = ['Active', 'Inactive'];

export default function ClassModal({ onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState({
    name: '',
    teacher: '',
    schedule: '',
    status: '',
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
          {initialData ? 'Edit Class' : 'Add Class'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name & Teacher */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Class Name <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                placeholder="Class Name"
                value={form.name}
                onChange={handleChange}
                className="w-full border-b py-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teacher <span className="text-red-500">*</span>
              </label>
              <input
                name="teacher"
                placeholder="Teacher Name"
                value={form.teacher}
                onChange={handleChange}
                className="w-full border-b py-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>
          {/* Schedule & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Schedule <span className="text-red-500">*</span>
              </label>
              <input
                name="schedule"
                placeholder="Schedule"
                value={form.schedule}
                onChange={handleChange}
                className="w-full border-b py-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border-b py-2 focus:ring-blue-500"
                required
              >
                <option value="" disabled>Select status</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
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
              {initialData ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}