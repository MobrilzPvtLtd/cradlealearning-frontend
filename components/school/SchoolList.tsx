'use client';

import { useState, useRef } from 'react';
import { Upload, Building, Mail, Phone, DollarSign, FileText } from 'lucide-react';
import Image from 'next/image';

interface FeePlan {
  id: string;
  name: string;
  category: 'Tuition' | 'Activity' | 'Transport' | 'Other';
  amount: number;
  frequency: 'Monthly' | 'Quarterly' | 'Annually';
}

interface SchoolConfigData {
  logo: string | null;
  schoolName: string;
  address: string;
  contactEmail: string;
  phoneNumber: string;
  currency: string;
  defaultFeePlanId: string | null;
}

const staticSchoolData: SchoolConfigData = {
  logo: null,
  schoolName: 'Cradles Learning Center',
  address: ' Knowledge City, India',
  contactEmail: 'contact@sunriseintschool.org',
  phoneNumber: '+91 98765 43210',
  currency: 'INR',
  defaultFeePlanId: '1',
};

const feePlans: FeePlan[] = [
  { id: '1', name: 'Basic Tuition', category: 'Tuition', amount: 5000, frequency: 'Monthly' },
  { id: '2', name: 'Annual Fee', category: 'Tuition', amount: 50000, frequency: 'Annually' },
  { id: '3', name: 'Transport Fee', category: 'Transport', amount: 2000, frequency: 'Monthly' },
];

export default function SchoolProfile() {
  const [logoPreview, setLogoPreview] = useState<string | null>(staticSchoolData.logo);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setLogoPreview(reader.result as string);
        console.log('Updated Logo:', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="  flex items-center justify-center p-4">
      <div className="bg-white rounded-xl px-8 py-4 w-full max-w-2xl shadow-lg border border-gray-200">
        {/* <h1 className="text-2xl font-bold mb-6 text-center text-gray-900">
          School Profile
        </h1> */}

        <Image
        src={"/images/newlogo.png"}
        alt="Cradles Learning Center"
        width={200}
        height={100}
        className="mx-auto "
        
        />
        <div className="space-y-6">
        
          <div className="grid grid-cols-2 gap-4">
          {/* School Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              School Name
            </label>
            <div className="flex items-center gap-2">
              <Building className="text-gray-400 w-5 h-5" />
              <span className="text-gray-900">{staticSchoolData.schoolName}</span>
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address
            </label>
            <div className="flex items-start gap-2">
              <Building className="text-gray-400 w-5 h-5 mt-1" />
              <span className="text-gray-900">{staticSchoolData.address}</span>
            </div>
          </div>

          {/* Contact Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Email
            </label>
            <div className="flex items-center gap-2">
              <Mail className="text-gray-400 w-5 h-5" />
              <span className="text-gray-900">{staticSchoolData.contactEmail}</span>
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <div className="flex items-center gap-2">
              <Phone className="text-gray-400 w-5 h-5" />
              <span className="text-gray-900">{staticSchoolData.phoneNumber}</span>
            </div>
          </div>

          {/* Currency */}
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <div className="flex items-center gap-2">
              <DollarSign className="text-gray-400 w-5 h-5" />
             
            </div>
          </div> */}

          {/* Default Fee Structure */}
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Fee Structure
            </label>
            <div className="flex items-center gap-2">
              <FileText className="text-gray-400 w-5 h-5" />
              <span className="text-gray-900">
                {staticSchoolData.defaultFeePlanId
                  ? feePlans.find((plan) => plan.id === staticSchoolData.defaultFeePlanId)?.name +
                    ` (₹${feePlans
                      .find((plan) => plan.id === staticSchoolData.defaultFeePlanId)
                      ?.amount.toLocaleString()}, ${
                      feePlans.find((plan) => plan.id === staticSchoolData.defaultFeePlanId)?.frequency
                    })`
                  : 'None'}
              </span>
            </div>
          </div> */}

          {/* Logo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              School Logo
            </label>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="School Logo"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-gray-400 text-sm">No logo</span>
                )}
              </div>
              <div>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={triggerFileInput}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                >
                  <Upload className="w-5 h-5" />
                  {logoPreview ? 'Change Logo' : 'Upload Logo'}
                </button>
                {logoPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setLogoPreview(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                      console.log('Logo removed');
                    }}
                    className="mt-2 text-sm text-red-600 hover:text-red-700"
                  >
                    Remove Logo
                  </button>
                )}
              </div>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Upload a PNG, JPG, or SVG file (max 5MB recommended).
            </p>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}