// 静态检查配置（2026-12-12 补全）
// 目的只有一个：把「引用了不存在的变量」「写法一定会出错」这类错当场抓出来。
// 第三方审计抓到三处未定义标识符，全是这类毛病，而且都被空 catch 盖住了。
//
// 规矩（2026-12-12 定）：
//   · 只开「一定会出错」的规则，不开风格规则，避免把重点淹了。
//   · 故意不开的，各有理由：
//     - no-useless-escape：8 处转义是作者刻意的（正则里 \/ 、\[ 这种），改了反而难认。
//     - no-promise-executor-return：24 处是 `new Promise(r => r(x))` 的写法习惯，不是错。
//     - no-irregular-whitespace：界面文案里的全角空格（U+3000）是有意的分隔，不是脏字符。
//     - require-await：84 处接口一律 async（约定如此），不是漏 await。
//     - no-unused-vars：中文变量名（看/设/写…）还没到能自动判废的程度，继续关着。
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
      '**/_回收/**',
      '**/工作篮/**',
      // 2026-12-31：程序/文档 是本地研究档案（被 .gitignore 忽略、不进版本库），
      // 里面是一次性分析脚本，不参与产品构建与回归——不豁免的话本机 npm run check 走不到测试段。
      '**/程序/文档/**',
      // 2026-12-12：工具目录不再豁免。旧脚本归档之后只剩十个文件，禁得起查。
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
      // —— 原来就有的四条 ——
      'no-undef': 'error',
      'no-unused-vars': 'off',
      // 空 catch 一律不许（2026-12-11）：里面要么留一句静默(错误, 位置)，要么写一句注释说明为什么空。
      // 这条是复审里最要紧的一条——两百多处空 catch 把真 bug 全盖住了。
      'no-empty': 'error',
      'no-redeclare': 'error',

      // —— 2026-12-12 补的：全是「一定会错」那一类 ——
      'eqeqeq': ['error', 'smart'],            // == 和 === 混用最容易出隐形的错
      'no-unreachable': 'error',               // 死代码：后面那段根本走不到
      'no-dupe-keys': 'error',                 // 对象里同一个键写两遍，后一个悄悄盖掉前一个
      'no-dupe-args': 'error',
      'no-duplicate-case': 'error',
      'no-dupe-class-members': 'error',
      'no-dupe-else-if': 'error',
      'no-duplicate-imports': 'error',         // 同一个模块引两遍，合并即可
      'no-const-assign': 'error',
      'no-class-assign': 'error',
      'no-func-assign': 'error',
      'no-import-assign': 'error',
      'no-self-compare': 'error',
      'no-self-assign': 'error',
      'no-unsafe-negation': 'error',
      'no-unsafe-optional-chaining': 'error',
      'no-constant-condition': ['error', { checkLoops: false }],  // while(true) 是常写法，放过循环
      'valid-typeof': 'error',
      'no-setter-return': 'error',
      'no-async-promise-executor': 'error',
      'prefer-promise-reject-errors': 'error',
      'no-prototype-builtins': 'error',
      'no-sparse-arrays': 'error',
      'no-compare-neg-zero': 'error',
      'no-cond-assign': 'error',
      'no-control-regex': 'error',
      'no-debugger': 'error',
      'no-delete-var': 'error',
      'no-empty-character-class': 'error',
      'no-ex-assign': 'error',
      'no-fallthrough': 'error',
      'no-loss-of-precision': 'error',
      'no-new-native-nonconstructor': 'error',
      'no-obj-calls': 'error',
      'no-shadow-restricted-names': 'error',
      'no-this-before-super': 'error',
      'no-unexpected-multiline': 'error',
      'no-unreachable-loop': 'error',
      'no-unsafe-finally': 'error',
      'no-useless-catch': 'error',
      'no-with': 'error',
      'require-yield': 'error',
      'use-isnan': 'error',
      'no-useless-rename': 'error',
      'no-unused-private-class-members': 'error',
      'no-misleading-character-class': 'error',
      'no-invalid-regexp': 'error',
      'no-useless-backreference': 'error',
      'no-global-assign': 'error',
      'no-unused-labels': 'error',
    },
  },
]
