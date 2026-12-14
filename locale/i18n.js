import { createI18n } from 'vue-i18n'
import messages from './index.js'

// 语言存储 key 与默认语言：utils/locale.js 从这里复用，保证全项目只有一份定义
export const LOCALE_STORAGE_KEY = 'locale'
export const DEFAULT_LANGUAGE = 'zh-Hans'
export const FALLBACK_LANGUAGE = 'en'

/**
 * 读取持久化的语言
 *
 * 必须「调用时」才读存储：在模块初始化阶段（import 期间）求值会早于 uni 环境就绪
 * 取不到本地存储，从而永远回退成简体中文。合法性校验交给 utils/locale.js
 * 的 getCurrentLanguage()（那里维护受支持语言的唯一清单）
 */
export function readStoredLocale() {
	try {
		return uni.getStorageSync(LOCALE_STORAGE_KEY) || DEFAULT_LANGUAGE
	} catch (e) {
		return DEFAULT_LANGUAGE
	}
}

/**
 * 全局唯一的 vue-i18n 实例（单例）
 *
 * Vue3 使用 createI18n({ legacy: false })，语言通过 i18n.global.locale.value 读写。
 * 该实例既要在 main.js 里 app.use(i18n)，又要被 utils/locale.js 的 setLanguage()
 * 用来切换语言；两处共用本模块的单例，避免切了语言但界面不刷新。
 *
 * 本模块刻意不 import utils/locale.js，避免两者形成循环依赖。
 */
const i18n = createI18n({
	legacy: false,
	globalInjection: true, // 新版 vue-i18n 自动注入 $t；9.1.x 由 main.js 兜底手动挂载
	locale: DEFAULT_LANGUAGE, // 占位，紧接着由 resolveLocale() 覆盖为持久化的语言
	fallbackLocale: FALLBACK_LANGUAGE,
	messages
})

/** 用当前持久化语言初始化/覆盖实例语言 */
export function resolveLocale() {
	i18n.global.locale.value = readStoredLocale()
	return i18n.global.locale.value
}

export default i18n
