"use client";

import CardDetails from '@/components/dashboard/CardDetails';
import DoughnutChart from '@/components/dashboard/DoughnutChart';
import React, { useEffect, useState } from 'react';
import api from '@/utils/axiosApi';

interface Stats {
  cashiers?: number;
  parents?: number;
  students?: number;
  classes?: number;
}

function Page() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [invoiceChart, setInvoiceChart] = useState<{ labels: string[]; data: number[] }>({ labels: ['A','B','C'], data: [10,20,30] });
  const [paymentsChart, setPaymentsChart] = useState<{ labels: string[]; data: number[] }>({ labels: ['A','B','C'], data: [10,20,30] });
  // transactions chart is not currently rendered; keep server call but don't store if unused

  useEffect(() => {
    let mounted = true;
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/stats/totals');
        const data = res.data?.data ?? res.data ?? null;
        if (mounted) setStats(data);
      } catch (err) {
        console.error('Failed to load stats', err);
        if (mounted) setError('Failed to load stats');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchStats();
    // fetch all chart breakdowns with a single call
    const fetchCharts = async () => {
      try {
        const res = await api.get('/stats');
        const payload = res.data?.data ?? res.data ?? res;

        const payloadObj = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};

        const toChart = (obj: unknown): { labels: string[]; data: number[] } => {
          if (!obj) return { labels: ['A','B','C'], data: [10, 20, 30] };

          // If object has a byStatus breakdown (common for invoices)
          if (typeof obj === 'object' && obj !== null && 'byStatus' in (obj as Record<string, unknown>)) {
            const byStatus = (obj as Record<string, unknown>)['byStatus'];
            if (byStatus && typeof byStatus === 'object') {
              const labels = Object.keys(byStatus as Record<string, unknown>);
              const data = labels.map((k) => Number((byStatus as Record<string, unknown>)[k] ?? 0));
              return { labels, data };
            }
          }

          // labels/data structure
          if (typeof obj === 'object' && obj !== null) {
            const o = obj as Record<string, unknown>;
            if (Array.isArray(o['labels']) && Array.isArray(o['data'])) {
              return { labels: o['labels'] as string[], data: (o['data'] as unknown[]).map((v) => Number(v ?? 0)) };
            }
          }

          // payments object with count/total
          if (typeof obj === 'object' && obj !== null) {
            const o = obj as Record<string, unknown>;
            const hasCount = typeof o['count'] === 'number';
            const hasTotal = typeof o['total'] === 'number';
            if (hasCount || hasTotal) {
              const labels: string[] = [];
              const data: number[] = [];
              if (hasCount) {
                labels.push('Count');
                data.push(Number(o['count']));
              }
              if (hasTotal) {
                labels.push('Total');
                data.push(Number(o['total']));
              }
              return { labels: labels.length ? labels : ['A','B'], data: data.length ? data : [0, 0] };
            }
          }

          // object map
          if (typeof obj === 'object' && obj !== null && !Array.isArray(obj)) {
            const o = obj as Record<string, unknown>;
            const labels = Object.keys(o);
            const data = labels.map((k) => Number(o[k] ?? 0));
            return { labels, data };
          }

          // array of numbers
          if (Array.isArray(obj) && obj.every((v: unknown) => typeof v === 'number')) {
            return { labels: obj.map((_: unknown, i: number) => `Bucket ${i + 1}`), data: obj as number[] };
          }

          return { labels: ['A','B','C'], data: [10, 20, 30] };
        };

        // Try common property names on a normalized payload object
        const invoiceObj = (payloadObj['invoices'] ?? payloadObj['invoice'] ?? payloadObj['invoiceBreakdown'] ?? payloadObj['invoicesBreakdown']) as unknown;
        const paymentsObj = (payloadObj['payments'] ?? payloadObj['paymentBreakdown'] ?? payloadObj['paymentsBreakdown']) as unknown;

        setInvoiceChart(toChart(invoiceObj));
        setPaymentsChart(toChart(paymentsObj));
      } catch (err) {
        console.warn('chart fetch failed', err);
        // keep defaults
      }
    };
    fetchCharts();
    return () => {
      mounted = false;
    };
  }, []);

  const data = [10, 20, 30];
  const labels = ['Red', 'Blue', 'Yellow'];
  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Dashboard
        </h1>
        <p className="text-gray-500 dark:text-gray-400">Welcome back! Here's your performance overview.</p>
      </div>

      {/* Stats Cards */}
      <CardDetails stats={stats} loading={loading} error={error} />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
        {/* Invoices Chart Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100 dark:border-gray-700">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-gray-700 dark:to-gray-800 px-6 py-5 border-b border-gray-200 dark:border-gray-700">
            <h2 className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-3">
              <div className="w-3 h-3 bg-blue-500 rounded-full" />
              Invoice Overview
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Distribution by status</p>
          </div>
          <div className="p-6">
            <DoughnutChart
              data={invoiceChart.data}
              labels={invoiceChart.labels}
              title="Invoices"
            />
          </div>
        </div>

        {/* Transactions Chart Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100 dark:border-gray-700">
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-gray-700 dark:to-gray-800 px-6 py-5 border-b border-gray-200 dark:border-gray-700">
            <h2 className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-3">
              <div className="w-3 h-3 bg-purple-500 rounded-full" />
              Transaction Summary
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Payment analytics</p>
          </div>
          <div className="p-6">
            <DoughnutChart
              data={paymentsChart.data}
              labels={paymentsChart.labels}
              title="Transactions"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Page;
