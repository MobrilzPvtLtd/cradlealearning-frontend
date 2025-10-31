"use client";
import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

interface DoughnutChartProps {
  data: number[];
  labels: string[];
  backgroundColors?: string[];
  title?: string;
}

const DoughnutChart: React.FC<DoughnutChartProps> = ({
  data,
  labels,
  // default 4-color palette
  backgroundColors = [
    'rgba(59,130,246,0.8)', // blue
    'rgba(16,185,129,0.8)', // green
    'rgba(234,88,12,0.8)',  // orange
    'rgba(239,68,68,0.8)', // red
  ],
  title = 'Doughnut Chart',
}) => {
  const chartRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (chartRef.current) {
      // Destroy existing chart instance if it exists
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }

      // Create new chart instance
      chartInstanceRef.current = new Chart(chartRef.current, {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [{
            data: data,
            // Ensure we use a 4-color palette: repeat palette if there are more slices
            backgroundColor: data.map((_, i) => backgroundColors[i % backgroundColors.length]),
            // white border for each slice
            borderColor: data.map(() => '#ffffff'),
            borderWidth: 2,
            hoverOffset: 20,
            borderAlign: 'center',
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
            },
            title: {
              display: true,
              text: title,
              font: {
                size: 18,
              },
            },
          },
          cutout: '50%', // Default for doughnut chart
          animation: {
            animateRotate: true,
            animateScale: true,
          },
        },
      });
    }

    // Cleanup on unmount
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [data, labels, backgroundColors, title]);

  return (
    <div className="w-full max-w-md mx-auto p-4">
      <div className=" h-80">
        <canvas ref={chartRef} />
      </div>
    </div>
  );
};

export default DoughnutChart;