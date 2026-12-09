/**
 * SEO Analysis Utilities
 * Provides comprehensive SEO scoring and suggestions for content analysis
 */

export interface SEOScore {
  overall: number // 0-100
  readability: number // 0-100
  keywordDensity: number // 0-100
  metaTags: number // 0-100
  structure: number // 0-100
  inclusiveLanguage: number // 0-100
  /** 100 when not cornerstone; stricter pass/fail score when cornerstone */
  cornerstone: number
}

export interface SEOSuggestion {
  type: 'error' | 'warning' | 'info' | 'success'
  category: 'title' | 'description' | 'headings' | 'content' | 'images' | 'links' | 'keywords' | 'readability' | 'structure' | 'style' | 'inclusive'
  message: string
  suggestion?: string
  value?: string
  expected?: string
}

/**
 * Inclusive language: terms with a preferred alternative, so more people
 * can relate to the copy. Detection is on visible page text only.
 */
interface InclusiveTerm {
  pattern: RegExp
  phrase: string
  alternative: string
  reason: string
}

const INCLUSIVE_TERMS: InclusiveTerm[] = [
  // Gender
  { pattern: /\bguys\b/gi, phrase: 'guys', alternative: 'everyone, all, folks', reason: 'Assumes a male-default group' },
  { pattern: /\bmankind\b/gi, phrase: 'mankind', alternative: 'humanity, people, humankind', reason: 'Male-default term' },
  { pattern: /\bmanpower\b/gi, phrase: 'manpower', alternative: 'workforce, staff, personnel', reason: 'Male-default term' },
  { pattern: /\bman-made\b/gi, phrase: 'man-made', alternative: 'synthetic, manufactured, artificial', reason: 'Male-default term' },
  { pattern: /\bchairman\b/gi, phrase: 'chairman', alternative: 'chairperson, chair', reason: 'Gendered job title' },
  { pattern: /\bchairmen\b/gi, phrase: 'chairmen', alternative: 'chairpersons', reason: 'Gendered job title' },
  { pattern: /\bfireman\b/gi, phrase: 'fireman', alternative: 'firefighter', reason: 'Gendered job title' },
  { pattern: /\bpoliceman\b/gi, phrase: 'policeman', alternative: 'police officer', reason: 'Gendered job title' },
  { pattern: /\bsalesman\b/gi, phrase: 'salesman', alternative: 'sales representative, salesperson', reason: 'Gendered job title' },
  { pattern: /\bsalesmen\b/gi, phrase: 'salesmen', alternative: 'sales representatives', reason: 'Gendered job title' },
  { pattern: /\bman\s+hours\b/gi, phrase: 'man hours', alternative: 'labor hours, staff hours', reason: 'Male-default term' },
  { pattern: /\bhousewife\b/gi, phrase: 'housewife', alternative: 'homemaker, stay-at-home parent', reason: 'Gendered assumption' },
  { pattern: /\bworking\s+mother\b/gi, phrase: 'working mother', alternative: 'working parent', reason: 'Gendered assumption' },
  { pattern: /\bhe\/she\b/gi, phrase: 'he/she', alternative: 'they', reason: 'Excludes non-binary people' },
  { pattern: /\bhis\/her\b/gi, phrase: 'his/her', alternative: 'their', reason: 'Excludes non-binary people' },
  { pattern: /\bladies\s+and\s+gentlemen\b/gi, phrase: 'ladies and gentlemen', alternative: 'everyone, dear guests', reason: 'Excludes non-binary people' },
  { pattern: /\bmrs?\.?\s+[A-Z]/g, phrase: 'Mr./Mrs.', alternative: 'full name without title', reason: 'Reveals marital status only for women' },
  // Ability & health
  { pattern: /\bcrazy\b/gi, phrase: 'crazy', alternative: 'surprising, incredible, wild', reason: 'Stigmatizes mental health' },
  { pattern: /\binsane\b/gi, phrase: 'insane', alternative: 'incredible, unreasonable', reason: 'Stigmatizes mental health' },
  { pattern: /\blame\b/gi, phrase: 'lame', alternative: 'uninspiring, weak', reason: 'Stigmatizes disability' },
  { pattern: /\bblind\s+to\b/gi, phrase: 'blind to', alternative: 'unaware of, missing', reason: 'Uses disability as a negative' },
  { pattern: /\bdeaf\s+to\b/gi, phrase: 'deaf to', alternative: 'ignoring, unresponsive to', reason: 'Uses disability as a negative' },
  { pattern: /\bfalls\s+on\s+deaf\s+ears\b/gi, phrase: 'falls on deaf ears', alternative: 'goes unheeded', reason: 'Uses disability as a negative' },
  { pattern: /\bdisabled\s+people\b/gi, phrase: 'disabled people', alternative: 'people with disabilities', reason: 'Person-first language preferred' },
  { pattern: /\bthe\s+disabled\b/gi, phrase: 'the disabled', alternative: 'people with disabilities', reason: 'Reduces people to a condition' },
  { pattern: /\bsuffers\s+from\b/gi, phrase: 'suffers from', alternative: 'has, lives with', reason: 'Negative framing of disability/illness' },
  { pattern: /\bwheelchair[- ]bound\b/gi, phrase: 'wheelchair-bound', alternative: 'wheelchair user', reason: 'Negative framing' },
  { pattern: /\bnormal\s+people\b/gi, phrase: 'normal people', alternative: 'typical people, non-disabled people', reason: 'Implies others are abnormal' },
  // Age
  { pattern: /\bthe\s+elderly\b/gi, phrase: 'the elderly', alternative: 'older adults, seniors', reason: 'Reduces people to an age group' },
  { pattern: /\bsenior\s+citizens\b/gi, phrase: 'senior citizens', alternative: 'older adults', reason: 'Person-first phrasing preferred' },
  // Socioeconomic / other
  { pattern: /\bthird[- ]world\b/gi, phrase: 'third world', alternative: 'developing countries, low- and middle-income countries', reason: 'Outdated, hierarchical framing' },
  { pattern: /\bghetto\b/gi, phrase: 'ghetto', alternative: 'underserved neighborhood', reason: 'Stigmatizing' },
  { pattern: /\bminorities\b/gi, phrase: 'minorities', alternative: 'people from underrepresented groups', reason: 'Reduces people to a status' },
  { pattern: /\bnon[- ]white\b/gi, phrase: 'non-white', alternative: 'people of color, Black, Filipino, etc. (be specific)', reason: 'Defines people by what they are not' },
  { pattern: /\bex[- ]convict\b/gi, phrase: 'ex-convict', alternative: 'person with a criminal record', reason: 'Person-first language preferred' },
  { pattern: /\baddict\b/gi, phrase: 'addict', alternative: 'person with a substance use disorder', reason: 'Person-first language preferred' },
  { pattern: /\bforeigner\b/gi, phrase: 'foreigner', alternative: 'international client, overseas visitor', reason: 'Othering framing' }
]

