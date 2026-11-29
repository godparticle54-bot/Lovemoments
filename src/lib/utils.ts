const CODE_ALPHABET =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'

/** Generate a unique random 8-character public code (no look-alike chars). */
export function generatePublicCode(): string {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join(
    '',
  )
}

/** Full public share URL for a published project. */
export function publicUrl(code: string): string {
  return `${window.location.origin}/b/${code}`
}

/**
 * Compress an image file in the browser before upload:
 * downscales to at most 1600px on the long side and re-encodes as JPEG.
 * Returns the compressed File and a local preview URL.
 */
export async function compressImage(
  file: File,
  maxSize = 1600,
  quality = 0.82,
): Promise<{ file: File; previewUrl: string }> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available in this browser.')
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', quality),
  )
  if (!blob) throw new Error('Could not compress this image.')

  const outName = file.name.replace(/\.[^.]+$/, '') + '.jpg'
  const compressed = new File([blob], outName, { type: 'image/jpeg' })
  return { file: compressed, previewUrl: URL.createObjectURL(compressed) }
}

export function formatCountdown(target: Date): {
  days: number
  hours: number
  minutes: number
  seconds: number
  passed: boolean
} {
  const diff = target.getTime() - Date.now()
  const passed = diff <= 0
  const abs = Math.abs(diff)
  return {
    days: Math.floor(abs / 86_400_000),
    hours: Math.floor(abs / 3_600_000) % 24,
    minutes: Math.floor(abs / 60_000) % 60,
    seconds: Math.floor(abs / 1_000) % 60,
    passed,
  }
}

/** Copy text to the clipboard, with a fallback for webviews that block the Clipboard API. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    } catch {
      return false
    }
  }
}
