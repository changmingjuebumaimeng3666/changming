#!/usr/bin/env node
/**
 * 看视频.cjs —— 把 B 站视频抓成本地素材（音频 + 帧 + 元信息），供转写与阅读。
 *
 * 用法：
 *   node 看视频.cjs search "关键词" [条数]      只搜索，打印结果，不下载
 *   node 看视频.cjs fetch <BV号或链接>          下载并抽音频/帧，打印产物路径
 *
 * 说明：不登录、不发任何内容，只读公开接口。
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

// ffmpeg 走 .dsh 下那份静态版；剪映自带的那份会随升级搬家，且缺 DLL，别再指它。
const FFMPEG_CANDIDATES = [
  process.env.DSH_FFMPEG_PATH,
  path.join(process.env.USERPROFILE || '.', '.dsh', 'tools', 'ffmpeg', 'bin', 'ffmpeg.exe'),
];
const FFMPEG = FFMPEG_CANDIDATES.find((p) => p && fs.existsSync(p)) || 'ffmpeg';
const OUT_ROOT = process.env.DSH_OUT_ROOT ?? path.join(process.env.USERPROFILE || '.', '.dsh', '学习');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const REF = 'https://www.bilibili.com/';

let cookie = '';

async function getCookie() {
  if (cookie) return cookie;
  try {
    const r = await fetch('https://api.bilibili.com/x/frontend/finger/spi', { headers: { 'user-agent': UA, referer: REF } });
    const j = await r.json();
    const b3 = j?.data?.b_3, b4 = j?.data?.b_4;
    cookie = `buvid3=${b3}; buvid4=${b4}`;
  } catch {
    cookie = '';
  }
  return cookie;
}

async function api(url) {
  const c = await getCookie();
  const r = await fetch(url, {
    headers: { 'user-agent': UA, referer: REF, ...(c ? { cookie: c } : {}) },
  });
  const text = await r.text();
  try { return JSON.parse(text); } catch { return { code: -1, message: text.slice(0, 200) }; }
}

function bvFrom(input) {
  const m = String(input).match(/BV[0-9A-Za-z]{10}/);
  return m ? m[0] : null;
}

async function search(keyword, limit = 8) {
  const url = `https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=${encodeURIComponent(keyword)}&page=1&page_size=${limit}`;
  const j = await api(url);
  if (j.code !== 0) {
    console.log(JSON.stringify({ ok: false, code: j.code, message: j.message }));
    return;
  }
  const list = (j.data?.result || []).slice(0, limit).map((v) => ({
    bvid: v.bvid,
    title: String(v.title || '').replace(/<[^>]+>/g, ''),
    author: v.author,
    play: v.play,
    duration: v.duration,
    pubdate: v.pubdate,
    desc: String(v.description || '').slice(0, 120),
  }));
  console.log(JSON.stringify({ ok: true, keyword, count: list.length, list }, null, 2));
}

async function fetchComments(aid, limit = 20) {
  const url = `https://api.bilibili.com/x/v2/reply?type=1&oid=${aid}&sort=2&ps=${limit}&pn=1`;
  const j = await api(url);
  if (j.code !== 0 || !Array.isArray(j.data?.replies)) return [];
  return j.data.replies
    .map((r) => ({
      user: r.member?.uname || '',
      like: r.like || 0,
      text: String(r.content?.message || '').replace(/\s+/g, ' ').trim().slice(0, 300),
    }))
    .filter((c) => c.text)
    .sort((a, b) => b.like - a.like)
    .slice(0, limit);
}

async function fetchVideo(bvid) {
  const view = await api(`https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`);
  if (view.code !== 0) {
    console.log(JSON.stringify({ ok: false, stage: 'view', code: view.code, message: view.message }));
    return;
  }
  const d = view.data;
  const cid = d.cid;

  const play = await api(`https://api.bilibili.com/x/player/playurl?bvid=${bvid}&cid=${cid}&fnval=0&fnver=0&fourk=0&platform=html5&high_quality=1`);
  if (play.code !== 0 || !play.data?.durl?.length) {
    console.log(JSON.stringify({ ok: false, stage: 'playurl', code: play.code, message: play.message }));
    return;
  }
  const src = play.data.durl[0].url;

  const dir = path.join(OUT_ROOT, bvid);
  fs.mkdirSync(dir, { recursive: true });
  const mp4 = path.join(dir, 'video.mp4');

  // 长视频会被切成多段（durl 每段约十分钟），只下第一段就会得到半截片子。
  const cookie = await getCookie();
  const dlHeaders = { 'user-agent': UA, referer: `https://www.bilibili.com/video/${bvid}`, ...(cookie ? { cookie } : {}) };
  const parts = play.data.durl;
  if (parts.length > 1) {
    const listFile = path.join(dir, '_parts.txt');
    const lines = [];
    for (let i = 0; i < parts.length; i++) {
      const r = await fetch(parts[i].url, { headers: dlHeaders });
      if (!r.ok) { console.log(JSON.stringify({ ok: false, stage: 'download', part: i, status: r.status })); return; }
      const p = path.join(dir, `_part${i}.mp4`);
      fs.writeFileSync(p, Buffer.from(await r.arrayBuffer()));
      lines.push(`file '${p.replace(/\\/g, '/')}'`);
    }
    fs.writeFileSync(listFile, lines.join('\n'), 'utf8');
    spawnSync(FFMPEG, ['-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', mp4], { stdio: 'ignore' });
    for (let i = 0; i < parts.length; i++) fs.rmSync(path.join(dir, `_part${i}.mp4`), { force: true });
    fs.rmSync(listFile, { force: true });
  } else {
    const r = await fetch(src, { headers: dlHeaders });
    if (!r.ok) {
      console.log(JSON.stringify({ ok: false, stage: 'download', status: r.status }));
      return;
    }
    fs.writeFileSync(mp4, Buffer.from(await r.arrayBuffer()));
  }
  const c = cookie;
  if (!fs.existsSync(mp4) || fs.statSync(mp4).size === 0) {
    const r = await fetch(src, { headers: { 'user-agent': UA, referer: `https://www.bilibili.com/video/${bvid}`, ...(c ? { cookie: c } : {}) } });
    if (!r.ok) {
      console.log(JSON.stringify({ ok: false, stage: 'download', status: r.status }));
      return;
    }
    fs.writeFileSync(mp4, Buffer.from(await r.arrayBuffer()));
  }

  const audio = path.join(dir, 'audio.wav');
  const frames = path.join(dir, 'frames');
  fs.mkdirSync(frames, { recursive: true });

  spawnSync(FFMPEG, ['-y', '-i', mp4, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', audio], { stdio: 'ignore' });
  spawnSync(FFMPEG, ['-y', '-i', mp4, '-vf', 'fps=1/12,scale=720:-1', '-q:v', '4', path.join(frames, 'f_%03d.jpg')], { stdio: 'ignore' });

  // 自动转写：本地 SenseVoice，产出 transcript.txt
  const transcript = path.join(dir, 'transcript.txt');
  // 用系统装好的 node 直接跑：宿主自带的 node.cmd 会随版本搬家，路径写死就断。
  const nodeExe = [process.execPath, 'C:\\Program Files\\nodejs\\node.exe'].find((p) => fs.existsSync(p));
  const asr = process.env.DSH_ASR ?? path.join(process.env.USERPROFILE || '.', '.dsh', 'tools', 'asr.cjs');
  if (nodeExe && fs.existsSync(asr)) {
    spawnSync(nodeExe, [asr, audio, transcript], {
      stdio: 'ignore',
      env: {
        ...process.env,
        NODE_PATH: path.join(process.env.USERPROFILE || '.', '.dsh', 'profiles', 'desktop', 'node_modules'),
      },
    });
  }

  // 评论：只取公开前排，按赞数排，写 comments.txt
  let comments = [];
  try {
    comments = await fetchComments(d.aid);
  } catch {
    comments = [];
  }
  const commentsFile = path.join(dir, 'comments.txt');
  if (comments.length) {
    fs.writeFileSync(
      commentsFile,
      comments.map((c, i) => `${i + 1}. [赞${c.like}] ${c.user}: ${c.text}`).join('\n'),
      'utf8'
    );
  }

  const meta = {
    bvid,
    title: d.title,
    owner: d.owner?.name,
    duration: d.duration,
    pubdate: d.pubdate,
    desc: d.desc,
    url: `https://www.bilibili.com/video/${bvid}`,
    dir,
    audio,
    frames,
    frameCount: fs.readdirSync(frames).length,
    commentCount: comments.length,
    comments: comments.length ? commentsFile : null,
  };
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');
  console.log(JSON.stringify({ ok: true, ...meta }, null, 2));
}

const [cmd, arg1, arg2] = process.argv.slice(2);
if (cmd === 'search' && arg1) {
  await search(arg1, arg2 ? Number(arg2) : 8);
} else if (cmd === 'fetch' && arg1) {
  const bv = bvFrom(arg1);
  if (!bv) { console.log(JSON.stringify({ ok: false, message: 'no bvid found' })); }
  else { await fetchVideo(bv); }
} else {
  console.log('用法: search <关键词> | fetch <BV号或链接>');
}