export interface InclusiveLanguageFinding {
  phrase: string
  count: number
  alternative: string
  reason: string
}

/**
 * Detect non-inclusive language in visible text.
 * Exported so the site-wide audit route can reuse it for every page.
 */
export function detectInclusiveLanguage(text: string): InclusiveLanguageFinding[] {
  const findings: InclusiveLanguageFinding[] = []

  for (const term of INCLUSIVE_TERMS) {
    const matches = text.match(term.pattern)
    if (matches && matches.length > 0) {
      findings.push({
        phrase: term.phrase,
        count: matches.length,
        alternative: term.alternative,
        reason: term.reason
      })
    }
  }

  return findings
}

export interface SEOAnalysisResult {
  score: SEOScore
  suggestions: SEOSuggestion[]
  /** True when the analysis used cornerstone (stricter) thresholds */
  cornerstone: boolean
  metrics: {
    wordCount: number
    characterCount: number
    sentenceCount: number
    paragraphCount: number
    avgWordsPerSentence: number
    fleschReadingEase: number
    fleschKincaidGrade: number
    keywordCount: number
    keywordDensity: number
    headingCount: { h1: number; h2: number; h3: number; h4: number; h5: number; h6: number }
    imageCount: number
    imagesWithAlt: number
    internalLinks: number
    externalLinks: number
    // Readability metrics
    avgParagraphLength: number
    shortSentences: number // < 10 words
    mediumSentences: number // 10-20 words
    longSentences: number // > 20 words
    complexWords: number // words with 4+ syllables
    passiveVoiceCount: number
    transitionWords: number
    // Inclusive language
    inclusiveLanguageFindings: InclusiveLanguageFinding[]
    inclusiveLanguageIssueCount: number
    // Insights
    topWords: { word: string; count: number }[]
    readingTimeMinutes: number
    readingTimeLabel: string
    readabilityLabel: string
    // Keyword optimization: up to 5 keyphrases, full analysis for each
    keywordBreakdown: KeywordBreakdown[]
  }
}

export interface KeywordBreakdown {
  keyword: string
  count: number
  density: number
  inTitle: boolean
  inDescription: boolean
  inHeadings: boolean
  inFirstParagraph: boolean
  inUrl: boolean
  status: 'ok' | 'low' | 'high' | 'missing'
}

export interface SEOAnalysisOptions {
  content: string
  title?: string
  description?: string
  keywords?: string[]
  url?: string
  html?: boolean
  /** Cornerstone content is assessed more strictly */
  cornerstone?: boolean
}

/**
 * Remove elements whose contents are not visible page text:
 * script/style code, Next.js inline JSON payloads, comments, and the head.
 * Without this, JS code inflates word counts and corrupts readability scores.
 */
function removeNonContentElements(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template|svg|iframe|head)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]*\/>/g, ' ')
}

/**
 * Strip HTML tags from content
 */
function stripHtml(html: string): string {
  return removeNonContentElements(html).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim()
}

/**
 * Extract an attribute value from a single tag, regardless of attribute order
 */
function extractAttribute(tag: string, attr: string): string | null {
  const match = tag.match(new RegExp(`${attr}\\s*=\\s*["']([^"']*)["']`, 'i'))
  return match ? match[1] : null
}

/**
 * Extract text from HTML with structure awareness
 */
export function extractTextAndStructure(rawHtml: string): {
  text: string
  headings: { level: number; text: string }[]
  images: { src: string; alt: string }[]
  links: { href: string; text: string }[]
} {
  const text = stripHtml(rawHtml)
  const headings: { level: number; text: string }[] = []
  const images: { src: string; alt: string }[] = []
  const links: { href: string; text: string }[] = []

  // Extract headings
  const headingRegex = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1\s*>/gi
  let match
  while ((match = headingRegex.exec(rawHtml)) !== null) {
    headings.push({
      level: parseInt(match[1]),
      text: stripHtml(match[2])
    })
  }

  // Extract images — any attribute order, missing alt included
  const imgRegex = /<img\b[^>]*>/gi
  while ((match = imgRegex.exec(rawHtml)) !== null) {
    const src = extractAttribute(match[0], 'src')
    if (!src) continue
    const alt = extractAttribute(match[0], 'alt')
    images.push({ src, alt: alt ?? '' })
  }

  // Extract links
  const linkRegex = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a\s*>/gi
  while ((match = linkRegex.exec(rawHtml)) !== null) {
    links.push({ href: match[1], text: stripHtml(match[2]) })
  }

  return { text, headings, images, links }
}

