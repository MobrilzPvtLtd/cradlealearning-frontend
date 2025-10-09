'use client';

import { useState, useEffect } from 'react';
import { Search, Trash2, Edit, Plus } from 'lucide-react';
import StudentModal from './AddModal';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import api from '@/utils/axiosApi';

interface Student {
  id: number;
  name: string;
  class?: { id: number; name: string };
  status: 'ACTIVE' | 'INACTIVE';
  address?: string | null;
  dateOfBirth?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  createdAt: string;
  updatedAt: string;
}

interface Class {
  id: number;
  name: string;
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

function getStatusColor(status: 'ACTIVE' | 'INACTIVE') {
  return status === 'ACTIVE' 
    ? 'bg-green-100 text-green-700' 
    : 'bg-red-100 text-red-700';
}

export default function StudentList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);

  // Fetch students and classes
  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentsRes, classesRes] = await Promise.all([
        api.get('/students'),
        api.get('/classes')
      ]);
      setStudents(studentsRes.data.data || studentsRes.data || []);
      setClasses(classesRes.data);
    } catch {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Add or Update student
  const handleSubmit = async (data: {
    id?: number;
    name: string;
    classId: number;
    status?: 'ACTIVE' | 'INACTIVE';
    address?: string | null;
    dateOfBirth?: string | null;
    gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  }) => {
    try {
      const requestBody = { 
        name: data.name, 
        classId: data.classId,
        status: data.status,
        address: data.address,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender
      };

      if (data.id) {
        // Update
        await api.put(`/students/${data.id}`, requestBody);
        toast.success("Student updated successfully!");
      } else {
        // Add
        await api.post('/students', requestBody);
        toast.success("Student added successfully!");
      }
      fetchData(); // Refresh list
    } catch {
      toast.error("Failed to save student");
    }
    setEditStudent(null);
    setShowModal(false);
  };

  // Delete student
  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      toast.success("Student deleted successfully!");
      fetchData(); // Refresh list
    } catch {
      toast.error("Failed to delete student");
    }
  };

  // Filter students
  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.class?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="w-full p-4 md:p-6 bg-gray-50 flex justify-center items-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }



  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {(showModal || editStudent) && (
        <StudentModal
          onClose={() => {
            setShowModal(false);
            setEditStudent(null);
          }}
          onSubmit={handleSubmit}
          initialData={
            editStudent && editStudent.class
              ? {
                  id: editStudent.id,
                  name: editStudent.name,
                  classId: editStudent.class.id,
                  status: editStudent.status,
                  address: editStudent.address,
                  dateOfBirth: editStudent.dateOfBirth,
                  gender: editStudent.gender,
                }
              : undefined
          }
          classes={classes}
        />
      )}
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Students</h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name or class..."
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
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Grade</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Gender</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">DOB</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Address</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.map((student, index) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${getColor(index)} flex items-center justify-center font-medium text-sm`}>
                        {getInitials(student.name)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{student?.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{student?.class?.name || '-'}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(student.status)}`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{student.gender || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-900 max-w-xs truncate">{student.address || '-'}</td>
                  <td className="flex px-4 py-4 gap-2">
                    <Edit
                      className="w-5 h-5 text-green-600 hover:cursor-pointer"
                      onClick={() => {
                        if (student.class) {
                          setEditStudent(student);
                        } else {
                          toast.error('Cannot edit: Missing class information');
                        }
                      }}
                    />
                    <Trash2
                      className="w-5 h-5 text-red-600 hover:cursor-pointer"
                      onClick={() => handleDelete(student.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredStudents.map((student, index) => (
            <div key={student.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full ${getColor(index)} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                      {getInitials(student.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{student.name}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Grade</span>
                      <span className="ml-1 text-gray-900">{student?.class?.name || '-'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Status</span>
                      <span className={`ml-1 inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
                        {student.status}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Gender</span>
                      <span className="ml-1 text-gray-900">{student.gender || '-'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">DOB</span>
                      <span className="ml-1 text-gray-900">{student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : '-'}</span>
                    </div>
                  </div>
                  <div className="mb-3">
                    <span className="text-gray-500 block">Address</span>
                    <span className="text-gray-900 text-sm truncate">{student.address || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      onClick={() => handleDelete(student.id)}
                    >
                      <Trash2 className="w-5 h-5 text-gray-600" />
                    </button>
                    <button
                      className="px-3 py-1 bg-green-500 text-white rounded text-sm"
                      onClick={() => {
                        if (student.class) {
                          setEditStudent(student);
                        } else {
                          toast.error('Cannot edit: Missing class information');
                        }
                      }}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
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