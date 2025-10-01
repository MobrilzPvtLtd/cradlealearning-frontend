'use client';

import { useState } from 'react';
import { Search, Plus, Edit, Trash2 } from 'lucide-react';
import SchoolModal from './SchoolModal';


interface FeePlan {
  id: string;
  name: string;
  category: 'Tuition' | 'Activity' | 'Transport' | 'Other';
  amount: number;
  frequency: 'Monthly' | 'Quarterly' | 'Annually';
}

interface SchoolConfigData {
  id: string;
  logo: string | null;
  currency: string;
  defaultFeePlanId: string | null;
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

export default function SchoolList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [configurations, setConfigurations] = useState<SchoolConfigData[]>([
    {
      id: '1',
      logo: null,
      currency: 'INR',
      defaultFeePlanId: '1',
    },
    {
      id: '2',
      logo: null,
      currency: 'USD',
      defaultFeePlanId: '2',
    },
  ]);
  const [feePlans] = useState<FeePlan[]>([
    { id: '1', name: 'Standard Tuition', category: 'Tuition', amount: 5000, frequency: 'Monthly' },
    { id: '2', name: 'Sports Activity', category: 'Activity', amount: 2000, frequency: 'Quarterly' },
    { id: '3', name: 'School Bus', category: 'Transport', amount: 3000, frequency: 'Monthly' },
    { id: '4', name: 'Library Fee', category: 'Other', amount: 1000, frequency: 'Annually' },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [editConfig, setEditConfig] = useState<SchoolConfigData | null>(null);

  // Handle configuration submission
  const handleConfigSubmit = (data: { id?: string; logo: string | null; currency: string; defaultFeePlanId: string | null }) => {
    if (data.id) {
      setConfigurations(configs =>
        configs.map(c => (c.id === data.id ? { ...c, ...data } : c))
      );
    } else {
      setConfigurations([...configurations, { ...data, id: (configurations.length + 1).toString() }]);
    }
    setEditConfig(null);
    setShowModal(false);
  };

  // Handle delete configuration
  const handleDeleteConfig = (id: string) => {
    if (confirm('Are you sure you want to delete this configuration?')) {
      setConfigurations(configs => configs.filter(c => c.id !== id));
    }
  };

  // Filter configurations
  const filteredConfigurations = configurations.filter(c => {
    const feePlan = feePlans.find(p => p.id === c.defaultFeePlanId);
    return (
      c.currency.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (feePlan && feePlan.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <div className="w-full p-4 md:p-6 bg-gray-50">
      {showModal && (
        <SchoolModal
          onClose={() => {
            setShowModal(false);
            setEditConfig(null);
          }}
          onSubmit={handleConfigSubmit}
          feePlans={feePlans}
          initialData={editConfig?? undefined}
        />
      )}
      <div className="bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">School </h1>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search configurations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                onClick={() => setShowModal(true)}
              >
                <Plus className="w-5 h-5" />
                Add 
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Logo</th>
                {/* <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Currency</th> */}
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Default Fee Plan</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredConfigurations.map((config, index) => {
                const feePlan = feePlans.find(p => p.id === config.defaultFeePlanId);
                return (
                  <tr key={config.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                        {config.logo ? (
                          <img
                            src={config.logo}
                            alt="School Logo"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <span className={`w-12 h-12 flex items-center justify-center font-medium text-sm ${getColor(index)}`}>
                            {feePlan ? getInitials(feePlan.name) : 'N/A'}
                          </span>
                        )}
                      </div>
                    </td>
                    {/* <td className="px-4 py-4 text-sm text-gray-900">
                      {currencyOptions?.find(c => c.value === config.currency)?.label || config.currency}
                    </td> */}
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {feePlan ? `${feePlan.name} (₹${feePlan.amount.toLocaleString()}, ${feePlan.frequency})` : 'None'}
                    </td>
                    <td className="px-4 py-4 flex gap-2">
                      <Edit
                        className="w-5 h-5 text-green-600 hover:cursor-pointer hover:text-green-700"
                        onClick={() => {
                          setEditConfig(config);
                          setShowModal(true);
                        }}
                      />
                      <Trash2
                        className="w-5 h-5 text-red-600 hover:cursor-pointer hover:text-red-700"
                        onClick={() => handleDeleteConfig(config.id)}
                      />
                    </td>
                  </tr>
                );
              })}
              {filteredConfigurations.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                    No configurations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredConfigurations.map((config, index) => {
            const feePlan = feePlans.find(p => p.id === config.defaultFeePlanId);
            return (
              <div key={config.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                    {config.logo ? (
                      <img
                        src={config.logo}
                        alt="School Logo"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className={`w-12 h-12 flex items-center justify-center font-medium text-sm ${getColor(index)}`}>
                        {feePlan ? getInitials(feePlan.name) : 'N/A'}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Currency</span>
                        {/* <span className="ml-1 text-gray-900 block truncate">
                          {currencyOptions?.find(c => c.value === config.currency)?.label || config.currency}
                        </span> */}
                      </div>
                      <div>
                        <span className="text-gray-500">Fee Plan</span>
                        <span className="ml-1 text-gray-900 block truncate">
                          {feePlan ? `${feePlan.name} (₹${feePlan.amount.toLocaleString()})` : 'None'}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                        onClick={() => {
                          setEditConfig(config);
                          setShowModal(true);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                        onClick={() => handleDeleteConfig(config.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {filteredConfigurations.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No configurations found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}