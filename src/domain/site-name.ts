/** A site's address as people say it: evidence1.com for https://www.evidence1.com. */
export const siteName = (href: string) => new URL(href).hostname.replace(/^www\./, "");
