// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import remarkWikilinks from './src/plugins/remark-wikilinks.mjs';

export default defineConfig({
  site: 'https://neokb.pages.dev',
  markdown: { processor: unified({ remarkPlugins: [remarkWikilinks] }) },
  integrations: [
    starlight({
      title: 'neokb',
      description: 'A public knowledge base and digital garden.',
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en' },
        th: { label: 'ไทย', lang: 'th' },
      },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Neoken55/neokb' }],
      customCss: ['./src/styles/custom.css'],
      components: { MarkdownContent: './src/components/MarkdownContent.astro' },
      lastUpdated: true,
      sidebar: [
        { label: 'Start here', translations: { th: 'เริ่มต้นที่นี่' }, items: [{ autogenerate: { directory: 'start-here' } }] },
        { label: 'Notes', translations: { th: 'บันทึก' }, items: [{ autogenerate: { directory: 'notes' } }] },
        { label: 'Guides', translations: { th: 'คู่มือ' }, items: [{ autogenerate: { directory: 'guides' } }] },
        { label: 'Resources', translations: { th: 'แหล่งข้อมูล' }, items: [{ autogenerate: { directory: 'resources' } }] },
        {
          label: 'Explore', translations: { th: 'สำรวจ' },
          items: [
            { label: 'Graph', translations: { th: 'กราฟ' }, link: '/graph/' },
            { label: 'Tags', translations: { th: 'แท็ก' }, link: '/tags/' },
          ],
        },
      ],
    }),
  ],
});
