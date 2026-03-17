"use client"

import { Check, Circle, GitBranch, Sparkles, FileText } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

export type AnalysisStep = "fetching" | "analyzing" | "generating"

interface AnalysisLoadingProps {
  currentStep: AnalysisStep
  className?: string
}

const steps: { key: AnalysisStep; label: string; icon: typeof GitBranch }[] = [
  { key: "fetching", label: "Fetching GitHub data", icon: GitBranch },
  { key: "analyzing", label: "Analyzing profile", icon: Sparkles },
  { key: "generating", label: "Generating report", icon: FileText },
]

function StepIndicator({
  step,
  isActive,
  isComplete,
}: {
  step: (typeof steps)[number]
  isActive: boolean
  isComplete: boolean
}) {
  const Icon = step.icon

  return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          "relative flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-500",
          isComplete
            ? "border-green-500 bg-green-500/20 text-green-500"
            : isActive
              ? "border-fuchsia-500 bg-fuchsia-500/20 text-fuchsia-500"
              : "border-white/20 bg-white/5 text-white/40"
        )}
      >
        {isComplete ? (
          <Check className="h-5 w-5 animate-in zoom-in duration-300" />
        ) : (
          <Icon
            className={cn(
              "h-5 w-5 transition-all duration-500",
              isActive && "animate-pulse"
            )}
          />
        )}
        {isActive && (
          <span className="absolute inset-0 animate-ping rounded-full border-2 border-fuchsia-500/50" />
        )}
      </div>
      <span
        className={cn(
          "text-sm font-medium transition-all duration-300",
          isComplete
            ? "text-green-400"
            : isActive
              ? "text-white"
              : "text-white/40"
        )}
      >
        {step.label}
      </span>
    </div>
  )
}

function getProgressValue(step: AnalysisStep): number {
  switch (step) {
    case "fetching":
      return 20
    case "analyzing":
      return 60
    case "generating":
      return 90
  }
}

export function AnalysisLoading({ currentStep, className }: AnalysisLoadingProps) {
  const progressValue = getProgressValue(currentStep)
  const currentStepIndex = steps.findIndex((s) => s.key === currentStep)

  return (
    <div
      className={cn(
        "relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#06040d] via-[#090b17] to-[#050307] px-6",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -top-24 left-10 h-72 w-72 animate-pulse rounded-full bg-fuchsia-500/30 blur-[120px]" />
        <div className="absolute bottom-0 right-10 h-96 w-96 animate-pulse rounded-full bg-sky-500/20 blur-[140px]" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-12">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10">
            <Sparkles className="h-8 w-8 animate-pulse text-fuchsia-400" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-white">Analyzing GitHub Profile</h1>
            <p className="mt-1 text-sm text-white/60">
              This will only take a moment
            </p>
          </div>
        </div>

        <div className="w-full space-y-6 rounded-2xl border border-white/10 bg-black/40 p-6">
          <Progress
            value={progressValue}
            className="h-1.5 bg-white/10"
            indicatorClassName="bg-gradient-to-r from-fuchsia-500 to-sky-500"
          />

          <div className="space-y-4">
            {steps.map((step, index) => {
              const isComplete = index < currentStepIndex
              const isActive = step.key === currentStep

              return (
                <StepIndicator
                  key={step.key}
                  step={step}
                  isActive={isActive}
                  isComplete={isComplete}
                />
              )
            })}
          </div>
        </div>

        <p className="animate-pulse text-xs text-white/30">
          {currentStep === "fetching" && "Retrieving repositories, commits, and contributions..."}
          {currentStep === "analyzing" && "Evaluating code quality and engagement patterns..."}
          {currentStep === "generating" && "Compiling insights and recommendations..."}
        </p>
      </div>
    </div>
  )
}
