import React from 'react'
import { useTranslations } from '@/locales/useTranslations'

type TemplateLinksData = {
  title?: string
  items?: {
    icon: string
    title: string
    description: string
    url: string
  }[]
}

/**
 * Grid of links to public docs that can be duplicated.
 */
export const TemplateLinks: React.FC<TemplateLinksData> = ({
  title,
  items,
}) => {
  const t = useTranslations({ useFallback: true })
  if (!items || items.length === 0) return null

  return (
    <div className="max-w-container mx-auto w-[100%] px-3 xl:px-0 pb-12 md:pb-[120px]">
      {title && (
        <h4 className="text-[1.5rem] font-bold px-3 md:px-0 pb-4 md:pb-6">
          {title}
        </h4>
      )}
      <ul
        role="list"
        className="list-none p-0 m-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4"
      >
        {items.map((item) => (
          <li key={item.url} className="flex">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full items-start gap-3 bg-white border border-greyscale-200 rounded-lg p-4 transition-colors hover:border-brand-350"
            >
              <span className="text-xl" aria-hidden="true">
                {item.icon}
              </span>
              <span>
                <span className="block text-base font-medium text-gray-850 group-hover:text-brand-650">
                  {item.title}
                </span>
                <span className="block text-sm text-gray-550">
                  {item.description}
                </span>
                <span className="sr-only"> - {t('common.new_window')}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TemplateLinks
