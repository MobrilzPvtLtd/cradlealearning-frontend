"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import api from "@/utils/axiosApi";
import Loader from "../common/Loader";
import { Edit, Trash2 } from "lucide-react";
import ConfirmationModel from '@/components/ui/model/ConfirmationModel';
import { toast } from "react-toastify";

interface Student {
  id: number;
  name: string;
  classId?: number;
  parentId?: number;
  status: "ACTIVE" | "INACTIVE";
  address?: string | null;
  dateOfBirth?: string | null;
  gender?: "MALE" | "FEMALE" | "OTHER" | null;
  createdAt: string;
  updatedAt: string;
  class?: { id: number; name: string } | null;
  parent?: {
    id: number;
    name: string;
    email: string;
    address: string;
    role: string;
    contactNumber: string;
  } | null;
  feePlans?: Array<{
    id: number;
    feePlanId: number;
    studentId: number;
    createdAt: string;
    updatedAt: string;
    feePlan: {
      id: number;
      name: string;
      category: string;
      amount: number;
      frequency: string;
      status: string;
    };
  }>;
  invoices?: Array<{
    id: number;
    feePlanId: number;
    amount: number;
    status: string;
    startDate: string;
    endDate: string;
    dueDate: string;
    createdAt: string;
    feePlan: {
      id: number;
      name: string;
      category: string;
      amount: number;
    };
  }>;
}

interface FeePlanAssignment {
  id: number;
  feePlanId: number;
  studentId: number;
  createdAt: string;
  updatedAt: string;
  feePlan: {
    id: number;
    name: string;
    category: string;
    amount: number;
    frequency: string;
    status: string;
  };
}

interface Invoice {
  id: number;
  feePlanId: number | null;
  amount: number;
  status: string;
  startDate: string;
  endDate: string;
  dueDate: string;
  createdAt: string;
  category?: string;
  feePlan?: {
    id: number;
    name: string;
    category: string;
    amount: number;
  } | null;
}

export default function StudentProfile() {
  const router = useRouter();
  const pathname = usePathname();
  const id = pathname.split('/').pop() || '';
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState<Student | null>(null);
  const [feePlans, setFeePlans] = useState<FeePlanAssignment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch student data
        const studentRes = await api.get(`/students/${id}`);
        if (!mounted) return;
        setStudent(studentRes.data?.data || studentRes.data || null);
        
        // Fetch fee plans for this student
        const feePlansRes = await api.get(`/fee-plans/student/${id}`);
        if (!mounted) return;
        setFeePlans(feePlansRes.data?.data || feePlansRes.data || []);
        
        // Fetch invoices for this student
        const invoicesRes = await api.get(`/invoices/student/${id}`);
        if (!mounted) return;
        setInvoices(invoicesRes.data?.data || invoicesRes.data || []);
        
      } catch (err) {
        toast.error("Failed to load student data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleDelete = async () => {
    if (!student) return;
    try {
      await api.delete(`/students/${student.id}`);
      toast.success("Student deleted");
      router.push("/student");
    } catch {
      toast.error("Failed to delete student");
    }
  };

  if (loading) return <div className="p-6 bg-white rounded"><Loader /></div>;

  if (!student)
    return (
      <div className="p-6 bg-white rounded">
        <div className="text-gray-700">Student not found.</div>
      </div>
    );

  return (
    <div className="p-6 bg-white rounded shadow">
      <div className="flex items-start justify-between">
        <div >
          <h2 className="text-2xl font-semibold">{student.name}</h2> 
        </div> 
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <div>
          <h3 className="text-sm text-gray-500">Class</h3>
          <p className="text-gray-900">{student.class?.name || '-'}</p>
        </div>
        <div>
          <h3 className="text-sm text-gray-500">Status</h3>
          <p className="text-gray-900">{student.status}</p>
        </div>
        <div>
          <h3 className="text-sm text-gray-500">Gender</h3>
          <p className="text-gray-900">{student.gender || '-'}</p>
        </div>
        <div>
          <h3 className="text-sm text-gray-500">Date of birth</h3>
          <p className="text-gray-900">{student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : '-'}</p>
        </div>
        <div className="md:col-span-2">
          <h3 className="text-sm text-gray-500">Address</h3>
          <p className="text-gray-900">{student.address || '-'}</p>
        </div>
      </div>

      {/* Parent Information */}
      {student.parent && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">Parent Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm text-gray-500">Name</h4>
              <p className="text-gray-900">{student.parent.name}</p>
            </div>
            <div>
              <h4 className="text-sm text-gray-500">Email</h4>
              <p className="text-gray-900">{student.parent.email}</p>
            </div>
            <div>
              <h4 className="text-sm text-gray-500">Contact Number</h4>
              <p className="text-gray-900">{student.parent.contactNumber}</p>
            </div>
            <div>
              <h4 className="text-sm text-gray-500">Role</h4>
              <p className="text-gray-900">{student.parent.role}</p>
            </div>
            <div className="md:col-span-2">
              <h4 className="text-sm text-gray-500">Address</h4>
              <p className="text-gray-900">{student.parent.address}</p>
            </div>
          </div>
        </div>
      )}

      {/* Fee Plans */}
      {feePlans && feePlans.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">Assigned Fee Plans</h3>

          {/* Mobile View - Cards */}
          <div className="block md:hidden space-y-4">
            {feePlans.map((feePlanAssignment) => (
              <div key={feePlanAssignment.id} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{feePlanAssignment.feePlan.name}</h4>
                      <p className="text-sm text-gray-500">{feePlanAssignment.feePlan.category}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      feePlanAssignment.feePlan.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {feePlanAssignment.feePlan.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Amount:</span>
                      <span className="ml-1 font-medium">${feePlanAssignment.feePlan.amount}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Frequency:</span>
                      <span className="ml-1">{feePlanAssignment.feePlan.frequency}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Assigned:</span>
                      <span className="ml-1">{new Date(feePlanAssignment.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop View - Table */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Frequency</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Date</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {feePlans.map((feePlanAssignment) => (
                  <tr key={feePlanAssignment.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {feePlanAssignment.feePlan.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {feePlanAssignment.feePlan.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${feePlanAssignment.feePlan.amount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {feePlanAssignment.feePlan.frequency}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        feePlanAssignment.feePlan.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {feePlanAssignment.feePlan.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(feePlanAssignment.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invoices */}
      {invoices && invoices.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">Invoices</h3>

          {/* Mobile View - Cards */}
          <div className="block md:hidden space-y-4">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900">{invoice.feePlan?.name || 'Custom Invoice'}</h4>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          {invoice.category || invoice.feePlan?.category || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      invoice.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      invoice.status === 'PAID' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {invoice.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Amount:</span>
                      <span className="ml-1 font-medium">${invoice.amount}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Due:</span>
                      <span className="ml-1">{new Date(invoice.dueDate).toLocaleDateString()}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Period:</span>
                      <span className="ml-1">{new Date(invoice.startDate).toLocaleDateString()} - {new Date(invoice.endDate).toLocaleDateString()}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Created:</span>
                      <span className="ml-1">{invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : '-'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop View - Table */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fee Plan</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Period</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created Date</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {invoice.feePlan?.name || 'Custom Invoice'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {invoice.category || invoice.feePlan?.category || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${invoice.amount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        invoice.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        invoice.status === 'PAID' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(invoice.startDate).toLocaleDateString()} - {new Date(invoice.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(invoice.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmationModel
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete student"
        message={`Delete ${student.name}?`}
        description="This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
