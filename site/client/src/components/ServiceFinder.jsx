import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import JourneyIcon from './JourneyIcon'
import {
  clearLastFindYourFitTrigger,
  FIND_YOUR_FIT_HASH,
  FIND_YOUR_FIT_HISTORY_KEY,
  getLastFindYourFitTrigger,
} from './FindYourFitLink'
import {
  evaluateFinder,
  getFinderQuestions,
  pruneFinderAnswers,
} from '../utils/qualification'
import { useFindYourFitSession } from '../context/FindYourFitSession'
import '../styles/service-finder.css'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const SCROLL_EDGE_TOLERANCE = 4

// What Tab can actually reach: a radio group is one stop (its checked radio, or its first).
// Without this the trap took the group's last radio as the end and Tab escaped the dialog.
function getTabbable(root) {
  if (!root) return []
  return Array.from(root.querySelectorAll(FOCUSABLE)).filter((element) => {
    if (element.type !== 'radio' || !element.name) return true
    const group = Array.from(root.querySelectorAll('input[type="radio"]')).filter(
      (radio) => radio.name === element.name && !radio.disabled,
    )
    const checked = group.find((radio) => radio.checked)
    return checked ? element === checked : element === group[0]
  })
}
const EASE = [0.22, 1, 0.36, 1]

// A few answer labels carry an aside after a dash ("Ready — I can commit to the process").
// Shown as a title and a quieter line, so the row never prints a dash.
function splitLabel(label) {
  const [title, ...rest] = label.split(/\s+[—–-]\s+/)
  const line = rest.join(' ')
  return { title, line: line ? line.charAt(0).toUpperCase() + line.slice(1) : '' }
}

