export function composeSeoMeta({
  title,
  seo_settings: seoSettings,
  og_image,
  image,
  updatedAt,
}) {
  // null when the entry was saved with its SEO fields left empty, which a
  // destructuring default doesn't cover
  const seo_settings = seoSettings ?? {};
  const config = useRuntimeConfig();
  const siteName = config.public.siteName;

  const rawData = {
    title: seo_settings.metaTitle || `${title} | ${siteName}`,
    ogTitle: seo_settings.metaTitle || `${title} | ${siteName}`,
    description: seo_settings.metaDescription || seo_settings.metaTitle || title,
    keywords: seo_settings?.metaKeywords,
    ogDescription: seo_settings.metaDescription || seo_settings.metaTitle || title,
    ogImage: og_image || image?.url || null,
    // When the entry was last saved in Strapi; the sitemap reads it as the
    // page's <lastmod>. Content-file entries carry no such date and get none.
    articleModifiedTime: updatedAt,
  };

  return Object.entries(rawData).reduce((acc, [key, value]) => {
    if (value != null && value !== '') {
      acc[key] = value;
    }
    return acc;
  }, {});
}