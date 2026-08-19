// Minimal, deliberately-limited markup for FAQ answers: links `[label](url)`
// and images `![alt](url)`. Rendered as real React elements (never
// dangerouslySetInnerHTML), so plain text is always auto-escaped. URLs are
// scheme-checked before use to rule out `javascript:` links.

const TOKEN_RE = /(!?\[[^\]]*\]\([^)]+\))/g;
const LINK_RE = /^\[([^\]]*)\]\(([^)]+)\)$/;
const IMAGE_RE = /^!\[([^\]]*)\]\(([^)]+)\)$/;

function isSafeHref(url: string): boolean {
  return /^https?:\/\//i.test(url) || /^mailto:/i.test(url);
}

function isSafeImageSrc(url: string): boolean {
  return /^https?:\/\//i.test(url) || /^data:image\//i.test(url);
}

export function renderRichText(text: string): React.ReactNode[] {
  return text
    .split(TOKEN_RE)
    .filter((part) => part.length > 0)
    .map((part, i) => {
      const imgMatch = part.match(IMAGE_RE);
      if (imgMatch) {
        const [, alt, url] = imgMatch;
        if (isSafeImageSrc(url)) {
          // eslint-disable-next-line @next/next/no-img-element
          return <img key={i} src={url} alt={alt} className="faq-answer-img" />;
        }
        return part;
      }
      const linkMatch = part.match(LINK_RE);
      if (linkMatch) {
        const [, label, url] = linkMatch;
        if (isSafeHref(url)) {
          return (
            <a key={i} href={url} target="_blank" rel="noopener noreferrer">
              {label || url}
            </a>
          );
        }
        return part;
      }
      return part;
    });
}
