'use client';

import { useState } from 'react';
import Image from 'next/image';
import {Edit3, Save } from 'lucide-react';

interface SchoolConfigData {
  logo: string | null;
  schoolName: string;
  address: string;
  contactEmail: string;
  phoneNumber: string;
}

const initialSchoolData: SchoolConfigData = {
  logo: '/images/newlogo.png',
  schoolName: 'Cradles Learning Center',
  address: 'Knowledge City, India',
  contactEmail: 'contact@sunriseintschool.org',
  phoneNumber: '+91 98765 43210',
};

export default function SchoolProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(initialSchoolData);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    // Save logic (API call, etc.)
    setIsEditing(false);
  };

  return (
    <div className="flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 w-full max-w-2xl">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-md">
            <Image
              src={formData.logo || '/images/default-logo.png'}
              alt="School Logo"
              width={112}
              height={112}
              className="object-cover"
            />
          </div>
          <h2 className="mt-4 text-2xl font-semibold text-gray-800">{formData.schoolName}</h2>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="mt-3 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
            >
              <Edit3 className="w-4 h-4" /> Edit Profile
            </button>
          )}
        </div>

        {/* Form Section */}
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-6">School Details</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* School Name */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">School Name</label>
              <input
                type="text"
                name="schoolName"
                value={formData.schoolName}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full rounded-lg border-gray-300 focus:ring-2 focus:ring-blue-500 p-3 disabled:bg-gray-100"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Email</label>
              <input
                type="email"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full rounded-lg border-gray-300 focus:ring-2 focus:ring-blue-500 p-3 disabled:bg-gray-100"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Phone Number</label>
              <input
                type="text"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full rounded-lg border-gray-300 focus:ring-2 focus:ring-blue-500 p-3 disabled:bg-gray-100"
              />
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                disabled={!isEditing}
                rows={2}
                className="w-full rounded-lg border-gray-300 focus:ring-2 focus:ring-blue-500 p-3 disabled:bg-gray-100 resize-none"
              />
            </div>
          </div>

          {/* Save Button */}
          {isEditing && (
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
