'use client';

import React, { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

interface Payment {
  id: string;
  parent: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  amount: number;
  dueDate: string;
  status: string;
  outstandingBalance: number;
}

interface Props {
  action: 'manual' | 'bulk';
  payment: Payment | null; // For manual reminders
  selectedPayments: Payment[]; // For bulk reminders
  onClose: () => void;
  onSend: (recipients: { name: string; email: string; amount: number; dueDate: string }[], message: string) => void;
}

export default function ReminderModal({ action, payment, selectedPayments, onClose, onSend }: Props) {
  const [message, setMessage] = useState(
    action === 'manual' && payment
      ? `Dear ${payment.parent.name},\n\nThis is a reminder for your ${payment.status.toLowerCase()} payment of $${payment.amount.toLocaleString()} due on ${new Date(payment.dueDate).toLocaleDateString()}. Please settle the outstanding balance at your earliest convenience.\n\nThank you,\nCradles Learning Center`
      : `Dear Parent,\n\nThis is a reminder for your ${action === 'bulk' ? 'pending' : 'payment'} payment(s). Please settle the outstanding balance at your earliest convenience.\n\nThank you,\nCradles Learning Center`
  );

  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return; // Basic validation
    const recipients =
      action === 'manual' && payment
        ? [{ name: payment.parent.name, email: payment.parent.email, amount: payment.amount, dueDate: payment.dueDate }]
        : selectedPayments.map(p => ({
            name: p.parent.name,
            email: p.parent.email,
            amount: p.amount,
            dueDate: p.dueDate,
          }));
    try {
      setIsSending(true);
      await onSend(recipients, message);
      // close modal after send completes
      onClose();
    } catch (err) {
      console.error('Send failed', err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl border border-gray-200">
        <h2 className="text-xl font-bold mb-4 text-center text-gray-900">
          {action === 'manual' ? 'Send Reminder' : 'Send Bulk Reminders'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Recipients Info */}
          {action === 'manual' && payment && (
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full ${payment.parent.color} flex items-center justify-center font-medium text-sm`}>
                {payment.parent.initials}
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">{payment.parent.name}</div>
                <div className="text-sm text-gray-500">{payment.parent.email}</div>
                <div className="text-sm text-gray-500">Amount: ${payment.amount.toLocaleString()}</div>
                <div className="text-sm text-gray-500">Due: {new Date(payment.dueDate).toLocaleDateString()}</div>
              </div>
            </div>
          )}
          {action === 'bulk' && (
            <div className="text-sm text-gray-700 mb-4">
              Sending to {selectedPayments.length} recipient(s):
              <ul className="list-disc pl-5 mt-2 max-h-40 overflow-y-auto">
                {selectedPayments.map(p => (
                  <li key={p.id} className="text-sm text-gray-600">
                    {p.parent.name} (${p.amount.toLocaleString()}, Due: {new Date(p.dueDate).toLocaleDateString()})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Message */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Message <span className="text-red-500">*</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y h-32"
              placeholder="Enter your reminder message..."
              required
            />
          </div>

          {/* Actions */}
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
              disabled={isSending}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg ${isSending ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'} text-white font-medium transition-colors`}
            >
              {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              {isSending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}