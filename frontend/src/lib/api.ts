const BASE = ''

export async function apiGet<T>(path: string): Promise<T> {
  const r = await fetch(`${BASE}${path}`)
  if (!r.ok) throw new Error(await r.text())
  return r.json() as Promise<T>
}

export async function apiSend<T>(path: string, method: string, body?: unknown): Promise<T | void> {
  const r = await fetch(`${BASE}${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (r.status === 204) return
  if (!r.ok) throw new Error(await r.text())
  if (r.headers.get('content-length') === '0' || r.status === 205) return
  const text = await r.text()
  if (!text) return
  return JSON.parse(text) as T
}
