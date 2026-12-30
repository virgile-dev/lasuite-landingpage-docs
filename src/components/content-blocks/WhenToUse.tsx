import React from 'react'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import { Button } from '@/components/ui-kit-v2/Button'
import {
  DocumentQuiz,
  type Answer,
  type QuizLabels,
  type QuizQuestion,
} from '@/components/content-blocks/DocumentQuiz'

type WhenToUseData = {
  title?: string
  content?: string
  tools?: Record<Answer, string>
  /** in the order of the quiz; without a situation, only shown in the table */
  documents?: (Omit<QuizQuestion, 'situation'> & { situation?: string })[]
  quiz?: QuizLabels
  table?: { title: string; document: string; tool: string; reason: string }
  footnote?: string
  link?: { title: string; url: string }
}

const tableOrder: Answer[] = ['docs', 'both', 'word']

/**
 * Tells which tool fits which document: a short quiz, then all the answers in
 * a table for those who would rather read.
 */
export const WhenToUse: React.FC<WhenToUseData> = ({
  title,
  content,
  tools,
  documents,
  quiz,
  table,
  footnote,
  link,
}) => {
  if (!tools || !documents || !quiz || !table) return null

  const questions = documents.filter((doc): doc is QuizQuestion =>
    Boolean(doc.situation)
  )
  const rows = tableOrder.flatMap((answer) =>
    documents.filter((doc) => doc.answer === answer)
  )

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
      <DocumentQuiz questions={questions} tools={tools} labels={quiz} />
      <details className="group mt-4 rounded-lg border border-gray-100 overflow-hidden">
        <summary className="flex items-center justify-between gap-4 px-4 md:px-6 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-base font-medium text-gray-600 hover:bg-gray-025 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-550 focus-visible:ring-inset">
          {table.title}
          <KeyboardArrowDownIcon
            fontSize="small"
            className="shrink-0 text-gray-550 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        {/* lets people scroll to the last column when they enlarge the text */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border-t border-gray-100 text-left">
            <caption className="sr-only">{title}</caption>
            <thead className="bg-gray-025 text-sm text-gray-600">
              <tr>
                <th scope="col" className="font-medium px-4 md:px-6 py-3">
                  {table.document}
                </th>
                <th scope="col" className="font-medium px-4 md:px-6 py-3">
                  {table.tool}
                </th>
                <th
                  scope="col"
                  className="hidden md:table-cell font-medium px-6 py-3"
                >
                  {table.reason}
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
                        row.answer === 'word'
                          ? 'bg-gray-050 text-gray-650'
                          : 'bg-brand-050 text-brand-650'
                      }`}
                    >
                      {tools[row.answer]}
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
      </details>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mt-6">
        {footnote && <p className="text-gray-550 text-base">{footnote}</p>}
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
