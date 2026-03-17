"use client"

import { AlertCircle, ArrowRight, CheckCircle2, Info } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Advice, AdviceImpact } from "@/types/shared"

interface AdviceListProps {
  advice: Advice[]
}

const impactConfig: Record<AdviceImpact, { color: string; icon: typeof Info; label: string }> = {
  [AdviceImpact.HIGH]: {
    color: "bg-red-500/20 text-red-300 border-red-500/30",
    icon: AlertCircle,
    label: "High Impact",
  },
  [AdviceImpact.MEDIUM]: {
    color: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    icon: ArrowRight,
    label: "Medium Impact",
  },
  [AdviceImpact.LOW]: {
    color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    icon: CheckCircle2,
    label: "Low Impact",
  },
}

export function AdviceList({ advice }: AdviceListProps) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-xl font-semibold text-white">Actionable Advice</h3>
      <div className="grid gap-4">
        {advice.map((item, index) => {
          const config = impactConfig[item.impact]
          const Icon = config.icon
          return (
            <div
              key={index}
              className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-black/40 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h4 className="font-medium text-white">{item.title}</h4>
                  <p className="text-sm text-white/70">{item.action}</p>
                </div>
                <Badge className={cn("flex items-center gap-1 border", config.color)}>
                  <Icon className="h-3 w-3" />
                  {config.label}
                </Badge>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
