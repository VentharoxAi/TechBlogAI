export default async function handler(req, res) {
  const { category = 'general', lang = 'en', page = 1 } = req.query
  const apiKey = process.env.GNEWS_API_KEY

  if (!apiKey) {
    console.error('GNews API key not configured')
    return res.status(500).json({
      success: false,
      message: 'GNews API key not configured',
      articles: [],
    })
  }

  try {
    // Build GNews API URL
    const pageSize = 12
    const pageNum = parseInt(page) || 1
    const searchQuery = category === 'general' ? 'technology' : category

    const gnewsUrl = `https://gnews.io/api/v4/search?q=${encodeURIComponent(searchQuery)}&lang=${lang}&max=${pageSize}&page=${pageNum}&apikey=${apiKey}`

    console.log('Fetching from GNews:', gnewsUrl.replace(apiKey, '***'))

    const response = await fetch(gnewsUrl, { timeout: 10000 })

    if (!response.ok) {
      console.error('GNews API Error:', response.status, response.statusText)
      const errorText = await response.text()
      console.error('GNews Error Response:', errorText)
      
      // Return mock data on error for development
      return res.status(200).json({
        success: true,
        articles: getMockArticles(category),
        totalArticles: 12,
        page: pageNum,
        pageSize,
      })
    }

    const data = await response.json()
    console.log('GNews Response:', { articleCount: data.articles?.length, totalArticles: data.totalArticles })

    // Transform GNews response to our format
    const articles = (data.articles || []).map((article, idx) => ({
      id: article.id || `article-${pageNum}-${idx}`,
      title: article.title || 'Untitled',
      description: article.description || '',
      content: article.content || article.description || '',
      image: article.image || '',
      url: article.url || '#',
      source: (typeof article.source === 'object' ? article.source.name : article.source) || 'Unknown Source',
      publishedAt: article.publishedAt || new Date().toISOString(),
      category: category,
    }))

    return res.status(200).json({
      success: true,
      articles: articles.length > 0 ? articles : getMockArticles(category),
      totalArticles: data.totalArticles || articles.length,
      page: pageNum,
      pageSize,
    })
  } catch (error) {
    console.error('News API Error:', error.message)
    
    // Return mock data on error for development
    return res.status(200).json({
      success: true,
      articles: getMockArticles(category),
      totalArticles: 12,
      page: 1,
      pageSize: 12,
    })
  }
}

function getMockArticles(category) {
  const mockData = {
    general: [
      {
        id: '1',
        title: 'Artificial Intelligence Revolutionizes Tech Industry',
        description: 'Latest breakthroughs in AI technology are reshaping how companies approach automation and data analysis.',
        content: 'Latest breakthroughs in AI technology are reshaping how companies approach automation and data analysis. Industry experts predict significant growth...',
        image: 'https://via.placeholder.com/400x300?text=AI+Tech',
        url: '#',
        source: 'Tech News Daily',
        publishedAt: new Date().toISOString(),
        category: 'general'
      },
      {
        id: '2',
        title: 'New Programming Language Gains Traction Among Developers',
        description: 'A new programming language is gaining popularity in the developer community for its performance and ease of use.',
        content: 'A new programming language is gaining popularity in the developer community for its performance and ease of use. Beta testing shows promising results...',
        image: 'https://via.placeholder.com/400x300?text=Programming',
        url: '#',
        source: 'Dev Herald',
        publishedAt: new Date(Date.now() - 86400000).toISOString(),
        category: 'general'
      },
    ],
    AI: [
      {
        id: '3',
        title: 'Machine Learning Model Achieves Record Accuracy',
        description: 'Researchers announce breakthrough in neural network architecture achieving 99.5% accuracy on benchmark tests.',
        content: 'Researchers announce breakthrough in neural network architecture achieving 99.5% accuracy on benchmark tests...',
        image: 'https://via.placeholder.com/400x300?text=ML+Breakthrough',
        url: '#',
        source: 'AI Research Today',
        publishedAt: new Date().toISOString(),
        category: 'AI'
      },
    ],
  }
  
  return mockData[category] || mockData.general
}
