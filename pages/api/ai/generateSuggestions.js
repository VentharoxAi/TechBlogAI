export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  // Check authentication
  if (!req.headers.authorization) {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  try {
    const { trendingTopic, category } = req.body

    // Validation
    if (!trendingTopic?.trim()) {
      return res.status(400).json({ message: 'Trending topic is required' })
    }

    if (trendingTopic.length > 200) {
      return res.status(400).json({ message: 'Topic too long' })
    }

    const prompt = `You are an SEO expert and tech content strategist. For the trending topic "${trendingTopic}", suggest:

1. 5 compelling article titles (SEO-optimized, under 60 characters)
2. Main keywords to target (5-7 keywords)
3. Article angle/approach
4. Target audience
5. Content outline (5-6 main sections)

Format your response as JSON with these exact fields:
{
  "titles": ["title1", "title2", "title3", "title4", "title5"],
  "keywords": ["keyword1", "keyword2", ...],
  "angle": "brief description of the angle",
  "audience": "description of target audience",
  "outline": ["Section 1: description", "Section 2: description", ...]
}

Return ONLY valid JSON, no markdown or extra text.`

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || 'Groq API error')
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content || '{}'

    // Parse JSON from response
    let suggestions = {}
    try {
      suggestions = JSON.parse(content)
    } catch (e) {
      // Try to extract JSON if wrapped in markdown code blocks
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        suggestions = JSON.parse(jsonMatch[0])
      } else {
        suggestions = {
          titles: ['Unable to parse suggestions'],
          keywords: [],
          angle: 'Please try again',
          audience: 'General',
          outline: [],
        }
      }
    }

    return res.status(200).json({
      success: true,
      suggestions: suggestions,
      topic: trendingTopic,
      category: category,
      tokensUsed: data.usage?.total_tokens || 0,
    })
  } catch (error) {
    console.error('Groq API Error:', error)
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate suggestions',
    })
  }
}
