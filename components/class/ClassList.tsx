'use client';

import { useState } from 'react';
import { Search, Trash2, Edit, Plus } from 'lucide-react';
import ClassModal from './ClassModal';
import { ToastContainer, toast } from 'react-toastify'; // Added Toastify imports
import 'react-toastify/dist/ReactToastify.css'; // Added default styles for Toastify

interface Class {
  id: string;
  name: string;
  teacher: string;
  schedule: string;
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

export default function ClassList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [classes, setClasses] = useState<Class[]>([
    {
      id: '1',
      name: 'Mathematics',
      teacher: 'Dr. Smith',
      schedule: 'Mon-Wed 10:00 AM',
      status: 'Active'
    },
    {
      id: '2',
      name: 'Science',
      teacher: 'Prof. Jones',
      schedule: 'Tue-Thu 1:00 PM',
      status: 'Active'
    },
    {
      id: '3',
      name: 'History',
      teacher: 'Ms. Brown',
      schedule: 'Mon-Fri 2:00 PM',
      status: 'Inactive'
    },
    {
      id: '4',
      name: 'English',
      teacher: 'Mr. Wilson',
      schedule: 'Wed-Fri 11:00 AM',
      status: 'Active'
    },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [editClass, setEditClass] = useState<Class | null>(null);

  // Add or Update class
  const handleSubmit = (data: {
    id?: string;
    name: string;
    teacher: string;
    schedule: string;
    status: string;
  }) => {
    if (data.id) {
      // Update
      setClasses(classes =>
        classes.map(c =>
          c.id === data.id
            ? { ...c, name: data.name, teacher: data.teacher, schedule: data.schedule, status: data.status as 'Active' | 'Inactive' }
            : c
        )
      );
      toast.success("Class updated successfully!"); // Added toast for update
    } else {
      // Add
      const newId = (classes.length + 1).toString();
      setClasses([
        ...classes,
        {
          id: newId,
          name: data.name,
          teacher: data.teacher,
          schedule: data.schedule,
          status: data.status as 'Active' | 'Inactive',
        },
      ]);
      toast.success("Class added successfully!"); // Added toast for add
    }
    setEditClass(null);
    setShowModal(false);
  };

  // Delete class
  const handleDelete = (id: string) => {
    setClasses(classes => classes.filter(c => c.id !== id));
    toast.error("Class deleted successfully!"); // Added toast for delete (red)
  };

  // Filter classes
  const filteredClasses = classes.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.teacher.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.schedule.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                  teacher: editClass.teacher,
                  schedule: editClass.schedule,
                  status: editClass.status,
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
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Teacher</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Schedule</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredClasses.map((cls) => (
                <tr key={cls.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${getColor(parseInt(cls.id))} flex items-center justify-center font-medium text-sm`}>
                        {getInitials(cls.name)}
                      </div>
                      <div className="text-sm font-medium text-gray-900">{cls.name}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{cls.teacher}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{cls.schedule}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      cls.status === 'Active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {cls.status}
                    </span>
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

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredClasses.map((cls) => (
            <div key={cls.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full ${getColor(parseInt(cls.id))} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                      {getInitials(cls.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{cls.name}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Teacher</span>
                      <span className="ml-1 text-gray-900">{cls.teacher}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Schedule</span>
                      <span className="ml-1 text-gray-900">{cls.schedule}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      cls.status === 'Active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {cls.status}
                    </span>
                    <button
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      onClick={() => handleDelete(cls.id)}
                    >
                      <Trash2 className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                  <button
                    className="mt-2 px-3 py-1 bg-green-500 text-white rounded"
                    onClick={() => setEditClass(cls)}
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