/**
 * Count words in text
 */
function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

/**
 * Count sentences in text
 */
function countSentences(text: string): number {
  return text.split(/[.!?]+/).filter(s => s.trim().length > 0).length
}

/**
 * Count paragraphs in text
 */
function countParagraphs(text: string): number {
  return text.split(/\n\n+/).filter(p => p.trim().length > 0).length
}

/**
 * Calculate Flesch Reading Ease score (0-100, higher = easier)
 */
function calculateFleschReadingEase(text: string): number {
  const words = countWords(text)
  const sentences = countSentences(text)
  const syllables = countSyllables(text)

  if (words === 0 || sentences === 0) return 0

  const score = 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
  return Math.max(0, Math.min(100, Math.round(score)))
}

/**
 * Count syllables in text (approximate)
 */
function countSyllables(text: string): number {
  const words = text.toLowerCase().split(/\s+/)
  let syllableCount = 0

  for (const word of words) {
    if (word.length <= 3) {
      syllableCount += 1
      continue
    }

    const matches = word.match(/[aeiouy]+/g)
    syllableCount += matches ? matches.length : 1

    // Subtract syllables for silent 'e' at end
    if (word.endsWith('e')) {
      syllableCount -= 1
    }
  }

  return Math.max(1, syllableCount)
}

/**
 * Calculate Flesch-Kincaid Grade Level
 */
function calculateFleschKincaidGrade(text: string): number {
  const words = countWords(text)
  const sentences = countSentences(text)
  const syllables = countSyllables(text)

  if (words === 0 || sentences === 0) return 0

  const grade = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59
  return Math.max(0, Math.round(grade * 10) / 10)
}

/**
 * Check keyword density
 */
function checkKeywordDensity(text: string, keywords: string[]): {
  count: number
  density: number
  suggestions: SEOSuggestion[]
} {
  const suggestions: SEOSuggestion[] = []
  const words = text.toLowerCase().split(/\s+/)
  const totalWords = words.length

  if (totalWords === 0 || keywords.length === 0) {
    return { count: 0, density: 0, suggestions }
  }

  let keywordCount = 0
  const keywordPattern = new RegExp(
    `\\b(${keywords.map(k => k.toLowerCase().replace(/[^a-z0-9]/g, '')).join('|')})\\b`,
    'gi'
  )

  for (const word of words) {
    if (keywordPattern.test(word)) {
      keywordCount++
    }
  }

  const density = (keywordCount / totalWords) * 100

  if (density < 0.5) {
    suggestions.push({
      type: 'warning',
      category: 'keywords',
      message: 'Keyword density is too low',
      suggestion: 'Consider using your target keywords more naturally throughout the content',
      value: `${density.toFixed(2)}%`,
      expected: '1-3%'
    })
  } else if (density > 3) {
    suggestions.push({
      type: 'warning',
      category: 'keywords',
      message: 'Keyword density is too high',
      suggestion: 'Reduce keyword usage to avoid keyword stuffing',
      value: `${density.toFixed(2)}%`,
      expected: '1-3%'
    })
  } else {
    suggestions.push({
      type: 'success',
      category: 'keywords',
      message: 'Keyword density is optimal',
      value: `${density.toFixed(2)}%`
    })
  }

  return { count: keywordCount, density, suggestions }
}

/**
 * Keyword optimization: per-keyphrase analysis (up to 5).
 * Each phrase gets its own count, density, and placement checks.
 */
function buildKeywordBreakdown(
  text: string,
  title: string,
  description: string,
  headings: { level: number; text: string }[],
  url: string | undefined,
  keywords: string[]
): KeywordBreakdown[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean)
  const totalWords = words.length
  const firstParagraph = (text.split(/\n\n+/)[0] || text.slice(0, 400)).toLowerCase()
  const allHeadings = headings.map(h => h.text.toLowerCase()).join(' ')
  const urlLower = (url || '').toLowerCase()

  return keywords.slice(0, 5).map(keyword => {
    const phrase = keyword.toLowerCase().trim()
    if (!phrase) return { keyword, count: 0, density: 0, inTitle: false, inDescription: false, inHeadings: false, inFirstParagraph: false, inUrl: false, status: 'missing' as const }

    // Count occurrences: whole phrase for multi-word, word-boundary for single
    let count = 0
    if (phrase.includes(' ')) {
      const parts = text.toLowerCase().split(phrase)
      count = parts.length - 1
    } else {
      const re = new RegExp(`\\b${phrase.replace(/[^a-z0-9]/g, '')}\\b`, 'gi')
      count = (text.match(re) || []).length
    }

    const density = totalWords > 0 ? (count / totalWords) * 100 : 0
    const inTitle = title.toLowerCase().includes(phrase)
    const inDescription = description.toLowerCase().includes(phrase)
    const inHeadings = allHeadings.includes(phrase)
    const inFirstParagraph = firstParagraph.includes(phrase)
    const inUrl = urlLower.includes(phrase.replace(/\s+/g, '-')) || urlLower.includes(phrase.replace(/\s+/g, ''))

    let status: KeywordBreakdown['status']
    if (count === 0) status = 'missing'
    else if (density < 0.5) status = 'low'
    else if (density > 3) status = 'high'
    else status = 'ok'

    return { keyword, count, density, inTitle, inDescription, inHeadings, inFirstParagraph, inUrl, status }
  })
}

