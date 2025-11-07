'use client';

import React, { useState, useEffect } from 'react';
import { Search, Trash2, Edit, Send } from 'lucide-react';
import AssignParentModal from "./AssignParentModal";
import ConfirmationModel from '@/components/ui/model/ConfirmationModel';
import { toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import api from '@/utils/axiosApi';
import Loader from '../common/Loader';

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
    name: string;
    email: string;
    role: string;
    contactNumber?: string;
    address?: string | null;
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

interface ApiResponse {
  data: Student[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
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

export default function ParentList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState<Student[]>([]); 
  const [loading, setLoading] = useState(true);
  const[loader,setLoader]=useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [currentParent, setCurrentParent] = useState<Parent | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const limit = 10;

  const fetchStudents = async (page: number, search: string = '') => {
    try {
      setLoading(true);
      let url = `/students?page=${page}&limit=${limit}`;
      if (search.trim()) {
        url = `/students/search?query=${encodeURIComponent(search)}&page=${page}&limit=${limit}`;
      }
      const response = await api.get<ApiResponse>(url);
      setLoader(false);
      setStudents(response.data.data);
      setTotalPages(response.data.meta.pages);
      setTotalItems(response.data.meta.total);
    } catch (error: unknown) {
      const errMsg = error && typeof error === 'object' && 'response' in error 
        ? (error as { response?: { data?: { error?: string } } }).response?.data?.error 
        : 'Failed to fetch students';
      toast.error(errMsg);
    } finally {
      setLoading(false);
      setLoader(false);
    }
  };
 
  useEffect(() => {
    // initial load
    fetchStudents(1, '');
  }, []);

  // Debounce search input and fetch page 1
  useEffect(() => {
    const id = setTimeout(() => {
      setCurrentPage(1);
      fetchStudents(1, searchTerm);
    }, 350);
    return () => clearTimeout(id);
  }, [searchTerm]);

  const handleAddOrEdit = (student: Student) => {
    setCurrentStudent(student);
    if (student.parent) {
      setCurrentParent({
        id: student.parent.id,
        name: student.parent.name,
        email: student.parent.email,
        contact: student.parent.contactNumber || '',
        address: student.parent.address || '',
        status: 'Active',
        userId: student.parent.id
      });
      
    } else {
      setCurrentParent(null);
    }

    
      setShowModal(true);
   

  };

  const handleRemove = (id: number) => {
    // open confirmation modal
    setSelectedId(id);
    setConfirmOpen(true);
  };

  const performRemove = async () => {
    if (selectedId == null) return;
    try {
      await api.put(`/students/${selectedId}`, { parentId: null });
      toast.success("Parent removed successfully!");
      setCurrentPage(1);
      fetchStudents(1, searchTerm);
    } catch (error: unknown) {
      toast.error("Failed to remove parent");
    } finally {
      setConfirmOpen(false);
      setSelectedId(null);
    }
  };

  const handleResetPassword = async (parentId: number) => {
    try {
      // Placeholder: implement reset password API call
      await api.put(`/users/${parentId}/resetpassword`);
      toast.success("Password reset email sent!");
    } catch (error: unknown) {
      toast.error("Failed to reset password");
    }
  };

  const handleReInvite = async (parentId: number) => {
    try {
      // Placeholder: implement re-invite API call
      await api.put(`/users/${parentId}/invite`);
      toast.success("Re-invite sent!");
    } catch (error: unknown) {
      toast.error("Failed to re-invite");
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCurrentStudent(null);
    setCurrentParent(null);
  };

  // if (loading) {
  //   return (
  //     <div className="w-full p-4 md:p-6 bg-gray-50 flex justify-center items-center">
  //       <div className="text-lg">Loading...</div>
  //     </div>
  //   );
  // }

  return (
    <> 
      
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {showModal && currentStudent && (
        <AssignParentModal
          studentId={currentStudent.id}
          currentParent={currentParent}
          onClose={handleCloseModal}
          onSuccess={() => {
          
            setCurrentPage(1);
            fetchStudents(1, searchTerm);
          }}
        />
      )}
      {/* Confirmation modal for removing parent */}
      {(() => {
        const selectedStudent = students.find((s) => s.id === selectedId) || null;
        return (
          <ConfirmationModel
            isOpen={confirmOpen}
            onClose={() => {
              setConfirmOpen(false);
              setSelectedId(null);
            }}
            onConfirm={performRemove}
            title="Remove parent"
            message={selectedStudent ? `Remove parent for ${selectedStudent.name}?` : 'Remove parent?'}
            description="This will unlink the parent from the student."
            confirmLabel="Remove"
            cancelLabel="Cancel"
            variant="danger"
          />
        );
      })()}
    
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
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Reset Password</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Re Invite</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {
                loader ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center">
                      <Loader />
                    </td>
                  </tr>
                ) : (
              students?.map((student, index) => {
                const hasParent = !!student.parent;
                const parentAddress = student.parent?.address ?? '';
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
                        <div className="text-sm font-medium text-gray-900">{student.parent!.name}</div>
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
                    <td className="px-4 py-4 text-sm text-gray-900">{student.parent?.email ?? '-'}</td>
                    <td className="px-4 py-4 text-sm text-gray-900 max-w-xs truncate">{hasParent ? parentAddress : '-'}</td>
                    <td className="px-4 py-4">
                      {hasParent && (
                        <button
                          className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                          onClick={() => handleResetPassword(student.parent!.id)}
                        >
                          Reset
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {hasParent && (
                        <button
                          className="p-1 hover:bg-gray-100 rounded"
                          onClick={() => handleReInvite(student.parent!.id)}
                          title="Re Invite"
                        >
                          <Send className="w-5 h-5 text-purple-600" />
                        </button>
                      )}
                    </td>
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
              }))}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {
            loader ? (

                <tr>
                  <td colSpan={7} className="py-8 text-center">
                    <Loader />
                  </td>
                </tr>
            ) :
          
          students?.map((student, index) => {
            const hasParent = !!student.parent;
            const parentAddress = student.parent?.address ?? '';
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
                        <div className="text-gray-900 text-sm">{student.parent!.name}</div>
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
                        <span className="ml-1 text-gray-900 block">{student.parent?.email ?? '-'}</span>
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
                          <button
                            className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                            onClick={() => handleResetPassword(student.parent!.id)}
                          >
                            Reset
                          </button>
                          <button
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            onClick={() => handleReInvite(student.parent!.id)}
                            title="Re Invite"
                          >
                            <Send className="w-5 h-5 text-purple-600" />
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

        {/* {students?.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            No students found.
          </div>
        )} */}

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-gray-200 bg-white rounded-b-lg">
          <div className="flex items-center justify-between">
            <div className="flex flex-1 md:hidden">
              <span className="text-sm text-gray-700">
                Showing{' '}
                <span className="font-medium">{((currentPage - 1) * limit) + 1}</span>{' '}
                to{' '}
                <span className="font-medium">{Math.min((currentPage - 1) * limit + students.length, totalItems)}</span>{' '}
                of{' '}
                <span className="font-medium">{totalItems}</span>{' '}
                results
              </span>
            </div>

            <div className="hidden md:flex flex-1 justify-between items-center">
              <span className="text-sm text-gray-700">
                Showing{' '}
                <span className="font-medium">{((currentPage - 1) * limit) + 1}</span>{' '}
                to{' '}
                <span className="font-medium">{Math.min((currentPage - 1) * limit + students.length, totalItems)}</span>{' '}
                of{' '}
                <span className="font-medium">{totalItems}</span>{' '}
                results
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => { if (currentPage > 1) fetchStudents(currentPage - 1, searchTerm); }}
                  disabled={currentPage === 1}
                  className="px-3 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {/* Numbered pages - sliding window (max 3) */}
                <div className="hidden sm:flex items-center space-x-1">
                  {(() => {
                    const pages: number[] = [];
                    const maxButtons = 3;
                    let start = Math.max(1, currentPage - Math.floor(maxButtons / 2));
                    let end = start + maxButtons - 1;
                    if (end > totalPages) {
                      end = totalPages;
                      start = Math.max(1, end - maxButtons + 1);
                    }
                    for (let p = start; p <= end; p++) pages.push(p);
                    return pages.map((p) => (
                      <button
                        key={p}
                        onClick={() => { if (p !== currentPage) fetchStudents(p, searchTerm); }}
                        className={`px-3 py-1 text-sm font-medium border rounded-md ${p === currentPage ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'} hover:bg-gray-50`}
                      >
                        {p}
                      </button>
                    ));
                  })()}
                </div>

                <button
                  onClick={() => { if (currentPage < totalPages) fetchStudents(currentPage + 1, searchTerm); }}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}