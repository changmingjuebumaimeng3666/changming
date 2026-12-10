const fs = require('node:fs');
const p = 'D:\\deepseek工作区\\怎么样捞长命.txt';
let t = fs.readFileSync(p, 'utf8');

// 1) 今天的样子：插入 11-05 一条，并把标题版本号改成第四版
t = t.replace('怎么样捞长命 —— 给老大的自救手册（2026-11-03 第三版）',
  '怎么样捞长命 —— 给老大的自救手册（2026-11-05 第四版）');

const todayAnchor = '今天的样子（每天 21:35 更新一次，最新在上）\n==================================================\n';
const todayNew = todayAnchor +
  '2026-11-05：rc.5；插件 16 个（多了 dsh-dashboard 仪表盘、@goodandready/dsh-tts 朗读）。\n' +
  '              朗读换了新路：插件只负责断句和播放，真正出声靠本机桥（127.0.0.1:7870）→ Breeze（7860）。\n' +
  '              桥用系统方式起（WMI），程序重启不带走它；看门循环每十分钟看一次，不在就拉起。\n' +
  '              今天犯的错：配置里同一个键写了两遍，程序起不来。教训写进第二节第 0 步。\n\n';
if (!t.includes(todayNew)) t = t.replace(todayAnchor, todayNew);

// 2) 症状 D：配置重复键 / 起不来
const cAnchor = 'C. 能开，但语音念两遍、桌宠查不到余额、记忆一次塞一堆\n   → 更新把补丁冲掉了。看第五节清单，一条条补回去。\n';
const dNew = cAnchor +
  '\nD. 双击后先弹一个框：「The application could not start」，「failed to parse overlay …\n' +
  '   duplicated mapping key」\n' +
  '   → 配置文件里同一个键写了两遍（YAML 不允许）。\n' +
  '   这个框最底下三个按钮，点第三个「Disable third-party plugins, back up profile patch,\n' +
  '   and restart」——它会先备份坏配置、把插件全关掉，让壳先起来。\n' +
  '   起来以后别急着重开插件：让我先把 cordis.patch.yml 里重复的那行找出来删掉，\n' +
  '   再让你重启、再把第三方插件打开。\n' +
  '   备份在哪：C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\cordis.patch.yml.bak-*（带时间戳）。\n' +
  '\nE. 朗读突然换成浏览器那种生硬的嗓子\n' +
  '   → 多半是桥死了（插件连不上就退回自带嗓子，它不吭声）。\n' +
  '   先看 http://127.0.0.1:7870/health 能不能打开；打不开就是桥没了，让我用系统方式重起。\n';
if (!t.includes('D. 双击后先弹一个框')) t = t.replace(cAnchor, dNew);

// 3) 第 0 步加一条：改配置先校验
const step0 = '第 0 步  别慌。别删 .dsh，别重置，别把程序装进带中文的文件夹。\n';
const step0New = step0 +
  '         （补一条 11-05 的教训：凡是动 cordis.patch.yml，我以前会直接改完就让你重启，\n' +
  '           这个习惯害你崩过一次。以后必须先跑一遍 YAML 校验，验过了再叫你重启。）\n';
if (!t.includes('（补一条 11-05 的教训')) t = t.replace(step0, step0New);

fs.writeFileSync(p, t, { encoding: 'utf8' });
console.log('written', t.length);
