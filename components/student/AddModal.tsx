import React, { useState, useEffect } from "react";

interface Props {
  onClose: () => void;
  onSubmit: (data: {
    id?: number;
    name: string;
    classId: number;
    status?: "ACTIVE" | "INACTIVE";
    address?: string | null;
    dateOfBirth?: string | null;
    gender?: "MALE" | "FEMALE" | "OTHER" | null;
  }) => void;
  initialData?: {
    id?: number;
    name: string;
    classId: number;
    status?: "ACTIVE" | "INACTIVE";
    address?: string | null;
    dateOfBirth?: string | null;
    gender?: "MALE" | "FEMALE" | "OTHER" | null;
  };
  classes: { id: number; name: string }[];
}

interface FormData {
  firstName: string;
  lastName: string;
  classId: string;
  status: "ACTIVE" | "INACTIVE";
  address: string;
  dateOfBirth: string;
  gender: string;
}

export default function AddModal({
  onClose,
  onSubmit,
  initialData,
  classes,
}: Props) {
  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    classId: "",
    status: "ACTIVE",
    address: "",
    dateOfBirth: "",
    gender: "",
  });

  useEffect(() => {
    if (initialData) {
      const dob = initialData.dateOfBirth
        ? new Date(initialData.dateOfBirth).toISOString().split("T")[0]
        : "";
      const nameParts = initialData.name.trim().split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";
      setForm({
        firstName,
        lastName,
        classId: initialData.classId.toString(),
        status: initialData.status || "ACTIVE",
        address: initialData.address || "",
        dateOfBirth: dob,
        gender: initialData.gender || "",
      });
    } else {
      setForm({
        firstName: "",
        lastName: "",
        classId: "",
        status: "ACTIVE",
        address: "",
        dateOfBirth: "",
        gender: "",
      });
    }
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
    if (!fullName) {
      return; // or show error
    }
    const submitData: {
      id?: number;
      name: string;
      classId: number;
      status?: "ACTIVE" | "INACTIVE";
      address?: string | null;
      dateOfBirth?: string | null;
      gender?: "MALE" | "FEMALE" | "OTHER" | null;
    } = {
      name: fullName,
      classId: parseInt(form.classId as string),
    };
    if (initialData?.id) {
      submitData.id = initialData.id;
    }
    submitData.status = form.status;
    if (form.address && form.address.trim() !== "") {
      submitData.address = form.address.trim();
    } else {
      submitData.address = null;
    }
    if (form.dateOfBirth && form.dateOfBirth !== "") {
      submitData.dateOfBirth = form.dateOfBirth + "T00:00:00.000Z";
    } else {
      submitData.dateOfBirth = null;
    }
    if (form.gender && form.gender !== "") {
      submitData.gender = form.gender as "MALE" | "FEMALE" | "OTHER";
    } else {
      submitData.gender = null;
    }
    onSubmit(submitData);
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 bg-opacity-40 flex items-center justify-center z-50"
      onClick={handleOverlayClick}
    >
      <div
        className="bg-white rounded-xl p-8 w-full max-w-lg shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-6 text-center">
          {initialData ? "Edit Student" : "Add Student"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            {/* First Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                name="firstName"
                type="text"
                placeholder="First Name"
                value={form.firstName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            {/* Last Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                name="lastName"
                type="text"
                placeholder="Last Name"
                value={form.lastName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            {/* Class */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Class <span className="text-red-500">*</span>
              </label>
              <select
                name="classId"
                value={form.classId}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="" disabled>
                  Select class
                </option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>
            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gender
              </label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select gender</option>
                <option value="MALE">MALE</option>
                <option value="FEMALE">FEMALE</option>
                <option value="OTHER">OTHER</option>
              </select>
            </div>
            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date of Birth
              </label>
              <input
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          
          </div>
          <div className="grid grid-cols-1 gap-4">

              {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <textarea
                name="address"
                placeholder="Address"
                value={form.address}
                onChange={handleChange}
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              {initialData ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
