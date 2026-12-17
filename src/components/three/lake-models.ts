export const models = ['/sitting.glb', '/rock.glb']

// Let the 3D loader consume exactly the requests the landing page starts.
// WebKit can download both files twice with link preloads for fetch().
let pending: Map<string, Promise<Response>> | undefined
export function warmModels() {
  if (!pending)
    pending = new Map(
      models.map((url) => [url, fetch(url).catch(() => Response.error())]),
    )
  return pending
}
