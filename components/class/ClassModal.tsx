'use client';

import React, { useState, useEffect } from 'react';

interface Props {
  onClose: () => void;
  onSubmit: (data: {
    id?: number;
    name: string;
    details?: string | null;
  }) => void;
  initialData?: {
    id?: number;
    name: string;
    details?: string | null;
  };
}

export default function ClassModal({ onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState({
    name: '',
    details: '',
  });

  useEffect(() => {
    if (initialData) setForm({ name: initialData.name || '', details: initialData.details || '' });
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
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
          {/* Class Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Class Name <span className="text-red-500">*</span>
            </label>
            <input
              name="name"
              placeholder="Class Name"
              value={form.name}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Class Details */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Class Details
            </label>
            <textarea
              name="details"
              placeholder="Enter class details (optional)"
              value={form.details}
              onChange={handleChange}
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
