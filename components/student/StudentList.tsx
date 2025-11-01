"use client";

import { useState, useEffect, useCallback } from "react";
import ConfirmationModel from '@/components/ui/model/ConfirmationModel';
import Link from 'next/link';
import { Search, Trash2, Edit, Plus, ChevronDown } from "lucide-react";
import StudentModal from "./AddModal";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import api from "@/utils/axiosApi";
import Loader from "../common/Loader";

interface Student {
  id: number;
  name: string;
  class?: { id: number; name: string };
  status: "ACTIVE" | "INACTIVE";
  address?: string | null;
  dateOfBirth?: string | null;
  gender?: "MALE" | "FEMALE" | "OTHER" | null;
  createdAt: string;
  updatedAt: string;
}

interface Class {
  id: number;
  name: string;
}

interface Meta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface StudentParams {
  page: number;
  limit: number;
  classId?: number | "";
  gender?: string;
  search?: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function getColor(index: number) {
  const colors = [
    "bg-blue-100 text-blue-600",
    "bg-pink-100 text-pink-600",
    "bg-cyan-100 text-cyan-600",
    "bg-orange-100 text-orange-600",
  ];
  return colors[index % colors.length];
}

function getStatusColor(status: "ACTIVE" | "INACTIVE") {
  return status === "ACTIVE"
    ? "bg-green-100 text-green-700"
    : "bg-red-100 text-red-700";
}

export default function StudentList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [loader, setLoader] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [selectedClass, setSelectedClass] = useState<number | "">("");
  const [selectedGender, setSelectedGender] = useState<
    "MALE" | "FEMALE" | "OTHER" | ""
  >("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [meta, setMeta] = useState<Meta>({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1,
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Fetch students and classes
  const fetchData = useCallback(
    async (
      page: number = 1,
      classId?: number | "",
      gender?: string,
      search?: string
    ) => {
      try {
        setLoading(true);

        const params: StudentParams = { page, limit: itemsPerPage };
        if (classId) params.classId = classId;
        if (gender) params.gender = gender;
        if (search) params.search = search;

        const [studentsRes, classesRes] = await Promise.all([
          api.get("/students", { params }),
          api.get("/classes"),
        ]);
        setStudents(studentsRes.data.data || []);
        setLoader(false);
        setMeta(
          studentsRes.data.meta || { total: 0, page: 1, limit: 10, pages: 1 }
        );
        setClasses(classesRes.data.data || classesRes.data || []);
        setCurrentPage(page);
      } catch {
        toast.error("Failed to fetch data");
      } finally {
        setLoading(false);
        setLoader(false);
      }
    },
    [itemsPerPage]
  );

  // useEffect(() => {
  //   fetchData(1, '', '', '');
  // }, [fetchData]);

  // Fetch when filters change
  useEffect(() => {
    fetchData(1, selectedClass, selectedGender, searchTerm);
  }, [selectedClass, selectedGender, searchTerm, fetchData]);

  // Add or Update student
  const handleSubmit = async (data: {
    id?: number;
    name: string;
    classId: number;
    status?: "ACTIVE" | "INACTIVE";
    address?: string | null;
    dateOfBirth?: string | null;
    gender?: "MALE" | "FEMALE" | "OTHER" | null;
  }) => {
    try {
      const requestBody = {
        name: data.name,
        classId: data.classId,
        status: data.status,
        address: data.address,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
      };

      if (data.id) {
        // Update
        await api.put(`/students/${data.id}`, requestBody);
        toast.success("Student updated successfully!");
      } else {
        // Add
        await api.post("/students", requestBody);
        toast.success("Student added successfully!");
      }
      fetchData(currentPage, selectedClass, selectedGender, searchTerm); // Refresh list
    } catch {
      toast.error("Failed to save student");
    }
    setEditStudent(null);
    setShowModal(false);
  };

  // Delete student (opens confirmation modal)
  const handleDelete = async (id: number) => {
    setSelectedId(id);
    setConfirmOpen(true);
  };

  const performDelete = async () => {
    if (selectedId == null) return;
    try {
      await api.delete(`/students/${selectedId}`);
      toast.success("Student deleted successfully!");
      fetchData(currentPage, selectedClass, selectedGender, searchTerm); // Refresh list
    } catch {
      toast.error("Failed to delete student");
    } finally {
      setConfirmOpen(false);
      setSelectedId(null);
    }
  };

  // if (loading) {
  //   return (
  //     <div className="w-full p-4 md:p-6 bg-gray-50 flex justify-center items-center">
  //       <div className="text-lg">
  //         Loading.....
  //       </div>
  //     </div>
  //   );
  // }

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

      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
              Students
            </h1>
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
              <div className="relative">
                <select
                  value={selectedClass}
                  onChange={(e) =>
                    setSelectedClass(
                      e.target.value ? Number(e.target.value) : ""
                    )
                  }
                  className="appearance-none w-full sm:w-48 pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="">All Classes</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              </div>
              <div className="relative">
                <select
                  value={selectedGender}
                  onChange={(e) =>
                    setSelectedGender(
                      e.target.value as "MALE" | "FEMALE" | "OTHER" | ""
                    )
                  }
                  className="appearance-none w-full sm:w-48 pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="">All Genders</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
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

        {/* Confirmation modal for deleting student */}
        {(() => {
          const selectedStudent = students.find((s) => s.id === selectedId) || null;
          return (
            <ConfirmationModel
              isOpen={confirmOpen}
              onClose={() => {
                setConfirmOpen(false);
                setSelectedId(null);
              }}
              onConfirm={performDelete}
              title="Delete student"
              message={selectedStudent ? `Delete ${selectedStudent.name}?` : "Delete this student?"}
              description="This action cannot be undone."
              confirmLabel="Delete"
              cancelLabel="Cancel"
              variant="danger"
            />
          );
        })()}

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Grade
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Gender
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  DOB
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Address
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {loader ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center">
                    <Loader />
                  </td>
                </tr>
              ) : (
                students.map((student, index) => (
                  <tr
                    key={student.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full ${getColor(
                            index
                          )} flex items-center justify-center font-medium text-sm`}
                        >
                          {getInitials(student.name)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            <Link href={`/student/${student.id}`} className="hover:underline">
                              {student?.name}
                            </Link>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {student?.class?.name || "-"}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          student.status
                        )}`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {student.gender || "-"}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {student.dateOfBirth
                        ? new Date(student.dateOfBirth).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900 max-w-xs truncate">
                      {student.address || "-"}
                    </td>
                    <td className="flex px-4 py-4 gap-2">
                      <Edit
                        className="w-5 h-5 text-green-600 hover:cursor-pointer"
                        onClick={() => {
                          if (student.class) {
                            setEditStudent(student);
                          } else {
                            toast.error(
                              "Cannot edit: Missing class information"
                            );
                          }
                        }}
                      />
                      <Trash2
                        className="w-5 h-5 text-red-600 hover:cursor-pointer"
                        onClick={() => handleDelete(student.id)}
                      />
                    </td>
                  </tr>
                ))
              )}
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
            ):          
          students.map((student, index) => (
            <div
              key={student.id}
              className="p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-full ${getColor(
                        index
                      )} flex items-center justify-center font-medium text-sm flex-shrink-0`}
                    >
                      {getInitials(student.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        <Link href={`/student/${student.id}`} className="hover:underline">
                          {student.name}
                        </Link>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Grade</span>
                      <span className="ml-1 text-gray-900">
                        {student?.class?.name || "-"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Status</span>
                      <span
                        className={`ml-1 inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          student.status
                        )}`}
                      >
                        {student.status}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                      <span className="text-gray-500">Gender</span>
                      <span className="ml-1 text-gray-900">
                        {student.gender || "-"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">DOB</span>
                      <span className="ml-1 text-gray-900">
                        {student.dateOfBirth
                          ? new Date(student.dateOfBirth).toLocaleDateString()
                          : "-"}
                      </span>
                    </div>
                  </div>
                  <div className="mb-3">
                    <span className="text-gray-500 block">Address</span>
                    <span className="text-gray-900 text-sm truncate">
                      {student.address || "-"}
                    </span>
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
                          toast.error("Cannot edit: Missing class information");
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

        {/* Pagination */}
        {meta.pages > 1 && (
          <div className="px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <p className="text-sm text-gray-700">
                  Showing{" "}
                  <span className="font-medium">
                    {(meta.page - 1) * meta.limit + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-medium">
                    {Math.min(meta.page * meta.limit, meta.total)}
                  </span>{" "}
                  of <span className="font-medium">{meta.total}</span> results
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() =>
                    fetchData(
                      Math.max(1, meta.page - 1),
                      selectedClass,
                      selectedGender,
                      searchTerm
                    )
                  }
                  disabled={meta.page === 1}
                  className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>

                {/* Numbered pages - sliding window */}
                <div className="hidden sm:flex items-center space-x-1">
                  {(() => {
                    const pages = [] as number[];
                    const maxButtons = 3;
                    let start = Math.max(
                      1,
                      meta.page - Math.floor(maxButtons / 2)
                    );
                    let end = start + maxButtons - 1;
                    if (end > meta.pages) {
                      end = meta.pages;
                      start = Math.max(1, end - maxButtons + 1);
                    }
                    for (let p = start; p <= end; p++) pages.push(p);
                    return pages.map((p) => (
                      <button
                        key={p}
                        onClick={() =>
                          fetchData(
                            p,
                            selectedClass,
                            selectedGender,
                            searchTerm
                          )
                        }
                        className={`px-3 py-1 text-sm font-medium border rounded-md ${
                          p === meta.page
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-700 border-gray-300"
                        } hover:bg-gray-50`}
                      >
                        {p}
                      </button>
                    ));
                  })()}
                </div>

                <button
                  onClick={() =>
                    fetchData(
                      Math.min(meta.pages, meta.page + 1),
                      selectedClass,
                      selectedGender,
                      searchTerm
                    )
                  }
                  disabled={meta.page === meta.pages}
                  className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* {students.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            No students found.
          </div>
        )} */}
      </div>
    </div>
  );
}
