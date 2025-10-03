"use client"
import React, { useState } from 'react';

interface Invoice {
  id: string;
  studentName: string;
  amount: number;
  dueDate: string;
  status: 'Upcoming' | 'Overdue' | 'Cancelled' | 'Paid';
}

const mockInvoices: Invoice[] = [
  { id: '1', studentName: 'John Doe', amount: 500, dueDate: '2025-10-15', status: 'Upcoming' },
  { id: '2', studentName: 'Jane Smith', amount: 750, dueDate: '2025-09-30', status: 'Overdue' },
  { id: '3', studentName: 'Alice Johnson', amount: 300, dueDate: '2025-08-20', status: 'Paid' },
  { id: '4', studentName: 'Bob Wilson', amount: 600, dueDate: '2025-09-10', status: 'Cancelled' },
  { id: '5', studentName: 'Emma Brown', amount: 450, dueDate: '2025-10-20', status: 'Upcoming' },
];

const Invoices: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'Overdue' | 'Cancelled' | 'Paid'>('Upcoming');

  const tabs = ['Upcoming', 'Overdue', 'Cancelled', 'Paid'] as const;

  const filteredInvoices = mockInvoices.filter(invoice => invoice.status === activeTab);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Student Invoices</h1>
      
      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === tab
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Invoice Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Student Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Due Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredInvoices.length > 0 ? (
              filteredInvoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invoice.studentName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${invoice.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invoice.dueDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        invoice.status === 'Paid'
                          ? 'bg-green-100 text-green-800'
                          : invoice.status === 'Overdue'
                          ? 'bg-red-100 text-red-800'
                          : invoice.status === 'Cancelled'
                          ? 'bg-gray-100 text-gray-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {invoice.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                  No invoices found for this status.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Invoices;