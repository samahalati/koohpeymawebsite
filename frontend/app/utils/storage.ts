/** localStorage that falls back to memory where the browser forbids it, and never throws. */
const PREFIX = 'summit.', memory = new Map<string, string>()

function attempt<T>(action: () => T): T | undefined {
  try { return action() }
  catch { return undefined }
}

export const storage = {
  read<T>(key: string, fallback: T): T {
    const raw = attempt(() => localStorage.getItem(PREFIX + key)) ?? memory.get(key)
    return raw === undefined || raw === null ? fallback : attempt(() => JSON.parse(raw) as T) ?? fallback
  },
  write(key: string, value: unknown) {
    const raw = JSON.stringify(value)
    memory.set(key, raw)
    attempt(() => localStorage.setItem(PREFIX + key, raw))
  },
}
