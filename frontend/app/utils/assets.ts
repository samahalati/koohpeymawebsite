let base = ''

/** Set once by the shop plugin: "" on a server, "." in the static preview. */
export function setAssetBase(url: string) {
  base = url.replace(/\/$/, '')
}

/** The address of a public file or an uploaded image, wherever the app is mounted. */
export function assetUrl(path: string) {
  return base + path
}
