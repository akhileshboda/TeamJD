import { useEffect, useRef } from 'react'
import { Link, useInRouterContext } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useAssets } from '../hooks/useAssets'
import ResultMedia from './ResultMedia'
import ResultStory from './ResultStory'
import { resultServiceId } from './results/resultsPage'
import { getResultStory } from '../utils/resultsLibrary'
import { useContent } from '../hooks/useContent'
import '../styles/ResultPresentation.css'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

// The service names as they read in a sentence. Only these four have a page to link to.
const SERVICE_NAMES = {
  'online-coaching': 'Online coaching',
  'personal-training': 'Personal training',
  'competition-prep': 'Competition prep',
  'posing-only': 'Posing',
}

function sentenceCase(text) {
  const value = String(text || '')
  return value.charAt(0) + value.slice(1).toLowerCase()
}

// The service a result came from: an underlined link to its page, or plain words when it has none.
function ResultService({ result }) {
  const inRouter = useInRouterContext()
  const serviceId = resultServiceId(result)
  const { data: services } = useContent('services')
  const service = services?.find((candidate) => candidate.id === serviceId)
  const name = SERVICE_NAMES[serviceId]
  if (name && service?.slug && inRouter) {
    return <Link className="jd-link story-sheet-service" to={`/services/${service.slug}`}>{name}</Link>
  }
  return <span className="story-sheet-service">{name || sentenceCase(getResultStory(result).categoryLabel)}</span>
}

// The story view over /results: a full-screen graphite sheet with the photo whole and the words
// beside it (under it on tablet and phone). Arrow keys, swipe, Escape and a focus trap all work.
export default function ResultsViewer({
  result,
  position,
  total,
  previousResult,
  nextResult,
  onPrevious,
  onNext,
  onClose,
}) {
  const dialogRef = useRef(null)
  const swipeRef = useRef(null)
  const resolveAsset = useAssets()
  const shouldReduce = useReducedMotion()
  const imageSrc = result ? resolveAsset(result.src) : ''

  useEffect(() => {
    if (!result) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [result])

  // Focus lands on the sheet itself when it opens, so Close doesn't open wearing a focus ring;
  // Tab goes straight to it.
  const isOpen = Boolean(result)
  useEffect(() => {
    if (isOpen) dialogRef.current?.focus({ preventScroll: true })
  }, [isOpen])

  // a new story starts at the top on a phone, where the sheet scrolls
  useEffect(() => {
    if (dialogRef.current) dialogRef.current.scrollTop = 0
  }, [result?.id])

  useEffect(() => {
    if (!result) return undefined

    const handler = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key === 'ArrowLeft' && previousResult) {
        event.preventDefault()
        onPrevious()
        return
      }

      if (event.key === 'ArrowRight' && nextResult) {
        event.preventDefault()
        onNext()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = Array.from(dialogRef.current?.querySelectorAll(FOCUSABLE) || [])
      if (focusable.length === 0) {
        event.preventDefault()
        dialogRef.current?.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [nextResult, onClose, onNext, onPrevious, previousResult, result])

  useEffect(() => {
    if (!result) return undefined

    ;[previousResult, nextResult].filter(Boolean).forEach((adjacent) => {
      const image = new Image()
      image.src = resolveAsset(adjacent.src)
    })

    return undefined
  }, [nextResult, previousResult, resolveAsset, result])

  const sheetMotion = shouldReduce
    ? {}
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
      }

  return (
    <AnimatePresence>
      {result && (
        <motion.section
          ref={dialogRef}
          className="story-sheet"
          data-tone="dark"
          role="dialog"
          aria-modal="true"
          aria-labelledby="results-viewer-title"
          aria-describedby={result.summary ? 'results-viewer-description' : undefined}
          tabIndex={-1}
          onPointerDown={(event) => {
            if (event.pointerType === 'touch') {
              swipeRef.current = { x: event.clientX, y: event.clientY }
            }
          }}
          onPointerUp={(event) => {
            if (!swipeRef.current || event.pointerType !== 'touch') return
            const deltaX = event.clientX - swipeRef.current.x
            const deltaY = event.clientY - swipeRef.current.y
            swipeRef.current = null
            if (Math.abs(deltaX) < 54 || Math.abs(deltaX) < Math.abs(deltaY)) return
            if (deltaX > 0 && previousResult) onPrevious()
            if (deltaX < 0 && nextResult) onNext()
          }}
          {...sheetMotion}
        >
          <header className="story-sheet-head">
            <p className="story-sheet-count">{position} of {total}</p>
            <button
              type="button"
              className="story-sheet-close"
              aria-label="Close image viewer"
              onClick={onClose}
            >
              Close
            </button>
          </header>

          <div className="story-sheet-photo">
            <ResultMedia result={result} src={imageSrc} whole />
          </div>

          <div className="story-sheet-words">
            <ResultStory
              result={result}
              titleId="results-viewer-title"
              descriptionId="results-viewer-description"
              headingLevel={2}
              service={<ResultService result={result} />}
            />
          </div>

          <nav className="story-sheet-nav" aria-label="Other results">
            <button type="button" aria-label="Previous result" onClick={onPrevious} disabled={!previousResult}>
              <span className="jd-arrow jd-arrow--back" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next result" onClick={onNext} disabled={!nextResult}>
              <span className="jd-arrow" aria-hidden="true" />
            </button>
          </nav>
        </motion.section>
      )}
    </AnimatePresence>
  )
}
