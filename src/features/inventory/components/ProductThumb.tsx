import { useState } from 'react'

interface ProductThumbProps {
  name: string
  imageUrl?: string
}

/** Product image with the name's initial as fallback (no image, or it failed to load). */
export function ProductThumb({ name, imageUrl }: ProductThumbProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (imageUrl && failedUrl !== imageUrl) {
    return (
      <img
        className="thumb"
        src={imageUrl}
        alt=""
        loading="lazy"
        width={36}
        height={36}
        onError={() => setFailedUrl(imageUrl)}
      />
    )
  }

  return (
    <span className="thumb thumb--placeholder" aria-hidden="true">
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
