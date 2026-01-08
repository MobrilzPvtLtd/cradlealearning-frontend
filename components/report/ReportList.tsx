'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';

import { ToastContainer, toast } from 'react-toastify'; // Added Toastify imports
import 'react-toastify/dist/ReactToastify.css'; // Added default styles for Toastify
import api from '@/utils/axiosApi';
import Loader from '@/components/common/Loader';

interface Report {
    id: string | number;
    name?: string;
    class?: { id?: number; name?: string };
    parent?: { id?: number; name?: string };
    amount?: number;
    status?: string;
    paymentStatus?: 'Paid' | 'Unpaid';
    type?: 'student' | 'parent' | 'transaction';
}

const paymentOptions = ['Paid', 'Unpaid'];

export default function ReportList() {
    const [searchTerm, setSearchTerm] = useState('');
    const [reports, setReports] = useState<any[]>([]);
    const [meta, setMeta] = useState<{ total: number; page: number; limit: number; pages: number }>({ total: 0, page: 1, limit: 5, pages: 1 });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [exporting, setExporting] = useState(false);

    const tabs = ['Student', 'Parent', 'Transaction'] as const;
    const [activeTab, setActiveTab] = useState<typeof tabs[number]>('Student');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [counts, setCounts] = useState<Record<'Student'|'Parent'|'Transaction', number>>({ Student: 0, Parent: 0, Transaction: 0 });

    const [showModal, setShowModal] = useState(false);
    const [editReport, setEditReport] = useState<any | null>(null);

    const [form, setForm] = useState<any>({
        name: '',
        classId: '',
        status: 'ACTIVE',
    });

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    // Ref to track in-flight requests and avoid duplicate identical API calls (helps with Strict Mode double-mount)
    const inFlightRef = useRef<Record<string, boolean>>({});
    // Ensure counts are fetched only once
    const countsFetchedRef = useRef(false);

    const resetForm = () => {
        setForm({
            name: '',
            classId: '',
            status: 'ACTIVE',
        });
    }; 

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
        setForm({ ...form, [e.target.name]: value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editReport) return;
        try {
            // Determine update endpoint based on activeTab
            if (activeTab === 'Student') {
                // Update student
                const body: any = { name: form.name, status: form.status };
                // if class provided as number, send classId
                if (form.classId && Number(form.classId)) body.classId = Number(form.classId);
                await api.put(`/students/${editReport.id}`, body);
            } else if (activeTab === 'Parent') {
                await api.put(`/users/${editReport.id}`, { name: form.name });
            } else if (activeTab === 'Transaction') {
                await api.put(`/payments/${editReport.id}`, form);
            }
            toast.success('Updated successfully');
            setShowModal(false);
            setEditReport(null);
            resetForm();
            fetchData();
            fetchCounts();
        } catch (err: any) {
            console.error(err);
            toast.error(err?.response?.data?.message || 'Update failed');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this record?')) return;
        try {
            if (activeTab === 'Student') {
                await api.delete(`/students/${id}`);
            } else if (activeTab === 'Transaction') {
                await api.delete(`/payments/${id}`);
            } else if (activeTab === 'Parent') {
                await api.delete(`/users/${id}`);
            }
            toast.error('Record deleted successfully!');
            fetchData();
            fetchCounts();
        } catch (err: any) {
            console.error(err);
            toast.error(err?.response?.data?.message || 'Delete failed');
        }
    };

    const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);

    const totalPages = Math.max(1, Math.ceil(meta.total / Math.max(1, meta.limit || pageSize)));

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(searchTerm), 450);
        return () => clearTimeout(t);
    }, [searchTerm]);

    // Fetch data depending on active tab
    const fetchData = async (page = 1, limit = pageSize, append = false) => {
        const key = `${activeTab}-${page}-${limit}-${debouncedSearch}`;
        // If there's already an in-flight request for this same key, skip to avoid duplicates
        if (inFlightRef.current[key]) return;
        inFlightRef.current[key] = true;

        setLoading(true);
        setError(null);
        try {
            let res;
            if (activeTab === 'Student') {
                // Use students endpoint
                if (debouncedSearch) {
                    res = await api.get('/students/search', { params: { query: debouncedSearch, page, limit } });
                } else {
                    res = await api.get('/students', { params: { page, limit } });
                }
            } else if (activeTab === 'Transaction') {
                res = await api.get('/payments', { params: { page, limit } });
            } else if (activeTab === 'Parent') {
                const role = 'PARENT';
                if (debouncedSearch) {
                    res = await api.get('/users/search', { params: { query: debouncedSearch, page, limit, role } });
                } else {
                    res = await api.get('/users', { params: { role, page, limit } });
                }
            }

            const data = res?.data?.data || [];
            const metaRes = res?.data?.meta || { total: data.length, page, limit, pages: 1 };
            setReports(data);
            setMeta(metaRes);
            setCurrentPage(metaRes.page);
        } catch (err: any) {
            console.error(err);
            setError(err?.response?.data?.message || 'Failed to load data');
        } finally {
            setLoading(false);
            delete inFlightRef.current[key];
        }
    }; 

    useEffect(() => {
        setCurrentPage(1);
        // fetch first page when active tab, page size or search changes
        fetchData(1, pageSize);
    }, [activeTab, pageSize, debouncedSearch]);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        fetchData(page, pageSize);
    };



    // Fetch counts for all tabs so header shows accurate totals
    const fetchCounts = async () => {
        // run only once
        if (countsFetchedRef.current) return;
        try {
            const [stuRes, payRes, parentRes] = await Promise.all([
                api.get('/students', { params: { page: 1, limit: 1 } }),
                api.get('/payments', { params: { page: 1, limit: 1 } }),
                api.get('/users', { params: { role: 'PARENT', page: 1, limit: 1 } }),
            ]);

            const stuTotal = stuRes.data?.meta?.total || 0;
            const payTotal = payRes.data?.meta?.total || 0;
            const parentTotal = parentRes.data?.meta?.total || 0;

            setCounts({ Student: stuTotal, Transaction: payTotal, Parent: parentTotal });
            countsFetchedRef.current = true;
        } catch (err) {
            console.error('Failed to fetch counts', err);
        }
    };

    useEffect(() => {
        // Delay fetchCounts to avoid hitting multiple APIs on initial page load
        const timer = setTimeout(() => {
            fetchCounts();
        }, 1500);
        return () => clearTimeout(timer);
    }, []);



    const getStatusClass = (status: string) => {
        const s = String(status || '').toUpperCase();
        if (s === 'PAID' || s === 'ACTIVE' || s === 'APPROVED') return 'bg-green-100 text-green-800';
        if (s === 'UNPAID' || s === 'INACTIVE' || s === 'PENDING' || s === 'REJECTED' || s === 'OVERDUE') return 'bg-red-100 text-red-800';
        return '';
    };

    return (
        <div className="w-full p-4 md:p-6 bg-gray-50">
            {(showModal || editReport) && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl border border-gray-200">
                        <h2 className="text-xl font-bold mb-6 text-center">{editReport ? 'Edit Student' : 'Add Student'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="name"
                                    placeholder="Name"
                                    value={(form as any).name || ''}
                                    onChange={handleChange}
                                    className="w-full border-b py-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Class ID <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="classId"
                                    placeholder="Class ID"
                                    value={(form as any).classId || ''}
                                    onChange={handleChange}
                                    className="w-full border-b py-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Status <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="status"
                                    value={(form as any).status || 'ACTIVE'}
                                    onChange={handleChange}
                                    className="w-full border-b py-2 focus:ring-blue-500"
                                    required
                                >
                                    <option value="ACTIVE">ACTIVE</option>
                                    <option value="INACTIVE">INACTIVE</option>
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
                                    className="h-10 px-4 rounded-md bg-gray-200 hover:bg-gray-300 font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="h-10 px-4 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium"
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
                <div className="p-4 md:p-6 border-b border-gray-200">
                    <h1 className="text-xl md:text-2xl font-semibold text-gray-900">{activeTab} Reports</h1>

                    {/* Controls row: tabs (left) and search+buttons (right) */}
                    <div className="mt-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            {tabs.map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`h-10 px-3 rounded-md text-sm font-medium focus:outline-none transition ${tab === activeTab ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 border border-gray-200'}`}
                                >
                                    {tab} ({counts[tab] ?? 0})
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search by name, email, contact or class..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="h-10 pl-10 pr-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            {mounted && (
                                <button
                                    onClick={async () => {
                                        try {
                                            setExporting(true);
                                            let url = '';
                                            let params: any = { format: 'csv' };
                                            if (activeTab === 'Student') {
                                                url = '/students/export';
                                            } else if (activeTab === 'Transaction') {
                                                url = '/payments/export';
                                            } else {
                                                url = '/users/export';
                                                params.role = 'PARENT';
                                            }
                                            const res = await api.get(url, { params, responseType: 'blob' });
                                            const contentType = String(res.headers['content-type'] || '').toLowerCase();
                                            // If server returned an error JSON/html, don't save as CSV
                                            if (!contentType.includes('text/csv') && !contentType.includes('application/csv') && !contentType.includes('application/octet-stream')) {
                                                const text = await res.data.text();
                                                let msg = text;
                                                try {
                                                    const json = JSON.parse(text);
                                                    msg = json.error || json.message || text;
                                                } catch (e) {
                                                    // plain text
                                                }
                                                toast.error(msg || 'Export failed');
                                                return;
                                            }
                                            const disposition = res.headers['content-disposition'] || '';
                                            const match = disposition.match(/filename\*=UTF-8''(.+)|filename="?([^";]+)"?/);
                                            let filename = `${activeTab.toLowerCase()}_report.csv`;
                                            if (match) filename = decodeURIComponent(match[1] || match[2]);
                                            const blob = new Blob([res.data], { type: res.headers['content-type'] || 'text/csv' });
                                            const downloadUrl = URL.createObjectURL(blob);
                                            const a = document.createElement('a');
                                            a.href = downloadUrl;
                                            a.download = filename;
                                            a.click();
                                            URL.revokeObjectURL(downloadUrl);
                                        } catch (err) {
                                            console.error('Export failed', err);
                                            toast.error('Export failed');
                                        } finally {
                                            setExporting(false);
                                        }
                                    }}
                                    disabled={exporting}
                                    className="h-10 px-4 rounded-md text-sm font-medium bg-green-500 hover:bg-green-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {exporting ? 'Exporting...' : 'Export CSV'}
                                </button>
                            )}

                            <button
                                onClick={async () => {
                                    try {
                                        setExporting(true);
                                        let url = '';
                                        let params: any = { format: 'pdf' };
                                        if (activeTab === 'Student') url = '/students/export';
                                        else if (activeTab === 'Transaction') url = '/payments/export';
                                        else { url = '/users/export'; params.role = 'PARENT'; }

                                        const res = await api.get(url, { params, responseType: 'blob' });

                                        const contentType = String(res.headers['content-type'] || '').toLowerCase();
                                        if (!contentType.includes('application/pdf')) {
                                            const text = await res.data.text();
                                            let msg = text;
                                            try {
                                                const json = JSON.parse(text);
                                                msg = json.error || json.message || text;
                                            } catch (e) {}
                                            toast.error(msg || 'Export failed');
                                            return;
                                        }

                                        // Read first bytes to validate PDF signature
                                        const ab = await res.data.arrayBuffer();
                                        // Look for %PDF signature within the first 200 bytes (some middlewares may inject small warnings)
                                        const probe = new TextDecoder().decode(new Uint8Array(ab.slice(0, 200)));
                                        if (!probe.includes('%PDF')) {
                                            const text = new TextDecoder().decode(new Uint8Array(ab));
                                            let msg = text;
                                            try {
                                                const json = JSON.parse(text);
                                                msg = json.error || json.message || text;
                                            } catch (e) {}
                                            toast.error(msg || 'Export failed (invalid PDF)');
                                            return;
                                        }

                                        const disposition = res.headers['content-disposition'] || '';
                                        const match = disposition.match(/filename\*=UTF-8''(.+)|filename="?([^";]+)"?/);
                                        let filename = `${activeTab.toLowerCase()}_report.pdf`;
                                        if (match) filename = decodeURIComponent(match[1] || match[2]);
                                        const blob = new Blob([ab], { type: res.headers['content-type'] || 'application/pdf' });
                                        const downloadUrl = URL.createObjectURL(blob);
                                        const a = document.createElement('a');
                                        a.href = downloadUrl;
                                        a.download = filename;
                                        a.click();
                                        URL.revokeObjectURL(downloadUrl);
                                    } catch (err) {
                                        console.error('Export PDF failed', err);
                                        toast.error('Export failed');
                                    } finally {
                                        setExporting(false);
                                    }
                                }}
                                disabled={exporting}
                                className="h-10 px-4 rounded-md text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {exporting ? 'Exporting...' : 'Export PDF'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table View */}
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="p-6 flex items-center justify-center">
                            <Loader />
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    {activeTab === 'Transaction' ? (
                                        <>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Parent</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Student</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Amount</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Method</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Date</th>
                                        </>
                                    ) : activeTab === 'Parent' ? (
                                        <>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Name</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Email</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Contact</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Address</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Created At</th>
                                        </>
                                    ) : (
                                        <>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Name</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Class</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Parent</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Address</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">DOB</th>
                                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                                        </>
                                    )} 
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {(() => {
                                const q = debouncedSearch.trim().toLowerCase();
                                const display = reports.filter((r: any) => {
                                    if (!q) return true;
                                    if (activeTab === 'Student') {
                                        return (r.name || '').toLowerCase().includes(q) || (r.class?.name || '').toLowerCase().includes(q) || (r.parent?.name || '').toLowerCase().includes(q);
                                    }
                                    if (activeTab === 'Transaction') {
                                        return (r.parent?.name || '').toLowerCase().includes(q) || String(r.amount ?? '').includes(q) || (r.invoice?.student?.name || '').toLowerCase().includes(q);
                                    }
                                    if (activeTab === 'Parent') {
                                        const email = (r.email || r.contactEmail || r.user?.email || r.parent?.email || r.attributes?.email || r.attributes?.contactEmail || '').toLowerCase();
                                        const contact = String(r.contactNumber || r.contact || r.phone || r.attributes?.contactNumber || r.attributes?.phone || '');
                                        return (r.name || '').toLowerCase().includes(q) || email.includes(q) || contact.includes(q);
                                    }
                                    return (r.name || r.email || '').toLowerCase().includes(q);
                                });
                                return display.map((report: any) => (
                                    <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                                        {activeTab === 'Transaction' ? (
                                            <>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.parent?.name || report.parentName || '-'}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.invoice?.student?.name || report.studentName || '-'}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">${report.amount?.toLocaleString() ?? 0}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.paymentMethod || '-'}</td>
                                                <td className="px-4 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusClass(report.status ?? report.paymentStatus ?? '')}`}>
                                                        {report.status ?? report.paymentStatus ?? '-'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.createdAt ? new Date(report.createdAt).toLocaleDateString() : '-'}</td>
                                            </>
                                        ) : activeTab === 'Parent' ? (
                                            <>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.name || report.fullName || report.attributes?.name || '-'}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.email || report.contactEmail || report.user?.email || report.parent?.email || report.attributes?.email || '-'}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.contactNumber || report.contact || report.phone || report.attributes?.contactNumber || report.attributes?.phone || '-'}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.address || report.location || report.attributes?.address || '-'}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{(report.createdAt || report.attributes?.createdAt) ? new Date(report.createdAt || report.attributes?.createdAt).toLocaleDateString() : '-'}</td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.name || report.student?.name}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.class?.name || report.student?.class?.name || report.class || '-'}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{report.parent?.name || '-'}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900 max-w-xs truncate">{report.address || report.student?.address || report.parent?.address || '-'}</td>
                                                <td className="px-4 py-4 text-sm text-gray-900">{(report.dateOfBirth || report.student?.dateOfBirth) ? new Date(report.dateOfBirth || report.student?.dateOfBirth).toLocaleDateString() : '-'}</td>
                                                <td className="px-4 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusClass(report.status ?? report.paymentStatus ?? '')}`}>
                                                        {report.status ?? report.paymentStatus ?? '-'}
                                                    </span>
                                                </td>

                                            </>
                                        )} 
                                    </tr>
                                ));
                            })()}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Pagination */}
                <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <label className="text-sm text-gray-600">Rows per page:</label>
                        <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="border rounded px-2 py-1">
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                        <div className="text-sm text-gray-600">
                            Showing <span className="font-medium">{meta.total === 0 ? 0 : (currentPage - 1) * pageSize + 1}</span> - <span className="font-medium">{Math.min(currentPage * pageSize, meta.total)}</span> of <span className="font-medium">{meta.total}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button disabled={currentPage===1} onClick={() => handlePageChange(Math.max(1, currentPage - 1))} className="h-8 px-3 rounded-md bg-gray-100 disabled:opacity-50">Prev</button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button key={page} onClick={() => handlePageChange(page)} className={`h-8 px-3 rounded-md ${page === currentPage ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>{page}</button>
                        ))}
                        <button disabled={currentPage===totalPages} onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))} className="h-8 px-3 rounded-md bg-gray-100 disabled:opacity-50">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
}