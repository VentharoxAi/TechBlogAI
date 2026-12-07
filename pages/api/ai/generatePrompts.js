export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  if (!req.headers.authorization) {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  try {
    const { title, content, category } = req.body

    if (!title?.trim()) {
      return res.status(400).json({ message: 'Title is required' })
    }

    // Extract key themes from content
    const contentPreview = content
      .replace(/<[^>]*>/g, '')
      .slice(0, 500)
      .trim()

    // Generate thumbnail prompt
    const thumbnailPrompt = `Create a professional, eye-catching blog thumbnail for an article titled: "${title}"
    
Content preview: ${contentPreview}
Category: ${category}

Requirements:
- Modern, clean design suitable for tech blog
- Include bold text with the main topic
- Use contrasting colors (suggest 2-3 primary colors)
- Include relevant icons or imagery suggestions
- Dimensions: 1200x630px (recommended)
- Should be shareable on social media
- Professional and not clickbait

Describe: What visual elements, colors, text placement, and style would work best?`

    // Generate Groq regeneration prompt
    const groqRegenerationPrompt = `If you want to regenerate or improve this article about "${title}" using Groq AI, use this prompt:

---
TOPIC: ${title}
CATEGORY: ${category}
KEYWORDS: [Extract 5-7 key terms from the article]

Please generate an improved version of this article with:
1. More detailed explanations
2. Better structure with clear sections
3. Real-world examples and use cases
4. Actionable takeaways
5. SEO optimization
6. Include internal linking opportunities

Original excerpt:
${contentPreview}
---

Use this prompt in your Groq API call or any AI model for better results.`

    // Copy article prompt (for sharing)
    const copyArticlePrompt = `Article Title: ${title}

Category: ${category}

${contentPreview}

[Full article content above - This article was AI-generated using Groq LLM and optimized for SEO]`

    return res.status(200).json({
      success: true,
      data: {
        thumbnailPrompt,
        groqRegenerationPrompt,
        copyArticlePrompt,
        articleTitle: title,
        category,
        contentLength: content.length,
      },
    })
  } catch (error) {
    console.error('Generate prompts error:', error)
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate prompts',
    })
  }
}
