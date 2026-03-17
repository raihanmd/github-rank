"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useAnalyze, AnalysisError } from "@/hooks/use-analyze"

const USERNAME_PATTERN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i

function getErrorMessage(error: AnalysisError): string {
  switch (error.code) {
    case "user_not_found":
      return "User not found. Please check the username and try again."
    case "rate_limited":
      return "Too many requests. Please wait a moment and try again."
    case "network":
    case "unknown":
      return "Network error. Please check your connection and try again."
    default:
      return error.message || "An unexpected error occurred"
  }
}

export function SearchForm({ className }: { className?: string }) {
  const router = useRouter()
  const [value, setValue] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  const { mutateAsync, isPending, isError, error: apiError, reset } = useAnalyze()

  function validate(handle: string) {
    if (!handle) {
      return "Enter a GitHub username"
    }
    if (handle.length > 39) {
      return "Usernames must be < 40 characters"
    }
    if (!USERNAME_PATTERN.test(handle)) {
      return "Only letters, numbers, and single hyphens are allowed"
    }
    return null
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = value.trim()
    const validationError = validate(trimmed)
    setError(validationError)
    if (validationError) return

    reset()
    setError(null)

    try {
      await mutateAsync(trimmed)
      router.push(`/result/${trimmed}`)
    } catch (err) {
      if (err instanceof AnalysisError) {
        setError(getErrorMessage(err))
      }
    }
  }

  const displayError = isError && apiError ? getErrorMessage(apiError) : error

  return (
    <form
      className={cn(
        "group flex w-full flex-col gap-3 rounded-2xl border border-border/50 bg-background/80 p-4 shadow-[0_20px_70px_rgba(15,15,20,0.25)] backdrop-blur",
        className,
      )}
      onSubmit={onSubmit}
    >
      <label className="text-sm font-medium tracking-wide text-muted-foreground">
        GitHub username
      </label>
      <div className="flex flex-col gap-3 md:flex-row">
        <Input
          required
          aria-label="GitHub username"
          placeholder="owen-wright"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          spellCheck={false}
        />
        <Button
          type="submit"
          className="h-12 min-w-[10rem] text-base font-semibold"
          disabled={isPending}
        >
          {isPending ? "Analyzing..." : "Analyze"}
        </Button>
      </div>
      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
        <p>* Uses GitHub public data only. No write access required.</p>
        {displayError ? <p className="text-destructive">{displayError}</p> : null}
      </div>
    </form>
  )
}
