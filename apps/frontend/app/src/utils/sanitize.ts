import sanitizeHtml from 'sanitize-html';

/**
 * Publication bodies come from Telegram posts imported through cms-service,
 * so they are user-authored HTML. Render them through a tight allowlist
 * instead of `set:html` on the raw string.
 */
export function sanitizePublicationHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      'p',
      'br',
      'b',
      'strong',
      'i',
      'em',
      'u',
      's',
      'a',
      'code',
      'pre',
      'blockquote',
      'ul',
      'ol',
      'li',
    ],
    allowedAttributes: { a: ['href', 'rel'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', {
        rel: 'noopener noreferrer nofollow',
      }),
    },
  });
}
