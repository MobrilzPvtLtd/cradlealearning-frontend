"use client"
import { BookOpenText, UserRoundPen, Users, UserStar } from 'lucide-react'
import React from 'react'

interface Stats {
  cashiers?: number
  parents?: number
  students?: number
  classes?: number
}

interface CardDetailsProps {
  stats?: Stats | null
  loading?: boolean
  error?: string | null
}

const StatCard = ({ icon: Icon, label, value, loading, gradientFrom, gradientTo }: any) => (
  <div className={`relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 border border-white/20 bg-gradient-to-br ${gradientFrom} ${gradientTo} backdrop-blur-sm group`}>
    {/* Animated gradient background */}
    <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    
    <div className="relative z-10">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-white/70 mb-2 uppercase tracking-wide">{label}</p>
          <h4 className="text-4xl font-bold text-white">
            {loading ? (
              <span className="inline-block w-12 h-10 bg-white/20 rounded animate-pulse" />
            ) : (
              value ?? 0
            )}
          </h4>
        </div>
        <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm group-hover:bg-white/30 transition-colors">
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  </div>
)

function CardDetails({ stats, loading, error }: CardDetailsProps) {
  console.log('Stats in CardDetails:', stats, loading, error);
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
      <StatCard
        icon={UserRoundPen}
        label="Cashiers"
        value={stats?.cashiers}
        loading={loading}
        gradientFrom="from-emerald-400"
        gradientTo="to-teal-600"
      />
      <StatCard
        icon={UserStar}
        label="Parents"
        value={stats?.parents}
        loading={loading}
        gradientFrom="from-blue-400"
        gradientTo="to-blue-600"
      />
      <StatCard
        icon={Users}
        label="Students"
        value={stats?.students}
        loading={loading}
        gradientFrom="from-violet-400"
        gradientTo="to-purple-600"
      />
      <StatCard
        icon={BookOpenText}
        label="Classes"
        value={stats?.classes}
        loading={loading}
        gradientFrom="from-orange-400"
        gradientTo="to-red-600"
      />
    </div>
  )
}

export default CardDetails

