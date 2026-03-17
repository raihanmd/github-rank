"use client"

import { Copy, Link2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useState } from "react"

interface ShareButtonProps {
  username: string
}

export function ShareButton({ username }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  const shareUrl = typeof window !== "undefined" ? window.location.href : ""

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      console.error("Failed to copy")
    }
  }

  return (
    <Button
      variant="outline"
      className="gap-2 border-white/20 bg-white/5 text-white hover:bg-white/10"
      onClick={copyToClipboard}
    >
      {copied ? <Copy className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
      {copied ? "Copied!" : "Share Result"}
    </Button>
  )
}
