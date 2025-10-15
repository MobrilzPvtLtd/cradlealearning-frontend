"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Edit3, Save, Upload } from "lucide-react";
import api from "@/utils/axiosApi";

interface SchoolConfigData {
  logo: string | null;
  brochure: string | null; // New field for PDF brochure
  schoolName: string;
  address: string;
  contactEmail: string;
  phoneNumber: string;
}

export default function SchoolProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<SchoolConfigData>({
    logo: null,
    brochure: null,
    schoolName: "",
    address: "",
    contactEmail: "",
    phoneNumber: "",
  });
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  // const [uploadingBrochure, setUploadingBrochure] = useState(false);
  const logoFileInputRef = useRef<HTMLInputElement>(null);
  // const brochureFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await api.get("/users/profile");
        const userData = response.data;
        setUserId(userData.id);
        setFormData({
          logo: userData.logoUrl || null,
          brochure: userData.brochureUrl || null, // Assume backend returns brochureUrl
          schoolName: userData.name,
          address: userData.address || "",
          contactEmail: userData.email,
          phoneNumber: userData.contactNumber || "",
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!userId) return;
    try {
      setSaving(true);
      setError(null);
      await api.put(`/users/${userId}`, {
        name: formData.schoolName,
        email: formData.contactEmail,
        address: formData.address || null,
        contactNumber: formData.phoneNumber || null,
        logoUrl: formData.logo || null,
      });
      setIsEditing(false);
    } catch (err: unknown) {
      const errMsg = err && typeof err === 'object' && 'response' in err 
        ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
        : (err instanceof Error ? err.message : "Failed to save changes");
      setError(errMsg || null); // ✅ Fix: Fallback to null if undefined
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (
    file: File,
    field: "logo" | "brochure",
    setUploading: (uploading: boolean) => void
  ) => {
    if (!file || !userId) return;
    try {
      setUploading(true);
      setError(null);

      const formDataUpload = new FormData();
      formDataUpload.append("files", file);

      const uploadResponse = await api.post(
        "/uploads/upload-files",
        formDataUpload,
        {
          headers: { "Content-Type": undefined },
        }
      );

      const uploadedUrls = uploadResponse.data;
      if (uploadedUrls && uploadedUrls.length > 0) {
        const newUrl = uploadedUrls[0];

        // ✅ Update local state
        setFormData((prev) => ({ ...prev, [field]: newUrl }));

        // ✅ Wait for state to update before saving
        await api.put(`/users/${userId}`, {
          name: formData.schoolName,
          email: formData.contactEmail,
          address: formData.address || null,
          contactNumber: formData.phoneNumber || null,
          logoUrl: field === "logo" ? newUrl : formData.logo,
          brochureUrl: field === "brochure" ? newUrl : formData.brochure,
        });
      }
    } catch (err: unknown) {
      const errMsg = err && typeof err === 'object' && 'response' in err 
        ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
        : (err instanceof Error ? err.message : `Failed to upload ${field}`);
      setError(errMsg || null); // ✅ Fix: Fallback to null if undefined
    } finally {
      setUploading(false);
    }
  };

  const handleLogoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate: image only, <5MB
      if (file.type.startsWith("image/") && file.size < 5 * 1024 * 1024) {
        handleUpload(file, "logo", setUploadingLogo);
      } else {
        setError("Please select a valid image file (under 5MB)");
        e.target.value = ""; // Reset input
      }
    }
  };

  // const handleBrochureFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = e.target.files?.[0];
  //   if (file) {
  //     // Validate: PDF only, <10MB
  //     if (file.type === "application/pdf" && file.size < 10 * 1024 * 1024) {
  //       handleUpload(file, "brochure", setUploadingBrochure);
  //     } else {
  //       setError("Please select a valid PDF file (under 10MB)");
  //       e.target.value = ""; // Reset input
  //     }
  //   }
  // };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 w-full max-w-2xl">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 w-full max-w-2xl">
          <p className="text-red-500">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 w-full max-w-2xl">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-md">
            {formData.logo && formData.logo.startsWith("http") ? (
              <Image
                src={formData.logo}
                alt="School Logo"
                className="object-cover w-full h-full"
                width={112}  // ✅ Consistent sizing with container (w-28 = 112px)
                height={112}
              />
            ) : (
              <Image
                src={formData.logo || "/images/avatardemo.png"}
                alt="School Logo"
                width={112}
                height={112}
                className="object-cover w-full h-full"  // ✅ Added for consistency
              />
            )}
          </div>
          <h2 className="mt-4 text-2xl font-semibold text-gray-800">
            {formData.schoolName}
          </h2>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="mt-3 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
            >
              <Edit3 className="w-4 h-4" /> Edit Profile
            </button>
          )}
          {isEditing && (
            <div className="mt-3 flex items-center gap-2">
              <input
                ref={logoFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => logoFileInputRef.current?.click()}
                disabled={uploadingLogo || saving}
                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                {uploadingLogo ? "Uploading..." : "Change Logo"}
              </button>
            </div>
          )}
        </div>

        {/* Form Section */}
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-6">
            School Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* School Name */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                School Name
              </label>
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
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Email
              </label>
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
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Phone Number
              </label>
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
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Address
              </label>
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
          {isEditing && !saving && (
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}