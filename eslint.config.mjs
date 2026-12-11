// 静态检查配置（2026-12-11）
// 目的只有一个：把「引用了不存在的变量」这类错当场抓出来。
// 第三方审计抓到三处未定义标识符，全是这类毛病，而且都被空 catch 盖住了。
// 所以这里只开 no-undef，其它风格规则一律不开，避免淹没重点。
export default [
  {
    files: ['**/*.js', '**/*.mjs', '**/*.jsx'],
    ignores: [
      '**/node_modules/**',
      '**/public/**',
      '**/*.bak*',
      '**/*.old*',
      '**_旧物*/**',
      '**/临时/**',
      '**/备份/**',
      '**_回收/**',
      '**/工作篮/**',
      '**/工具/**',
    ],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: {
        console: 'readonly', process: 'readonly', Buffer: 'readonly', globalThis: 'readonly',
        setTimeout: 'readonly', clearTimeout: 'readonly', setInterval: 'readonly', clearInterval: 'readonly',
        setImmediate: 'readonly', queueMicrotask: 'readonly', structuredClone: 'readonly',
        URL: 'readonly', URLSearchParams: 'readonly', fetch: 'readonly', Response: 'readonly', Request: 'readonly', Headers: 'readonly',
        TextEncoder: 'readonly', TextDecoder: 'readonly', AbortController: 'readonly', AbortSignal: 'readonly',
        btoa: 'readonly', atob: 'readonly', performance: 'readonly', crypto: 'readonly',
        window: 'readonly', document: 'readonly', navigator: 'readonly', localStorage: 'readonly',
        location: 'readonly', history: 'readonly', ResizeObserver: 'readonly', MediaRecorder: 'readonly', Audio: 'readonly',
        HTMLInputElement: 'readonly', HTMLTextAreaElement: 'readonly', HTMLDivElement: 'readonly', Node: 'readonly',
        Notification: 'readonly', matchMedia: 'readonly', scrollTo: 'readonly', innerWidth: 'readonly', innerHeight: 'readonly',
        requestAnimationFrame: 'readonly', cancelAnimationFrame: 'readonly', getComputedStyle: 'readonly',
        Event: 'readonly', CustomEvent: 'readonly', EventSource: 'readonly', WebSocket: 'readonly',
        FileReader: 'readonly', FormData: 'readonly', Blob: 'readonly', Image: 'readonly',
        __dirname: 'readonly', __filename: 'readonly', require: 'readonly', module: 'readonly', exports: 'readonly',
      },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'off',
      // 空 catch 一律不许（2026-12-11）：里面要么留一句静默(错误, 位置)，要么写一句注释说明为什么空。
      // 这条是复审里最要紧的一条——两百多处空 catch 把真 bug 全盖住了。
      'no-empty': 'error',
      'no-redeclare': 'error',
    },
  },
]
