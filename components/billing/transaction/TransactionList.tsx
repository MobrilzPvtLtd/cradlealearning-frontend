"use client"
import React, { useState } from 'react';

interface Transaction {
  id: string;
  recipient: string;
  amount: number;
  proof: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

const initialTransactionList: Transaction[] = [
  { id: '1', recipient: 'John Doe', amount: 500, proof: 'proof1.pdf', status: 'Pending' },
  { id: '2', recipient: 'Jane Smith', amount: 750, proof: 'proof2.pdf', status: 'Pending' },
  { id: '3', recipient: 'Alice Johnson', amount: 300, proof: 'proof3.pdf', status: 'Approved' },
  { id: '4', recipient: 'Bob Wilson', amount: 600, proof: 'proof4.pdf', status: 'Rejected' },
  { id: '5', recipient: 'Emma Brown', amount: 450, proof: 'proof5.pdf', status: 'Pending' },
];

const TransactionList: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactionList);

  const handleAction = (id: string, newStatus: 'Approved' | 'Rejected') => {
    setTransactions((prev) =>
      prev.map((transaction) =>
        transaction.id === id ? { ...transaction, status: newStatus } : transaction
      )
    );
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Transactions</h1>

      {/* Transaction Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Recipient
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Proof
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {transactions.length > 0 ? (
              transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.recipient}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${transaction.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <a
                      href={`#${transaction.proof}`}
                      className="text-blue-600 hover:underline"
                      onClick={(e) => {
                        e.preventDefault();
                        alert(`Viewing proof: ${transaction.proof}`);
                      }}
                    >
                      View Proof
                    </a>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        transaction.status === 'Approved'
                          ? 'bg-green-100 text-green-800'
                          : transaction.status === 'Rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {transaction.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {transaction.status === 'Pending' && (
                      <div className="flex space-x-2">
                        <button
                          className="px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded hover:bg-green-600"
                          onClick={() => handleAction(transaction.id, 'Approved')}
                        >
                          Approve
                        </button>
                        <button
                          className="px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded hover:bg-red-600"
                          onClick={() => handleAction(transaction.id, 'Rejected')}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionList;