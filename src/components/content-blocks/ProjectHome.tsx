import React from 'react'
import { Button } from '@/components/ui-kit-v2/Button'

type FileKind = 'text' | 'sheet' | 'pdf'

type ProjectHomeData = {
  title?: string
  content?: string
  /** the folder, as it opens in Fichiers */
  folder?: {
    label: string
    name: string
    files: { name: string; kind: FileKind }[]
  }
  /** the home page of the same project, written in Docs */
  page?: {
    label: string
    icon: string
    name: string
    goal: string
    sections: {
      title: string
      items: {
        icon?: string
        /** set for a link to a file of the folder */
        kind?: FileKind
        name: string
        note?: string
      }[]
    }[]
  }
  links?: { title: string; url: string; type?: string }[]
  /** what is still being built, without a date */
  upcoming?: string
  /** rendered under the comparison, on the same background */
  children?: React.ReactNode
}

const kindColors: Record<FileKind, { line: string; light: string }> = {
  text: { line: '#3A7BDB', light: '#B0CBF2' },
  sheet: { line: '#5B8F35', light: '#B4CFA0' },
  pdf: { line: '#C83F49', light: '#EDB1B5' },
}

const FileIcon: React.FC<{ kind: FileKind }> = ({ kind }) => {
  const { line, light } = kindColors[kind]
  return (
    <svg
      width="20"
      height="24"
      viewBox="0 0 20 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M3 .75h9.7l6.55 6.3V21A2.25 2.25 0 0 1 17 23.25H3A2.25 2.25 0 0 1 .75 21V3A2.25 2.25 0 0 1 3 .75Z"
        fill="#fff"
        stroke="#CFD5DE"
        strokeWidth="1.5"
      />
      <path d="M4.5 11h11" stroke={line} strokeWidth="2" />
      <path d="M4.5 15h11M4.5 19h7" stroke={light} strokeWidth="2" />
      {kind === 'sheet' && (
        <path d="M8 9v11M12 9v11" stroke="#fff" strokeWidth="1.25" />
      )}
    </svg>
  )
}

const panelClasses =
  'min-w-0 bg-white rounded-lg border border-brand-150 shadow-[0_11px_51.8px_rgba(0,0,0,0.08)] p-5 md:p-8'
const panelLabelClasses = 'text-sm font-medium text-brand-650 mb-1'

/**
 * Shows the same project twice: as a folder of files, then as a page that
 * says what the files are for.
 */
export const ProjectHome: React.FC<ProjectHomeData> = ({
  title,
  content,
  folder,
  page,
  links,
  upcoming,
  children,
}) => {
  if (!title || !folder || !page) return null

  return (
    <div className="bg-brand-050">
      <div className="max-w-container mx-auto w-[100%] px-6 md:px-3 xl:px-0 py-12 md:py-[120px]">
        <h3 className="text-gray-850 md:text-[2.75rem] text-3xl sm:leading-[42px] md:leading-[48px] font-bold pb-6">
          {title}
        </h3>
        {content && (
          <p className="text-gray-600 text-base md:text-lg max-w-[800px] mb-8 md:mb-12">
            {content}
          </p>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-4 md:gap-6 items-start">
          <div className={panelClasses}>
            <p className={panelLabelClasses}>{folder.label}</p>
            <h4 className="text-xl font-bold pb-2">{folder.name}</h4>
            <ul role="list" className="list-none p-0 m-0">
              {folder.files.map((file) => (
                <li
                  key={file.name}
                  className="flex items-center gap-3 border-t border-gray-100 first:border-t-0 py-3 text-base text-gray-850"
                >
                  <FileIcon kind={file.kind} />
                  <span className="min-w-0">{file.name}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={panelClasses}>
            <p className={panelLabelClasses}>{page.label}</p>
            <h4 className="text-2xl md:text-3xl font-bold pb-4">
              <span aria-hidden="true">{page.icon} </span>
              {page.name}
            </h4>
            <p className="border-l-2 border-gray-200 pl-4 text-base text-gray-600">
              {page.goal}
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {page.sections.map((section, index) => (
                <div
                  key={section.title}
                  className={
                    index === page.sections.length - 1 ? 'sm:col-span-2' : ''
                  }
                >
                  <h5 className="text-lg font-bold pb-2">{section.title}</h5>
                  <ul
                    role="list"
                    className="list-none p-0 m-0 flex flex-col gap-2 text-base"
                  >
                    {section.items.map((item) => (
                      <li key={item.name} className="flex items-start gap-2.5">
                        {item.kind && <FileIcon kind={item.kind} />}
                        {item.icon && (
                          <span aria-hidden="true">{item.icon}</span>
                        )}
                        <span className="min-w-0">
                          <span className="font-medium text-gray-850">
                            {item.name}
                          </span>
                          {item.note && (
                            <span className="text-gray-550">
                              {' '}
                              : {item.note}
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {links && links.length > 0 && (
            <div className="flex flex-col sm:flex-row flex-wrap gap-2">
              {links.map((link) => (
                <Button
                  key={link.url}
                  href={link.url}
                  variant={link.type}
                  target={/^https?:\/\//.test(link.url) ? '_blank' : undefined}
                >
                  {link.title}
                </Button>
              ))}
            </div>
          )}
          {upcoming && (
            <p className="text-gray-600 text-base lg:max-w-[560px]">
              {upcoming}
            </p>
          )}
        </div>
      </div>
      {children}
    </div>
  )
}

export default ProjectHome
