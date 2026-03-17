"use client"

import { CheckCircle2, XCircle } from "lucide-react"

interface StrengthsGapsListProps {
  strengths: string[]
  gaps: string[]
}

export function StrengthsGapsList({ strengths, gaps }: StrengthsGapsListProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <h3 className="flex items-center gap-2 text-xl font-semibold text-white">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          Strengths
        </h3>
        <ul className="flex flex-col gap-3">
          {strengths.map((strength, index) => (
            <li
              key={index}
              className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <span className="text-sm text-white/90">{strength}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-4">
        <h3 className="flex items-center gap-2 text-xl font-semibold text-white">
          <XCircle className="h-5 w-5 text-amber-400" />
          Gaps
        </h3>
        <ul className="flex flex-col gap-3">
          {gaps.map((gap, index) => (
            <li
              key={index}
              className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4"
            >
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <span className="text-sm text-white/90">{gap}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
