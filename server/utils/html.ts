const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }

// For text from GitHub (PR titles, URLs) placed inside HTML we build by hand.
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, c => ENTITIES[c]!)

// For the same text inside a Markdown link: brackets would end the link early.
export const markdownText = (text: string) => text.replace(/\s+/g, ' ').replace(/[\\[\]]/g, c => `\\${c}`)
