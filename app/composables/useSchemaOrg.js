import {sanitizeHtml} from '~/utils/sanitizeHtml.js';
/**
 * Composable for managing Schema.org structured data
 */


/**
 * Add LocalBusiness schema (for businesses with physical locations)
 */
export function useLocalBusiness(options = {}) {
  // Use custom structured data if provided
  if (options.structuredData) {
    useHead({
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify(options.structuredData),
          id: 'local-business-schema-json-ld',
        },
      ],
    });
    return;
  }

  const config = useRuntimeConfig();
  const siteUrl = config.public.siteUrl || '';
  const siteName = config.public.siteName || '';

  const schema = {
    '@context': 'https://schema.org',
    '@type': options.type || 'LocalBusiness',
    name: options.name || siteName,
    url: options.url || siteUrl,
    ...(options.description && { description: options.description }),
    ...(options.logo && { logo: options.logo }),
    ...(options.image && { image: options.image }),
    ...(options.telephone && { telephone: options.telephone }),
    ...(options.address && { address: options.address }),
    ...(options.geo && {
      geo: {
        '@type': 'GeoCoordinates',
        latitude: options.geo.latitude,
        longitude: options.geo.longitude,
      },
    }),
    ...(options.openingHours?.length && {
      openingHoursSpecification: options.openingHours.map(hours => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: hours.dayOfWeek,
        opens: hours.opens,
        closes: hours.closes,
      })),
    }),
    ...(options.contactPoint && {
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: options.contactPoint.type || 'customer service',
        ...(options.contactPoint.telephone && { telephone: options.contactPoint.telephone }),
        ...(options.contactPoint.email && { email: options.contactPoint.email }),
      },
    }),
    ...(options.sameAs?.length && { sameAs: options.sameAs }),
  };

  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema),
        id: 'local-business-schema-json-ld',
      },
    ],
  });
}


/**
 * Add Website Schema
 */
export function useWebsiteSchema(options = {}) {
  // Use custom structured data if provided
  if (options.structuredData) {
    useHead({
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify(options.structuredData),
          id: 'website-schema-json-ld',
        },
      ],
    });
    return;
  }

  const config = useRuntimeConfig();
  const siteUrl = config.public.siteUrl || '';
  const siteName = config.public.siteName || '';

  const schema = {
    '@context': 'https://schema.org',
    '@type': options.type || 'WebSite',
    name: options.name || siteName,
    url: options.url || siteUrl,
  };

  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema),
        id: 'website-schema-json-ld',
      },
    ],
  });
}

/**
 * Add WebPage schema
 */
export function useWebPageSchema(page, options = {}) {
  // Use custom structured data if provided
  if (page?.seo_settings?.structuredData) {
    useHead({
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify(page.seo_settings.structuredData),
          id: 'page-schema-json-ld',
        },
      ],
    });
    return;
  }

  const config = useRuntimeConfig();
  const siteUrl = config.public.siteUrl || '';
  const route = useRoute();

  const schema = {
    '@context': 'https://schema.org',
    '@type': options.type || 'WebPage',
    name: page?.seo_settings?.metaTitle || page?.title || '',
    description: page?.seo_settings?.metaDescription || '',
    url: page?.url || `${siteUrl}${route.fullPath || ''}`,
    ...(page && page.sections && page?.sections[0] != null && page?.sections[0]?.background_image?.url && {
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: page?.sections[0]?.background_image?.url,
      },
    }),
  };

  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema),
        id: 'page-schema-json-ld',
      },
    ],
  });
}

/**
 * Add FAQPage schema with questions
 */
export function useFaqPageSchema(page, faqs) {
  // Use custom structured data if provided
  if (page?.seo_settings?.structuredData) {
    useHead({
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify(page.seo_settings.structuredData),
          id: 'faq-page-schema-json-ld',
        },
      ],
    });
    return;
  }

  const config = useRuntimeConfig();
  const siteUrl = config.public.siteUrl || '';
  const route = useRoute();

  // Flatten all accordions from all FAQ categories into a single array
  const allQuestions = faqs?.flatMap((faq) =>
    faq.accordions?.map((accordion) => ({
      '@type': 'Question',
      name: accordion.title,
      acceptedAnswer: {
        '@type': 'Answer',
        text: sanitizeHtml(accordion.description),
      },
    })) || []
  ) || [];

  // Combine WebPage and FAQPage in @graph for better context
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: page?.seo_settings?.metaTitle || page?.title || '',
        description: page?.seo_settings?.metaDescription || '',
        url: `${siteUrl}${route.fullPath || ''}`,
        ...(page && page.sections && page?.sections[0] != null && page?.sections[0]?.background_image?.url && {
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: page?.sections[0]?.background_image?.url,
          },
        }),
      },
      {
        '@type': 'FAQPage',
        mainEntity: allQuestions,
      },
    ],
  };

  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema),
        id: 'faq-page-schema-json-ld',
      },
    ],
  });
}

/**
 * Add BreadcrumbList schema
 * @param {Array} items - Array of { name, url } objects
 * @param {Object} options - Optional configuration with structuredData override
 */
export function useBreadcrumbSchema(items, options = {}) {
  // Use custom structured data if provided
  if (options.structuredData) {
    useHead({
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify(options.structuredData),
          id: 'breadcrumb-schema-json-ld',
        },
      ],
    });
    return;
  }

  if (!items?.length) return;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema),
        id: 'breadcrumb-schema-json-ld',
      },
    ],
  });
}

/**
 * Add Article schema (for news/resources)
 */
export function useArticleSchema(article, options = {}) {
  // Use custom structured data if provided
  if (article?.seo_settings?.structuredData) {
    useHead({
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify(article.seo_settings.structuredData),
          id: 'article-schema-json-ld',
        },
      ],
    });
    return;
  }

  const config = useRuntimeConfig();
  const siteUrl = config.public.siteUrl || '';
  const siteName = config.public.siteName || '';

  const schema = {
    '@context': 'https://schema.org',
    '@type': options.type || 'Article',
    headline: article?.seo_settings?.metaTitle || article?.title || '',
    description: article?.seo_settings?.metaDescription || article?.excerpt || '',
    url: article.url || '',
    ...(article?.cover_image?.url && {
      image: article.cover_image.url,
    }),
    ...(article?.publishedAt && {
      datePublished: article.publishedAt,
    }),
    ...(article?.updatedAt && {
      dateModified: article.updatedAt,
    }),
    publisher: {
      '@type': 'Organization',
      name: siteName,
      url: siteUrl,
      logo: `${siteUrl}/logo.png`,
    },
    ...(article?.author && {
      author: {
        '@type': 'Person',
        name: article.author,
      },
    }),
  };

  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema),
        id: 'article-schema-json-ld',
      },
    ],
  });
}