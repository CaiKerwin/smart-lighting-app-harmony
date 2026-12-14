import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

/**
 * uni-app Vue3 使用 Vite 编译。
 *
 * HBuilderX 3.2.0+ 与 CLI 工程都会自动加载本文件；HBuilderX 中
 * @dcloudio/vite-plugin-uni 由其内置编译工具链提供，无需在项目内重复安装。
 */
export default defineConfig({
	plugins: [uni()],
	server: {
		// H5 开发代理：Vue3 使用 Vite 的 rewrite，而不是 Vue2 的 pathRewrite
		proxy: {
			'/api-cloud': {
				target: 'https://www.amdm.top',
				changeOrigin: true,
				secure: false,
				rewrite: (path) => path.replace(/^\/api-cloud/, '/api')
			}
		}
	}
})
