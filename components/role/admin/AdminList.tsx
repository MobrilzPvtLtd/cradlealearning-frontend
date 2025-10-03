'use client';

import { useState } from 'react';
import { Search, Trash2, Edit, Plus } from 'lucide-react';
import AdminModal from './AdminModal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface Admin {
  id: string;
  user: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  phone: string;
  department: string;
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

export default function AdminList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [admins, setAdmins] = useState<Admin[]>([
    {
      id: '1',
      user: {
        name: 'Alice Johnson',
        email: 'alice.johnson@company.com',
        initials: 'AJ',
        color: 'bg-blue-100 text-blue-600'
      },
      phone: '9876543210',
      department: 'HR',
      status: 'Active'
    },
    {
      id: '2',
      user: {
        name: 'Bob Martinez',
        email: 'bob.martinez@company.com',
        initials: 'BM',
        color: 'bg-pink-100 text-pink-600'
      },
      phone: '9876543211',
      department: 'Finance',
      status: 'Active'
    },
    {
      id: '3',
      user: {
        name: 'Carol Lee',
        email: 'carol.lee@company.com',
        initials: 'CL',
        color: 'bg-cyan-100 text-cyan-600'
      },
      phone: '9876543212',
      department: 'IT',
      status: 'Inactive'
    },
    {
      id: '4',
      user: {
        name: 'David Wilson',
        email: 'david.wilson@company.com',
        initials: 'DW',
        color: 'bg-orange-100 text-orange-600'
      },
      phone: '9876543213',
      department: 'HR',
      status: 'Active'
    },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [editAdmin, setEditAdmin] = useState<Admin | null>(null);

  // Add or Update admin
  const handleSubmit = (data: {
    id?: string;
    name: string;
    email: string;
    phone: string;
    department: string;
    status: 'Active' | 'Inactive';
  }) => {
    if (data.id) {
      // Update
      setAdmins(admins =>
        admins.map(a =>
          a.id === data.id
            ? {
                ...a,
                user: {
                  name: data.name,
                  email: data.email,
                  initials: getInitials(data.name),
                  color: a.user.color,
                },
                phone: data.phone,
                department: data.department,
                status: data.status,
              }
            : a
        )
      );
      toast.success('Admin data updated');
    } else {
      // Add
      const newId = (admins.length + 1).toString(); // Ensure unique ID
      setAdmins([
        ...admins,
        {
          id: newId,
          user: {
            name: data.name,
            email: data.email,
            initials: getInitials(data.name),
            color: getColor(admins.length),
          },
          phone: data.phone,
          department: data.department,
          status: data.status,
        },
      ]);
      toast.success('Admin data added');
    }
    setEditAdmin(null);
    setShowModal(false);
  };

  // Delete admin
  const handleDelete = (id: string) => {
    setAdmins(admins => admins.filter(a => a.id !== id));
    toast.error('Admin data deleted');
  };

  // Filter admins
  const filteredAdmins = admins.filter(a =>
    a.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.phone.includes(searchTerm) ||
    a.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      <ToastContainer position="top-right" autoClose={3000} />
      {(showModal || editAdmin) && (
        <AdminModal
          onClose={() => {
            setShowModal(false);
            setEditAdmin(null);
          }}
          onSubmit={handleSubmit}
          initialData={
            editAdmin
              ? {
                  id: editAdmin.id,
                  name: editAdmin.user.name,
                  email: editAdmin.user.email,
                  phone: editAdmin.phone,
                  department: editAdmin.department,
                  status: editAdmin.status,
                }
              : undefined
          }
        />
      )}
      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Admins</h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search admins..."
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
                <span className="text-white font-medium">Add Admin</span>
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
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Department</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAdmins.map((admin) => (
                <tr key={admin.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${admin.user.color} flex items-center justify-center font-medium text-sm`}>
                        {admin.user.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{admin.user.name}</div>
                        <div className="text-sm text-gray-500">{admin.user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{admin.phone}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{admin.department}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      admin.status === 'Active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {admin.status}
                    </span>
                  </td>
                  <td className="flex px-4 py-4 gap-2">
                    <Edit
                      className="w-5 h-5 text-green-600 hover:cursor-pointer hover:text-green-700"
                      onClick={() => setEditAdmin(admin)}
                    />
                    <Trash2
                      className="w-5 h-5 text-red-600 hover:cursor-pointer hover:text-red-700"
                      onClick={() => handleDelete(admin.id)}
                    />
                  </td>
                </tr>
              ))}
              {filteredAdmins.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No admins found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredAdmins.map((admin) => (
            <div key={admin.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full ${admin.user.color} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                      {admin.user.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{admin.user.name}</div>
                      <div className="text-sm text-gray-500 truncate">{admin.user.email}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Phone</span>
                      <span className="ml-1 text-gray-900 block truncate">{admin.phone}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Department</span>
                      <span className="ml-1 text-gray-900 block truncate">{admin.department}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      admin.status === 'Active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {admin.status}
                    </span>
                    <button
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      onClick={() => handleDelete(admin.id)}
                    >
                      <Trash2 className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                  <button
                    className="w-full px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                    onClick={() => setEditAdmin(admin)}
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredAdmins.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No admins found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}