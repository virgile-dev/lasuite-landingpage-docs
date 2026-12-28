import React from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui-kit-v2/Button'

type UpcomingLink = { title: string; url: string; type?: string }

type UpcomingData = {
  tag?: string
  title?: string
  content?: string
  image?: { src: string; alt: string }
  links?: UpcomingLink[]
  /** other changes in progress, listed under the main one */
  next?: { title: string; items: string[]; link?: UpcomingLink }
}

const newWindow = (url: string) =>
  /^https?:\/\//.test(url) ? '_blank' : undefined

/**
 * Highlights the next major change of a product.
 */
export const Upcoming: React.FC<UpcomingData> = ({
  tag,
  title,
  content,
  image,
  links,
  next,
}) => {
  if (!title) return null

  return (
    <div className="bg-brand-050">
      <div className="max-w-container mx-auto w-[100%] px-6 md:px-3 xl:px-0 py-12 md:py-[120px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          <div>
            {tag && (
              <p className="inline-block rounded bg-brand-550 text-white text-sm font-medium px-2.5 py-1 mb-4">
                {tag}
              </p>
            )}
            <h3 className="text-gray-850 md:text-[2.75rem] text-3xl sm:leading-[42px] md:leading-[48px] font-bold pb-6">
              {title}
            </h3>
            {content && (
              <p className="text-gray-600 text-base md:text-lg">{content}</p>
            )}
            {links && links.length > 0 && (
              <div className="flex flex-col sm:flex-row flex-wrap gap-2 mt-8">
                {links.map((link) => (
                  <Button
                    key={link.url}
                    href={link.url}
                    variant={link.type}
                    target={newWindow(link.url)}
                  >
                    {link.title}
                  </Button>
                ))}
              </div>
            )}
          </div>
          {image && (
            <Image
              src={`/assets/products/${image.src}`}
              alt={image.alt}
              width={680}
              height={452}
              className="w-full h-auto rounded-lg shadow-[0_11px_51.8px_rgba(0,0,0,0.10)]"
            />
          )}
        </div>
        {next && (
          <div className="mt-12 md:mt-16 pt-8 border-t border-brand-200">
            <h4 className="text-xl font-bold pb-4">{next.title}</h4>
            <ul className="list-disc pl-5 m-0 flex flex-col gap-2 text-gray-600 text-base">
              {next.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {next.link && (
              <div className="mt-6">
                <Button
                  href={next.link.url}
                  variant="tertiary_brand_bordered"
                  target={newWindow(next.link.url)}
                >
                  {next.link.title}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Upcoming
