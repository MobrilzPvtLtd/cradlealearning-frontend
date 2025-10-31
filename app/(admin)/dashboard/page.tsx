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
    
    <>
    <CardDetails stats={stats} loading={loading} error={error} />
    <div className='grid grid-cols-1 md:grid-cols-2 gap-4  items-center py-8'>
      <div className='bg-white'>
        <h2 className='font-semibold text-lg text-gray-800 px-4 pt-4'>Invoices</h2>
        <DoughnutChart
          data={invoiceChart.data}
          labels={invoiceChart.labels}
          title="Invoices"
        />
      </div>
      <div className='bg-white'>
        <h2 className='font-semibold text-lg text-gray-800 px-4 pt-4'>Transaction</h2>
        <DoughnutChart
          data={paymentsChart.data}
          labels={paymentsChart.labels}
          title="Transactions"
        />
      </div> 

    </div>
    {/* <BarChart/> */}
    </>
  );
}

export default Page;
