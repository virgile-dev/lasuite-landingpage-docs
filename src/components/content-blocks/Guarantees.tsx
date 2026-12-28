import React from 'react'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import { Raw } from '@/components/Raw'

type GuaranteesData = {
  title?: string
  warning?: { title: string; content: string }
  items?: { title: string; description: string }[]
}

/**
 * Hosting, security and compliance facts for IT and security officers,
 * with the usage limits stated first.
 */
export const Guarantees: React.FC<GuaranteesData> = ({
  title,
  warning,
  items,
}) => {
  if (!items || items.length === 0) return null

  return (
    <div className="max-w-container mx-auto w-[100%] px-6 md:px-3 xl:px-0 pb-12 md:pb-[120px]">
      {title && (
        <h3 className="text-gray-850 text-3xl font-bold pb-6 md:pb-8">
          {title}
        </h3>
      )}
      {warning && (
        <div className="flex items-start gap-3 rounded-lg bg-warning-1 text-warning-text p-4 md:p-6 mb-6 md:mb-8">
          <WarningAmberIcon className="shrink-0" aria-hidden="true" />
          <div>
            <h4 className="!text-warning-text text-base font-bold">
              {warning.title}
            </h4>
            <p className="text-base">{warning.content}</p>
          </div>
        </div>
      )}
      <ul
        role="list"
        className="list-none p-0 m-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 md:gap-y-10"
      >
        {items.map((item) => (
          <li key={item.title} className="border-t border-gray-100 pt-4">
            <h4 className="text-lg font-bold">{item.title}</h4>
            <Raw className="text-gray-550 text-base mt-1">
              {item.description}
            </Raw>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Guarantees
