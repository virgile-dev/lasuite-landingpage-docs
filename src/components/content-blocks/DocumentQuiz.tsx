import React, { useEffect, useId, useRef, useState } from 'react'
import Image from 'next/image'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn'
import { Button } from '@/components/ui-kit-v2/Button'
import docsLogo from '@/assets/products/logo-docs.svg'

export type Tool = 'docs' | 'word'
export type Answer = Tool | 'both'

export type QuizQuestion = {
  document: string
  situation: string
  answer: Answer
  reason: string
}

export type QuizLabels = {
  /** {current} and {total} are replaced */
  progress: string
  prompt: string
  hint: string
  /** {left} and {right} are replaced by the keys */
  keyboardHint: string
  /** the keys as screen readers should read them */
  keyNames: { left: string; right: string }
  choose: string
  yourAnswer: string
  /** reads the tick */
  rightAnswer: string
  right: string
  wrong: Record<Tool, string>
  both: string
  next: string
  finish: string
  /** stops the countdown to the next document */
  stopAuto: string
  /** read before the score */
  scoreLabel: string
  /** {score} and {total} are replaced */
  score: string
  perfect: string
  summary: string
  restart: string
  cta: { title: string; url: string }
}

type DocumentQuizProps = {
  questions: QuizQuestion[]
  tools: Record<Tool, string>
  labels: QuizLabels
}

const fill = (text: string, values: Record<string, number>) =>
  text.replace(/{(\w+)}/g, (_, key) => String(values[key]))

const allTools: Tool[] = ['docs', 'word']
const toolKeys: Record<string, Tool> = { ArrowLeft: 'docs', ArrowRight: 'word' }

/** below this distance, in pixels, a move is only a shaky click */
const swipeStart = 4
/** a slow swipe counts from this distance, in pixels */
const swipeDistance = 90
/** a quick one counts from this distance and speed, in pixels per millisecond */
const flickDistance = 30
const flickSpeed = 0.5

/** elements that already do something with the arrow keys */
const usesArrows =
  'input, textarea, select, [contenteditable], [role="dialog"], [role="tablist"]'
/** elements that already do something with the enter key */
const usesEnter = `a, summary, button:not([aria-disabled="true"]), ${usesArrows}`

/**
 * Is this what has the focus when no control has it? A click in the page gives
 * it to <main tabindex="-1">.
 */
const isPage = (element: Element | null) =>
  element === document.body || element?.tagName === 'MAIN'

/**
 * Screen readers can press a button without a pointer: it then has no size, or
 * a default one, and no pressure. The pressure is not enough, as Safari always
 * gives 0 (https://bugs.webkit.org/show_bug.cgi?id=206216). Same idea as
 * isVirtualPointerEvent in React Aria.
 */
const isVirtualPointer = (event: React.PointerEvent) =>
  event.pressure === 0 &&
  ((event.width === 0 && event.height === 0) ||
    (event.width === 1 &&
      event.height === 1 &&
      event.detail === 0 &&
      event.pointerType === 'mouse'))

const isRight = (question: QuizQuestion, choice: Tool) =>
  question.answer === 'both' || question.answer === choice

/** the sheet leaves by the side of the chosen tool */
const sheetExit: Record<Tool, string> = {
  docs: '-translate-x-[120%] -rotate-12',
  word: 'translate-x-[120%] rotate-12',
}

const ToolButton: React.FC<{
  tool: Tool
  name: string
  answered: boolean
  expected: boolean
  chosen: boolean
  /** letting go of the sheet now would choose this tool */
  aimed: boolean
  choose: string
  yourAnswer: string
  rightAnswer: string
  buttonRef?: React.Ref<HTMLButtonElement>
  className?: string
  onChoose: (tool: Tool, event: React.MouseEvent) => void
}> = ({
  tool,
  name,
  answered,
  expected,
  chosen,
  aimed,
  choose,
  yourAnswer,
  rightAnswer,
  buttonRef,
  className = '',
  onChoose,
}) => (
  <button
    ref={buttonRef}
    type="button"
    // stays focusable once answered, so that keyboard users keep their place
    aria-disabled={answered}
    aria-keyshortcuts={tool === 'docs' ? 'ArrowLeft' : 'ArrowRight'}
    onClick={(event) => !answered && onChoose(tool, event)}
    className={`group flex flex-col items-center justify-self-center gap-3 rounded-lg p-1 md:py-3 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-550 ${answered ? 'cursor-default' : ''} ${className}`}
  >
    <span
      className={`transition-transform duration-300 motion-reduce:transition-none ${aimed ? 'scale-125' : ''}`}
    >
      {tool === 'docs' ? (
        <Image src={docsLogo} alt="" width={40} height={40} />
      ) : (
        <ArticleOutlinedIcon
          className="block text-gray-500"
          style={{ fontSize: 40 }}
          aria-hidden="true"
        />
      )}
    </span>
    {/* room for two lines on medium screens, to keep both tools aligned */}
    <span className="md:min-h-[56px] lg:min-h-0 text-base md:text-lg font-bold text-gray-850">
      {name}
    </span>
    {answered ? (
      <span className="mt-auto flex h-10 items-center gap-1.5 whitespace-nowrap text-sm text-gray-600">
        {expected && (
          <CheckCircleIcon className="text-brand-550" aria-hidden="true" />
        )}
        {chosen && yourAnswer}
        {expected && <span className="sr-only">{rightAnswer}</span>}
      </span>
    ) : (
      // looks like a button to show what the whole block does
      <span
        className={`mt-auto flex h-10 items-center rounded px-4 text-base font-medium transition-colors duration-300 ${
          aimed
            ? 'bg-brand-550 text-brand-050'
            : 'bg-brand-100 text-brand-650 group-hover:bg-brand-150'
        }`}
      >
        {choose}
      </span>
    )}
  </button>
)

const HintWithKeys: React.FC<{
  text: string
  keyNames: QuizLabels['keyNames']
}> = ({ text, keyNames }) => {
  const keys: Record<string, { symbol: string; name: string }> = {
    '{left}': { symbol: '←', name: keyNames.left },
    '{right}': { symbol: '→', name: keyNames.right },
  }
  return (
    <>
      {text.split(/({\w+})/).map((part, index) =>
        keys[part] ? (
          <kbd
            key={index}
            className="inline-block min-w-[28px] rounded border border-gray-200 border-b-2 bg-white px-1.5 py-0.5 text-center font-sans text-sm font-medium text-gray-700"
          >
            <span aria-hidden="true">{keys[part].symbol}</span>
            <span className="sr-only">{keys[part].name}</span>
          </kbd>
        ) : (
          part
        )
      )}
    </>
  )
}

/**
 * Short quiz: sort each document into the tool that fits it. Swipe the document
 * left or right, pick the tool, or use the arrow keys.
 */
