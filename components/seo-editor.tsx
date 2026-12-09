'use client'

import { useState, useEffect, useCallback } from 'react'
import { type SEOAnalysisResult } from '@/lib/seo-analyzer'

interface SEOEditorProps {
  initialTitle?: string
  initialDescription?: string
  initialContent?: string
  initialKeywords?: string[]
  onSave?: (data: { title: string; description: string; content: string; keywords: string[] }) => void
}

export default function SEOEditor({
  initialTitle = '',
  initialDescription = '',
  initialContent = '',
  initialKeywords = [],
  onSave
}: SEOEditorProps) {
  const [title, setTitle] = useState(initialTitle)
  const [description, setDescription] = useState(initialDescription)
  const [content, setContent] = useState(initialContent)
  const [keywords, setKeywords] = useState(initialKeywords.join(', '))
  const [analysis, setAnalysis] = useState<SEOAnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'seo'>('editor')

  const debouncedAnalyze = useCallback(
    async (data: { title: string; description: string; content: string; keywords: string[] }) => {
      setLoading(true)
      try {
        const response = await fetch('/api/seo-analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...data,
            html: false
          })
        })
        const result = await response.json()
        setAnalysis(result)
      } catch (error) {
        console.error('SEO analysis failed:', error)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      const keywordList = keywords.split(',').map(k => k.trim()).filter(Boolean)
      debouncedAnalyze({ title, description, content, keywords: keywordList })
    }, 500)

    return () => clearTimeout(timer)
  }, [title, description, content, keywords, debouncedAnalyze])

  const handleSave = () => {
    const keywordList = keywords.split(',').map(k => k.trim()).filter(Boolean)
    onSave?.({ title, description, content, keywords: keywordList })
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100'
    if (score >= 60) return 'bg-yellow-100'
    return 'bg-red-100'
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-zinc-200">
        <button
          onClick={() => setActiveTab('editor')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'editor'
              ? 'border-zinc-900 text-zinc-900'
              : 'border-transparent text-zinc-500 hover:text-zinc-700'
          }`}
        >
          Editor
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'preview'
              ? 'border-zinc-900 text-zinc-900'
              : 'border-transparent text-zinc-500 hover:text-zinc-700'
          }`}
        >
          Preview
        </button>
        <button
          onClick={() => setActiveTab('seo')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'seo'
              ? 'border-zinc-900 text-zinc-900'
              : 'border-transparent text-zinc-500 hover:text-zinc-700'
          }`}
        >
          SEO Analysis
        </button>
      </div>

      {/* Editor Tab */}
      {activeTab === 'editor' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-zinc-700 mb-1">
              Title <span className="text-zinc-400">({title.length}/60)</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Page title (50-60 characters recommended)"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
              maxLength={60}
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-zinc-700 mb-1">
              Meta Description <span className="text-zinc-400">({description.length}/160)</span>
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Meta description (150-160 characters recommended)"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
              rows={3}
              maxLength={160}
            />
          </div>

          <div>
            <label htmlFor="keywords" className="block text-sm font-medium text-zinc-700 mb-1">
              Target Keywords <span className="text-zinc-400">(comma-separated)</span>
            </label>
            <input
              id="keywords"
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="solar streetlight, led lighting, renewable energy"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>

          <div>
            <label htmlFor="content" className="block text-sm font-medium text-zinc-700 mb-1">
              Content
            </label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your content here..."
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 font-mono"
              rows={12}
            />
          </div>

          {onSave && (
            <button
              onClick={handleSave}
              className="btn-primary px-4 py-2 text-sm"
            >
              Save Changes
            </button>
          )}
        </div>
      )}

      {/* Preview Tab */}
      {activeTab === 'preview' && (
        <div className="rounded-lg border border-zinc-200 bg-white p-6">
          <h1 className="text-2xl font-bold text-zinc-900 mb-4">{title || 'Untitled'}</h1>
          <p className="text-sm text-zinc-600 mb-6 border-b border-zinc-200 pb-4">
            {description || 'No description'}
          </p>
          <div className="prose prose-sm max-w-none">
            {content.split('\n').map((paragraph, index) => (
              <p key={index} className="mb-4 text-zinc-700">
                {paragraph || '\u00A0'}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* SEO Tab */}
      {activeTab === 'seo' && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8 text-zinc-500">Analyzing...</div>
          ) : analysis ? (
            <>
              {/* Overall Score */}
              <div className="rounded-lg border border-zinc-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-zinc-900 mb-3">Overall SEO Score</h3>
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-full ${getScoreBg(analysis.score.overall)} flex items-center justify-center`}>
                    <span className={`text-2xl font-bold ${getScoreColor(analysis.score.overall)}`}>
                      {analysis.score.overall}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 flex-1 text-xs">
                    <div>
                      <span className="text-zinc-500">Readability:</span>{' '}
                      <span className={getScoreColor(analysis.score.readability)}>{analysis.score.readability}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Meta Tags:</span>{' '}
                      <span className={getScoreColor(analysis.score.metaTags)}>{analysis.score.metaTags}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Structure:</span>{' '}
                      <span className={getScoreColor(analysis.score.structure)}>{analysis.score.structure}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Keywords:</span>{' '}
                      <span className={getScoreColor(analysis.score.keywordDensity)}>{analysis.score.keywordDensity}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="rounded-lg border border-zinc-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-zinc-900 mb-3">Content Metrics</h3>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-zinc-500">Words:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.wordCount}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Sentences:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.sentenceCount}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Paragraphs:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.paragraphCount}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Flesch:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.fleschReadingEase}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Grade:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.fleschKincaidGrade}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Keyword Density:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.keywordDensity.toFixed(2)}%</span>
                  </div>
                </div>
              </div>

              {/* Readability Analysis */}
              <div className="rounded-lg border border-zinc-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-zinc-900 mb-3">Readability Analysis</h3>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-zinc-500">Short:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.shortSentences}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Medium:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.mediumSentences}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Long:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.longSentences}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Complex Words:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.complexWords}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Passive Voice:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.passiveVoiceCount}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Avg Para:</span>{' '}
                    <span className="font-medium text-zinc-900">{analysis.metrics.avgParagraphLength.toFixed(0)}</span>
                  </div>
                </div>
              </div>

              {/* Suggestions */}
              <div className="rounded-lg border border-zinc-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-zinc-900 mb-3">Suggestions</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {analysis.suggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      className={`text-xs p-2 rounded ${
                        suggestion.type === 'error'
                          ? 'bg-red-50 text-red-800'
                          : suggestion.type === 'warning'
                          ? 'bg-yellow-50 text-yellow-800'
                          : suggestion.type === 'success'
                          ? 'bg-green-50 text-green-800'
                          : 'bg-blue-50 text-blue-800'
                      }`}
                    >
                      <span className="font-semibold uppercase">{suggestion.category}:</span>{' '}
                      {suggestion.message}
                      {suggestion.suggestion && (
                        <div className="mt-1 opacity-80">{suggestion.suggestion}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-zinc-500">
              Start typing to see SEO analysis
            </div>
          )}
        </div>
      )}
    </div>
  )
}
