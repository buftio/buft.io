import { collect } from '@/lib/posthog'

export function POST(request: Request) {
  return collect(
    request,
    process.env.POSTHOG_PROJECT_TOKEN,
    process.env.POSTHOG_REGION,
  )
}