export const DocumentQuiz: React.FC<DocumentQuizProps> = ({
  questions,
  tools,
  labels,
}) => {
  const [answers, setAnswers] = useState<Tool[]>([])
  const [current, setCurrent] = useState(0)
  const [autoAdvance, setAutoAdvance] = useState(false)
  /** once stopped, the countdown stays off, even after a restart */
  const [isAutoStopped, setIsAutoStopped] = useState(false)
  const [isOnScreen, setIsOnScreen] = useState(false)
  /** how far the sheet has been swiped, in pixels */
  const [swipe, setSwipe] = useState<number | null>(null)
  const swipeOrigin = useRef<{ x: number; time: number } | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const headingId = useId()
  const chosenRef = useRef<HTMLButtonElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const hasMoved = useRef(false)
  /** was a tool pressed with a mouse, a finger or a pen for this document? */
  const isRealPress = useRef(false)

  // the keys and the countdown only work while the quiz is what people look at
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsOnScreen(entry.isIntersecting),
      // is the quiz across the middle of the screen?
      { rootMargin: '-50% 0px -50% 0px' }
    )
    if (rootRef.current) observer.observe(rootRef.current)
    return () => observer.disconnect()
  }, [])

  // read the new document, or the score, once the visitor has moved on
  useEffect(() => {
    if (!hasMoved.current) return
    const focused = document.activeElement
    if (isPage(focused) || rootRef.current?.contains(focused)) {
      headingRef.current?.focus({ preventScroll: true })
    }
    // only scrolls when the heading is off screen, on small devices
    headingRef.current?.scrollIntoView({ block: 'nearest' })
  }, [current])

  const goTo = (index: number) => {
    hasMoved.current = true
    isRealPress.current = false
    setCurrent(index)
  }

  const restart = () => {
    setAnswers([])
    goTo(0)
  }

  const total = questions.length
  const question = questions[current]
  const choice = answers[current]
  const answered = choice !== undefined
  const score = questions.filter(
    (q, index) => answers[index] && isRight(q, answers[index])
  ).length

  // the document disappears once sorted, and the focus with it if it is on the
  // title: give it to the chosen tool, which stays and does not stop the countdown
  useEffect(() => {
    if (answered && document.activeElement === headingRef.current) {
      chosenRef.current?.focus({ preventScroll: true })
    }
  }, [answered])

  const endSwipe = () => {
    swipeOrigin.current = null
    setSwipe(null)
  }

  const choose = (tool: Tool, auto: boolean) => {
    endSwipe()
    setAutoAdvance(auto)
    setAnswers([...answers, tool])
  }

  const next = () => goTo(current + 1)

  const isCountingDown = autoAdvance && !isAutoStopped

  const stopAuto = () => {
    // this button is about to disappear: leave the focus on the next one
    actionsRef.current?.querySelector('button')?.focus({ preventScroll: true })
    setIsAutoStopped(true)
  }

  const getSwipe = (event: React.PointerEvent) => {
    if (!swipeOrigin.current) return null
    const distance = event.clientX - swipeOrigin.current.x
    return swipe === null && Math.abs(distance) < swipeStart ? null : distance
  }

  const sheetHandlers = {
    onPointerDown: (event: React.PointerEvent) => {
      if (answered || !event.isPrimary || event.button !== 0) return
      swipeOrigin.current = { x: event.clientX, time: event.timeStamp }
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    onPointerMove: (event: React.PointerEvent) => {
      const distance = getSwipe(event)
      if (distance !== null) setSwipe(distance)
    },
    onPointerUp: (event: React.PointerEvent) => {
      const distance = getSwipe(event) ?? 0
      const time = event.timeStamp - (swipeOrigin.current?.time ?? 0)
      const length = Math.abs(distance)
      const isFlick = length >= flickDistance && length / time >= flickSpeed
      endSwipe()
      if (length >= swipeDistance || isFlick) {
        // same as after an arrow key, but the focus ring of the tool would be
        // noise here: nobody is using a keyboard
        if (document.activeElement === headingRef.current) {
          rootRef.current?.focus({ preventScroll: true })
        }
        choose(distance < 0 ? 'docs' : 'word', true)
      }
    },
    // on a touch screen, a vertical move scrolls the page instead
    onPointerCancel: endSwipe,
  }

  const aimed =
    swipe === null || Math.abs(swipe) < swipeDistance
      ? null
      : swipe < 0
        ? 'docs'
        : 'word'

  useEffect(() => {
    if (!isOnScreen || !question) return

    const onKeyDown = (event: KeyboardEvent) => {
      const { key, target } = event
      if (event.defaultPrevented || event.repeat) return
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return
      const isOn = (selector: string) =>
        target instanceof Element && target.closest(selector) !== null

      if (!answered && toolKeys[key] && !isOn(usesArrows)) {
        event.preventDefault()
        choose(toolKeys[key], true)
      } else if (answered && key === 'Enter' && !isOn(usesEnter)) {
        event.preventDefault()
        next()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  const verdict = () => {
    if (question.answer === 'both') return labels.both
    return question.answer === choice
      ? labels.right
      : labels.wrong[question.answer]
  }

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      className="rounded-lg border border-gray-100 bg-gray-025 px-4 py-6 md:p-10 overflow-hidden focus:outline-none"
    >
      {question ? (
        <>
          <div className="flex items-center justify-between gap-6 mb-6 md:mb-8">
            <p className="shrink-0 text-sm font-medium text-gray-600">
              {fill(labels.progress, { current: current + 1, total })}
            </p>
            <div
              className="flex gap-1.5 w-full max-w-[240px]"
              aria-hidden="true"
            >
              {questions.map((q, index) => (
                <span
                  key={q.document}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                    index < current || (index === current && answered)
                      ? 'bg-brand-550'
                      : 'bg-gray-150'
                  }`}
                />
              ))}
            </div>
          </div>

          <h4 className="mb-8 md:mb-10 text-center text-xl md:text-2xl font-bold text-gray-850 text-balance">
            {labels.prompt}
          </h4>

          <div className="grid grid-cols-2 md:grid-cols-[1fr_minmax(0,340px)_1fr] gap-3 md:gap-8 lg:gap-12 md:items-center">
            <div className="relative grid col-span-2 md:col-span-1 md:order-2 w-full max-w-[300px] md:max-w-none mx-auto mb-5 md:mb-0">
              {/* the documents still to sort */}
              {current < total - 2 && (
                <div
                  className="absolute inset-0 rounded border border-gray-150 bg-white rotate-3"
                  aria-hidden="true"
                />
              )}
              {current < total - 1 && (
                <div
                  className="absolute inset-0 rounded border border-gray-150 bg-white -rotate-2"
                  aria-hidden="true"
                />
              )}
              {/* the answer is under the document, which reveals it as it leaves */}
              <div
                role="status"
                className={`relative [grid-area:1/1] flex flex-col justify-center rounded p-6 md:p-8 ${
                  answered ? 'border border-gray-150 bg-white' : ''
                }`}
              >
                {answered && (
                  <>
                    <p className="text-sm font-medium text-gray-600">
                      {question.document}
                    </p>
                    <p className="mt-2 text-xl font-bold text-gray-850 text-balance">
                      {verdict()}
                    </p>
                    <p className="mt-2 text-base text-gray-600">
                      {question.reason}
                    </p>
                  </>
                )}
              </div>
              <div
                key={current}
                {...sheetHandlers}
                className={`fade-in relative z-10 [grid-area:1/1] flex flex-col min-h-[216px] md:min-h-[240px] rounded border border-gray-150 bg-white p-6 md:p-8 origin-bottom transition-[transform,opacity,visibility] duration-500 ease-out motion-reduce:transition-none ${
                  answered
                    ? `invisible opacity-0 pointer-events-none ${sheetExit[choice]}`
                    : 'touch-pan-y select-none'
                } ${
                  swipe === null
                    ? 'cursor-grab shadow-[0_4px_10px_rgba(0,0,0,0.05)]'
                    : 'cursor-grabbing shadow-[0_12px_24px_rgba(0,0,0,0.15)]'
                }`}
                style={
                  swipe === null
                    ? undefined
                    : {
                        transform: `translateX(${swipe}px) rotate(${Math.max(-12, Math.min(12, swipe / 20))}deg)`,
                        transition: 'none',
                      }
                }
              >
                <h5
                  ref={headingRef}
                  id={headingId}
                  tabIndex={-1}
                  className="scroll-mt-40 text-xl font-bold text-gray-850 text-balance focus:outline-none"
                >
                  {question.document}
                </h5>
                <p className="mt-2 text-base text-gray-600">
                  {question.situation}
                </p>
                <div
                  className="mt-auto pt-6 flex flex-col gap-2"
                  aria-hidden="true"
                >
                  <span className="h-1.5 w-full rounded-full bg-gray-050" />
                  <span className="h-1.5 w-11/12 rounded-full bg-gray-050" />
                  <span className="h-1.5 w-2/3 rounded-full bg-gray-050" />
                </div>
              </div>
            </div>
            {/* says which document the buttons are about; not a box, so that
                they stay in the grid */}
            <div
              role="group"
              aria-labelledby={headingId}
              className="contents"
              onPointerDown={(event) => {
                isRealPress.current = !isVirtualPointer(event)
              }}
            >
              {allTools.map((tool) => (
                <ToolButton
                  key={tool}
                  tool={tool}
                  name={tools[tool]}
                  answered={answered}
                  expected={
                    question.answer === tool || question.answer === 'both'
                  }
                  chosen={choice === tool}
                  aimed={aimed === tool}
                  choose={labels.choose}
                  yourAnswer={labels.yourAnswer}
                  rightAnswer={labels.rightAnswer}
                  buttonRef={choice === tool ? chosenRef : undefined}
                  className={tool === 'docs' ? 'md:order-1' : 'md:order-3'}
                  // a click without a pointer comes from the keyboard or a screen
                  // reader: these visitors move on when they are ready
                  onChoose={(value, event) =>
                    choose(value, event.detail > 0 && isRealPress.current)
                  }
                />
              ))}
            </div>
          </div>

          {/* fixed height: the page must not jump when the button shows */}
          <div
            ref={actionsRef}
            className="group flex flex-col md:flex-row items-center justify-center gap-2 mt-6 md:mt-10 min-h-[96px] md:min-h-[64px] lg:min-h-[40px]"
          >
            {answered ? (
              <>
                <Button
                  onClick={next}
                  className="relative shrink-0 overflow-hidden"
                  icon={
                    <KeyboardReturnIcon
                      fontSize="small"
                      className="[@media(pointer:coarse)]:!hidden"
                    />
                  }
                  iconPosition="right"
                >
                  {current === total - 1 ? labels.finish : labels.next}
                  {isCountingDown && (
                    // this animation is the timer: it stops while people read
                    // with the pointer on the button, or look elsewhere
                    <span
                      className="quiz-countdown absolute bottom-0 inset-x-0 h-1 bg-brand-200 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
                      style={
                        isOnScreen
                          ? undefined
                          : { animationPlayState: 'paused' }
                      }
                      onAnimationEnd={next}
                      aria-hidden="true"
                    />
                  )}
                </Button>
                {isCountingDown && (
                  <Button
                    variant="tertiary_brand"
                    onClick={stopAuto}
                    // without motion there is no countdown to stop
                    className="!h-auto min-h-[40px] !text-center motion-reduce:hidden"
                  >
                    {labels.stopAuto}
                  </Button>
                )}
              </>
            ) : (
              <p className="text-center text-base leading-8 text-gray-600 text-balance">
                {labels.hint}{' '}
                <span className="[@media(pointer:coarse)]:hidden">
                  <HintWithKeys
                    text={labels.keyboardHint}
                    keyNames={labels.keyNames}
                  />
                </span>
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="fade-in flex flex-col items-center justify-center text-center md:min-h-[444px]">
          <h4
            ref={headingRef}
            tabIndex={-1}
            className="scroll-mt-24 text-3xl md:text-[2.75rem] md:leading-[48px] font-bold text-gray-850 focus:outline-none"
          >
            <span className="sr-only">{labels.scoreLabel} </span>
            {fill(score === total ? labels.perfect : labels.score, {
              score,
              total,
            })}
          </h4>
          <p className="mt-4 max-w-[600px] text-base md:text-lg text-gray-600 text-balance">
            {labels.summary}
          </p>
          <div className="flex flex-col md:flex-row gap-2 mt-8 w-full md:w-auto">
            <Button href={labels.cta.url} target="_blank">
              {labels.cta.title}
            </Button>
            <Button variant="tertiary_brand_bordered" onClick={restart}>
              {labels.restart}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DocumentQuiz
