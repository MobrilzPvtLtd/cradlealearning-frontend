'use client';

import React, { useState, useEffect } from 'react';
import { Search, Trash2, Edit, Plus } from 'lucide-react';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ToastContainer, toast } from 'react-toastify'; // Added Toastify imports
import 'react-toastify/dist/ReactToastify.css'; // Added default styles for Toastify

interface Report {
    id: string;
    studentName: string;
    class: string;
    dues: number;
    paymentStatus: 'Paid' | 'Unpaid';
}

const paymentOptions = ['Paid', 'Unpaid'];

export default function ReportList() {
    const [searchTerm, setSearchTerm] = useState('');
    const [reports, setReports] = useState<Report[]>([
        { id: '1', studentName: 'Alice Johnson', class: '5th', dues: 200, paymentStatus: 'Unpaid' },
        { id: '2', studentName: 'Bob Smith', class: '6th', dues: 500, paymentStatus: 'Unpaid' },
        { id: '3', studentName: 'Charlie Brown', class: '5th', dues: 0, paymentStatus: 'Paid' },
    ]);

    const [showModal, setShowModal] = useState(false);
    const [editReport, setEditReport] = useState<Report | null>(null);

    const [form, setForm] = useState({
        studentName: '',
        class: '',
        dues: 0,
        paymentStatus: 'Unpaid' as 'Paid' | 'Unpaid',
    });

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    const resetForm = () => {
        setForm({
            studentName: '',
            class: '',
            dues: 0,
            paymentStatus: 'Unpaid',
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
        setForm({ ...form, [e.target.name]: value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editReport) {
            setReports((prev) =>
                prev.map((r) =>
                    r.id === editReport.id ? { ...r, ...form } : r
                )
            );
            toast.success("Report updated successfully!"); // Added toast for update
        } else {
            const newId = (reports.length + 1).toString();
            setReports([...reports, { id: newId, ...form }]);
            toast.success("Report added successfully!"); // Added toast for add
        }
        setEditReport(null);
        setShowModal(false);
        resetForm();
    };

    const handleDelete = (id: string) => {
        setReports((prev) => prev.filter((r) => r.id !== id));
        toast.error("Report deleted successfully!"); // Added toast for delete (red)
    };

    const filteredReports = reports.filter(
        (r) =>
            r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.class.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const exportPDF = () => {
        const doc = new jsPDF();
        doc.text('Student Payment Report', 14, 16);

        const tableColumn = ['Student Name', 'Class', 'Dues', 'Payment Status'];
        const tableRows: string[][] = [];

        filteredReports.forEach((report) => {
            tableRows.push([
                report.studentName,
                report.class,
                `${report.dues} Rs`,
                report.paymentStatus,
            ]);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 20,
        });

        doc.save('report.pdf');
    };

    const getStatusClass = (status: string) => {
        switch (status) {
            case 'Paid':
                return 'bg-green-100 text-green-800';
            case 'Unpaid':
                return 'bg-red-100 text-red-800';
            default:
                return '';
        }
    };

    return (
        <div className="w-full p-4 md:p-6 bg-gray-50">
            {(showModal || editReport) && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl border border-gray-200">
                        <h2 className="text-xl font-bold mb-6 text-center">{editReport ? 'Edit Report' : 'Add Report'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Student Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="studentName"
                                    placeholder="Student Name"
                                    value={form.studentName}
                                    onChange={handleChange}
                                    className="w-full border-b py-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Class <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="class"
                                    placeholder="Class"
                                    value={form.class}
                                    onChange={handleChange}
                                    className="w-full border-b py-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Dues <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="dues"
                                    type="number"
                                    placeholder="Dues"
                                    value={form.dues}
                                    onChange={handleChange}
                                    className="w-full border-b py-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Payment Status <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="paymentStatus"
                                    value={form.paymentStatus}
                                    onChange={handleChange}
                                    className="w-full border-b py-2 focus:ring-blue-500"
                                    required
                                >
                                    {paymentOptions.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        setEditReport(null);
                                        resetForm();
                                    }}
                                    className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
                                >
                                    {editReport ? 'Update' : 'Add'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <ToastContainer position="top-right" autoClose={3000} /> {/* Added ToastContainer */}
            <div className="bg-white rounded-lg shadow-sm">
                {/* Header */}
                <div className="p-4 md:p-6 border-b border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Student Payment Reports</h1>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1 sm:flex-initial">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search by student or class..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                        <div className="flex gap-2">
                            {mounted && (
                                <CSVLink
                                    data={filteredReports}
                                    filename={'student_report.csv'}
                                    className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
                                >
                                    Export CSV
                                </CSVLink>
                            )}
                            <button
                                onClick={exportPDF}
                                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                            >
                                Export PDF
                            </button>
                            <button
                                onClick={() => {
                                    resetForm();
                                    setShowModal(true);
                                }}
                                className="flex items-center gap-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Add Report
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table View */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Student Name</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Class</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Dues</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Payment Status</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredReports.map((report) => (
                                <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-4 text-sm text-gray-900">{report.studentName}</td>
                                    <td className="px-4 py-4 text-sm text-gray-900">{report.class}</td>
                                    <td className="px-4 py-4 text-sm text-gray-900">₹{report.dues}</td>
                                    <td className="px-4 py-4">
                                        <span
                                            className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusClass(report.paymentStatus)}`}
                                        >
                                            {report.paymentStatus}
                                        </span>
                                    </td>
                                    <td className="flex px-4 py-4 gap-2">
                                        <Edit
                                            className="w-5 h-5 text-green-600 cursor-pointer"
                                            onClick={() => {
                                                setEditReport(report);
                                                setForm({ ...report });
                                                setShowModal(true);
                                            }}
                                        />
                                        <Trash2
                                            className="w-5 h-5 text-red-600 cursor-pointer"
                                            onClick={() => handleDelete(report.id)}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}