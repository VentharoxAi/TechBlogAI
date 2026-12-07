export default async function handler(req, res) {
  // Only POST method
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  // Check authentication
  if (!req.headers.authorization) {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  try {
    const { topic, keywords, category } = req.body

    // Validation
    if (!topic?.trim()) {
      return res.status(400).json({ message: 'Topic is required' })
    }
    if (!keywords?.trim()) {
      return res.status(400).json({ message: 'Keywords are required' })
    }

    // Rate limiting check (simple check)
    if (topic.length > 200) {
      return res.status(400).json({ message: 'Topic too long (max 200 chars)' })
    }

    const prompt = `You are an expert tech blogger specializing in SEO-optimized content. Generate a comprehensive, well-structured article following these guidelines:

TOPIC: ${topic}
KEYWORDS: ${keywords}
CATEGORY: ${category || 'Technology'}

REQUIREMENTS:
1. Write a complete, publication-ready article (1500-2000 words)
2. Include an engaging introduction that hooks the reader
3. Use H2 headings for major sections (5-7 sections)
4. Include practical examples and real-world applications
5. Add a conclusion with actionable takeaways
6. Naturally integrate the keywords throughout (2-3% keyword density)
7. Use bullet points for lists where appropriate
8. Write in a friendly, professional tone
9. Optimize for Google's E-E-A-T guidelines
10. Include internal linking suggestions in [brackets]

STRUCTURE:
- Introduction (150 words)
- Main Body (1200 words with 5-6 subsections)
- Conclusion (100-150 words)

Start writing the article now. Make it engaging, informative, and ready to publish.`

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
        max_tokens: 4000,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || 'Groq API error')
    }

    const data = await response.json()
    const article = data.choices[0]?.message?.content || ''

    if (!article) {
      throw new Error('No content generated')
    }

    return res.status(200).json({
      success: true,
      article: article,
      topic: topic,
      keywords: keywords,
      category: category,
      tokensUsed: data.usage?.total_tokens || 0,
    })
  } catch (error) {
    console.error('Groq API Error:', error)
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate article',
    })
  }
}
