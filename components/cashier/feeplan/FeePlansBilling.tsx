'use client';

import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, FileText } from 'lucide-react';
import FeePlanModal from './FeePlanModal';
import AssignmentModal from './AssignmentModal';
import InvoiceOverrideModal from './InvoiceOverrideModal';


interface FeePlan {
  id: string;
  name: string;
  category: 'Tuition' | 'Activity' | 'Transport' | 'Other';
  amount: number;
  frequency: 'Monthly' | 'Quarterly' | 'Annually';
}

interface Student {
  id: string;
  name: string;
  email: string;
  class: string;
  initials: string;
  color: string;
}

interface Assignment {
  id: string;
  studentId?: string; // For individual assignments
  class?: string; // For class assignments
  feePlanId: string;
  startDate: string; // ISO date
  endDate: string; // ISO date
  customInvoice?: {
    amount: number;
    notes: string;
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

export default function FeePlansBilling() {
  const [activeTab, setActiveTab] = useState<'plans' | 'assignments'>('plans');
  const [searchTerm, setSearchTerm] = useState('');
  const [feePlans, setFeePlans] = useState<FeePlan[]>([
    { id: '1', name: 'Standard Tuition', category: 'Tuition', amount: 5000, frequency: 'Monthly' },
    { id: '2', name: 'Sports Activity', category: 'Activity', amount: 2000, frequency: 'Quarterly' },
    { id: '3', name: 'School Bus', category: 'Transport', amount: 3000, frequency: 'Monthly' },
    { id: '4', name: 'Library Fee', category: 'Other', amount: 1000, frequency: 'Annually' },
  ]);
  const [students] = useState<Student[]>([
    { id: 's1', name: 'Alice Johnson', email: 'alice@school.com', class: 'Grade 5', initials: 'AJ', color: 'bg-blue-100 text-blue-600' },
    { id: 's2', name: 'Bob Martinez', email: 'bob@school.com', class: 'Grade 6', initials: 'BM', color: 'bg-pink-100 text-pink-600' },
    { id: 's3', name: 'Carol Lee', email: 'carol@school.com', class: 'Grade 5', initials: 'CL', color: 'bg-cyan-100 text-cyan-600' },
    { id: 's4', name: 'David Wilson', email: 'david@school.com', class: 'Grade 6', initials: 'DW', color: 'bg-orange-100 text-orange-600' },
  ]);
  const [assignments, setAssignments] = useState<Assignment[]>([
    { id: 'a1', studentId: 's1', feePlanId: '1', startDate: '2025-10-01', endDate: '2026-09-30' },
    { id: 'a2', class: 'Grade 6', feePlanId: '2', startDate: '2025-10-01', endDate: '2025-12-31' },
    { id: 'a3', studentId: 's3', feePlanId: '3', startDate: '2025-10-01', endDate: '2026-09-30', customInvoice: { amount: 2500, notes: 'Discounted for financial aid' } },
  ]);
  const [showFeePlanModal, setShowFeePlanModal] = useState(false);
  const [editFeePlan, setEditFeePlan] = useState<FeePlan | null>(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  // Handle fee plan submission
  const handleFeePlanSubmit = (data: {
  id?: string;
  name: string;
  category: 'Tuition' | 'Activity' | 'Transport' | 'Other';
  amount: number;
  frequency: 'Monthly' | 'Quarterly' | 'Annually';
}) => {
    if (data.id) {
      setFeePlans(plans =>
        plans.map(p => (p.id === data.id ? { ...p, ...data } : p))
      );
    } else {
      setFeePlans([...feePlans, { ...data, id: (feePlans.length + 1).toString() }]);
    }
    setEditFeePlan(null);
    setShowFeePlanModal(false);
  };

  // Delete fee plan
  const handleDeleteFeePlan = (id: string) => {
    setFeePlans(plans => plans.filter(p => p.id !== id));
  };

  // Handle assignment submission
  const handleAssignmentSubmit = (data: {
    studentId?: string;
    class?: string;
    feePlanId: string;
    startDate: string;
    endDate: string;
  }) => {
    setAssignments([...assignments, { ...data, id: (assignments.length + 1).toString() }]);
    setShowAssignmentModal(false);
  };

  // Handle invoice override
  const handleInvoiceOverride = (assignmentId: string, customInvoice: { amount: number; notes: string }) => {
    setAssignments(assignments =>
      assignments.map(a =>
        a.id === assignmentId ? { ...a, customInvoice } : a
      )
    );
    setSelectedAssignment(null);
    setShowInvoiceModal(false);
  };

  // Filter fee plans
  const filteredFeePlans = feePlans.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.amount.toString().includes(searchTerm) ||
    p.frequency.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter assignments
  const filteredAssignments = assignments.filter(a => {
    const feePlan = feePlans.find(p => p.id === a.feePlanId);
    const student = a.studentId ? students.find(s => s.id === a.studentId) : null;
    return (
      (feePlan && feePlan.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (student && student.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (student && student.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (a.class && a.class.toLowerCase().includes(searchTerm.toLowerCase())) ||
      a.startDate.includes(searchTerm) ||
      a.endDate.includes(searchTerm)
    );
  });

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {(showFeePlanModal || editFeePlan) && (
        <FeePlanModal
          onClose={() => {
            setShowFeePlanModal(false);
            setEditFeePlan(null);
          }}
          onSubmit={handleFeePlanSubmit}
          initialData={editFeePlan?? undefined}
        />
      )}
      {showAssignmentModal && (
        <AssignmentModal
          onClose={() => setShowAssignmentModal(false)}
          onSubmit={handleAssignmentSubmit}
          feePlans={feePlans}
          students={students}
          classes={[...new Set(students.map(s => s.class))]}
        />
      )}
      {showInvoiceModal && selectedAssignment && (
        <InvoiceOverrideModal
          onClose={() => {
            setShowInvoiceModal(false);
            setSelectedAssignment(null);
          }}
          onSubmit={(data) => handleInvoiceOverride(selectedAssignment.id, data)}
          initialData={selectedAssignment.customInvoice}
        />
      )}
      <div className="bg-white rounded-lg shadow-sm">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              className={`px-4 py-2 text-sm font-medium border-b-2 ${activeTab === 'plans' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
              onClick={() => setActiveTab('plans')}
            >
              Fee Plans
            </button>
            {/* <button
              className={`px-4 py-2 text-sm font-medium border-b-2 ${activeTab === 'assignments' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
              onClick={() => setActiveTab('assignments')}
            >
              Assignments
            </button> */}
          </nav>
        </div>

        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">{activeTab === 'plans' ? 'Fee Plans' : 'Assignments'}</h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab === 'plans' ? 'fee plans' : 'assignments'}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              {activeTab === 'plans' && (
                <button
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                  onClick={() => setShowFeePlanModal(true)}
                >
                  <Plus className="w-5 h-5" />
                  Add Fee Plan
                </button>
              )}
              {activeTab === 'assignments' && (
                <button
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                  onClick={() => setShowAssignmentModal(true)}
                >
                  <Plus className="w-5 h-5" />
                  Assign Fee Plan
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Fee Plans Table */}
        {activeTab === 'plans' && (
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Category</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Amount</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Frequency</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredFeePlans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 text-sm text-gray-900">{plan.name}</td>
                    <td className="px-4 py-4 text-sm text-gray-900">{plan.category}</td>
                    <td className="px-4 py-4 text-sm text-gray-900">₹{plan.amount.toLocaleString()}</td>
                    <td className="px-4 py-4 text-sm text-gray-900">{plan.frequency}</td>
                    <td className="px-4 py-4 flex gap-2">
                      <Edit
                        className="w-5 h-5 text-green-600 hover:cursor-pointer hover:text-green-700"
                        onClick={() => {
                          setEditFeePlan(plan);
                          setShowFeePlanModal(true);
                        }}
                      />
                      <Trash2
                        className="w-5 h-5 text-red-600 hover:cursor-pointer hover:text-red-700"
                        onClick={() => handleDeleteFeePlan(plan.id)}
                      />
                    </td>
                  </tr>
                ))}
                {filteredFeePlans.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No fee plans found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Fee Plans Mobile View */}
        {activeTab === 'plans' && (
          <div className="lg:hidden divide-y divide-gray-200">
            {filteredFeePlans.map((plan) => (
              <div key={plan.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 mb-2">{plan.name}</div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Category</span>
                      <span className="ml-1 text-gray-900 block">{plan.category}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Amount</span>
                      <span className="ml-1 text-gray-900 block">₹{plan.amount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Frequency</span>
                      <span className="ml-1 text-gray-900 block">{plan.frequency}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                      onClick={() => {
                        setEditFeePlan(plan);
                        setShowFeePlanModal(true);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                      onClick={() => handleDeleteFeePlan(plan.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {filteredFeePlans.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                No fee plans found.
              </div>
            )}
          </div>
        )}

        {/* Assignments Table */}
        {activeTab === 'assignments' && (
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Assigned To</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Fee Plan</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Start Date</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">End Date</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Invoice</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredAssignments.map((assignment) => {
                  const feePlan = feePlans.find(p => p.id === assignment.feePlanId);
                  const student = assignment.studentId ? students.find(s => s.id === assignment.studentId) : null;
                  return (
                    <tr key={assignment.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4">
                        {student ? (
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full ${student.color} flex items-center justify-center font-medium text-sm`}>
                              {student.initials}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{student.name}</div>
                              <div className="text-sm text-gray-500">{student.email}</div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-900">{assignment.class}</div>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">{feePlan?.name || 'Unknown'}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">{new Date(assignment.startDate).toLocaleDateString()}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">{new Date(assignment.endDate).toLocaleDateString()}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {assignment.customInvoice ? (
                          <span className="text-orange-600">Custom: ₹{assignment.customInvoice.amount.toLocaleString()}</span>
                        ) : (
                          feePlan ? `₹${feePlan.amount.toLocaleString()}` : 'N/A'
                        )}
                      </td>
                      <td className="px-4 py-4 flex gap-2">
                        <FileText
                          className="w-5 h-5 text-blue-600 hover:cursor-pointer hover:text-blue-700"
                          onClick={() => {
                            setSelectedAssignment(assignment);
                            setShowInvoiceModal(true);
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
                {filteredAssignments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No assignments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Assignments Mobile View */}
        {activeTab === 'assignments' && (
          <div className="lg:hidden divide-y divide-gray-200">
            {filteredAssignments.map((assignment) => {
              const feePlan = feePlans.find(p => p.id === assignment.feePlanId);
              const student = assignment.studentId ? students.find(s => s.id === assignment.studentId) : null;
              return (
                <div key={assignment.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    {student ? (
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-full ${student.color} flex items-center justify-center font-medium text-sm flex-shrink-0`}>
                          {student.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-900 truncate">{student.name}</div>
                          <div className="text-sm text-gray-500 truncate">{student.email}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-sm font-medium text-gray-900 mb-2">{assignment.class}</div>
                    )}
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Fee Plan</span>
                        <span className="ml-1 text-gray-900 block truncate">{feePlan?.name || 'Unknown'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Invoice</span>
                        <span className="ml-1 text-gray-900 block truncate">
                          {assignment.customInvoice ? (
                            <span className="text-orange-600">Custom: ₹{assignment.customInvoice.amount.toLocaleString()}</span>
                          ) : (
                            feePlan ? `₹${feePlan.amount.toLocaleString()}` : 'N/A'
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Start</span>
                        <span className="ml-1 text-gray-900 block truncate">{new Date(assignment.startDate).toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">End</span>
                        <span className="ml-1 text-gray-900 block truncate">{new Date(assignment.endDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button
                      className="w-full px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                      onClick={() => {
                        setSelectedAssignment(assignment);
                        setShowInvoiceModal(true);
                      }}
                    >
                      Customize Invoice
                    </button>
                  </div>
                </div>
              );
            })}
            {filteredAssignments.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                No assignments found.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}