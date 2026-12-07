import { requireAuth } from '../../../lib/auth'

// Categories mapped to our blog topics
const TOPIC_KEYWORDS = {
  AI: ['artificial intelligence', 'ChatGPT', 'machine learning', 'LLM', 'Claude AI', 'Gemini AI'],
  SQA: ['software testing', 'QA automation', 'Selenium', 'test automation', 'JIRA', 'cypress testing'],
  Technology: ['programming', 'web development', 'cloud computing', 'cybersecurity', 'blockchain'],
  News: ['tech news', 'startup news', 'silicon valley', 'FAANG', 'tech layoffs'],
}

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end()

  const { category = 'AI' } = req.query

  try {
    // Method 1: Use RapidAPI Google Trends (recommended)
    if (process.env.RAPIDAPI_KEY) {
      const response = await fetch(
        `https://google-trends8.p.rapidapi.com/trendings?region_code=PK&hl=en-US`,
        {
          headers: {
            'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
            'X-RapidAPI-Host': 'google-trends8.p.rapidapi.com',
          },
        }
      )
      const data = await response.json()

      if (data && data.items) {
        const trends = data.items.slice(0, 20).map((item, i) => ({
          rank: i + 1,
          title: item.title?.query || item.title,
          traffic: item.formattedTraffic || item.trendingStories?.[0]?.entityNames?.[0] || 'Trending',
          relatedTopics: item.relatedQueries || [],
          category,
        }))
        return res.status(200).json({ success: true, trends, source: 'google-trends' })
      }
    }

    // Method 2: Fallback - curated trending topics based on category
    const fallbackTrends = generateFallbackTrends(category)
    return res.status(200).json({ success: true, trends: fallbackTrends, source: 'curated' })
  } catch (error) {
    const fallbackTrends = generateFallbackTrends(category)
    return res.status(200).json({ success: true, trends: fallbackTrends, source: 'fallback' })
  }
}

function generateFallbackTrends(category) {
  const keywords = TOPIC_KEYWORDS[category] || TOPIC_KEYWORDS.Technology
  return keywords.map((keyword, i) => ({
    rank: i + 1,
    title: keyword,
    traffic: `${Math.floor(Math.random() * 900 + 100)}K+ searches`,
    category,
    suggestedTitle: generateTitle(keyword, category),
  }))
}

function generateTitle(keyword, category) {
  const templates = [
    `${keyword}: Complete Guide ${new Date().getFullYear()}`,
    `How ${keyword} is Changing the ${category} Industry`,
    `Top 10 ${keyword} Tools You Need to Know`,
    `${keyword} vs Competitors: Which is Better?`,
    `Getting Started with ${keyword} in ${new Date().getFullYear()}`,
  ]
  return templates[Math.floor(Math.random() * templates.length)]
}

export default requireAuth(handler)
