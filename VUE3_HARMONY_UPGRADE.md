# uni-app Vue2 → Vue3 / 鸿蒙 App 升级说明

本项目已从 uni-app Vue2 升级为 Vue3（Vue 3.4.21），并以 **HarmonyOS Next App** 作为首要发布目标。

## 1. 升级结果

- `manifest.json`：`vueVersion` 已改为 `"3"`，新增 `app-harmony` 配置。
- `main.js`：改为 Vue3 `createSSRApp()` 入口，移除 `new Vue()`、`Vue.mixin()`、`App.mpType`、`uni.promisify.adaptor`。
- 国际化：`vue-i18n` 8 → 9，改为 `createI18n({ legacy: false })`；`locale` 使用 `.value` 读写；`$t` 同时支持模板与 `this.$t()`。
- 主题：`Vue.observable()` → Vue3 `reactive()`；全局主题 mixin 挂到 `app.mixin()`。
- 生命周期：`beforeDestroy` → `beforeUnmount`。
- Vue3 专有语法清理：移除 `$set`、`.sync`、`::v-deep`、CommonJS `require`。
- 鸿蒙适配：
  - 图表 renderjs 的编译条件由 `APP-PLUS` 扩展为 `APP-PLUS || APP-HARMONY`。
  - 导航在鸿蒙改用 `uni.openLocation`（鸿蒙不支持 `plus`）。
  - 新增 `harmony-configs`，声明定位、相机、网络权限。
  - 新增鸿蒙应用图标 / 启动图资源。
- H5：Vite 代理从 `manifest.json` 的 webpack `pathRewrite` 迁移到 `vite.config.js` 的 `rewrite`。

## 2. 已验证内容

使用本机 HBuilderX 5.39 + DevEco Studio 环境完成：

1. 鸿蒙 App 资源编译：
   ```bash
   D:\HBuilderX\cli.exe publish app-harmony --project "D:\project-app\smart-lighting-app" --type appResource
   ```
   结果：编译成功，产物位于 `unpackage/dist/build/.app-harmony`，包含 `app-service.js`、`app-renderjs.js`、`app.css`。
2. 确认鸿蒙产物中不包含 `plus.runtime.openURL`，包含 `uni.openLocation`。
3. H5 发行编译成功，产物位于 `unpackage/dist/build/web`。
4. 使用 Chrome 无头浏览器验证：
   - 登录页、手机号登录页、语言页、关于页均正常渲染；
   - 中英文切换即时生效并持久化；
   - 白天/夜间主题切换即时生效并持久化；
   - 控制台无未处理异常。

## 3. 首次运行 / 发布前必须处理的外部配置

以下内容无法由代码单方面完成，需要开发者账号或证书：

### 3.1 鸿蒙应用包名

`manifest.json` 中当前为：

```json
"bundleName": "com.amdm.smartlighting"
```

必须修改为 AppGallery Connect 中已创建应用所使用的包名，并确保发布证书、Profile、AGC 应用三处完全一致。包名不一致会导致签名或安装失败。

### 3.2 腾讯位置服务 Key（鸿蒙地图必需）

鸿蒙端 `map`、`getLocation`、`openLocation` 目前只支持腾讯地图。请在腾讯位置服务申请 WebService Key（域名白名单留空），然后填入：

```json
"app-harmony": {
  "distribute": {
    "modules": {
      "uni-map": {
        "tencent": {
          "key": "你的腾讯地图Key"
        }
      }
    }
  }
}
```

不填 Key 时地图页可能出现“鉴权失败”，定位也可能不可用。导航功能已改为系统地图 `uni.openLocation`，不依赖三方地图 App。

### 3.3 签名证书

- 真机调试：在 HBuilderX 的【运行到鸿蒙】对话框或 `manifest.json` 的【鸿蒙 App 配置】中配置调试证书。
- 正式发布：在 AppGallery Connect 申请发布证书，并配置到 `harmony-configs/build-profile.json5` 的 `app.signingConfigs`（`name` 为 `"release"`），或在 HBuilderX 的鸿蒙配置界面填写。

