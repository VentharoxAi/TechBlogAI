# 🤖 AI Article Generation Guide

## Complete Workflow

### Method 1: Direct AI Generation (Recommended for Minimum Credits)
**Best for:** Creating articles quickly with professional quality

1. **Go to Admin Panel** → Click "✨ AI Generate" (new menu item)
2. **Input Details:**
   - Article Title (required)
   - Category (AI, SQA, Technology, etc.)
   - Keywords (optional, for better targeting)
3. **Generate:** Click "✨ Generate with AI"
4. **Review:** See AI content in left panel
5. **Choose:** Select "Use AI Generated Content" (recommended)
6. **Save:** Click "💾 Save as Draft"
7. **Edit:** On next page, add:
   - Featured image
   - Meta description
   - Additional details
8. **Publish:** Click "🚀 Publish"

### Method 2: From Trending Topics (SEO-Optimized)
**Best for:** Following trending topics with AI suggestions

1. **Go to Admin Panel** → Click "🔥 Trending Topics"
2. **Browse:** See trending topics by category
3. **AI Suggestions:** Click "✨ AI Generate" button
4. **Pick Title:** Select from 5 suggested titles
5. **Generate:** AI generates article automatically
6. **Edit:** Write your own content in right panel if needed
7. **Compare:** Review both AI and manual content
8. **Select:** Choose which version to use
9. **Save & Publish:** Follow steps above

### Method 3: Manual Hybrid Approach
**Best for:** Mixing AI content with your expertise

1. Start with "✨ AI Generate"
2. Let AI generate content (left side)
3. Write your own in right panel
4. Choose your version OR manually combine both
5. Save and publish

---

## Features

### 🎨 Professional UI/UX
- **Step-by-step workflow:** Clear navigation (Input → Generate → Compare → Save)
- **Split-view editor:** See AI and manual content side-by-side
- **Real-time preview:** Instant feedback
- **Mobile-friendly:** Responsive design

### ⚡ Credit Optimization
- **Single API call per article:** One Groq API call generates complete article
- **No duplicate calls:** Smart caching prevents re-generation
- **Streaming ready:** Can be upgraded to streaming for even less usage
- **Estimated cost:** ~500-1000 tokens per article (vs. 3000+ for full conversation)

### 📝 Content Quality
- **SEO-optimized:** Follows Google E-E-A-T guidelines
- **1500-2000 words:** Professional length
- **Structured format:** H2 headings, bullet points, etc.
- **Ready to publish:** Minimal edits needed

---

## Configuration

### Environment Variables (.env)
```env
# Groq AI Configuration
GROQ_API_KEY=your_api_key_here
GROQ_MODEL=llama-3.1-70b-versatile  # Current best model
```

### API Endpoints
- **POST /api/ai/generateArticle** - Main article generation
- **POST /api/ai/generateSuggestions** - For trending topic suggestions

---

## Tips for Best Results

### ✅ Do's
- ✓ Use specific, descriptive titles
- ✓ Include 2-3 relevant keywords
- ✓ Choose appropriate category
- ✓ Review generated content before publishing
- ✓ Add featured images for better engagement
- ✓ Customize meta descriptions for SEO

### ❌ Don'ts
- ✗ Publish without review
- ✗ Ignore grammar/spelling mistakes
- ✗ Use vague or generic titles
- ✗ Skip SEO optimization
- ✗ Duplicate generated content from other sources

---

## Groq API Models Available

Currently using: **llama-3.1-70b-versatile**
- Best for: General purpose, high quality
- Speed: Fast inference
- Quality: Excellent

Other available models:
- `llama-3.1-8b-instant` - Faster, lighter
- `mixtral-8x7b-32768` - Decommissioned (don't use)
- Check https://console.groq.com/docs/models for latest

---

## Troubleshooting

### Error: "The model has been decommissioned"
**Solution:** Update `.env` with new model:
```env
GROQ_MODEL=llama-3.1-70b-versatile
```

### Error: "API Key Invalid"
**Solution:** 
1. Go to https://console.groq.com
2. Copy your API key
3. Update `.env` with correct key
4. Restart server

### Generation takes too long
**Solution:** 
- Use smaller model: `llama-3.1-8b-instant`
- Check internet connection
- Try again (rate limits may apply on free tier)

### Content quality is poor
**Solution:**
- Use more specific titles
- Add relevant keywords
- Try different categories
- Edit manually if needed

---

## Free Tier Limits (Groq)

- **Rate limit:** 30,000 tokens per minute
- **Daily requests:** 14,400 per day
- **No credit card needed**
- **Perfect for testing and small blogs**

---

## Next Steps

1. ✅ Test AI generation with trending topics
2. ✅ Generate 3-5 articles
3. ✅ Review quality and edit as needed
4. ✅ Publish and monitor analytics
5. ✅ Adjust keywords/category based on performance

Happy generating! 🎉
