'use client';

import React, { useState, useEffect, useCallback } from 'react';
import ConfirmationModel from '@/components/ui/model/ConfirmationModel';
import { Search, Trash2, Edit, Plus } from 'lucide-react';
import ClassModal from './ClassModal';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; 
import api from '@/utils/axiosApi';
import Loader from '../common/Loader';

interface Class {
  id: number;
  name: string;
  details?: string | null; // ✅ Added
  studentCount?: number;
  createdAt: string;
  updatedAt: string;
}

interface Meta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface ClassParams {
  page: number;
  limit: number;
  search?: string;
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

export default function ClassList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [classes, setClasses] = useState<Class[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, pages: 1 });
  const [itemsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
    const [loader , setLoader] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editClass, setEditClass] = useState<Class | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Fetch classes
  const fetchClasses = useCallback(async (page = 1, search = '') => {
    try {
      setLoading(true);
      const params: ClassParams = { page, limit: itemsPerPage };
      if (search) params.search = search;
      const response = await api.get('/classes', { params });
      // support both { data: [...] , meta: {...} } and plain array
      setLoader(false);
      const data = response.data.data || response.data || [];
      const metaRes = response.data.meta || { total: data.length, page, limit: itemsPerPage, pages: 1 };
      setClasses(data);
      setMeta(metaRes);
    } catch {
      toast.error('Failed to fetch classes');
    } finally {
      setLoading(false);
      setLoader(false);
    }
  }, [itemsPerPage]);

  // Debounce search input
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchTerm), 350);
    return () => clearTimeout(id);
  }, [searchTerm]);

  // Fetch classes when debounced search changes
  useEffect(() => {
    fetchClasses(1, debouncedSearch);
  }, [debouncedSearch, fetchClasses]);

  // Add or Update class
  const handleSubmit = async (data: {
    id?: number;
    name: string;
    details?: string | null;
  }) => {
    try {
      if (data.id) {
        // Update
        await api.put(`/classes/${data.id}`, { name: data.name, details: data.details });
        toast.success("Class updated successfully!");
      } else {
        // Add
        await api.post('/classes', { name: data.name, details: data.details });
        toast.success("Class added successfully!");
      }
      fetchClasses(1, debouncedSearch); // Refresh list
    } catch {
      toast.error("Failed to save class");
    }
    setEditClass(null);
    setShowModal(false);
  };

  // Delete class
  const handleDelete = async (id: number) => {
    // kept for backwards compatibility; opens confirm by default
    setSelectedId(id);
    setConfirmOpen(true);
  };

  const performDelete = async () => {
    if (selectedId == null) return;
    try {
      await api.delete(`/classes/${selectedId}`);
      toast.success("Class deleted successfully!");
      // refresh current page
      fetchClasses(meta.page, debouncedSearch);
    } catch {
      toast.error("Failed to delete class");
    } finally {
      setConfirmOpen(false);
      setSelectedId(null);
    }
  };

  // if (loading) {
  //   return (
  //     <div className="w-full p-4 md:p-6 bg-gray-50 flex justify-center items-center">
  //       <div className="text-lg">Loading...</div>
  //     </div>
  //   );
  // }

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {(showModal || editClass) && (
        <ClassModal
          onClose={() => {
            setShowModal(false);
            setEditClass(null);
          }}
          onSubmit={handleSubmit}
          initialData={
            editClass
              ? {
                  id: editClass.id,
                  name: editClass.name,
                  details: editClass.details || '',
                }
              : undefined
          }
        />
      )}
    
  <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Classes</h1>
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
              <button
                className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-blue-500 transition-colors"
                onClick={() => setShowModal(true)}
              >
                <Plus className="w-5 h-5 text-white" />
                <span className="text-white font-medium">Add</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Class Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Details</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Created At</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Updated At</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loader ? (
                 <tr>
                  <td colSpan={7} className="py-8 text-center">
                    <Loader />
                  </td>
                </tr>
              ) : 
              classes.map((cls, index) => (
                <tr key={cls.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${getColor(index)} flex items-center justify-center font-medium text-sm`}>
                        {getInitials(cls.name)}
                      </div>
                      <div className="text-sm font-medium text-gray-900">{cls.name}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">{cls.details || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {new Date(cls.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {new Date(cls.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="flex px-4 py-4">
                    <Edit
                      className="w-5 h-5 text-green-600 me-2 hover:cursor-pointer"
                      onClick={() => setEditClass(cls)}
                    />
                    <Trash2
                      className="w-5 h-5 text-red-600 hover:cursor-pointer"
                      onClick={() => handleDelete(cls.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Confirmation modal for delete */}
        {(() => {
          const selectedClass = classes.find((c) => c.id === selectedId) || null;
          const disabled = !!selectedClass && (selectedClass.studentCount ?? 0) > 0;
          return (
            <ConfirmationModel
              isOpen={confirmOpen}
              onClose={() => {
                setConfirmOpen(false);
                setSelectedId(null);
              }}
              onConfirm={performDelete}
              title="Delete class"
              message="Are you sure you want to delete this class?"
              description="This action cannot be undone."
              confirmLabel="Delete"
              cancelLabel="Cancel"
              variant="danger"
              confirmDisabled={disabled}
              disabledMessage={disabled ? `Cannot delete class with ${selectedClass?.studentCount} student(s)` : undefined}
            />
          );
        })()}

        {/* Mobile View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {
            loader ? (
               <tr>
                  <td colSpan={7} className="py-8 text-center">
                    <Loader />
                  </td>
                </tr>
            ):
          
          classes.map((cls, index) => (
            <div key={cls.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full ${getColor(index)} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                      {getInitials(cls.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{cls.name}</div>
                      {cls.details && (
                        <div className="text-xs text-gray-600 truncate mt-1">{cls.details}</div>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Created</span>
                      <span className="ml-1 text-gray-900 block">{new Date(cls.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Updated</span>
                      <span className="ml-1 text-gray-900 block">{new Date(cls.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      onClick={() => handleDelete(cls.id)}
                    >
                      <Trash2 className="w-5 h-5 text-gray-600" />
                    </button>
                    <button
                      className="px-3 py-1 bg-green-500 text-white rounded"
                      onClick={() => setEditClass(cls)}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* {classes.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            No classes found.
          </div>
        )} */}
        {/* Pagination */}
        {meta.pages > 1 && (
          <div className="px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{(meta.page - 1) * meta.limit + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(meta.page * meta.limit, meta.total)}</span> of{' '}
                  <span className="font-medium">{meta.total}</span> results
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => fetchClasses(Math.max(1, meta.page - 1), debouncedSearch)}
                  disabled={meta.page === 1}
                  className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <div className="hidden sm:flex items-center space-x-1">
                  {(() => {
                    const pages: number[] = [];
                    const maxButtons = 3;
                    let start = Math.max(1, meta.page - Math.floor(maxButtons / 2));
                    let end = start + maxButtons - 1;
                    if (end > meta.pages) {
                      end = meta.pages;
                      start = Math.max(1, end - maxButtons + 1);
                    }
                    for (let p = start; p <= end; p++) pages.push(p);
                    return pages.map((p) => (
                      <button
                        key={p}
                        onClick={() => fetchClasses(p, debouncedSearch)}
                        className={`px-3 py-1 text-sm font-medium border rounded-md ${p === meta.page ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'} hover:bg-gray-50`}
                      >
                        {p}
                      </button>
                    ));
                  })()}
                </div>
                <button
                  onClick={() => fetchClasses(Math.min(meta.pages, meta.page + 1), debouncedSearch)}
                  disabled={meta.page === meta.pages}
                  className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}