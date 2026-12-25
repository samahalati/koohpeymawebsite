let base = ''

/** Set once by the shop plugin: "" on a server, "." in the static preview. */
export function setAssetBase(url: string) {
  base = url.replace(/\/$/, '')
}

/** The address of a public file or an uploaded image, wherever the app is mounted. */
export function assetUrl(path: string) {
  return path.startsWith('/') ? base + path : path
}

const localFiles = new Map<string, Blob>()

/** An address for a file that was chosen but not uploaded yet, usable wherever an uploaded one is. */
export function localUrl(file: Blob) {
  const url = URL.createObjectURL(file)
  localFiles.set(url, file)
  return url
}

export const localFile = (url: string) => localFiles.get(url)

export function forgetLocal(url: string) {
  if (localFiles.delete(url)) URL.revokeObjectURL(url)
}
