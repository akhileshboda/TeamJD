import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { getResultPresentation } from '../utils/resultsLibrary'
import '../styles/ResultMedia.css'

export default function ResultMedia({
  result,
  src,
  loading = 'eager',
  className = '',
  // `whole` shows the photo at its own shape inside corner marks, never cropped and with no
  // blurred fill behind it (the story view). Curated crops are for tiles, not for the story.
  whole = false,
}) {
  const shouldReduceMotion = useReducedMotion()
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const presentation = getResultPresentation(result)

  useEffect(() => {
    setLoaded(false)
    setFailed(false)
  }, [result?.id, src])

  const style = {
    '--result-focus-x': `${presentation.focusX}%`,
    '--result-focus-y': `${presentation.focusY}%`,
    '--result-zoom': presentation.zoom,
  }

  if (whole) {
    return (
      <div
        className={`result-media result-media--whole${className ? ` ${className}` : ''}`}
        data-fit="contain"
        data-loaded={loaded ? 'true' : 'false'}
      >
        {failed ? (
          <div className="result-media-fallback" role="img" aria-label="Image unavailable">
            This photo didn&rsquo;t load.
          </div>
        ) : (
          <span className="result-media-fit">
            <motion.img
              key={`${result?.id || src}-whole`}
              className="result-media-foreground"
              src={src}
              alt={result?.alt || ''}
              loading={loading}
              decoding="async"
              draggable={false}
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              initial={false}
              animate={{ opacity: loaded ? 1 : 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: 'easeOut' }}
            />
            {loaded && <span className="jd-marks" aria-hidden="true"><i /><i /><i /><i /></span>}
          </span>
        )}
      </div>
    )
  }

  return (
    <div
      className={`result-media${className ? ` ${className}` : ''}`}
      data-fit={presentation.fit}
      data-loaded={loaded ? 'true' : 'false'}
      style={style}
    >
      {failed ? (
        <div className="result-media-fallback" role="img" aria-label="Image unavailable">
          <span aria-hidden="true">JD</span>
          This image is temporarily unavailable.
        </div>
      ) : (
        <>
          {presentation.fit === 'contain' && (
            <img
              className="result-media-ambient"
              src={src}
              alt=""
              aria-hidden="true"
              loading={loading}
              decoding="async"
              draggable={false}
            />
          )}
          <motion.img
            key={`${result?.id || src}-foreground`}
            className="result-media-foreground"
            src={src}
            alt={result?.alt || ''}
            loading={loading}
            decoding="async"
            draggable={false}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            initial={false}
            animate={{ opacity: loaded ? 1 : 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.24,
              ease: 'easeOut',
            }}
          />
        </>
      )}
    </div>
  )
}
