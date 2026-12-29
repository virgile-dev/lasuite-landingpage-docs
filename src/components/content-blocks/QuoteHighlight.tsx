import React from 'react'
import Image from 'next/image'

type QuoteHighlightData = {
  quote?: string
  author?: string
  role?: string
  avatar?: { src: string }
}

/**
 * A single signed quote, placed next to the use it illustrates.
 */
export const QuoteHighlight: React.FC<QuoteHighlightData> = ({
  quote,
  author,
  role,
  avatar,
}) => {
  if (!quote || !author) return null

  return (
    <div className="max-w-container mx-auto w-[100%] px-3 xl:px-0 pb-12 md:pb-[120px]">
      <figure className="m-0 bg-white border border-greyscale-200 rounded-lg p-6 md:p-8">
        <blockquote className="m-0 text-lg md:text-xl font-medium text-gray-850 max-w-[960px]">
          <p>« {quote} »</p>
        </blockquote>
        <figcaption className="mt-6 flex items-center gap-4">
          {avatar?.src && (
            <Image
              src={`/assets/products/${avatar.src}`}
              alt=""
              width={48}
              height={48}
              className="h-12 w-12 shrink-0 rounded-full object-cover"
            />
          )}
          <span>
            <span className="block text-base font-bold text-gray-850">
              {author}
            </span>
            {role && (
              <span className="block text-sm text-gray-550">{role}</span>
            )}
          </span>
        </figcaption>
      </figure>
    </div>
  )
}

export default QuoteHighlight
