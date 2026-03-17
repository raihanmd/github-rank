"use client"

import { Home, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { AnalysisResult, DimensionType } from "@/types/shared"
import { AdviceList } from "./AdviceList"
import { DimensionCard } from "./DimensionCard"
import { OverallGrade } from "./OverallGrade"
import { ShareButton } from "./ShareButton"
import { StrengthsGapsList } from "./StrengthsGapsList"

interface ResultPageProps {
  username: string
  initialData: AnalysisResult
}

export function ResultPage({ username, initialData }: ResultPageProps) {
  const dimensions = [
    { type: DimensionType.CONSISTENCY, data: initialData.dimensions[DimensionType.CONSISTENCY] },
    { type: DimensionType.IMPACT, data: initialData.dimensions[DimensionType.IMPACT] },
    { type: DimensionType.BREADTH, data: initialData.dimensions[DimensionType.BREADTH] },
    { type: DimensionType.DEPTH, data: initialData.dimensions[DimensionType.DEPTH] },
    { type: DimensionType.COLLABORATION, data: initialData.dimensions[DimensionType.COLLABORATION] },
    { type: DimensionType.PRESENTATION, data: initialData.dimensions[DimensionType.PRESENTATION] },
  ]

  return (
    <div className="relative min-h-svh overflow-hidden bg-gradient-to-b from-[#06040d] via-[#090b17] to-[#050307] text-white">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -top-24 left-10 h-72 w-72 rounded-full bg-fuchsia-500/30 blur-[120px]" />
        <div className="absolute bottom-0 right-10 h-96 w-96 rounded-full bg-sky-500/20 blur-[140px]" />
      </div>
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pb-24 pt-12">
        <header className="flex items-center justify-between">
          <Button
            variant="ghost"
            className="gap-2 text-white/70 hover:bg-white/10 hover:text-white"
            onClick={() => (window.location.href = "/")}
          >
            <Home className="h-4 w-4" />
            Home
          </Button>
          <div className="flex items-center gap-4">
            <ShareButton username={username} />
            <Button
              className="gap-2 bg-fuchsia-600 hover:bg-fuchsia-500"
              onClick={() => (window.location.href = "/")}
            >
              <Search className="h-4 w-4" />
              Analyze Another
            </Button>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[1fr,1.5fr]">
          <OverallGrade
            grade={initialData.overall_grade}
            score={initialData.overall_score}
            archetype={initialData.developer_archetype}
          />
          <div className="flex flex-col justify-center gap-4 rounded-[32px] border border-white/15 bg-black/40 p-8">
            <h2 className="text-2xl font-semibold text-white">Summary</h2>
            <p className="text-lg leading-relaxed text-white/80">{initialData.summary}</p>
            <p className="text-sm uppercase tracking-widest text-white/40">AI Analysis</p>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-2xl font-semibold text-white">Dimension Scores</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dimensions.map(({ type, data }) => (
              <DimensionCard key={type} dimension={type} data={data} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <StrengthsGapsList strengths={initialData.strengths} gaps={initialData.gaps} />
        </section>

        <section className="flex flex-col gap-6">
          <AdviceList advice={initialData.advice} />
        </section>
      </main>
    </div>
  )
}
