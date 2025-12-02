'use client';

import React, { useState, useEffect } from 'react';

interface Props {
  onClose: () => void;
  onSubmit: (data: { amount: number; notes: string }) => void;
  initialData?: { amount: number; notes: string };
}

export default function InvoiceOverrideModal({ onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState({
    amount: initialData?.amount || 0,
    notes: initialData?.notes || '',
  });

  useEffect(() => {
    if (initialData) {
      setForm({ amount: initialData.amount, notes: initialData.notes });
    }
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === 'amount' ? parseFloat(value) || 0 : value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.amount <= 0) return;
    onSubmit(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl border border-gray-200">
        <h2 className="text-xl font-bold mb-4 text-center text-gray-900">Customize Invoice</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Custom Amount ($) <span className="text-red-500">*</span>
            </label>
            <input
              name="amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="Custom Amount"
              value={form.amount || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              name="notes"
              placeholder="Reason for customization (e.g., discount, special case)"
              value={form.notes}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y h-24"
            />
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
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}