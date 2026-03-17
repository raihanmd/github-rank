import { notFound } from "next/navigation"

import { ResultPage } from "@/components/result/ResultPage"
import { getResult } from "@/lib/api"
import type { AnalysisResult } from "@/types/shared"

interface PageProps {
  params: Promise<{ username: string }>
}

export default async function Page({ params }: PageProps) {
  const { username } = await params

  try {
    const data = await getResult(username)
    
    if (!data) {
      notFound()
    }

    return <ResultPage username={username} initialData={data} />
  } catch (error) {
    notFound()
  }
}