/**
 * Analyze title SEO
 */
function analyzeTitle(title: string, keywords: string[]): SEOSuggestion[] {
  const suggestions: SEOSuggestion[] = []

  if (!title) {
    suggestions.push({
      type: 'error',
      category: 'title',
      message: 'Title is missing',
      suggestion: 'Add a descriptive title tag (50-60 characters)'
    })
    return suggestions
  }

  const length = title.length

  if (length < 30) {
    suggestions.push({
      type: 'warning',
      category: 'title',
      message: 'Title is too short',
      suggestion: 'Aim for 50-60 characters for optimal display in search results',
      value: `${length} chars`,
      expected: '50-60 chars'
    })
  } else if (length > 60) {
    suggestions.push({
      type: 'warning',
      category: 'title',
      message: 'Title is too long',
      suggestion: 'Keep titles under 60 characters to avoid truncation in search results',
      value: `${length} chars`,
      expected: '50-60 chars'
    })
  } else {
    suggestions.push({
      type: 'success',
      category: 'title',
      message: 'Title length is optimal',
      value: `${length} chars`
    })
  }

  // Check for keywords in title
  const titleLower = title.toLowerCase()
  const hasKeyword = keywords.some(kw => titleLower.includes(kw.toLowerCase()))

  if (keywords.length > 0 && !hasKeyword) {
    suggestions.push({
      type: 'warning',
      category: 'title',
      message: 'Title does not contain target keywords',
      suggestion: 'Include your primary keyword in the title for better SEO'
    })
  }

  return suggestions
}

/**
 * Analyze meta description SEO
 */
function analyzeDescription(description: string, keywords: string[]): SEOSuggestion[] {
  const suggestions: SEOSuggestion[] = []

  if (!description) {
    suggestions.push({
      type: 'error',
      category: 'description',
      message: 'Meta description is missing',
      suggestion: 'Add a meta description (150-160 characters) to improve click-through rates'
    })
    return suggestions
  }

  const length = description.length

  if (length < 120) {
    suggestions.push({
      type: 'warning',
      category: 'description',
      message: 'Meta description is too short',
      suggestion: 'Aim for 150-160 characters for optimal display in search results',
      value: `${length} chars`,
      expected: '150-160 chars'
    })
  } else if (length > 160) {
    suggestions.push({
      type: 'warning',
      category: 'description',
      message: 'Meta description is too long',
      suggestion: 'Keep descriptions under 160 characters to avoid truncation',
      value: `${length} chars`,
      expected: '150-160 chars'
    })
  } else {
    suggestions.push({
      type: 'success',
      category: 'description',
      message: 'Meta description length is optimal',
      value: `${length} chars`
    })
  }

  // Check for keywords in description
  const descLower = description.toLowerCase()
  const hasKeyword = keywords.some(kw => descLower.includes(kw.toLowerCase()))

  if (keywords.length > 0 && !hasKeyword) {
    suggestions.push({
      type: 'warning',
      category: 'description',
      message: 'Meta description does not contain target keywords',
      suggestion: 'Include your primary keyword in the description'
    })
  }

  return suggestions
}

/**
 * Analyze heading structure
 */
function analyzeHeadings(headings: { level: number; text: string }[]): SEOSuggestion[] {
  const suggestions: SEOSuggestion[] = []

  const h1Count = headings.filter(h => h.level === 1).length
  const h2Count = headings.filter(h => h.level === 2).length

  if (h1Count === 0) {
    suggestions.push({
      type: 'error',
      category: 'headings',
      message: 'Missing H1 heading',
      suggestion: 'Add exactly one H1 heading per page, containing your primary keyword'
    })
  } else if (h1Count > 1) {
    suggestions.push({
      type: 'warning',
      category: 'headings',
      message: 'Multiple H1 headings found',
      suggestion: 'Use only one H1 heading per page; use H2-H6 for subheadings',
      value: `${h1Count} H1s`,
      expected: '1 H1'
    })
  } else {
    suggestions.push({
      type: 'success',
      category: 'headings',
      message: 'H1 heading is correctly used',
      value: '1 H1'
    })
  }

  if (h2Count === 0 && headings.length > 1) {
    suggestions.push({
      type: 'info',
      category: 'headings',
      message: 'No H2 headings found',
      suggestion: 'Add H2 headings to break up content and improve readability'
    })
  }

  // Check heading hierarchy
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level > headings[i - 1].level + 1) {
      suggestions.push({
        type: 'warning',
        category: 'headings',
        message: 'Heading hierarchy is broken',
        suggestion: 'Ensure headings follow a logical order (H1 → H2 → H3, not H1 → H3)'
      })
      break
    }
  }

  return suggestions
}

/**
 * Analyze images
 */
function analyzeImages(images: { src: string; alt: string }[]): SEOSuggestion[] {
  const suggestions: SEOSuggestion[] = []

  if (images.length === 0) {
    suggestions.push({
      type: 'info',
      category: 'images',
      message: 'No images found',
      suggestion: 'Consider adding relevant images to improve engagement'
    })
    return suggestions
  }

  const imagesWithAlt = images.filter(img => img.alt && img.alt.trim().length > 0).length
  const altPercentage = (imagesWithAlt / images.length) * 100

  if (altPercentage < 80) {
    suggestions.push({
      type: 'warning',
      category: 'images',
      message: 'Many images are missing alt text',
      suggestion: 'Add descriptive alt text to all images for accessibility and SEO',
      value: `${Math.round(altPercentage)}% with alt`,
      expected: '100%'
    })
  } else {
    suggestions.push({
      type: 'success',
      category: 'images',
      message: 'Images have good alt text coverage',
      value: `${Math.round(altPercentage)}% with alt`
    })
  }

  return suggestions
}

