import App from './App'
import { createSSRApp } from 'vue'
import i18n, { resolveLocale } from './locale/i18n.js'
import { themeState, toggleTheme, applyTheme } from './utils/theme.js'

// 启动语言：读取本地存储（读写统一由 utils/locale.js 负责），无存储或值非法时回退为简体中文
resolveLocale()

/**
 * uni-app Vue3 应用入口。
 *
 * 注意：
 * 1. 这里必须使用 createSSRApp，而不是 Vue3 的 createApp；
 * 2. 全局属性/插件/混入都挂在 app 上，不再有 Vue.prototype / Vue.mixin；
 * 3. 鸿蒙（APP-HARMONY）与 Android/iOS 共用此入口。
 */
export function createApp() {
	const app = createSSRApp(App)

	// 国际化插件：负责注入 $i18n，并让 $t 支持模板与 this.$t() 两种用法
	app.use(i18n)
	app.config.globalProperties.$i18n = i18n.global
	// vue-i18n 9.1.x（HBuilderX 内置运行时）没有可靠的 globalInjection，
	// 这里显式挂载 $t，保证 H5 / App / 鸿蒙的 options API 页面都能直接使用 $t。
	app.config.globalProperties.$t = i18n.global.t

	// 全局主题混入：所有页面/组件自动获得以下响应式能力，无需逐个引入
	app.mixin({
		computed: {
			// 是否为夜间模式（响应式：切换主题后所有界面自动刷新）
			isDarkMode() {
				return themeState.mode === 'dark'
			},
			// 绑定到页面根节点的主题 class，用于切换 CSS 变量（theme-dark / theme-light）
			themeClass() {
				return themeState.mode === 'dark' ? 'theme-dark' : 'theme-light'
			}
		},
		methods: {
			// 切换白天/夜间模式
			toggleMode() {
				toggleTheme()
			}
		},
		// 页面级生命周期：每次进入页面时同步原生导航栏与窗口背景，
		// 避免从其他页面进入/返回时出现浅色导航栏（组件不受影响）。
		// uni-app Vue3 会把页面生命周期与 mixin 合并为数组，因此不会被页面自身的 onShow 覆盖。
		onShow() {
			// App 的 onShow 也会命中该 mixin，但此时页面可能尚未创建；
			// setNavigationBarColor 在 H5 会以 page not found 拒绝，因此只在实际页面中应用。
			if (typeof getCurrentPages === 'function' && getCurrentPages().length === 0) {
				return
			}
			applyTheme()
		}
	})

	return {
		app
	}
}
