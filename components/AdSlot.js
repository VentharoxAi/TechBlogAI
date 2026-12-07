import { useEffect } from 'react'

export default function AdSlot({ slot, format = 'auto', className = '' }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && client) {
        (window.adsbygoogle = window.adsbygoogle || []).push({})
      }
    } catch (err) {
      console.error('AdSense error:', err)
    }
  }, [client])

  if (!client) {
    // Placeholder in development
    return (
      <div className={`ad-slot ${className}`}>
        <span>📢 Ad Placeholder — Configure AdSense in .env.local</span>
      </div>
    )
  }

  return (
    <div className={className}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  )
}

// Pre-configured ad placements
export function BannerAd({ className }) {
  return <AdSlot slot="1234567890" format="horizontal" className={`my-6 ${className}`} />
}

export function SidebarAd({ className }) {
  return <AdSlot slot="0987654321" format="rectangle" className={`my-4 ${className}`} />
}

export function InArticleAd({ className }) {
  return <AdSlot slot="1122334455" format="fluid" className={`my-8 ${className}`} />
}