/**
 * Analyze links
 */
function analyzeLinks(links: { href: string; text: string }[], url?: string): SEOSuggestion[] {
  const suggestions: SEOSuggestion[] = []

  if (links.length === 0) {
    suggestions.push({
      type: 'info',
      category: 'links',
      message: 'No links found',
      suggestion: 'Add internal and external links to improve content authority'
    })
    return suggestions
  }

  const domain = url ? new URL(url).hostname : ''
  const internalLinks = links.filter(link => {
    try {
      return new URL(link.href).hostname === domain
    } catch {
      return !link.href.startsWith('http')
    }
  }).length

  const externalLinks = links.length - internalLinks

  if (internalLinks === 0) {
    suggestions.push({
      type: 'warning',
      category: 'links',
      message: 'No internal links found',
      suggestion: 'Add internal links to related content to improve site structure'
    })
  }

  if (externalLinks === 0) {
    suggestions.push({
      type: 'info',
      category: 'links',
      message: 'No external links found',
      suggestion: 'Consider linking to authoritative external sources'
    })
  }

  // Check for empty link text
  const emptyLinks = links.filter(link => !link.text || link.text.trim().length === 0).length
  if (emptyLinks > 0) {
    suggestions.push({
      type: 'warning',
      category: 'links',
      message: 'Some links have empty anchor text',
      suggestion: 'Add descriptive anchor text to all links for better accessibility and SEO',
      value: `${emptyLinks} empty links`
    })
  }

  return suggestions
}

/**
 * Analyze content readability
 */
function analyzeReadability(text: string): SEOSuggestion[] {
  const suggestions: SEOSuggestion[] = []
  const flesch = calculateFleschReadingEase(text)
  const grade = calculateFleschKincaidGrade(text)
  const avgWordsPerSentence = countWords(text) / Math.max(1, countSentences(text))

  if (flesch < 30) {
    suggestions.push({
      type: 'warning',
      category: 'readability',
      message: 'Content is very difficult to read',
      suggestion: 'Simplify sentences and use shorter words to improve readability',
      value: `Flesch: ${flesch} (Grade ${grade})`,
      expected: 'Flesch: 60-70'
    })
  } else if (flesch < 50) {
    suggestions.push({
      type: 'info',
      category: 'readability',
      message: 'Content is somewhat difficult to read',
      suggestion: 'Consider simplifying some sentences for broader audience appeal',
      value: `Flesch: ${flesch} (Grade ${grade})`
    })
  } else {
    suggestions.push({
      type: 'success',
      category: 'readability',
      message: 'Content is easy to read',
      value: `Flesch: ${flesch} (Grade ${grade})`
    })
  }

  if (avgWordsPerSentence > 25) {
    suggestions.push({
      type: 'warning',
      category: 'readability',
      message: 'Sentences are too long',
      suggestion: 'Break long sentences into shorter ones for better readability',
      value: `${avgWordsPerSentence.toFixed(1)} words/sentence`,
      expected: '15-20 words/sentence'
    })
  }

  return suggestions
}

/**
 * Analyze content structure and style
 */
function analyzeStructureAndStyle(text: string): SEOSuggestion[] {
  const suggestions: SEOSuggestion[] = []
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0)

  // Sentence length analysis
  let shortSentences = 0
  let mediumSentences = 0
  let longSentences = 0

  sentences.forEach(sentence => {
    const wordCount = countWords(sentence)
    if (wordCount < 10) shortSentences++
    else if (wordCount <= 20) mediumSentences++
    else longSentences++
  })

  const longSentenceRatio = sentences.length > 0 ? (longSentences / sentences.length) * 100 : 0

  if (longSentenceRatio > 40) {
    suggestions.push({
      type: 'warning',
      category: 'structure',
      message: 'Too many long sentences',
      suggestion: 'Consider breaking long sentences into shorter, clearer ones',
      value: `${longSentenceRatio.toFixed(0)}% of sentences are long`,
      expected: '< 20%'
    })
  }

  // Paragraph length analysis
  const avgParagraphLength = paragraphs.length > 0
    ? paragraphs.reduce((sum, p) => sum + countWords(p), 0) / paragraphs.length
    : 0

  if (avgParagraphLength > 150) {
    suggestions.push({
      type: 'warning',
      category: 'structure',
      message: 'Paragraphs are too long',
      suggestion: 'Break long paragraphs into smaller chunks for better readability',
      value: `${avgParagraphLength.toFixed(0)} words/paragraph`,
      expected: '50-100 words/paragraph'
    })
  } else if (avgParagraphLength < 30) {
    suggestions.push({
      type: 'info',
      category: 'structure',
      message: 'Paragraphs are very short',
      suggestion: 'Consider combining related ideas into longer paragraphs',
      value: `${avgParagraphLength.toFixed(0)} words/paragraph`,
      expected: '50-100 words/paragraph'
    })
  }

  // Transition words check
  const transitionWords = [
    'however', 'therefore', 'moreover', 'furthermore', 'consequently',
    'meanwhile', 'nevertheless', 'nonetheless', 'otherwise', 'thus',
    'hence', 'accordingly', 'as a result', 'in addition', 'for example',
    'for instance', 'in conclusion', 'to summarize', 'in contrast',
    'on the other hand', 'similarly', 'likewise', 'first', 'second', 'third',
    'finally', 'lastly', 'meanwhile', 'afterwards', 'subsequently'
  ]

  const transitionWordCount = transitionWords.reduce((count, word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi')
    return count + (text.match(regex) || []).length
  }, 0)

  if (transitionWordCount === 0 && sentences.length > 5) {
    suggestions.push({
      type: 'info',
      category: 'style',
      message: 'No transition words found',
      suggestion: 'Add transition words to improve flow between ideas',
      value: '0 transition words',
      expected: '2-5 transition words'
    })
  }

  return suggestions
}

