import {defineCollection, defineContentConfig} from '@nuxt/content';
import {z} from 'zod';
import {
  mediaSchema,
  pagePathSchema,
  sectionsUnion,
  seoSettingsSchema,
} from './shared/schemas/sections';

export default defineContentConfig({
  collections: {
    siteConstants: defineCollection({
      type: 'data',
      source: 'site-constants/**.json',
      schema: z.object({
        companyName: z.string(),
        companyRegistrationNumber: z.string(),
        description: z.string().optional(),
        logo: mediaSchema.optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        fax: z.string().optional(),
        address: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        social_media_links: z.array(
            z.object({
              label: z.string(),
              url: z.string(),
              icon: z.object({
                url: z.string().optional(),
              }),
              iconClass: z.string().optional(),
            }),
        ).optional(),
        opening_hours: z.array(
            z.object({
              dayOfWeek: z.string().optional(),
              opens: z.string().optional(),
              closes: z.string().optional(),
            }),
        ).optional(),
      }),
    }),
    pages: defineCollection({
      type: 'page',
      source: 'pages/**.json',
      schema: z.object({
        title: z.string(),
        path: pagePathSchema,
        description: z.string().optional(),
        banner: mediaSchema.optional(),
        seo_settings: seoSettingsSchema.optional(),
        sections: z.array(sectionsUnion).optional(),
      }),
    }),
    news: defineCollection({
      type: 'page',
      source: 'news/**.json',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        seo_settings: seoSettingsSchema,
        path: pagePathSchema,
        publishedAt: z.string().optional(),
        image: mediaSchema.optional(),
      }),
    }),
    headerMainMenu: defineCollection({
      type: 'data',
      source: 'header-main-menu/menu.json',
      schema: z.object({
        items: z.array(
            z.object({
              label: z.string(),
              url: z.string().optional(),
              target: z.string().optional(),
              items: z.array(
                  z.object({
                    label: z.string(),
                    url: z.string(),
                    target: z.string().optional(),
                  }),
              ).optional(),
            }),
        ),
      }),
    }),
    headerAdditionalMenu: defineCollection({
      type: 'data',
      source: 'header-additional-menu/menu.json',
      schema: z.object({
        items: z.array(
            z.object({
              label: z.string(),
              url: z.string().optional(),
              target: z.string().optional(),
            }),
        ),
      }),
    }),
    legalComplianceMenu: defineCollection({
      type: 'data',
      source: 'legal-compliance-menu/menu.json',
      schema: z.object({
        items: z.array(
            z.object({
              label: z.string(),
              url: z.string().optional(),
              target: z.string().optional(),
            }),
        ),
      }),
    }),
    footerMenu: defineCollection({
      type: 'data',
      source: 'footer-menu/menu.json',
      schema: z.object({
        items: z.array(
            z.object({
              label: z.string(),
              url: z.string().optional(),
              target: z.string().optional(),
            }),
        ),
      }),
    })
  },
});