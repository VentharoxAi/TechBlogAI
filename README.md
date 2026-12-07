# TechBlog Pro — Complete Next.js Blogging Website

A production-ready blogging platform with Admin CMS, SEO optimization, Google Trends integration,
and AdSense revenue generation. Topics: AI, SQA, Technology, News.

---

## 🏗️ Tech Stack

| Layer         | Technology                          |
|---------------|-------------------------------------|
| Framework     | Next.js 14 (Pages Router + ISR)     |
| Database      | Turso (libSQL / SQLite)             |
| Authentication| JWT (HTTP-only cookies)             |
| Image Storage | Cloudinary                          |
| Styling       | Tailwind CSS + Typography plugin    |
| Editor        | React Quill (rich text)             |
| Hosting       | Vercel (recommended)                |

---

## 📁 Project Structure

```
techblog/
├── components/
│   ├── Navbar.js          ← Public navigation
│   ├── Footer.js          ← Public footer
│   ├── PublicLayout.js    ← Layout wrapper (public)
│   ├── AdminLayout.js     ← Admin sidebar layout
│   ├── PostCard.js        ← Blog post card component
│   ├── PostEditor.js      ← Rich text editor (create/edit)
│   ├── SEO.js             ← Meta tags + Schema.org
│   └── AdSlot.js          ← Google AdSense components
├── context/
│   └── AuthContext.js     ← Admin auth state management
├── lib/
│   ├── db.mjs             ← Turso / local SQLite client
│   ├── posts.mjs          ← Post queries and persistence
│   ├── users.mjs          ← User queries and persistence
│   └── auth.js            ← JWT helper + middleware
├── scripts/
│   └── migrateMongoToTurso.mjs ← One-time MongoDB data importer
├── pages/
│   ├── index.js           ← Homepage (ISR, 60s)
│   ├── 404.js             ← Custom 404
│   ├── privacy.js         ← Privacy policy
│   ├── blog/
│   │   ├── index.js       ← Blog listing
│   │   └── [slug].js      ← Individual post
│   ├── category/
│   │   └── [category].js  ← Category pages
│   ├── search/
│   │   └── index.js       ← Search results
│   ├── admin/
│   │   ├── login.js       ← Admin login
│   │   ├── index.js       ← Dashboard
│   │   ├── trends.js      ← Google Trends viewer
│   │   ├── media.js       ← Media library
│   │   ├── settings.js    ← Settings + guides
│   │   └── posts/
│   │       ├── index.js   ← Posts list (CRUD)
│   │       ├── new.js     ← Create post
│   │       └── edit/
│   │           └── [slug].js ← Edit post
│   └── api/
│       ├── auth/
│       │   ├── login.js   ← POST /api/auth/login
│       │   ├── setup.js   ← POST /api/auth/setup (first admin)
│       │   └── password.js ← PUT /api/auth/password
│       ├── posts/
│       │   ├── index.js   ← GET/POST /api/posts
│       │   └── [slug].js  ← GET/PUT/DELETE /api/posts/:slug
│       ├── upload/
│       │   └── index.js   ← POST /api/upload (Cloudinary)
│       ├── trends/
│       │   └── index.js   ← GET /api/trends
│       ├── sitemap.xml.js ← GET /api/sitemap.xml
│       ├── rss.xml.js     ← GET /api/rss.xml
│       └── robots.txt.js  ← GET /api/robots.txt
└── styles/
    └── globals.css        ← Tailwind + custom styles
```

---

## 🚀 Step-by-Step Setup

### Step 1: Install Dependencies

```bash
cd techblog
npm install
```

### Step 2: Create Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your actual values:

```env
TURSO_DATABASE_URL=libsql://your-database-your-org.turso.io
TURSO_AUTH_TOKEN=your_turso_auth_token
# Needed only to copy existing MongoDB data once:
MONGODB_URI=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/techblog
NEXTAUTH_SECRET=your_random_32_char_secret_here
JWT_SECRET=another_random_secret_here
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=YourSecurePassword123!
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
NEXT_PUBLIC_SITE_NAME=TechBlog Pro
```

