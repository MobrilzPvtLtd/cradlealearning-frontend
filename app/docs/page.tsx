import React from "react";
import api from "@/utils/axiosApi";

interface DocData {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  // Add other fields as needed based on your API response
}

async function getDocsData(): Promise<DocData[]> {
  try {
    // For server-side rendering, we'll use a direct fetch instead of axios
    // since axios might not work in server components
    const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const response = await fetch(`${baseURL}/docs`, {
      next: { revalidate: 300 }, // Revalidate every 5 minutes (300 seconds)
      cache: 'no-store' // Ensure fresh data on each request
    });

    if (!response.ok) {
      throw new Error('Failed to fetch docs');
    }

    const data = await response.json();
    return data?.data || data || [];
  } catch (error) {
    console.error('Error fetching docs:', error);
    return [];
  }
}

export default async function DocsPage() {
  const docs = await getDocsData();
  const lastUpdated = new Date();

  return (
    <div className="p-6 bg-white rounded shadow">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Documentation</h1>
          <p className="text-sm text-gray-500 mt-1">
            Last updated: {lastUpdated.toLocaleString()}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            This page automatically refreshes every 5 minutes
          </p>
        </div>
      </div>

      {docs.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Documentation Available</h3>
          <p className="text-gray-500">Documentation will be updated automatically every 5 minutes.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {docs.map((doc) => (
            <div key={doc.id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">{doc.title}</h2>
                <div className="text-sm text-gray-500">
                  Updated: {new Date(doc.updatedAt).toLocaleDateString()}
                </div>
              </div>
              <div className="prose prose-gray max-w-none">
                <div dangerouslySetInnerHTML={{ __html: doc.content }} />
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="text-xs text-gray-400">
                  Created: {new Date(doc.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
          <p className="text-sm text-blue-700">
            This page uses server-side rendering and automatically revalidates every 5 minutes to ensure you have the latest documentation.
          </p>
        </div>
      </div>
    </div>
  );
}