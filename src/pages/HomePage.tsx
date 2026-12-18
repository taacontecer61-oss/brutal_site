import { FeaturedNewsCarousel } from '@/components/news/FeaturedNewsCarousel'
import { SecondaryNewsList } from '@/components/news/SecondaryNewsList'
import { NewsCard } from '@/components/news/NewsCard'
import { CategoryNewsSection } from '@/components/news/CategoryNewsSection'
import {
  articlesNeededForLayout,
  PREFERRED_CATEGORY_LAYOUTS,
  resolveCategoryLayout,
} from '@/components/news/homeCategoryLayouts'
import { SectionHeading } from '@/components/common/SectionHeading'
import { OpinionPromo } from '@/components/sidebar/OpinionPromo'
import { VideoSection } from '@/components/media/VideoSection'
import { PhotoGallerySection } from '@/components/media/PhotoGallerySection'
import { Seo } from '@/components/seo/Seo'
import {
  DelayedSkeleton,
  SectionError,
  SkeletonCategorySection,
  SkeletonFeatured,
  SkeletonMediaGrid,
  SkeletonNewsList,
} from '@/components/skeleton/Skeleton'
import { siteConfig } from '@/data/site'
import { AdPlacement } from '@/components/ads/AdPlacement'
import { useAds } from '@/lib/ads/AdsContext'
import { orderEditorialCategories } from '@/lib/categoryLabel'
import { useAsync } from '@/lib/useAsync'
import {
  getAllCategories,
  getArticlesByCategory,
  getFeaturedArticles,
  getHighlightArticles,
  getHomeGallery,
  getHomeVideo,
  getSecondaryHomeArticles,
} from '@/services/content'
import type { CategorySectionLayout } from '@/components/news/CategoryNewsSection'
import type { CategorySlug } from '@/types'
import styles from './HomePage.module.css'
import secondaryStyles from '@/components/news/SecondaryNewsList.module.css'

function FeaturedBlock() {
  const { data, error, loading } = useAsync(() => getFeaturedArticles(8), [])
  if (error) return <SectionError>Não foi possível carregar a notícia em destaque.</SectionError>
  if (!data) {
    return (
      <DelayedSkeleton pending={loading} label="A carregar a notícia em destaque">
        <SkeletonFeatured />
      </DelayedSkeleton>
    )
  }
  if (!data.length) return null
  return <FeaturedNewsCarousel articles={data} />
}

function HomeEmptyNotice() {
  const featured = useAsync(() => getFeaturedArticles(8), [])
  const highlights = useAsync(() => getHighlightArticles(4), [])
  const secondary = useAsync(() => getSecondaryHomeArticles(3), [])
  if (!featured.data || !highlights.data || !secondary.data) return null
  if (featured.data.length || highlights.data.length || secondary.data.length) return null
  return <div className="empty-state">Ainda não existem notícias publicadas.</div>
}

function SecondaryBlock() {
  const { data, error, loading } = useAsync(() => getSecondaryHomeArticles(3), [])
  if (error) return <SectionError>Não foi possível carregar as notícias secundárias.</SectionError>
  if (!data) {
    return (
      <DelayedSkeleton pending={loading} label="A carregar notícias secundárias">
        <div className={secondaryStyles.list}>
          <SkeletonNewsList count={3} variant="horizontal" shimmer />
        </div>
      </DelayedSkeleton>
    )
  }
  if (!data.length) return null
  return <SecondaryNewsList articles={data} />
}

function HighlightsBlock() {
  const { data, error, loading } = useAsync(() => getHighlightArticles(4), [])
  if (error) return <SectionError>Não foi possível carregar os destaques.</SectionError>
  if (!data) {
    return (
      <section className={`container ${styles.destaques}`}>
        <SectionHeading title="Destaques" as="h2" />
        <DelayedSkeleton pending={loading} label="A carregar destaques">
          <div className={styles.destaquesGrid}>
            <SkeletonNewsList count={4} variant="vertical" shimmer />
          </div>
        </DelayedSkeleton>
      </section>
    )
  }
  if (!data.length) return null
  return (
    <section className={`container ${styles.destaques}`}>
      <SectionHeading title="Destaques" as="h2" />
      <div className={styles.destaquesGrid}>
        {data.map((article, index) => (
          <NewsCard
            key={article.slug}
            article={article}
            variant="vertical"
            priority={index === 0}
            showAuthor={false}
          />
        ))}
      </div>
    </section>
  )
}

