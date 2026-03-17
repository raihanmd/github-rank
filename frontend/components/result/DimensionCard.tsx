"use client"

import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { DimensionScore, DimensionType } from "@/types/shared"

interface DimensionCardProps {
  dimension: DimensionType
  data: DimensionScore
}

const dimensionWeights: Record<DimensionType, number> = {
  [DimensionType.CONSISTENCY]: 20,
  [DimensionType.IMPACT]: 25,
  [DimensionType.BREADTH]: 15,
  [DimensionType.DEPTH]: 20,
  [DimensionType.COLLABORATION]: 12,
  [DimensionType.PRESENTATION]: 8,
}

const dimensionColors: Record<DimensionType, string> = {
  [DimensionType.CONSISTENCY]: "bg-fuchsia-500",
  [DimensionType.IMPACT]: "bg-sky-500",
  [DimensionType.BREADTH]: "bg-emerald-500",
  [DimensionType.DEPTH]: "bg-amber-500",
  [DimensionType.COLLABORATION]: "bg-violet-500",
  [DimensionType.PRESENTATION]: "bg-rose-500",
}

export function DimensionCard({ dimension, data }: DimensionCardProps) {
  const weight = dimensionWeights[dimension]
  const color = dimensionColors[dimension]
  const percentage = (data.score / 100) * 100

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-black/40 p-5 text-white">
      <div className="flex items-center justify-between">
        <p className="text-sm uppercase tracking-[0.2em] text-white/60">{data.label}</p>
        <span className="text-3xl font-semibold">{data.score}</span>
      </div>
      <Progress value={percentage} className="h-2" indicatorClassName={color} />
      <p className="text-sm text-white/70">{data.insight}</p>
      <div className="flex items-center justify-between text-xs text-white/40">
        <span>{dimension}</span>
        <span>{weight}% weight</span>
      </div>
    </div>
  )
}
