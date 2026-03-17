"use client"

import { cn } from "@/lib/utils"

interface OverallGradeProps {
  grade: string
  score: number
  archetype: string
}

const gradeColors: Record<string, string> = {
  A: "from-emerald-400 to-emerald-600",
  B: "from-lime-400 to-green-500",
  C: "from-amber-400 to-orange-500",
  D: "from-orange-400 to-red-500",
  F: "from-red-400 to-red-700",
}

export function OverallGrade({ grade, score, archetype }: OverallGradeProps) {
  const gradient = gradeColors[grade] || gradeColors.F

  return (
    <div className="flex flex-col items-center gap-6 rounded-[32px] border border-white/15 bg-gradient-to-b from-[#141325] to-[#05040d] p-8 shadow-[0_20px_70px_rgba(2,3,20,0.55)]">
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br text-7xl font-bold text-white shadow-[0_0_60px_rgba(0,0,0,0.5)]",
            gradient,
          )}
        >
          {grade}
        </div>
        <div className="flex flex-col gap-1">
          <div className="text-6xl font-bold text-white">{score}</div>
          <div className="text-sm uppercase tracking-widest text-white/50">Score</div>
        </div>
      </div>
      <div className="text-center">
        <p className="text-lg font-medium text-white">{archetype}</p>
        <p className="text-sm uppercase tracking-widest text-white/50">Developer Archetype</p>
      </div>
    </div>
  )
}
