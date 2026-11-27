export function isApplicationService(service) {
  return Boolean(service?.application_required)
}

// The CMS holds a placeholder until Jake sends his real application form
// (typeform.com/to/REPLACE-WITH-COMP-PREP-FORM-ID).
const PLACEHOLDER_URL = /REPLACE-WITH/i
export function hasApplicationForm(service) {
  const url = service?.application_url
  return Boolean(url) && !PLACEHOLDER_URL.test(url)
}

// Single reader of the service destination fields. Every service other than
// an application service resolves to its Calendly booking link. An application
// service (Competition Preparation) resolves to Jake's application form; until
// that form exists, Apply books the prep assessment (the service's own cta_url),
// and `assessment` tells the page to say readiness is assessed first
// (SERVICE-DETAIL-BRIEF.md). Keeping this in one place is what guarantees a
// gated service only ever leads to its application or its assessment.
export function resolveServiceAction(service) {
  if (isApplicationService(service)) {
    const assessment = !hasApplicationForm(service) && Boolean(service.cta_url)
    return {
      href: assessment ? service.cta_url : (hasApplicationForm(service) ? service.application_url : null),
      label: service.application_cta_text ?? service.cta_text ?? 'Apply now',
      shortLabel: 'Apply now',
      isApplication: true,
      assessment,
    }
  }

  return {
    href: service?.cta_url ?? null,
    label: service?.cta_text ?? 'Book now',
    shortLabel: 'Book now',
    isApplication: false,
    assessment: false,
  }
}
