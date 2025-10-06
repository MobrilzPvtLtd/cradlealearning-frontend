'use client';

import { useState } from 'react';
import { Search, Trash2, Edit, Plus } from 'lucide-react';
import CashierModal from './CashierModal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface Cashier {
  id: string;
  user: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  phone: string;
  shift: string;
  status: 'Active' | 'Inactive';
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

function getColor(index: number) {
  const colors = [
    'bg-blue-100 text-blue-600',
    'bg-pink-100 text-pink-600',
    'bg-cyan-100 text-cyan-600',
    'bg-orange-100 text-orange-600'
  ];
  return colors[index % colors.length];
}

export default function CashierList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [cashiers, setCashiers] = useState<Cashier[]>([
    {
      id: '1',
      user: {
        name: 'Eve Davis',
        email: 'eve.davis@store.com',
        initials: 'ED',
        color: 'bg-blue-100 text-blue-600'
      },
      phone: '9876543214',
      shift: 'Morning',
      status: 'Active'
    },
    {
      id: '2',
      user: {
        name: 'Frank Garcia',
        email: 'frank.garcia@store.com',
        initials: 'FG',
        color: 'bg-pink-100 text-pink-600'
      },
      phone: '9876543215',
      shift: 'Evening',
      status: 'Active'
    },
    {
      id: '3',
      user: {
        name: 'Grace Thompson',
        email: 'grace.thompson@store.com',
        initials: 'GT',
        color: 'bg-cyan-100 text-cyan-600'
      },
      phone: '9876543216',
      shift: 'Night',
      status: 'Inactive'
    },
    {
      id: '4',
      user: {
        name: 'Henry Rodriguez',
        email: 'henry.rodriguez@store.com',
        initials: 'HR',
        color: 'bg-orange-100 text-orange-600'
      },
      phone: '9876543217',
      shift: 'Morning',
      status: 'Active'
    },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [editCashier, setEditCashier] = useState<Cashier | null>(null);

  // Add or Update cashier
  const handleSubmit = (data: {
    id?: string;
    name: string;
    email: string;
    phone: string;
    shift: string;
    status: 'Active' | 'Inactive';
  }) => {
    if (data.id) {
      // Update
      setCashiers(cashiers =>
        cashiers.map(c =>
          c.id === data.id
            ? {
                ...c,
                user: {
                  name: data.name,
                  email: data.email,
                  initials: getInitials(data.name),
                  color: c.user.color,
                },
                phone: data.phone,
                shift: data.shift,
                status: data.status,
              }
            : c
        )
      );
      toast.success('Cashier data updated');
    } else {
      // Add
      const newId = (cashiers.length + 1).toString();
      setCashiers([
        ...cashiers,
        {
          id: newId,
          user: {
            name: data.name,
            email: data.email,
            initials: getInitials(data.name),
            color: getColor(cashiers.length),
          },
          phone: data.phone,
          shift: data.shift,
          status: data.status,
        },
      ]);
      toast.success('Cashier data added');
    }
    setEditCashier(null);
    setShowModal(false);
  };

  // Delete cashier
  const handleDelete = (id: string) => {
    setCashiers(cashiers => cashiers.filter(c => c.id !== id));
    toast.error('Cashier data deleted');
  };

  // Filter cashiers
  const filteredCashiers = cashiers.filter(c =>
    c.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.shift.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      <ToastContainer position="top-right" autoClose={3000} />
      {(showModal || editCashier) && (
        <CashierModal
          onClose={() => {
            setShowModal(false);
            setEditCashier(null);
          }}
          onSubmit={handleSubmit}
          initialData={
            editCashier
              ? {
                  id: editCashier.id,
                  name: editCashier.user.name,
                  email: editCashier.user.email,
                  phone: editCashier.phone,
                  shift: editCashier.shift,
                  status: editCashier.status,
                }
              : undefined
          }
        />
      )}
      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Cashiers</h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search cashiers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-blue-500 transition-colors hover:bg-blue-600"
                onClick={() => setShowModal(true)}
              >
                <Plus className="w-5 h-5 text-white" />
                <span className="text-white font-medium">Add Cashier</span>
              </button>
            </div>
          </div>
        </div>


        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Phone</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Shift</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCashiers.map((cashier) => (
                <tr key={cashier.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${cashier.user.color} flex items-center justify-center font-medium text-sm`}>
                        {cashier.user.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{cashier.user.name}</div>
                        <div className="text-sm text-gray-500">{cashier.user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{cashier.phone}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{cashier.shift}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      cashier.status === 'Active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {cashier.status}
                    </span>
                  </td>
                  <td className="flex px-4 py-4 gap-2">
                    <Edit
                      className="w-5 h-5 text-green-600 hover:cursor-pointer hover:text-green-700"
                      onClick={() => setEditCashier(cashier)}
                    />
                    <Trash2
                      className="w-5 h-5 text-red-600 hover:cursor-pointer hover:text-red-700"
                      onClick={() => handleDelete(cashier.id)}
                    />
                  </td>
                </tr>
              ))}
              {filteredCashiers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No cashiers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredCashiers.map((cashier) => (
            <div key={cashier.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full ${cashier.user.color} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                      {cashier.user.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{cashier.user.name}</div>
                      <div className="text-sm text-gray-500 truncate">{cashier.user.email}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Phone</span>
                      <span className="ml-1 text-gray-900 block truncate">{cashier.phone}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Shift</span>
                      <span className="ml-1 text-gray-900 block truncate">{cashier.shift}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      cashier.status === 'Active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {cashier.status}
                    </span>
                    <button
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      onClick={() => handleDelete(cashier.id)}
                    >
                      <Trash2 className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                  <button
                    className="w-full px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                    onClick={() => setEditCashier(cashier)}
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredCashiers.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No cashiers found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}