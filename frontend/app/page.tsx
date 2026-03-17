import { Brain, Clock3, GitBranch, Share2, Shield, Sparkles } from "lucide-react"

import { SearchForm } from "@/components/search/SearchForm"
import { cn } from "@/lib/utils"

const dimensionPreview = [
  {
    name: "Consistency",
    score: 86,
    insight: "52 active weeks with no gaps longer than 9 days.",
  },
  {
    name: "Impact",
    score: 78,
    insight: "Flagship repos adopted by 14 downstream teams.",
  },
  {
    name: "Presentation",
    score: 64,
    insight: "README and project docs show room for polish.",
  },
]

const timeline = [
  { label: "Fetch", detail: "GitHub REST + GraphQL" },
  { label: "Normalize", detail: "Signal weighting" },
  { label: "Score", detail: "Kilo AI JSON" },
  { label: "Advise", detail: "Actionable next build" },
]

const highlights = [
  { label: "< 60s", detail: "Average turnaround", icon: Clock3 },
  { label: "AI scored", detail: "Structured JSON contract", icon: Brain },
  { label: "Share ready", detail: "Public result links", icon: Share2 },
]

export default function Page() {
  return (
    <div className="relative min-h-svh overflow-hidden bg-gradient-to-b from-[#06040d] via-[#090b17] to-[#050307] text-white">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -top-24 left-10 h-72 w-72 rounded-full bg-fuchsia-500/30 blur-[120px]" />
        <div className="absolute bottom-0 right-10 h-96 w-96 rounded-full bg-sky-500/20 blur-[140px]" />
      </div>
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 pb-24 pt-20">
        <section className="grid gap-12 lg:grid-cols-[1.1fr,0.9fr]">
          <div className="space-y-8">
            <button className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/80">
              <Shield className="h-3.5 w-3.5" /> Verified AI Scoring Flow
            </button>
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold leading-tight text-balance text-white sm:text-5xl">
                GitHub intelligence that tells you <span className="text-fuchsia-200">why</span> a profile deserves its grade.
              </h1>
              <p className="max-w-2xl text-lg text-white/70">
                GitRank analyses contribution tempo, repo longevity, collaboration signals, and profile storytelling.
                Everything flows through GitHub APIs + a strict Kilo AI schema so hiring teams and builders can trust the score.
              </p>
            </div>
            <ul className="grid gap-4 text-sm text-white/80 sm:grid-cols-2">
              <li className="flex items-start gap-2">
                <Sparkles className="mt-1 h-4 w-4 text-fuchsia-300" />
                AI-crafted advice that maps strengths + gaps to concrete next steps.
              </li>
              <li className="flex items-start gap-2">
                <GitBranch className="mt-1 h-4 w-4 text-sky-300" />
                Data pulled live from GitHub REST + GraphQL with Upstash rate limiting + Redis caching.
              </li>
              <li className="flex items-start gap-2">
                <Share2 className="mt-1 h-4 w-4 text-emerald-300" />
                Shareable report URLs so candidates can append context to resumes in seconds.
              </li>
              <li className="flex items-start gap-2">
                <Shield className="mt-1 h-4 w-4 text-amber-300" />
                Handles private / zero-repo edge cases and GitHub abuse-rate limits out of the box.
              </li>
            </ul>
            <SearchForm className="max-w-2xl" />
            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map(({ label, detail, icon: Icon }) => (
                <div
                  key={label}
                  className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-white/5 p-4 shadow-[0_10px_40px_rgba(2,3,20,0.35)]"
                >
                  <Icon className="h-5 w-5 text-white" />
                  <div className="text-2xl font-semibold text-white">{label}</div>
                  <p className="text-xs uppercase tracking-wide text-white/60">{detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-6">
            <div className="rounded-[32px] border border-white/15 bg-gradient-to-b from-[#141325] to-[#05040d] p-6 shadow-[0_20px_70px_rgba(2,3,20,0.55)]">
              <div className="flex items-center justify-between text-sm text-white/70">
                <span>Analysis timeline</span>
                <span className="text-white/50">~52s avg</span>
              </div>
              <div className="mt-6 flex flex-col gap-4">
                {timeline.map((item, index) => (
                  <div className="flex items-center gap-4" key={item.label}>
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 bg-white/5 text-sm font-semibold">
                      {(index + 1).toString().padStart(2, "0")}
                    </div>
                    <div>
                      <p className="font-medium text-white">{item.label}</p>
                      <p className="text-xs uppercase tracking-wide text-white/50">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-4">
              {dimensionPreview.map((dimension) => (
                <DimensionCard key={dimension.name} {...dimension} />
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 rounded-[32px] border border-white/10 bg-white/5 p-8 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-2xl font-semibold text-white">How GitRank scores every profile</h2>
            <span className="rounded-full border border-white/30 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/70">
              6 dimensions · Weighted rubric
            </span>
          </div>
          <p className="max-w-4xl text-base text-white/70">
            Each analysis normalizes commits, PRs, issues, languages, README quality, and repo influence. Those signals roll into
            consistency (20%), impact (25%), breadth (15%), depth (20%), collaboration (12%), and presentation (8%).
          </p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dimensionPreview.concat([
              {
                name: "Collaboration",
                score: 71,
                insight: "PR reviews + issues responded within 14h on average.",
              },
              {
                name: "Breadth",
                score: 74,
                insight: "Active repos across AI infra, CLI tools, and education.",
              },
              {
                name: "Depth",
                score: 82,
                insight: "Flagship repo maintained 3+ years with weekly commits.",
              },
            ]).map((dimension) => (
              <DimensionCard key={`${dimension.name}-${dimension.score}`} {...dimension} compact />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function DimensionCard({
  name,
  score,
  insight,
  compact,
}: {
  name: string
  score: number
  insight: string
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-white/15 bg-black/40 p-5 text-white",
        compact && "bg-white/5",
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm uppercase tracking-[0.2em] text-white/60">{name}</p>
        <span className="text-3xl font-semibold">{score}</span>
      </div>
      <p className="text-sm text-white/70">{insight}</p>
    </div>
  )
}