export default function ServiceFinder({ services = [], loading = false, error = null }) {
  const {
    outcome: savedOutcome,
    completeFindYourFit,
    clearFindYourFitOutcome,
  } = useFindYourFitSession()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(() => savedOutcome || { status: 'locked' })
  const [scrollState, setScrollState] = useState({
    overflowing: false,
    scrolledFromStart: false,
    moreBelow: false,
  })
  const dialogRef = useRef(null)
  const resultRef = useRef(null)
  const questionRef = useRef(null)
  const scrollRegionRef = useRef(null)
  const scrollContentRef = useRef(null)
  const openerRef = useRef(null)
  const previousPathnameRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()
  const isOpen = location.hash === FIND_YOUR_FIT_HASH

  const recommendation = result.recommendationSlug
    ? services.find((service) => service.slug === result.recommendationSlug)
    : null
  const questions = getFinderQuestions(answers)
  const currentQuestion = questions[step]
  const progress = ((step + 1) / questions.length) * 100

  const updateScrollState = useCallback(() => {
    const scrollRegion = scrollRegionRef.current
    if (!scrollRegion) return

    const scrollMax = Math.max(0, scrollRegion.scrollHeight - scrollRegion.clientHeight)
    const nextState = {
      overflowing: scrollMax > SCROLL_EDGE_TOLERANCE,
      scrolledFromStart: scrollRegion.scrollTop > SCROLL_EDGE_TOLERANCE,
      moreBelow:
        scrollMax > SCROLL_EDGE_TOLERANCE &&
        scrollRegion.scrollTop < scrollMax - SCROLL_EDGE_TOLERANCE,
    }

    setScrollState((current) =>
      current.overflowing === nextState.overflowing &&
      current.scrolledFromStart === nextState.scrolledFromStart &&
      current.moreBelow === nextState.moreBelow
        ? current
        : nextState,
    )
  }, [])

  const restart = useCallback(() => {
    clearFindYourFitOutcome()
    setAnswers({})
    setResult({ status: 'locked' })
    setStep(0)
  }, [clearFindYourFitOutcome])

  useEffect(() => {
    if (previousPathnameRef.current === null) {
      previousPathnameRef.current = location.pathname
      return
    }

    if (previousPathnameRef.current !== location.pathname) {
      previousPathnameRef.current = location.pathname
      setAnswers({})
      setResult(savedOutcome || { status: 'locked' })
      setStep(0)
    }
  }, [location.pathname, savedOutcome])

  const closeFinder = useCallback(() => {
    if (location.state?.[FIND_YOUR_FIT_HISTORY_KEY]) {
      navigate(-1)
      return
    }

    navigate(
      { pathname: location.pathname, search: location.search },
      { replace: true, state: location.state },
    )
  }, [location.pathname, location.search, location.state, navigate])

  useEffect(() => {
    if (!isOpen) return undefined

    openerRef.current = getLastFindYourFitTrigger() || document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeFinder()
        return
      }

      if (event.key !== 'Tab') return
      const focusable = getTabbable(dialogRef.current)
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

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      requestAnimationFrame(() => {
        const opener = openerRef.current
        if (opener?.isConnected) {
          opener.focus({ preventScroll: true })
        } else {
          const fallbackCandidates = Array.from(
            document.querySelectorAll(
              '[data-find-your-fit-focus-fallback], [data-find-your-fit-trigger]',
            ),
          )
          const fallback =
            fallbackCandidates.find((element) => {
              const styles = window.getComputedStyle(element)
              const bounds = element.getBoundingClientRect()
              return (
                !element.hidden &&
                element.getAttribute('aria-hidden') !== 'true' &&
                styles.display !== 'none' &&
                styles.visibility !== 'hidden' &&
                (bounds.width > 0 || bounds.height > 0)
              )
            }) || fallbackCandidates[0]
          fallback?.focus({ preventScroll: true })
        }
        clearLastFindYourFitTrigger(opener)
        openerRef.current = null
      })
    }
  }, [closeFinder, isOpen])

  useEffect(() => {
    if (!isOpen) return undefined

    const frame = requestAnimationFrame(() => {
      if (scrollRegionRef.current) scrollRegionRef.current.scrollTop = 0
      updateScrollState()

      if (result.status === 'locked') {
        questionRef.current?.focus({ preventScroll: true })
      } else {
        resultRef.current?.focus({ preventScroll: true })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [isOpen, result.status, step, updateScrollState])

  useEffect(() => {
    if (!isOpen) return undefined

    const scrollRegion = scrollRegionRef.current
    const scrollContent = scrollContentRef.current
    if (!scrollRegion || !scrollContent) return undefined

    const frame = requestAnimationFrame(updateScrollState)
    scrollRegion.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)

    const resizeObserver =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateScrollState)
    resizeObserver?.observe(scrollRegion)
    resizeObserver?.observe(scrollContent)

    return () => {
      cancelAnimationFrame(frame)
      scrollRegion.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
      resizeObserver?.disconnect()
    }
  }, [isOpen, result.status, step, updateScrollState])

  const chooseAnswer = (questionId, value) => {
    setAnswers((current) => pruneFinderAnswers({ ...current, [questionId]: value }))
  }

  const submitStep = (event) => {
    event.preventDefault()
    if (!answers[currentQuestion.id]) return

    if (step < questions.length - 1) {
      setStep((current) => current + 1)
      return
    }

    const nextResult = evaluateFinder(answers)
    completeFindYourFit(nextResult)
    setResult(nextResult)
  }

  const editAnswers = () => {
    clearFindYourFitOutcome()
    setResult({ status: 'locked' })
    setStep(Object.keys(answers).length > 0 ? questions.length - 1 : 0)
  }

  const isLocked = result.status === 'locked'
  const promptId = `service-finder-prompt-${currentQuestion.id}`
  const resultName =
    result.status === 'consult'
      ? 'Talk it through with Jake'
      : recommendation?.name || (loading ? 'Loading your match…' : 'Your match is ready.')

  const dialogMotion = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 16 },
        transition: { duration: 0.32, ease: EASE },
      }

  return (
    typeof document !== 'undefined' &&
      createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="service-finder-modal-overlay"
              role="presentation"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) closeFinder()
              }}
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <motion.section
                ref={dialogRef}
                className="service-finder-modal"
                data-tone={isLocked ? 'dark' : 'light'}
                role="dialog"
                aria-modal="true"
                aria-labelledby="service-finder-modal-title"
                tabIndex={-1}
                {...dialogMotion}
              >
                <header className="service-finder-modal-context">
                  <h2 id="service-finder-modal-title" className="service-finder-title">
                    {result.status === 'recommended'
                      ? 'Your best starting point.'
                      : result.status === 'consult'
                        ? 'A conversation is the right next step.'
                        : 'Start with what you actually need.'}
                  </h2>
                  {isLocked && (
                    <span className="service-finder-sr">
                      Question {step + 1} of {questions.length}
                    </span>
                  )}
                  <button
                    type="button"
                    className="service-finder-modal-close"
                    aria-label="Close Find Your Fit"
                    onClick={closeFinder}
                    autoFocus
                  >
                    <JourneyIcon name="close" size={20} />
                  </button>
                  {isLocked && (
                    <div className="service-finder-progress" aria-hidden="true">
                      <span style={{ transform: `scaleX(${progress / 100})` }} />
                    </div>
                  )}
                </header>

                <div className="service-finder-modal-body">
                  {isLocked ? (
                    <form className="service-finder-step" onSubmit={submitStep}>
                      <div
                        className="service-finder-scroll-shell"
                        data-overflowing={scrollState.overflowing}
                        data-scrolled-from-start={scrollState.scrolledFromStart}
                        data-more-below={scrollState.moreBelow}
                      >
                        <div
                          ref={scrollRegionRef}
                          className="service-finder-scroll-region"
                          role="region"
                          aria-label={`Question ${step + 1} of ${questions.length}`}
                          tabIndex={0}
                        >
                          <div ref={scrollContentRef} className="service-finder-scroll-content">
                            <div
                              key={currentQuestion.id}
                              ref={questionRef}
                              className="service-finder-question"
                              role="radiogroup"
                              aria-labelledby={promptId}
                              tabIndex={-1}
                            >
                              <h3
                                id={promptId}
                                className="service-finder-prompt"
                                data-long={currentQuestion.prompt.length > 60 || undefined}
                              >
                                {currentQuestion.prompt}
                              </h3>
                              <div className="service-finder-options">
                                {currentQuestion.options.map((option, index) => {
                                  const inputId = `finder-${currentQuestion.id}-${option.value}`
                                  const { title, line } = splitLabel(option.label)
                                  return (
                                    <label
                                      className="service-finder-option"
                                      htmlFor={inputId}
                                      key={option.value}
                                      style={{ '--i': index }}
                                    >
                                      <input
                                        id={inputId}
                                        type="radio"
                                        name={`finder-${currentQuestion.id}`}
                                        value={option.value}
                                        checked={answers[currentQuestion.id] === option.value}
                                        onChange={() =>
                                          chooseAnswer(currentQuestion.id, option.value)
                                        }
                                      />
                                      <span className="service-finder-option-bar" aria-hidden="true" />
                                      <span className="service-finder-option-text">
                                        <span className="service-finder-option-title">{title}</span>
                                        {line && (
                                          <>
                                            <span className="service-finder-sr">. </span>
                                            <span className="service-finder-option-line">{line}</span>
                                          </>
                                        )}
                                      </span>
                                      <span className="service-finder-option-tick" aria-hidden="true" />
                                    </label>
                                  )
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                        {scrollState.moreBelow && (
                          <div className="service-finder-scroll-cue" aria-hidden="true">
                            <span>More options below</span>
                          </div>
                        )}
                      </div>

                      <div className="service-finder-step-actions">
                        {step > 0 && (
                          <button
                            type="button"
                            className="service-finder-back"
                            onClick={() => setStep((current) => current - 1)}
                          >
                            <span className="service-finder-back-arrow" aria-hidden="true" />
                            Back
                          </button>
                        )}
                        <button
                          type="submit"
                          className="service-finder-next"
                          disabled={!answers[currentQuestion.id]}
                        >
                          {step === questions.length - 1 ? 'Show my fit' : 'Continue'}
                          <span className="service-finder-arrow" aria-hidden="true" />
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="service-finder-step service-finder-step--result">
                      <div
                        className="service-finder-scroll-shell"
                        data-overflowing={scrollState.overflowing}
                        data-scrolled-from-start={scrollState.scrolledFromStart}
                        data-more-below={scrollState.moreBelow}
                      >
                        <div
                          ref={scrollRegionRef}
                          className="service-finder-scroll-region"
                          role="region"
                          aria-label="Find Your Fit result"
                          tabIndex={0}
                        >
                          <div ref={scrollContentRef} className="service-finder-scroll-content">
                            <div
                              ref={resultRef}
                              className={`service-finder-result service-finder-result--${result.status}`}
                              tabIndex={-1}
                              aria-live="polite"
                            >
                              <div className="service-finder-result-name">
                                <span className="service-finder-marks" aria-hidden="true">
                                  <i />
                                  <i />
                                  <i />
                                  <i />
                                </span>
                                <h3 className="service-finder-result-title">{resultName}</h3>
                                {recommendation?.tagline && (
                                  <p className="service-finder-result-tagline">
                                    {recommendation.tagline}
                                  </p>
                                )}
                              </div>
                              <div className="service-finder-result-why">
                                {result.reason && (
                                  <p className="service-finder-result-reason">{result.reason}</p>
                                )}
                                {result.evidence?.length > 0 && (
                                  <ul
                                    className="service-finder-result-reasons"
                                    aria-label="Why this is your next step"
                                  >
                                    {result.evidence.map((reason) => (
                                      <li key={reason}>{reason}</li>
                                    ))}
                                  </ul>
                                )}
                                {result.status === 'recommended' && error && (
                                  <p className="service-finder-result-note" role="status">
                                    We could not load the service details. You can still compare
                                    every coaching option on the Services page.
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        {scrollState.moreBelow && (
                          <div className="service-finder-scroll-cue" aria-hidden="true">
                            <span>More below</span>
                          </div>
                        )}
                      </div>

                      <div className="service-finder-step-actions service-finder-result-actions">
                        <div className="service-finder-result-edits">
                          <button type="button" className="service-finder-back" onClick={editAnswers}>
                            <span className="service-finder-back-arrow" aria-hidden="true" />
                            Change answers
                          </button>
                          <button type="button" className="service-finder-back" onClick={restart}>
                            Start again
                          </button>
                        </div>
                        {recommendation && (
                          <Link
                            className="service-finder-next"
                            to={`/services/${recommendation.slug}`}
                          >
                            Review {recommendation.name}
                            <span className="service-finder-arrow" aria-hidden="true" />
                          </Link>
                        )}
                        {result.status === 'consult' && (
                          <Link
                            className="service-finder-next"
                            to={{
                              pathname: '/contact',
                              search: '?service=unsure',
                              hash: '#contact-enquiry',
                            }}
                          >
                            Ask Jake directly
                            <span className="service-finder-arrow" aria-hidden="true" />
                          </Link>
                        )}
                        {result.status === 'recommended' && !recommendation && !loading && (
                          <Link className="service-finder-next" to="/services">
                            See all services
                            <span className="service-finder-arrow" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )
  )
}
