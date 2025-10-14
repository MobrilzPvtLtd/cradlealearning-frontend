import BarChart from '@/components/dashboard/BarChart';
import CardDetails from '@/components/dashboard/CardDetails';
import DoughnutChart from '@/components/dashboard/DoughnutChart';
import React from 'react';

function Page() {
  const data = [10, 20, 30];
  const labels = ['Red', 'Blue', 'Yellow'];
  return (
    
    <>
    <CardDetails/>
    <div className='grid grid-cols-1 md:grid-cols-3 gap-4  items-center py-8'>
      <div className='bg-white'>
        <h2 className='font-semibold text-lg text-gray-800 px-4 pt-4'>Invoices</h2>
        <DoughnutChart
        data={data}
        labels={labels}
        title="Sample Doughnut Chart"
        />
      </div>
      <div className='bg-white'>
        <h2 className='font-semibold text-lg text-gray-800 px-4 pt-4'>Payments</h2>
        <DoughnutChart
        data={data}
        labels={labels}
        title="Sample Doughnut Chart"
        />
      </div>
      <div className='bg-white'>
        <h2 className='font-semibold text-lg text-gray-800 px-4 pt-4'>Transaction</h2>
        <DoughnutChart
        data={data}
        labels={labels}
        title="Sample Doughnut Chart"
        />
      </div>

    </div>
    <BarChart/>
    </>
  );
}

export default Page;