/**
 * Detect passive voice sentences (simplified heuristic)
 */
function detectPassiveVoice(text: string): number {
  const passiveIndicators = [
    /\bwas\s+(\w+ed|\w+en)\b/gi,
    /\bwere\s+(\w+ed|\w+en)\b/gi,
    /\bis\s+(\w+ed|\w+en)\b/gi,
    /\bare\s+(\w+ed|\w+en)\b/gi,
    /\bbeen\s+(\w+ed|\w+en)\b/gi,
    /\bbeing\s+(\w+ed|\w+en)\b/gi
  ]

  let passiveCount = 0
  passiveIndicators.forEach(regex => {
    const matches = text.match(regex)
    if (matches) passiveCount += matches.length
  })

  return passiveCount
}

/**
 * Count complex words (4+ syllables)
 */
function countComplexWords(text: string): number {
  const words = text.toLowerCase().split(/\s+/)
  let complexCount = 0

  for (const word of words) {
    if (countSyllables(word) >= 4) {
      complexCount++
    }
  }

  return complexCount
}

/**
 * Insights: the most frequently used words, ignoring common stop words.
 * Only content words are counted, so the list reflects what the page is about.
 */
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'but', 'by', 'can', 'could', 'did', 'do',
  'does', 'for', 'from', 'had', 'has', 'have', 'he', 'her', 'here', 'hers', 'him', 'his', 'how',
  'i', 'if', 'in', 'into', 'is', 'it', 'its', 'just', 'me', 'more', 'most', 'my', 'no', 'not',
  'of', 'on', 'or', 'our', 'ours', 'out', 'own', 'she', 'so', 'some', 'such', 'than', 'that',
  'the', 'their', 'theirs', 'them', 'then', 'there', 'these', 'they', 'this', 'those', 'to',
  'too', 'up', 'us', 'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'who',
  'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'yours', 'also', 'may', 'might',
  'must', 'shall', 'should', 'get', 'got', 'let', 'us', 's', 't', 're', 've', 'll', 'd', 'm',
  'o', 'y', 'ain', 'aren', 'couldn', 'didn', 'doesn', 'hadn', 'hasn', 'haven', 'isn', 'mightn',
  'mustn', 'needn', 'shan', 'shouldn', 'wasn', 'weren', 'won', 'wouldn', 'and', 'the', 'for',
  'our', 'we', 'our', 'with', 'you', 'your', 'this', 'that', 'all', 'one', 'two', 'will',
  'can', 'get', 'make', 'made', 'use', 'used', 'using', 'per', 'pre', 'non', 'com', 'www',
  'http', 'https', 'html', 'css', 'js', 'php', 'uri', 'url'
])