function HomeCategoryBlock({
  slug,
  layout,
}: {
  slug: CategorySlug
  layout: CategorySectionLayout
}) {
  const pageSize = articlesNeededForLayout(layout)
  const { data, error, loading } = useAsync(
    () => getArticlesByCategory(slug, 1, pageSize),
    [slug, pageSize],
  )
  if (error) return <SectionError>Não foi possível carregar esta secção.</SectionError>
  if (!data) {
    return (
      <DelayedSkeleton pending={loading} label="A carregar secção">
        <SkeletonCategorySection layout={layout} />
      </DelayedSkeleton>
    )
  }
  if (!data.items.length) return null
  return <CategoryNewsSection category={slug} articles={data.items} layout={layout} />
}

function HomeCategories() {
  const { homeInfeed } = useAds()
  const { data, error, loading } = useAsync(getAllCategories, [])
  if (error) return <SectionError>Não foi possível carregar as secções.</SectionError>
  if (!data) {
    return (
      <DelayedSkeleton pending={loading} label="A carregar secções">
        <>
          {Object.entries(PREFERRED_CATEGORY_LAYOUTS).map(([slug, layout]) => (
            <SkeletonCategorySection key={slug} layout={layout} />
          ))}
        </>
      </DelayedSkeleton>
    )
  }
  const eligible = orderEditorialCategories(data).filter(
    (category) => category.articleCount === undefined || category.articleCount > 0,
  )
  const usedInfeed = new Set<string>()
  return (
    <>
      {eligible.map((category, index) => {
        const infeed =
          index < eligible.length - 1
            ? homeInfeed.find(
                (item) => item.afterCategorySlug === category.slug && !usedInfeed.has(item.id),
              ) ?? null
            : null
        if (infeed) usedInfeed.add(infeed.id)
        return (
          <div key={category.slug}>
            <HomeCategoryBlock
              slug={category.slug}
              layout={resolveCategoryLayout(category.slug, index)}
            />
            {infeed ? <AdPlacement ad={infeed} slot="home_infeed" variant="infeed" /> : null}
          </div>
        )
      })}
    </>
  )
}

function VideoBlock() {
  const { data, error, loading } = useAsync(getHomeVideo, [])
  if (error) return null
  if (loading && data === undefined) {
    return (
      <DelayedSkeleton pending label="A carregar vídeo">
        <SkeletonMediaGrid count={1} />
      </DelayedSkeleton>
    )
  }
  if (!data) return null
  return <VideoSection video={data} />
}

function GalleryBlock() {
  const { data, error, loading } = useAsync(getHomeGallery, [])
  if (error) return null
  if (loading && data === undefined) {
    return (
      <DelayedSkeleton pending label="A carregar galeria">
        <SkeletonMediaGrid count={1} wide />
      </DelayedSkeleton>
    )
  }
  if (!data) return null
  return <PhotoGallerySection gallery={data} />
}

export function HomePage() {
  const { homeTop, homeSidebar } = useAds()
  return (
    <>
      <Seo
        title={`${siteConfig.name} — ${siteConfig.tagline}`}
        description="Portal de notícias nacionais e internacionais: Angola e o mundo em política, economia, sociedade, desporto, cultura e tecnologia."
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'NewsMediaOrganization',
          name: siteConfig.name,
          url: siteConfig.baseUrl,
          description: siteConfig.tagline,
          logo: `${siteConfig.baseUrl}/og-default.svg`,
        }}
      />

      <div className={styles.page}>
        {homeTop ? (
          <div className="container">
            <AdPlacement ad={homeTop} slot="home_top" variant="leaderboard" eager />
          </div>
        ) : null}
        <div className="container">
          <HomeEmptyNotice />
        </div>
        <div className={`container ${styles.hero}`}>
          <FeaturedBlock />
          <SecondaryBlock />
        </div>

        <HighlightsBlock />

        <div className={`container ${styles.mid}`}>
          <div className={styles.midMain}>
            <HomeCategories />
          </div>
          <aside className={styles.midSide}>
            <AdPlacement ad={homeSidebar} slot="home_sidebar" variant="sidebar" />
            <OpinionPromo />
          </aside>
        </div>

        <div className={`container ${styles.media}`}>
          <VideoBlock />
          <GalleryBlock />
        </div>
      </div>
    </>
  )
}
