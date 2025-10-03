'use client';

import { useState } from 'react';
import { Search, Trash2, Edit, Plus } from 'lucide-react';
import StudentModal from './AddModal';
import { ToastContainer, toast } from 'react-toastify'; // Added Toastify imports
import 'react-toastify/dist/ReactToastify.css'; // Added default styles for Toastify

interface Student {
  id: string;
  customer: {
    name: string;
    email: string;
    initials: string;
    color: string;
  };
  grade: string;
  address: string;
  contact: string;
  status: 'Complete' | 'Pending';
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

export default function StudentList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState<Student[]>([
    {
      id: '1',
      customer: {
        name: 'John Doe',
        email: 'johndeo@gmail.com',
        initials: 'JD',
        color: 'bg-blue-100 text-blue-600'
      },
      grade: '6',
      address: 'Kanpur',
      contact: '9856741256',
      status: 'Complete'
    },
    {
      id: '2',
      customer: {
        name: 'Kierra Franci',
        email: 'kierra@gmail.com',
        initials: 'KF',
        color: 'bg-pink-100 text-pink-600'
      },
      grade: '8',
      address: 'Guna',
      contact: '9856741256',
      status: 'Complete'
    },
    {
      id: '3',
      customer: {
        name: 'Emerson Workman',
        email: 'emerson@gmail.com',
        initials: 'EW',
        color: 'bg-cyan-100 text-cyan-600'
      },
      grade: '5',
      address: 'Noida',
      contact: '9856741256',
      status: 'Pending'
    },
    {
      id: '4',
      customer: {
        name: 'Chance Philips',
        email: 'chance@gmail.com',
        initials: 'CP',
        color: 'bg-orange-100 text-orange-600'
      },
      grade: '9',
      address: 'Delhi',
      contact: '9856741256',
      status: 'Complete'
    },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);

  // Add or Update student
  const handleSubmit = (data: {
    id?: string;
    name: string;
    grade: string;
    address: string;
    email: string;
    contact: string;
  }) => {
    if (data.id) {
      // Update
      setStudents(students =>
        students.map(s =>
          s.id === data.id
            ? {
                ...s,
                customer: {
                  name: data.name,
                  email: data.email,
                  initials: getInitials(data.name),
                  color: s.customer.color,
                },
                grade: data.grade,
                address: data.address,
                contact: data.contact,
              }
            : s
        )
      );
      toast.success("Student updated successfully!"); // Added toast for update
    } else {
      // Add
      const newId = (students.length + 1).toString();
      setStudents([
        ...students,
        {
          id: newId,
          customer: {
            name: data.name,
            email: data.email,
            initials: getInitials(data.name),
            color: getColor(students.length),
          },
          grade: data.grade,
          address: data.address,
          contact: data.contact,
          status: 'Pending',
        },
      ]);
      toast.success("Student added successfully!"); // Added toast for add
    }
    setEditStudent(null);
    setShowModal(false);
  };

  // Delete student
  const handleDelete = (id: string) => {
    setStudents(students => students.filter(s => s.id !== id));
    toast.error("Student deleted successfully!"); // Added toast for delete (red)
  };

  // Filter students
  const filteredStudents = students.filter(s =>
    s.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.grade.includes(searchTerm) ||
    s.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.contact.includes(searchTerm)
  );

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50 ">
      {(showModal || editStudent) && (
        <StudentModal
          onClose={() => {
            setShowModal(false);
            setEditStudent(null);
          }}
          onSubmit={handleSubmit}
          initialData={
            editStudent
              ? {
                  id: editStudent.id,
                  name: editStudent.customer.name,
                  grade: editStudent.grade,
                  address: editStudent.address,
                  email: editStudent.customer.email,
                  contact: editStudent.contact,
                }
              : undefined
          }
        />
      )}
      <ToastContainer position="top-right" autoClose={3000} /> {/* Added ToastContainer */}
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
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-blue-500  transition-colors"
                onClick={() => setShowModal(true)}
              >
                <Plus className="w-5 h-5 text-white"/>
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
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Address</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Contact</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.map((student) => (
                <tr key={student?.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${student.customer.color} flex items-center justify-center font-medium text-sm`}>
                        {student.customer.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{student.customer.name}</div>
                        <div className="text-sm text-gray-500">{student.customer.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{student.grade}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{student.address}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{student.contact}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      student.status === 'Complete' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="flex px-4 py-4">
                    <Edit
                      className="w-5 h-5 text-green-600 me-2 hover:cursor-pointer"
                      onClick={() => setEditStudent(student)}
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
          {filteredStudents.map((student) => (
            <div key={student.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full ${student.customer.color} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                      {student.customer.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{student.customer.name}</div>
                      <div className="text-sm text-gray-500 truncate">{student.customer.email}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Grade</span>
                      <span className="ml-1 text-gray-900">{student.grade}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Address</span>
                      <span className="ml-1 text-gray-900">{student.address}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Contact</span>
                      <span className="ml-1 text-gray-900">{student.contact}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      student.status === 'Complete' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {student.status}
                    </span>
                    <button
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      onClick={() => handleDelete(student.id)}
                    >
                      <Trash2 className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                  <button
                    className="mt-2 px-3 py-1 bg-green-500 text-white rounded"
                    onClick={() => setEditStudent(student)}
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}