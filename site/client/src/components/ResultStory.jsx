import { getResultStory } from '../utils/resultsLibrary'
import '../styles/ResultStory.css'

// Text typed in the dashboard keeps its shape: a blank line starts a new
// paragraph, and a single line break stays a line break (CSS pre-line).
function paragraphs(text) {
  return text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)
}

// A result's words in the story view: the title, then the service (passed in as `service`, a link or
// plain words) with the location and duration, the summary and any quote.
export default function ResultStory({
  result,
  titleId,
  descriptionId,
  headingLevel = 3,
  className = '',
  service = null,
}) {
  const story = getResultStory(result)
  const Heading = `h${headingLevel}`
  const classes = ['result-story', 'result-story--plain', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <Heading id={titleId} className="result-story-title">{story.title}</Heading>

      {(service || story.location || story.duration) && (
        <p className="result-story-meta">
          {service}
          {story.location && <span>{story.location}</span>}
          {story.duration && <span>{story.duration}</span>}
        </p>
      )}

      {story.summary && (
        <div id={descriptionId} className="result-story-summary">
          {paragraphs(story.summary).map((part, index) => <p key={index}>{part}</p>)}
        </div>
      )}

      {story.testimonial && (
        <figure className="result-story-testimonial" data-category={result?.category}>
          <blockquote>
            {paragraphs(story.testimonial.quote).map((part, index) => <p key={index}>{part}</p>)}
          </blockquote>
          <figcaption>
            <strong>{story.testimonial.author}</strong>
            {story.testimonial.result && ` · ${story.testimonial.result}`}
          </figcaption>
        </figure>
      )}
    </div>
  )
}
