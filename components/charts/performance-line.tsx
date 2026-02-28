"use client"

import { useState } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import type { ChartDataPoint } from "@/types"
import { formatCurrency } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface PerformanceLineProps {
  data: ChartDataPoint[]
  onRangeChange?: (days: number) => void
  loading?: boolean
}

const RANGES = [
  { label: "7N", days: 7 },
  { label: "30N", days: 30 },
  { label: "90N", days: 90 },
]

export function PerformanceLine({ data, onRangeChange, loading }: PerformanceLineProps) {
  const [activeRange, setActiveRange] = useState(30)

  const handleRange = (days: number) => {
    setActiveRange(days)
    onRangeChange?.(days)
  }

  if (loading) {
    return <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Đang tải...</div>
  }

  if (data.length === 0) {
    return <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Chưa có dữ liệu</div>
  }

  return (
    <div>
      <div className="flex gap-1 mb-4">
        {RANGES.map(({ label, days }) => (
          <Button
            key={days}
            variant={activeRange === days ? "default" : "outline"}
            size="sm"
            onClick={() => handleRange(days)}
          >
            {label}
          </Button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="date"
            tickFormatter={(d) => {
              const date = new Date(d)
              return `${date.getDate()}/${date.getMonth() + 1}`
            }}
            tick={{ fontSize: 11 }}
          />
          <YAxis
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
            tick={{ fontSize: 11 }}
            width={55}
          />
          <Tooltip
            formatter={(value: number) => [formatCurrency(value), "Giá trị"]}
            labelFormatter={(label) => new Date(label).toLocaleDateString("vi-VN")}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
