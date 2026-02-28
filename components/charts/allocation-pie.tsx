"use client"

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts"
import type { HoldingWithPrice } from "@/types"
import { formatCurrency } from "@/lib/utils"

const COLORS = [
  "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981",
  "#6366f1", "#ef4444", "#14b8a6", "#f97316", "#06b6d4",
]

interface AllocationPieProps {
  holdings: HoldingWithPrice[]
}

export function AllocationPie({ holdings }: AllocationPieProps) {
  const data = holdings
    .filter((h) => h.currentValue > 0)
    .map((h) => ({
      name: h.ticker,
      fullName: h.name,
      value: h.currentValue,
    }))
    .sort((a, b) => b.value - a.value)

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
        Chưa có tài sản
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number, _: string, props: { payload?: { fullName?: string } }) => [
            formatCurrency(value),
            props.payload?.fullName ?? "",
          ]}
        />
        <Legend
          formatter={(value) => <span className="text-xs">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
