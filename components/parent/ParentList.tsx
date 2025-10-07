"use client";

import { useState, useEffect } from "react";
import { Search, Trash2, Edit } from "lucide-react";
import AssignParentModal from "./AssignParentModal";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import api from '@/utils/axiosApi';

interface Student {
  id: number;
  name: string;
  class?: { id: number; name: string };
  parentId?: number | null;
  status: 'ACTIVE' | 'INACTIVE';
  address?: string | null;
  dateOfBirth?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  createdAt: string;
  updatedAt: string;
  parent?: {
    id: number;
    user: {
      id: number;
      name: string;
      email: string;
      address?: string | null;
    };
    contactNumber?: string;
    status?: 'Active' | 'Inactive';
  } | null;
}

interface Parent {
  id: number;
  name: string;
  email: string;
  contact: string;
  address?: string;
  status?: 'Active' | 'Inactive';
  userId: number;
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

function getStatusColor(status: string) {
  return status === 'Active' 
    ? 'bg-green-100 text-green-700' 
    : 'bg-red-100 text-red-700';
}

function mapStatus(status: 'ACTIVE' | 'INACTIVE'): string {
  return status === 'ACTIVE' ? 'Active' : 'Inactive';
}

export default function ParentList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [currentParent, setCurrentParent] = useState<Parent | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/students');
      setStudents(res.data);
    } catch (error: any) {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const fetchParents = async () => {
    try {
      const res = await api.get('/users');
      const parentUsers = res.data.filter((u: any) => u.role === 'PARENT');
      const ps: Parent[] = parentUsers.map((u: any) => ({
        id: u.parent?.id ?? 0,
        name: u.name,
        email: u.email,
        contact: u.parent?.contactNumber || '',
        address: u.address || '',
        status: 'Active' as const,
        userId: u.id
      }));
      setParents(ps);
    } catch (error) {
      // Silent fail
    }
  };

  useEffect(() => {
    fetchData();
    fetchParents();
  }, []);

  const handleAddOrEdit = (student: Student) => {
    setCurrentStudent(student);
    if (student.parent?.user) {
      setCurrentParent({
        id: student.parent.id,
        name: student.parent.user.name,
        email: student.parent.user.email,
        contact: student.parent.contactNumber || '',
        address: student.parent.user.address || '',
        status: student.parent.status || 'Active',
        userId: student.parent.user.id
      });
    } else {
      setCurrentParent(null);
    }
    setShowModal(true);
  };

  const handleRemove = async (id: number) => {
    if (!confirm('Are you sure you want to remove the parent assignment?')) return;
    try {
      await api.put(`/students/${id}`, { parentId: null });
      toast.success("Parent removed successfully!");
      fetchData();
    } catch (error: any) {
      toast.error("Failed to remove parent");
    }
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.parent?.user?.name?.toLowerCase() ?? '').includes(searchTerm.toLowerCase()) ||
    (s.parent?.contactNumber ?? '').includes(searchTerm) ||
    (s.parent?.user?.address ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCloseModal = () => {
    setShowModal(false);
    setCurrentStudent(null);
    setCurrentParent(null);
  };

  if (loading) {
    return (
      <div className="w-full p-4 md:p-6 bg-gray-50 flex justify-center items-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {showModal && currentStudent && (
        <AssignParentModal
          studentId={currentStudent.id}
          parents={parents}
          currentParent={currentParent}
          onClose={handleCloseModal}
          onSuccess={fetchData}
        />
      )}
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Parents</h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Student Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Parent</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Contact</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Email</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Address</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.map((student, index) => {
                const hasParent = !!student.parentId;
                const parentAddress = student.parent?.user?.address ?? '';
                return (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full ${getColor(index)} flex items-center justify-center font-medium text-sm`}>
                          {getInitials(student.name)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {hasParent ? (
                        <div className="text-sm font-medium text-gray-900">{student.parent!.user?.name}</div>
                      ) : (
                        <button
                          className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                          onClick={() => handleAddOrEdit(student)}
                        >
                          Add Parent
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">{student.parent?.contactNumber ?? '-'}</td>
                    <td className="px-4 py-4 text-sm text-gray-900">{student.parent?.user?.email ?? '-'}</td>
                    <td className="px-4 py-4 text-sm text-gray-900 max-w-xs truncate">{hasParent ? parentAddress : '-'}</td>
                    <td className="flex px-4 py-4 gap-2">
                      {hasParent && (
                        <>
                          <Edit
                            className="w-5 h-5 text-green-600 hover:cursor-pointer"
                            onClick={() => handleAddOrEdit(student)}
                          />
                          <Trash2
                            className="w-5 h-5 text-red-600 hover:cursor-pointer"
                            onClick={() => handleRemove(student.id)}
                          />
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredStudents.map((student, index) => {
            const hasParent = !!student.parent;
            const parentAddress = student.parent?.user?.address ?? '';
            return (
              <div key={student.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-full ${getColor(index)} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                        {getInitials(student.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">Student: {student.name}</div>
                      </div>
                    </div>
                    <div className="mb-3">
                      <span className="text-gray-500 block">Parent</span>
                      {hasParent ? (
                        <div className="text-gray-900 text-sm">{student.parent!.user?.name}</div>
                      ) : (
                        <button
                          className="px-3 py-1 bg-blue-500 text-white rounded text-sm mt-1 hover:bg-blue-600 transition-colors"
                          onClick={() => handleAddOrEdit(student)}
                        >
                          Add Parent
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Contact</span>
                        <span className="ml-1 text-gray-900 block">{student.parent?.contactNumber ?? '-'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Email</span>
                        <span className="ml-1 text-gray-900 block">{student.parent?.user?.email ?? '-'}</span>
                      </div>
                    </div>
                    <div className="mb-3">
                      <span className="text-gray-500 block">Address</span>
                      <span className="text-gray-900 text-sm">{hasParent ? parentAddress : '-'}</span>
                    </div>
                    <div className="mb-3 flex items-center">
                      {hasParent && (
                        <div className="flex items-center gap-2">
                          <button
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            onClick={() => handleAddOrEdit(student)}
                          >
                            <Edit className="w-5 h-5 text-green-600" />
                          </button>
                          <button
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            onClick={() => handleRemove(student.id)}
                          >
                            <Trash2 className="w-5 h-5 text-red-600" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredStudents.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            No students found.
          </div>
        )}
      </div>
    </div>
  );
}