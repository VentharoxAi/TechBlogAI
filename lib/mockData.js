export const MOCK_POSTS = [
  {
    _id: '1',
    title: 'The Complete Guide to Artificial Intelligence in 2026',
    slug: 'complete-guide-artificial-intelligence-2026',
    excerpt: 'Discover the latest advancements in AI technology, machine learning models, and practical applications transforming industries worldwide.',
    content: `<h2>Introduction to Modern AI</h2>
<p>Artificial Intelligence has evolved dramatically over the past few years. From natural language processing to computer vision, AI is revolutionizing how we work and live.</p>
<h2>Key Trends in 2026</h2>
<p>This year marks significant milestones in AI development with new models achieving unprecedented accuracy and efficiency levels.</p>
<h2>Practical Applications</h2>
<p>Businesses are leveraging AI for customer service, predictive analytics, and process automation, resulting in improved efficiency and reduced costs.</p>`,
    category: 'AI',
    tags: ['artificial intelligence', 'machine learning', 'technology'],
    author: {
      _id: '1',
      name: 'Sarah Chen',
      avatar: 'https://i.pravatar.cc/150?img=1',
    },
    featuredImage: 'https://images.unsplash.com/photo-1677442d019cecf8e0f9c5edc6f64fa3f4b8e4e7?w=1200&h=600&fit=crop',
    isTrending: true,
    isFeatured: true,
    views: 2450,
    readingTime: '8 min read',
    publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
  {
    _id: '2',
    title: 'Software Quality Assurance Best Practices',
    slug: 'software-quality-assurance-best-practices',
    excerpt: 'Learn essential SQA methodologies, automation strategies, and testing frameworks to ensure your software meets the highest quality standards.',
    content: `<h2>What is SQA?</h2>
<p>Software Quality Assurance is a systematic process to ensure software products meet specified quality standards.</p>
<h2>Testing Strategies</h2>
<p>Effective SQA involves unit testing, integration testing, system testing, and user acceptance testing.</p>`,
    category: 'SQA',
    tags: ['quality assurance', 'testing', 'software development'],
    author: {
      _id: '2',
      name: 'John Martinez',
      avatar: 'https://i.pravatar.cc/150?img=2',
    },
    featuredImage: 'https://images.unsplash.com/photo-1516534775068-bb6baaf00e35?w=1200&h=600&fit=crop',
    isTrending: true,
    isFeatured: true,
    views: 1890,
    readingTime: '6 min read',
    publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
  {
    _id: '3',
    title: 'Latest Technology Trends Shaping the Future',
    slug: 'latest-technology-trends-2026',
    excerpt: 'From blockchain to quantum computing, explore the cutting-edge technologies that will define the next decade.',
    content: `<h2>Emerging Technologies</h2>
<p>The technology landscape is rapidly evolving with breakthrough innovations across multiple domains.</p>
<h2>Quantum Computing</h2>
<p>Quantum computers promise to solve complex problems exponentially faster than classical computers.</p>`,
    category: 'Technology',
    tags: ['technology', 'innovation', 'future'],
    author: {
      _id: '3',
      name: 'Alex Kim',
      avatar: 'https://i.pravatar.cc/150?img=3',
    },
    featuredImage: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&h=600&fit=crop',
    isTrending: false,
    isFeatured: true,
    views: 1560,
    readingTime: '7 min read',
    publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
  {
    _id: '4',
    title: 'Web Development Tutorial: Building Scalable Applications',
    slug: 'web-development-tutorial-scalable-applications',
    excerpt: 'Master the fundamentals of building high-performance web applications with modern frameworks and best practices.',
    content: `<h2>Frontend Development</h2>
<p>React, Vue, and Angular dominate the frontend landscape with powerful tools for building interactive UIs.</p>
<h2>Backend Architecture</h2>
<p>Learn about microservices, serverless computing, and containerization for scalable backend systems.</p>`,
    category: 'Tutorials',
    tags: ['web development', 'javascript', 'tutorial'],
    author: {
      _id: '4',
      name: 'Emma Wilson',
      avatar: 'https://i.pravatar.cc/150?img=4',
    },
    featuredImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=600&fit=crop',
    isTrending: false,
    isFeatured: false,
    views: 980,
    readingTime: '10 min read',
    publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
  {
    _id: '5',
    title: 'Next.js 14: The Complete Framework Review',
    slug: 'nextjs-14-complete-framework-review',
    excerpt: 'Comprehensive review of Next.js 14 features, performance improvements, and why it\'s the best choice for React applications.',
    content: `<h2>Next.js Evolution</h2>
<p>Next.js 14 introduces significant improvements in performance, developer experience, and deployment options.</p>
<h2>Key Features</h2>
<p>App Router, Server Components, and built-in optimization make Next.js the ideal framework for production applications.</p>`,
    category: 'Technology',
    tags: ['nextjs', 'react', 'framework'],
    author: {
      _id: '1',
      name: 'Sarah Chen',
      avatar: 'https://i.pravatar.cc/150?img=1',
    },
    featuredImage: 'https://images.unsplash.com/photo-1633356427515-7c4d60f5fb25?w=1200&h=600&fit=crop',
    isTrending: true,
    isFeatured: false,
    views: 2100,
    readingTime: '9 min read',
    publishedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
  {
    _id: '6',
    title: 'Python for Data Science: Essential Libraries and Tools',
    slug: 'python-data-science-essential-libraries',
    excerpt: 'Master Python\'s most powerful data science libraries including Pandas, NumPy, Scikit-learn, and Matplotlib.',
    content: `<h2>Python Ecosystem</h2>
<p>Python has become the lingua franca of data science and machine learning.</p>
<h2>Core Libraries</h2>
<p>NumPy, Pandas, and Scikit-learn provide the foundation for data manipulation and analysis.</p>`,
    category: 'Tutorials',
    tags: ['python', 'data science', 'programming'],
    author: {
      _id: '5',
      name: 'David Lee',
      avatar: 'https://i.pravatar.cc/150?img=5',
    },
    featuredImage: 'https://images.unsplash.com/photo-1526374965328-7f5ae4e8a83f?w=1200&h=600&fit=crop',
    isTrending: false,
    isFeatured: false,
    views: 1340,
    readingTime: '8 min read',
    publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
  {
    _id: '7',
    title: 'DevOps in 2026: CI/CD Pipelines and Infrastructure as Code',
    slug: 'devops-2026-cicd-infrastructure-code',
    excerpt: 'Explore modern DevOps practices, containerization, orchestration, and automated deployment strategies.',
    content: `<h2>DevOps Culture</h2>
<p>DevOps bridges the gap between development and operations through automation and collaboration.</p>
<h2>Tools and Technologies</h2>
<p>Docker, Kubernetes, and CI/CD tools like Jenkins and GitLab CI are essential for modern development.</p>`,
    category: 'Technology',
    tags: ['devops', 'docker', 'kubernetes', 'ci/cd'],
    author: {
      _id: '3',
      name: 'Alex Kim',
      avatar: 'https://i.pravatar.cc/150?img=3',
    },
    featuredImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=600&fit=crop',
    isTrending: false,
    isFeatured: false,
    views: 1120,
    readingTime: '7 min read',
    publishedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
  {
    _id: '8',
    title: 'Machine Learning Model Deployment Best Practices',
    slug: 'machine-learning-deployment-best-practices',
    excerpt: 'Learn how to deploy, monitor, and maintain machine learning models in production environments.',
    content: `<h2>Model Deployment</h2>
<p>Deploying ML models requires careful planning for scalability, monitoring, and maintenance.</p>
<h2>Production Considerations</h2>
<p>Address latency, throughput, model versioning, and A/B testing for optimal performance.</p>`,
    category: 'AI',
    tags: ['machine learning', 'deployment', 'production'],
    author: {
      _id: '5',
      name: 'David Lee',
      avatar: 'https://i.pravatar.cc/150?img=5',
    },
    featuredImage: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200&h=600&fit=crop',
    isTrending: false,
    isFeatured: false,
    views: 890,
    readingTime: '6 min read',
    publishedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
  {
    _id: '9',
    title: 'Security Best Practices for Modern Web Applications',
    slug: 'security-best-practices-web-applications',
    excerpt: 'Comprehensive guide to securing web applications against common vulnerabilities and attacks.',
    content: `<h2>OWASP Top 10</h2>
<p>Understanding and mitigating the top 10 web application security risks is critical.</p>
<h2>Security Measures</h2>
<p>Implement authentication, authorization, encryption, and input validation to protect your applications.</p>`,
    category: 'Technology',
    tags: ['security', 'web development', 'best practices'],
    author: {
      _id: '2',
      name: 'John Martinez',
      avatar: 'https://i.pravatar.cc/150?img=2',
    },
    featuredImage: 'https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?w=1200&h=600&fit=crop',
    isTrending: false,
    isFeatured: false,
    views: 1650,
    readingTime: '7 min read',
    publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
  {
    _id: '10',
    title: 'Cloud Computing: AWS, Azure, and Google Cloud Comparison',
    slug: 'cloud-computing-aws-azure-gcp-comparison',
    excerpt: 'Detailed comparison of major cloud providers and guidance on choosing the right platform for your needs.',
    content: `<h2>Cloud Platforms</h2>
<p>AWS, Azure, and Google Cloud offer comprehensive solutions for modern application deployment.</p>
<h2>Comparison Criteria</h2>
<p>Evaluate pricing, services, scalability, and support to make an informed decision.</p>`,
    category: 'Technology',
    tags: ['cloud', 'aws', 'azure', 'gcp'],
    author: {
      _id: '4',
      name: 'Emma Wilson',
      avatar: 'https://i.pravatar.cc/150?img=4',
    },
    featuredImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=600&fit=crop',
    isTrending: false,
    isFeatured: false,
    views: 1420,
    readingTime: '8 min read',
    publishedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'published',
  },
]

export function getMockPostsByCategory(category) {
  if (category === 'all' || !category) return MOCK_POSTS
  return MOCK_POSTS.filter((post) => post.category.toLowerCase() === category.toLowerCase())
}

export function getMockTrendingPosts() {
  return MOCK_POSTS.filter((post) => post.isTrending).slice(0, 6)
}

export function getMockFeaturedPosts() {
  return MOCK_POSTS.filter((post) => post.isFeatured).slice(0, 5)
}

export function getMockRecentPosts() {
  return [...MOCK_POSTS].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, 10)
}

export function getMockPostBySlug(slug) {
  return MOCK_POSTS.find((post) => post.slug === slug)
}

export function getMockSearchResults(query) {
  if (!query) return []
  const q = query.toLowerCase()
  return MOCK_POSTS.filter(
    (post) =>
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.tags.some((tag) => tag.toLowerCase().includes(q))
  )
}
