import React from 'react'
import { Button } from '@/components/ui-kit-v2/Button'

type WhenToUseData = {
  title?: string
  content?: string
  headers?: { document: string; tool: string; reason: string }
  rows?: {
    document: string
    tool: string
    /** true when the document belongs in the product */
    docs: boolean
    reason: string
  }[]
  footnote?: string
  /** what is still being built, without a date */
  upcoming?: string
  link?: { title: string; url: string }
}

/**
 * Table that tells which tool fits which document.
 * On small screens the reason moves under the document name.
 */
export const WhenToUse: React.FC<WhenToUseData> = ({
  title,
  content,
  headers,
  rows,
  footnote,
  upcoming,
  link,
}) => {
  if (!headers || !rows || rows.length === 0) return null

  return (
    <div className="max-w-container mx-auto w-[100%] px-6 md:px-3 xl:px-0 pb-12 md:pb-[120px]">
      {title && (
        <h3 className="text-gray-850 md:text-[2.75rem] text-3xl sm:leading-[42px] md:leading-[48px] font-bold pb-6">
          {title}
        </h3>
      )}
      {content && (
        <p className="text-gray-550 text-base md:text-lg max-w-[800px] mb-8 md:mb-12">
          {content}
        </p>
      )}
      <div className="rounded-lg border border-gray-100 overflow-hidden">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{title}</caption>
          <thead className="bg-gray-025 text-sm text-gray-600">
            <tr>
              <th scope="col" className="font-medium px-4 md:px-6 py-3">
                {headers.document}
              </th>
              <th scope="col" className="font-medium px-4 md:px-6 py-3">
                {headers.tool}
              </th>
              <th
                scope="col"
                className="hidden md:table-cell font-medium px-6 py-3"
              >
                {headers.reason}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.document}
                className="border-t border-gray-100 align-top md:align-middle"
              >
                <th
                  scope="row"
                  className="px-4 md:px-6 py-4 text-base font-medium text-gray-850"
                >
                  {row.document}
                  <span className="md:hidden block mt-1 text-sm font-normal text-gray-550">
                    {row.reason}
                  </span>
                </th>
                <td className="px-4 md:px-6 py-4">
                  <span
                    className={`inline-block rounded px-2.5 py-1 text-sm font-medium ${
                      row.docs
                        ? 'bg-brand-050 text-brand-650'
                        : 'bg-gray-050 text-gray-650'
                    }`}
                  >
                    {row.tool}
                  </span>
                </td>
                <td className="hidden md:table-cell px-6 py-4 text-base text-gray-550">
                  {row.reason}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mt-6">
        <div className="flex flex-col gap-2 text-gray-550 text-base">
          {footnote && <p>{footnote}</p>}
          {upcoming && <p>{upcoming}</p>}
        </div>
        {link && (
          <Button
            href={link.url}
            variant="tertiary_brand_bordered"
            target="_blank"
            className="shrink-0"
          >
            {link.title}
          </Button>
        )}
      </div>
    </div>
  )
}

export default WhenToUse