export function getTopWords(text: string, limit = 15): { word: string; count: number }[] {
  const counts = new Map<string, { word: string; count: number }>()

  for (const raw of text.toLowerCase().split(/[^a-z'-]+/)) {
    const word = raw.replace(/^['-]+|['-]+$/g, '')
    if (word.length < 3 || STOP_WORDS.has(word) || /^\d+$/.test(word)) continue
    const entry = counts.get(word)
    if (entry) entry.count++
    else counts.set(word, { word, count: 1 })
  }

  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, limit)
}

/**
 * Insights: estimated reading time at 200 words per minute (average adult).
 */
export function getReadingTime(text: string): { minutes: number; label: string } {
  const words = countWords(text)
  if (words === 0) return { minutes: 0, label: '0 sec' }
  const minutes = words / 200
  const totalSeconds = Math.round(minutes * 60)
  if (totalSeconds < 60) {
    return { minutes, label: `${Math.max(1, totalSeconds)} sec` }
  }
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return {
    minutes,
    label: secs > 0 ? `${mins} min ${secs} sec` : `${mins} min`
  }
}

/**
 * Insights: plain-language readability label from the Flesch score.
 */
export function getReadabilityLabel(flesch: number): string {
  if (flesch >= 90) return 'Very easy to read (5th grade)'
  if (flesch >= 80) return 'Easy to read (6th grade)'
  if (flesch >= 70) return 'Fairly easy to read (7th grade)'
  if (flesch >= 60) return 'Plain English, easily understood (8th-9th grade)'
  if (flesch >= 50) return 'Fairly difficult to read (10th-12th grade)'
  if (flesch >= 30) return 'Difficult to read (college level)'
  return 'Very difficult to read (college graduate level)'
}

/**
 * Main SEO analysis function
 */
export function analyzeSEO(options: SEOAnalysisOptions): SEOAnalysisResult {
  const { content, title = '', description = '', keywords = [], url, html = false, cornerstone = false } = options

  const structure = html
    ? extractTextAndStructure(content)
    : { text: content, headings: [], images: [] as { src: string; alt: string }[], links: [] as { href: string; text: string }[] }
  const text = structure.text

  const suggestions: SEOSuggestion[] = []

  // Analyze each component
  suggestions.push(...analyzeTitle(title, keywords))
  suggestions.push(...analyzeDescription(description, keywords))
  suggestions.push(...analyzeHeadings(structure.headings))
  suggestions.push(...analyzeImages(structure.images))
  suggestions.push(...analyzeLinks(structure.links, url))
  suggestions.push(...analyzeReadability(text))
  suggestions.push(...analyzeStructureAndStyle(text))

  const keywordAnalysis = checkKeywordDensity(text, keywords)
  suggestions.push(...keywordAnalysis.suggestions)

  // Keyword optimization: full per-keyphrase breakdown (up to 5)
  const keywordBreakdown = buildKeywordBreakdown(
    text, title, description, structure.headings, url, keywords
  )
  for (const kw of keywordBreakdown) {
    if (kw.status === 'missing') {
      suggestions.push({
        type: 'error',
        category: 'keywords',
        message: `Keyphrase "${kw.keyword}" not found in the content`,
        suggestion: 'Use the keyphrase at least once — in the first paragraph, a heading, and naturally throughout',
        value: '0 occurrences'
      })
    } else if (kw.status === 'low') {
      suggestions.push({
        type: 'warning',
        category: 'keywords',
        message: `Keyphrase "${kw.keyword}" density is low`,
        suggestion: 'Use the keyphrase more often — aim for 1-3% density',
        value: `${kw.density.toFixed(2)}% (${kw.count}x)`,
        expected: '0.5–3%'
      })
    } else if (kw.status === 'high') {
      suggestions.push({
        type: 'warning',
        category: 'keywords',
        message: `Keyphrase "${kw.keyword}" density is high`,
        suggestion: 'Reduce usage or use synonyms to avoid keyword stuffing',
        value: `${kw.density.toFixed(2)}% (${kw.count}x)`,
        expected: '0.5–3%'
      })
    } else {
      suggestions.push({
        type: 'success',
        category: 'keywords',
        message: `Keyphrase "${kw.keyword}" is well optimized (${kw.count}x, ${kw.density.toFixed(2)}%)`
      })
    }
    if (kw.count > 0 && !kw.inTitle) {
      suggestions.push({
        type: 'warning',
        category: 'keywords',
        message: `Keyphrase "${kw.keyword}" is missing from the title`,
        suggestion: 'Include your primary keyphrase in the title tag'
      })
    }
    if (kw.count > 0 && !kw.inFirstParagraph) {
      suggestions.push({
        type: 'info',
        category: 'keywords',
        message: `Keyphrase "${kw.keyword}" is not in the first paragraph`,
        suggestion: 'Mention the keyphrase early so the topic is immediately clear'
      })
    }
  }

  // Advanced readability metrics
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0)

  let shortSentences = 0
  let mediumSentences = 0
  let longSentences = 0

  sentences.forEach(sentence => {
    const wordCount = countWords(sentence)
    if (wordCount < 10) shortSentences++
    else if (wordCount <= 20) mediumSentences++
    else longSentences++
  })

  const passiveVoiceCount = detectPassiveVoice(text)
  const complexWords = countComplexWords(text)

  // Check passive voice ratio
  if (sentences.length > 0 && passiveVoiceCount / sentences.length > 0.15) {
    suggestions.push({
      type: 'warning',
      category: 'style',
      message: 'High passive voice usage detected',
      suggestion: 'Consider using active voice for more engaging content',
      value: `${passiveVoiceCount} passive sentences`,
      expected: '< 15% passive'
    })
  }

  // Check complex word ratio
  if (sentences.length > 0 && complexWords / countWords(text) > 0.15) {
    suggestions.push({
      type: 'info',
      category: 'style',
      message: 'High complex word usage',
      suggestion: 'Consider simplifying complex terms for broader audience',
      value: `${complexWords} complex words`,
      expected: '< 15% complex'
    })
  }

  // Inclusive language analysis — runs on visible text of the page
  const inclusiveFindings = detectInclusiveLanguage(text)
  for (const finding of inclusiveFindings) {
    suggestions.push({
      type: 'warning',
      category: 'inclusive',
      message: `Non-inclusive language found: "${finding.phrase}"`,
      suggestion: `Replace with: ${finding.alternative}. ${finding.reason}.`,
      value: `${finding.count} occurrence${finding.count > 1 ? 's' : ''}`
    })
  }
  if (inclusiveFindings.length === 0 && countWords(text) > 20) {
    suggestions.push({
      type: 'success',
      category: 'inclusive',
      message: 'No non-inclusive language detected',
      value: '0 flagged terms'
    })
  }

  // Insights: top words, reading time, readability label
  const topWords = getTopWords(text)
  const readingTime = getReadingTime(text)
  const readabilityLabel = getReadabilityLabel(calculateFleschReadingEase(text))

  // Cornerstone content is assessed more strictly
  const subheadingCount = structure.headings.filter(h => h.level >= 2).length
  if (cornerstone) {
    const wordCountNum = countWords(text)
    if (wordCountNum < 900) {
      suggestions.push({
        type: 'error',
        category: 'content',
        message: 'Cornerstone content is too short',
        suggestion: 'Cornerstone articles should be comprehensive — aim for 900+ words so the page can rank for its topic',
        value: `${wordCountNum} words`,
        expected: '900+ words'
      })
    } else {
      suggestions.push({
        type: 'success',
        category: 'content',
        message: 'Cornerstone content has enough depth',
        value: `${wordCountNum} words`
      })
    }

    if (subheadingCount < 4) {
      suggestions.push({
        type: 'warning',
        category: 'structure',
        message: 'Not enough subheadings for cornerstone content',
        suggestion: 'Break the content into H2/H3 sections (4+) so it is scannable and covers subtopics',
        value: `${subheadingCount} subheadings`,
        expected: '4+ subheadings'
      })
    }

    if (structure.images.length > 0 && structure.images.filter(img => !img.alt.trim()).length > 0) {
      suggestions.push({
        type: 'error',
        category: 'images',
        message: 'Cornerstone content must have alt text on every image',
        value: `${structure.images.filter(img => !img.alt.trim()).length} images missing alt`
      })
    }

    if (keywords.length > 0) {
      const titleHasKeyword = title.toLowerCase().includes(keywords[0].toLowerCase())
      const descHasKeyword = description.toLowerCase().includes(keywords[0].toLowerCase())
      if (!titleHasKeyword || !descHasKeyword) {
        suggestions.push({
          type: 'error',
          category: 'keywords',
          message: 'Cornerstone keyword must appear in both title and description',
          suggestion: `Use "${keywords[0]}" in the title tag and meta description`,
          value: `title: ${titleHasKeyword ? 'yes' : 'no'}, description: ${descHasKeyword ? 'yes' : 'no'}`
        })
      }
    }
  }

  // Calculate scores
  const titleScore = suggestions.filter(s => s.category === 'title').every(s => s.type !== 'error') ? 100 : 50
  const descScore = suggestions.filter(s => s.category === 'description').every(s => s.type !== 'error') ? 100 : 50
  const headingScore = suggestions.filter(s => s.category === 'headings').every(s => s.type !== 'error') ? 100 : 50
  const imageScore = suggestions.filter(s => s.category === 'images').every(s => s.type !== 'error') ? 100 : 50
  const linkScore = suggestions.filter(s => s.category === 'links').every(s => s.type !== 'error') ? 100 : 50
  const readabilityScore = Math.max(0, Math.min(100, calculateFleschReadingEase(text)))
  const keywordScore = keywordAnalysis.density >= 0.5 && keywordAnalysis.density <= 3 ? 100 : 50

  const inclusiveIssueCount = inclusiveFindings.reduce((sum, f) => sum + f.count, 0)
  const inclusiveScore = Math.max(0, 100 - inclusiveIssueCount * 10)

  // Cornerstone score: stricter — pass only when no cornerstone errors and
  // minimum depth/subheading/alt requirements hold
  const cornerstoneWordCount = countWords(text)
  const cornerstoneScore = cornerstone
    ? Math.max(
        0,
        100 -
          (suggestions.filter(s => s.type === 'error').length * 25) -
          (cornerstoneWordCount < 900 ? 15 : 0) -
          (subheadingCount < 4 ? 10 : 0)
      )
    : 100

  const overall = Math.round(
    (titleScore * 0.14 +
      descScore * 0.14 +
      headingScore * 0.14 +
      imageScore * 0.1 +
      linkScore * 0.08 +
      readabilityScore * 0.2 +
      keywordScore * 0.1 +
      inclusiveScore * 0.1) - (cornerstone && suggestions.some(s => s.type === 'error') ? 10 : 0)
  )

  const metrics = {
    wordCount: countWords(text),
    characterCount: text.length,
    sentenceCount: countSentences(text),
    paragraphCount: countParagraphs(text),
    avgWordsPerSentence: countWords(text) / Math.max(1, countSentences(text)),
    fleschReadingEase: calculateFleschReadingEase(text),
    fleschKincaidGrade: calculateFleschKincaidGrade(text),
    keywordCount: keywordAnalysis.count,
    keywordDensity: keywordAnalysis.density,
    headingCount: {
      h1: structure.headings.filter(h => h.level === 1).length,
      h2: structure.headings.filter(h => h.level === 2).length,
      h3: structure.headings.filter(h => h.level === 3).length,
      h4: structure.headings.filter(h => h.level === 4).length,
      h5: structure.headings.filter(h => h.level === 5).length,
      h6: structure.headings.filter(h => h.level === 6).length
    },
    imageCount: structure.images.length,
    imagesWithAlt: structure.images.filter(img => img.alt && img.alt.trim().length > 0).length,
    internalLinks: url ? structure.links.filter(link => {
      try {
        return new URL(link.href).hostname === new URL(url).hostname
      } catch {
        return !link.href.startsWith('http')
      }
    }).length : 0,
    externalLinks: url ? structure.links.length - structure.links.filter(link => {
      try {
        return new URL(link.href).hostname === new URL(url).hostname
      } catch {
        return !link.href.startsWith('http')
      }
    }).length : structure.links.length,
    // Readability metrics
    avgParagraphLength: paragraphs.length > 0
      ? paragraphs.reduce((sum, p) => sum + countWords(p), 0) / paragraphs.length
      : 0,
    shortSentences,
    mediumSentences,
    longSentences,
    complexWords,
    passiveVoiceCount,
    transitionWords: 0, // Counted in analyzeStructureAndStyle but not stored separately
    inclusiveLanguageFindings: inclusiveFindings,
    inclusiveLanguageIssueCount: inclusiveIssueCount,
    topWords,
    readingTimeMinutes: readingTime.minutes,
    readingTimeLabel: readingTime.label,
    readabilityLabel,
    keywordBreakdown
  }

  return {
    score: {
      overall,
      readability: readabilityScore,
      keywordDensity: keywordScore,
      metaTags: Math.round((titleScore + descScore) / 2),
      structure: Math.round((headingScore + imageScore + linkScore) / 3),
      inclusiveLanguage: inclusiveScore,
      cornerstone: cornerstoneScore
    },
    cornerstone,
    suggestions,
    metrics
  }
}
