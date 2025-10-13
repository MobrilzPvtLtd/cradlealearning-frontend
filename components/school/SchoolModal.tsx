// 'use client';

// import { useState, useRef } from 'react';
// import { Upload, DollarSign, FileText } from 'lucide-react';

// interface FeePlan {
//   id: string;
//   name: string;
//   category: 'Tuition' | 'Activity' | 'Transport' | 'Other';
//   amount: number;
//   frequency: 'Monthly' | 'Quarterly' | 'Annually';
// }

// interface SchoolConfigData {
//   id?: string;
//   logo: string | null;
//   currency: string;
//   defaultFeePlanId: string | null;
// }

// interface Props {
//   onClose: () => void;
//   onSubmit: (data: SchoolConfigData) => void;
//   feePlans: FeePlan[];
//   initialData?: SchoolConfigData;
// }

// const currencyOptions = [
//   { value: 'INR', label: 'Indian Rupee (₹)' },
//   { value: 'USD', label: 'US Dollar ($)' },
//   { value: 'EUR', label: 'Euro (€)' },
//   { value: 'GBP', label: 'British Pound (£)' },
// ];

// export default function SchoolModal({ onClose, onSubmit, feePlans, initialData }: Props) {
//   const [form, setForm] = useState<SchoolConfigData>({
//     logo: initialData?.logo || null,
//     currency: initialData?.currency || 'INR',
//     defaultFeePlanId: initialData?.defaultFeePlanId || null,
//   });
//   const [logoPreview, setLogoPreview] = useState<string | null>(initialData?.logo || null);
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file && file.type.startsWith('image/')) {
//       const reader = new FileReader();
//       reader.onload = () => {
//         setLogoPreview(reader.result as string);
//         setForm({ ...form, logo: reader.result as string });
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const handleChange = (
//     e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>
//   ) => {
//     const { name, value } = e.target;
//     setForm({ ...form, [name]: value });
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!form.currency) return; // Basic validation
//     onSubmit({ ...form, id: initialData?.id });
//     onClose();
//   };

//   const triggerFileInput = () => {
//     fileInputRef.current?.click();
//   };

//   return (
//     <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//       <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl border border-gray-200">
//         <h2 className="text-xl font-bold mb-4 text-center text-gray-900">
//           {initialData ? 'Edit Configuration' : 'Add Configuration'}
//         </h2>
//         <form onSubmit={handleSubmit} className="space-y-6">
//           {/* Logo Upload */}
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               School Logo
//             </label>
//             <div className="flex items-center gap-4">
//               <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
//                 {logoPreview ? (
//                   <img
//                     src={logoPreview}
//                     alt="School Logo"
//                     className="w-full h-full object-contain"
//                   />
//                 ) : (
//                   <span className="text-gray-400 text-sm">No logo</span>
//                 )}
//               </div>
//               <div>
//                 <input
//                   type="file"
//                   accept="image/*"
//                   ref={fileInputRef}
//                   onChange={handleLogoChange}
//                   className="hidden"
//                 />
//                 <button
//                   type="button"
//                   onClick={triggerFileInput}
//                   className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
//                 >
//                   <Upload className="w-5 h-5" />
//                   {logoPreview ? 'Change Logo' : 'Upload Logo'}
//                 </button>
//                 {logoPreview && (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setLogoPreview(null);
//                       setForm({ ...form, logo: null });
//                       if (fileInputRef.current) fileInputRef.current.value = '';
//                     }}
//                     className="mt-2 text-sm text-red-600 hover:text-red-700"
//                   >
//                     Remove Logo
//                   </button>
//                 )}
//               </div>
//             </div>
//             <p className="mt-2 text-sm text-gray-500">
//               Upload a PNG, JPG, or SVG file (max 5MB recommended).
//             </p>
//           </div>

//           {/* Currency Selection */}
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Currency <span className="text-red-500">*</span>
//             </label>
//             <div className="relative">
//               <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
//               <select
//                 name="currency"
//                 value={form.currency}
//                 onChange={handleChange}
//                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                 required
//               >
//                 <option value="" disabled>Select currency</option>
//                 {currencyOptions.map((option) => (
//                   <option key={option.value} value={option.value}>
//                     {option.label}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>

//           {/* Default Fee Structure */}
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Default Fee Structure
//             </label>
//             <div className="relative">
//               <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
//               <select
//                 name="defaultFeePlanId"
//                 value={form.defaultFeePlanId || ''}
//                 onChange={handleChange}
//                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               >
//                 <option value="">None</option>
//                 {feePlans.map((plan) => (
//                   <option key={plan.id} value={plan.id}>
//                     {plan.name} (₹{plan.amount.toLocaleString()}, {plan.frequency})
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <p className="mt-2 text-sm text-gray-500">
//               Select a default fee plan to apply to new students or classes.
//             </p>
//           </div>

//           {/* Submit Button */}
//           <div className="flex justify-end gap-3">
//             <button
//               type="button"
//               onClick={onClose}
//               className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium transition-colors"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
//             >
//               {initialData ? 'Update' : 'Add'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }