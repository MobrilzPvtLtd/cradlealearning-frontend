'use client';

import React, { useState, useEffect } from 'react';

interface Props {
  onClose: () => void;
  onSubmit: (data: {
    id?: string;
    name: string;
    category: 'Tuition' | 'Activity' | 'Transport' | 'Other';
    amount: number;
    frequency: 'Monthly' | 'Quarterly' | 'Annually';
  }) => void;
  initialData?: {
    id?: string;
    name: string;
    category: 'Tuition' | 'Activity' | 'Transport' | 'Other';
    amount: number;
    frequency: 'Monthly' | 'Quarterly' | 'Annually';
  };
}

interface FeePlan {
  id?: string;
  name: string;
  category: string;
  amount: number;
  frequency: string;
}

const categoryOptions = ['Tuition', 'Activity', 'Transport', 'Other'];
const frequencyOptions = ['Monthly', 'Quarterly', 'Annually'];

export default function FeePlanModal({ onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState({
    name: '',
    category: '' as 'Tuition' | 'Activity' | 'Transport' | 'Other',
    amount: 0,
    frequency: '' as 'Monthly' | 'Quarterly' | 'Annually',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name,
        category: initialData.category as any,
        amount: initialData.amount,
        frequency: initialData.frequency as any,
      });
    }
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === 'amount' ? parseFloat(value) || 0 : value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.category || form.amount <= 0 || !form.frequency) return;
    onSubmit({ ...form, id: initialData?.id });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl border border-gray-200">
        <h2 className="text-xl font-bold mb-4 text-center text-gray-900">
          {initialData ? 'Edit Fee Plan' : 'Add Fee Plan'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                type="text"
                placeholder="Fee Plan Name"
                value={form.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="" disabled>Select category</option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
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
                value={form.amount || ''}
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="" disabled>Select frequency</option>
                {frequencyOptions.map((freq) => (
                  <option key={freq} value={freq}>{freq}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
            >
              {initialData ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}