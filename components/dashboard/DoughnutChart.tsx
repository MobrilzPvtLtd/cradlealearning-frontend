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
  // Modern gradient color palette
  backgroundColors = [
    'rgba(59, 130, 246, 0.9)',    // blue
    'rgba(168, 85, 247, 0.9)',    // purple
    'rgba(236, 72, 153, 0.9)',    // pink
    'rgba(34, 197, 94, 0.9)',     // green
  ],
  title = 'Chart',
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
            backgroundColor: data.map((_, i) => backgroundColors[i % backgroundColors.length]),
            borderColor: '#ffffff',
            borderWidth: 3,
            hoverOffset: 12,
            borderAlign: 'center',
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                font: {
                  size: 13,
                  weight: 600 as const,
                },
                padding: 20,
                usePointStyle: true,
                pointStyle: 'circle',
                color: '#6B7280',
              },
            },
            title: {
              display: false,
            },
            tooltip: {
              backgroundColor: 'rgba(31, 41, 55, 0.9)',
              padding: 12,
              titleFont: { size: 14, weight: 'bold' },
              bodyFont: { size: 13 },
              borderColor: 'rgba(255, 255, 255, 0.2)',
              borderWidth: 1,
              displayColors: true,
            },
          },
          cutout: '65%',
          animation: {
            animateRotate: true,
            animateScale: true,
            duration: 800,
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
  }, [data, labels, backgroundColors]);

  return (
    <div className="w-full">
      <div className="h-80 flex items-center justify-center">
        <canvas ref={chartRef} />
      </div>
    </div>
  );
};

export default DoughnutChart;
