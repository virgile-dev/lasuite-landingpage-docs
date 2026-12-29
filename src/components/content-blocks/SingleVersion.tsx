import React from 'react'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import HistoryIcon from '@mui/icons-material/History'
import LinkIcon from '@mui/icons-material/Link'

type SingleVersionData = {
  title?: string
  content?: string
  before?: { title: string; files: string[]; conclusion: string }
  after?: {
    title: string
    document: string
    status: string
    /** lines being written right now, each with its author's cursor */
    live: { text: string; person: string }[]
    history: string
    conclusion: string
  }
}

/** same colors as the collaborators' cursors in the product visuals */
const cursorClasses = [
  'bg-[#2F7D32]',
  'bg-[#A8483B]',
  'bg-[#0E7490]',
  'bg-[#7B4FA3]',
]

const cardClasses = 'flex flex-col rounded-lg border p-6 md:p-8'
const cardTitleClasses = 'text-xl font-bold mb-4'
const conclusionClasses = 'mt-auto pt-6 text-base font-medium text-gray-850'

/**
 * Compares the copies of a file sent by email with a single doc that
 * several people write at the same time.
 */
export const SingleVersion: React.FC<SingleVersionData> = ({
  title,
  content,
  before,
  after,
}) => {
  if (!title || !before || !after) return null

  return (
    <div className="max-w-container mx-auto w-[100%] px-6 md:px-3 xl:px-0 py-12 md:py-[120px]">
      <h3 className="text-gray-850 md:text-[2.75rem] text-3xl sm:leading-[42px] md:leading-[48px] font-bold pb-6 text-balance">
        {title}
      </h3>
      {content && (
        <p className="text-gray-550 text-base md:text-lg max-w-[800px] mb-8 md:mb-12">
          {content}
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div className={`${cardClasses} bg-gray-025 border-gray-100`}>
          <h4 className={cardTitleClasses}>{before.title}</h4>
          <ul role="list" className="list-none p-0 m-0 flex flex-col gap-2">
            {before.files.map((file) => (
              <li
                key={file}
                className="flex items-center gap-2 bg-white border border-gray-100 rounded px-3 py-2 text-sm text-gray-600"
              >
                <AttachFileIcon
                  fontSize="small"
                  className="shrink-0 rotate-45 text-gray-400"
                  aria-hidden="true"
                />
                <span className="min-w-0 break-all">{file}</span>
              </li>
            ))}
          </ul>
          <p className={conclusionClasses}>{before.conclusion}</p>
        </div>
        <div className={`${cardClasses} bg-brand-050 border-brand-150`}>
          <h4 className={cardTitleClasses}>{after.title}</h4>
          <div className="bg-white border border-brand-150 rounded px-4 py-4 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
            <div className="flex items-center gap-3">
              <LinkIcon
                className="shrink-0 text-brand-550"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-base font-medium text-gray-850">
                  {after.document}
                </p>
                <p className="text-sm text-gray-550">{after.status}</p>
              </div>
            </div>
            <ul
              role="list"
              className="list-none p-0 m-0 mt-4 pt-4 border-t border-gray-100 flex flex-col gap-3"
            >
              {after.live.map(({ text, person }, index) => {
                const cursor = cursorClasses[index % cursorClasses.length]
                return (
                  <li
                    key={person}
                    className="flex items-center text-base text-gray-850"
                  >
                    {text}
                    <span
                      className={`ml-0.5 h-6 w-0.5 shrink-0 ${cursor}`}
                      aria-hidden="true"
                    />
                    <span
                      className={`rounded-r px-2 py-0.5 text-sm font-medium text-white ${cursor}`}
                    >
                      {person}
                    </span>
                  </li>
                )
              })}
            </ul>
            <p className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3 text-sm text-gray-600">
              <HistoryIcon
                fontSize="small"
                className="shrink-0 text-gray-400"
                aria-hidden="true"
              />
              {after.history}
            </p>
          </div>
          <p className={conclusionClasses}>{after.conclusion}</p>
        </div>
      </div>
    </div>
  )
}

export default SingleVersion