### Step 3: Set Up Turso

1. Create a database in the [Turso dashboard](https://turso.tech/) or with the Turso CLI.
2. Generate a database auth token.
3. Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in `.env.local` and in Vercel project settings.
4. The app creates its tables and indexes automatically. Local development without Turso variables uses `data/techblog.db`.

Vercel's function filesystem is not persistent, so production must use Turso; do not point Vercel at a local `file:` database.

### Step 3a: Copy Existing MongoDB Data

To preserve existing posts and users, set `MONGODB_URI` to the source Atlas connection string and configure the Turso variables above, then run:

```bash
npm run migrate:mongo
```

The importer reads the MongoDB `users` and `posts` collections and copies them in a transaction. The destination must be empty; the importer refuses to overwrite existing Turso data. Keep the MongoDB URI private and remove it from the deployment environment after migration. If Atlas is currently unreachable, fix its DNS/network connection first, then run the import.

### Step 4: Set Up Cloudinary

1. Go to **cloudinary.com** → Create free account
2. Go to Dashboard → Copy Cloud Name, API Key, API Secret
3. Add them to your .env.local

### Step 5: Run Development Server

```bash
npm run dev
```

Site will be at **http://localhost:3000**

### Step 6: Create First Admin User

```bash
# In a new terminal, run this once:
curl -X POST http://localhost:3000/api/auth/setup \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin"}'
```

Or visit: `http://localhost:3000/api/auth/setup` (POST request)

Then login at: **http://localhost:3000/admin/login**

To reset an existing admin password, update `ADMIN_PASSWORD` in `.env.local` (or `.env`) and run:

```bash
npm run reset-admin-password
```

The command updates the matching admin account in the configured SQLite/Turso database and never prints the password.

---

## 🌐 Deploying to Vercel (Recommended)

### Option A: GitHub + Vercel (Best)

1. Push your code to GitHub
2. Go to **vercel.com** → Import project → Select your repo
3. Add the Turso, JWT/auth, and other required environment variables in Vercel project settings. Do not configure a local SQLite file on Vercel.
4. Click **Deploy**

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### Option B: Vercel CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

### After Deployment:
1. Update `NEXT_PUBLIC_SITE_URL` to your actual Vercel URL
2. Redeploy so sitemap shows correct URLs
3. Submit sitemap to Google Search Console

---

## 💰 Google AdSense Setup

1. Visit **google.com/adsense** → Sign up with your Gmail
2. Enter your website URL (must be live and have content)
3. Wait for approval (takes 1–4 weeks, requires 15–20 quality articles)
4. Once approved, get your Publisher ID (ca-pub-XXXXXXXX)
5. Add to .env.local: `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXX`
6. Create Ad Units in AdSense dashboard and get slot IDs
7. Replace slot IDs in `components/AdSlot.js`:
   ```js
   export function BannerAd() {
     return <AdSlot slot="YOUR_BANNER_SLOT_ID" format="horizontal" />
   }
   export function SidebarAd() {
     return <AdSlot slot="YOUR_SIDEBAR_SLOT_ID" format="rectangle" />
   }
   export function InArticleAd() {
     return <AdSlot slot="YOUR_IN_ARTICLE_SLOT_ID" format="fluid" />
   }
   ```

**AdSense Tips for Faster Approval:**
- Publish at least 15–20 high-quality articles (800+ words each)
- Make sure Privacy Policy page is accessible
- Have proper About/Contact pages
- No copyright-infringing content
- Mobile-responsive design (already done ✅)

---

## 🔍 SEO Strategy

### Automatic SEO Features (Already Built-in):
- ✅ Meta titles and descriptions on all pages
- ✅ Open Graph tags (Facebook, LinkedIn previews)
- ✅ Twitter Card tags
- ✅ Schema.org Article JSON-LD markup
- ✅ Canonical URLs
- ✅ XML Sitemap at `/api/sitemap.xml`
- ✅ RSS Feed at `/api/rss.xml`
- ✅ robots.txt at `/api/robots.txt`
- ✅ ISR for fast page loads
- ✅ Image alt text support

### Manual SEO Tasks:
1. Submit sitemap to **Google Search Console** (search.google.com/search-console)
2. Submit sitemap to **Bing Webmaster Tools**
3. Add **Google Analytics** to `pages/_document.js`
4. Write at least 2–3 articles per week

---

## 🔥 Using the Trends Feature

1. Login to Admin → Click **Trending Topics**
2. Select a category (AI, SQA, Technology, News)
3. See trending searches in that topic
4. Click **Write Article** to create a draft pre-filled with the trending topic

### For Real Google Trends Data:
1. Sign up at **rapidapi.com**
2. Subscribe to **Google Trends** API (free tier available)
3. Copy your RapidAPI key
4. Add to .env.local: `RAPIDAPI_KEY=your_key_here`

---

## 📝 Admin Panel Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Stats, recent posts, quick actions |
| **All Posts** | List, filter, search, publish/unpublish, delete |
| **New Post** | Rich text editor, SEO fields, image upload |
| **Edit Post** | Update any post, slug auto-updates |
| **Trending Topics** | Google Trends integration, one-click article creation |
| **Media Library** | Upload images, copy URLs for use in posts |
| **Settings** | Change password, AdSense guide, SEO checklist |

---

## 🔐 Security Features

- JWT tokens stored in HTTP-only cookies (XSS protected)
- Passwords hashed with bcrypt (12 rounds)
- Admin routes protected by middleware
- API routes require authentication for write operations
- robots.txt blocks /admin from crawlers

---

## 📊 Revenue Potential

| Traffic Level | Estimated Monthly Revenue |
|---------------|---------------------------|
| 1,000 visitors/month | $5–$15 |
| 10,000 visitors/month | $50–$150 |
| 50,000 visitors/month | $250–$750 |
| 100,000 visitors/month | $500–$1,500+ |

*Revenue depends on niche, ad placement, and audience geography. AI and Technology niches typically have higher RPM ($3–$8) compared to general topics.*

---

## 🔧 Customization

### Adding New Categories:
1. Add to `lib/posts.mjs` category validation
2. Add to `components/Navbar.js` CATEGORIES array
3. Add to `pages/category/[category].js` CATEGORY_DESCRIPTIONS
4. Add to `pages/api/sitemap.xml.js` categories array

### Changing Site Name/Colors:
- Site name: Update `NEXT_PUBLIC_SITE_NAME` in .env.local
- Colors: Edit `tailwind.config.js` brand colors
- Logo: Edit logo section in `components/Navbar.js`

### Adding Google Analytics:
Add to `pages/_app.js`:
```jsx
import Script from 'next/script'
// In your App component:
<Script
  src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"
  strategy="afterInteractive"
/>
<Script id="google-analytics" strategy="afterInteractive">
  {`
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'GA_MEASUREMENT_ID');
  `}
</Script>
```

---

## 🐛 Common Issues

**Turso connection fails:**
- Verify `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in the local environment or Vercel settings.
- Ensure the URL begins with `libsql://` when deployed to Vercel.
- For local development without Turso, confirm the project can write to its `data` directory.

**Images not uploading:**
- Verify all 3 Cloudinary env vars are set
- Check Cloudinary dashboard for usage limits

**Admin login fails:**
- Run the setup endpoint first: POST /api/auth/setup
- Check ADMIN_EMAIL and ADMIN_PASSWORD in .env.local

**Build fails on Vercel:**
- All env vars must be added in Vercel project settings
- react-quill requires dynamic import (already done with `ssr: false`)

---

## 📞 Support

For issues, check:
1. Browser console for errors
2. Terminal for server-side errors
3. Turso dashboard for database issues
4. Cloudinary dashboard for upload issues

---

*Built with ❤️ using Next.js 14, Turso SQLite, Cloudinary, and Tailwind CSS*
#   T e c h B l o g A I  
 