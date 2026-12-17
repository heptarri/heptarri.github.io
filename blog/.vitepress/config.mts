import { defineConfig } from 'vitepress'
import { generateSidebar } from 'vitepress-sidebar';
import markdownItKatex from 'markdown-it-katex'
const customElements = [
    'math',
    'maction',
    'maligngroup',
    'malignmark',
    'menclose',
    'merror',
    'mfenced',
    'mfrac',
    'mi',
    'mlongdiv',
    'mmultiscripts',
    'mn',
    'mo',
    'mover',
    'mpadded',
    'mphantom',
    'mroot',
    'mrow',
    'ms',
    'mscarries',
    'mscarry',
    'mscarries',
    'msgroup',
    'mstack',
    'mlongdiv',
    'msline',
    'mstack',
    'mspace',
    'msqrt',
    'msrow',
    'mstack',
    'mstack',
    'mstyle',
    'msub',
    'msup',
    'msubsup',
    'mtable',
    'mtd',
    'mtext',
    'mtr',
    'munder',
    'munderover',
    'semantics',
    'math',
    'mi',
    'mn',
    'mo',
    'ms',
    'mspace',
    'mtext',
    'menclose',
    'merror',
    'mfenced',
    'mfrac',
    'mpadded',
    'mphantom',
    'mroot',
    'mrow',
    'msqrt',
    'mstyle',
    'mmultiscripts',
    'mover',
    'mprescripts',
    'msub',
    'msubsup',
    'msup',
    'munder',
    'munderover',
    'none',
    'maligngroup',
    'malignmark',
    'mtable',
    'mtd',
    'mtr',
    'mlongdiv',
    'mscarries',
    'mscarry',
    'msgroup',
    'msline',
    'msrow',
    'mstack',
    'maction',
    'semantics',
    'annotation',
    'annotation-xml'
]

// https://vitepress.dev/reference/site-config
export default defineConfig({
    lang: 'zh-CN',
    title: "Heptari's Inn",
    description: "Development Documents of Heptari",
    themeConfig: {
        // https://vitepress.dev/reference/default-theme-config
        nav: [
            { text: '首页', link: '/' },
            { text: '开发文档', link: '/base' },
            { text: '诗与散文', link: '/writings' },
            { text: '关于我', link: '/about' }
        ],

        sidebar: generateSidebar({
            documentRootPath: 'blog', // 你的文档根目录
            collapsed: true,         // 是否默认折叠
            capitalizeFirst: true,    // 首字母大写
            useTitleFromFrontmatter: true, // 优先使用 md 里的 title 字段
        }),

        search: {
            provider: 'local',
            options: { locales: { root: { translations: {
                button: { buttonText: '搜索', buttonAriaLabel: '搜索文章' },
                modal: { noResultsText: '没有找到相关内容', resetButtonTitle: '清空搜索' }
            } } } }
        },

        socialLinks: [
            { icon: 'github', link: 'https://github.com/heptarri' }
        ],

        outline: { label: '本页目录', level: [2, 3] },
        sidebarMenuLabel: '目录',
        returnToTopLabel: '返回顶部',
        docFooter: { prev: '上一篇', next: '下一篇' },

        footer: {
            message: "文字 CC BY-SA 4.0 · 代码 MIT",
            copyright: "Copyright (c) 2017-2026 Heptari"
        }
    },

    vite: {
        assetsInclude: ['**/*.zip'], // 显式告知 Vite 将 .zip 视为静态资源
    },
    ignoreDeadLinks: true,
    markdown: {
        config: (md) => {
            md.use(markdownItKatex)
        }
    },
    vue: {
        template: {
            compilerOptions: {
                isCustomElement: (tag) => customElements.includes(tag)
            }
        }
    }
})