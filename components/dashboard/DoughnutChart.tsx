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
  backgroundColors = ['rgba(255, 99, 132, 0.6)', 'rgba(54, 162, 235, 0.6)', 'rgba(255, 206, 86, 0.6)'],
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
            backgroundColor: backgroundColors,
            borderColor: ['#fff'],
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
      <div className="relative h-80">
        <canvas ref={chartRef} />
      </div>
    </div>
  );
};

export default DoughnutChart;