### 3.4 DevEco Studio

HBuilderX 需要调用 DevEco Studio 的鸿蒙工具链：

- HBuilderX 5.39 建议 DevEco Studio 5.1.0.849+；
- 在 HBuilderX【工具 → 设置 → 运行配置 → 鸿蒙运行配置】中设置 DevEco Studio 安装路径；
- 鸿蒙系统要求 API 12+，模拟器建议 API 19+。

### 3.5 H5 部署（如需要）

H5 端接口路径仍是 `/api-cloud/center`，开发代理已迁移到 `vite.config.js`。生产部署时需要由 Nginx 等服务器把 `/api-cloud` 反向代理到 `https://www.amdm.top/api`，或直接改为同域接口。

## 4. 目录 / 文件说明

| 文件 | 作用 |
| --- | --- |
| `manifest.json` | Vue3 标记、鸿蒙包名 / 图标 / 启动图 / 地图 Key、H5 配置 |
| `main.js` | Vue3 应用入口、i18n、全局主题 mixin |
| `vite.config.js` | H5 开发代理（Vite `rewrite`） |
| `harmony-configs/entry/src/main/module.json5` | 鸿蒙定位、相机、网络权限 |
| `harmony-configs/entry/src/main/resources/**/string.json` | 权限申请理由文案 |
| `app-icon/*` | 鸿蒙自适应图标前景 / 背景、启动图标（项目根目录，不随 H5 静态资源发布） |
| `VUE3_HARMONY_UPGRADE.md` | 本文档 |

## 5. 运行到鸿蒙

1. 用 HBuilderX 打开项目（项目根目录为 `manifest.json` 所在目录）。
2. 确认 `manifest.json` 中 `vueVersion` 为 `"3"`。
3. 连接鸿蒙真机或启动模拟器。
4. 菜单【运行 → 运行到手机或模拟器 → 运行到鸿蒙】。
5. 首次运行会自动生成鸿蒙工程到 `unpackage/dist/dev/app-harmony`，并把 `harmony-configs` 覆盖进去。
6. 真机需要签名；模拟器通常可免签名调试。

## 6. 发行鸿蒙 App

1. 配置发布证书。
2. 菜单【发行 → App-Harmony-本地打包】。
3. 得到已签名的 `.app` 安装包（未配置发布证书时只能得到未签名包，无法实际上架）。
4. 按华为 AppGallery Connect 流程提交上架；隐私政策、备案、应用截图、软著等按应用市场要求准备。

## 7. 已知行为与后续建议

- 鸿蒙端不再使用 `plus`；原 `plus.runtime.openURL` 导航已替换为系统地图。
- 鸿蒙端地图只支持腾讯地图，必须配置 Key；地图页、定位、选点功能请在真机重点回归。
- 图表使用 renderjs + ECharts，鸿蒙 ArkWeb 已确认支持 renderjs；但图表交互、主题切换仍需在鸿蒙真机上做一次视觉回归。
- `uniapp-echarts` 只使用了其 `UniCanvas` 适配层，未使用其 Vue 组件。
- `vue-i18n` 使用 v9，是为了兼容 HBuilderX 内置的 9.1.9 runtime；后续可评估升级 v11，但需同步验证 HBuilderX 版本。
- 本项目是 HBuilderX 工程，Vite 由 HBuilderX 5.39 内置（5.2.8）。**不要在项目里额外安装 Vite 8 等更高版本**，否则 `vite.config.js` 会报 `"vite" resolved to an ESM file` 并导致鸿蒙/H5 编译失败。如后续要改成 CLI 工程，请整体迁移并锁定与 uni-app 配套的 Vite/插件版本。
- 本次验证以 H5 和鸿蒙资源编译为主，Android/iOS 原生包未在本次升级中重新回归。
