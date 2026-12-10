"""生成「为什么本轮运行失败」说明文档（给老大看的）。"""
from docx import Document
from docx.shared import Pt, RGBColor
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH


def set_font(run, name="微软雅黑", size=None, bold=None, color=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    if size is not None:
        run.font.size = Pt(size)
    if bold is not None:
        run.font.bold = bold
    if color is not None:
        run.font.color.rgb = color


def body(document, text, bold_prefix=None):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(6)
    paragraph.paragraph_format.line_spacing = 1.4
    if bold_prefix:
        run = paragraph.add_run(bold_prefix)
        set_font(run, bold=True)
    run = paragraph.add_run(text)
    set_font(run, size=10.5, bold=False)
    return paragraph


def code_block(document, lines):
    for line in lines:
        paragraph = document.add_paragraph()
        paragraph.paragraph_format.space_after = Pt(0)
        paragraph.paragraph_format.left_indent = Pt(20)
        run = paragraph.add_run(line)
        set_font(run, name="Consolas", size=9.5, color=RGBColor(0x33, 0x33, 0x33))


def bullet(document, text):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(2)
    paragraph.paragraph_format.left_indent = Pt(20)
    run = paragraph.add_run(text)
    set_font(run, size=10.5)


document = Document()

# 全局正文字体
style = document.styles["Normal"]
style.font.name = "微软雅黑"
style.element.rPr.rFonts.set(qn("w:eastAsia"), "微软雅黑")

title = document.add_heading("", level=0)
run = title.add_run("为什么会出现「本轮运行失败」")
set_font(run, size=22, bold=True)

subtitle = document.add_paragraph()
subtitle.alignment = WD_ALIGN_PARAGRAPH.LEFT
run = subtitle.add_run("一次上下文压缩，把一对「工具调用」和「结果」拆开了")
set_font(run, size=11, color=RGBColor(0x66, 0x66, 0x66))
document.add_paragraph()

# 一句话结论
body(document, "那次报错不是软件崩了，也不是会话文件坏了。是我新写的压缩插件，有一刀切在了不该切的位置，"
               "把「我发出去的一个工具调用」和「它返回的结果」分开了。DeepSeek 的接口有条硬规矩："
               "带工具调用的那条消息后面，必须紧跟它的结果，中间不能插别的话。拆开了，它就直接不发。",
     bold_prefix="一句话：")

document.add_heading("一、先弄清楚两样东西", level=1)
body(document, "第一样是「工具调用」。我做事要靠工具：读文件、跑命令、查记忆。每用一次，都是两步——"
               "我先发一条「调用」（我要做什么），工具跑完再回一条「结果」。DeepSeek 规定这两步必须紧挨着，"
               "中间不能夹任何消息，否则它就认为对话结构坏了，拒绝继续。")
body(document, "第二样是「上下文压缩」，就是你装的那个茅房插件在干的事。聊得太长，它把最老的一段对话打包成一句话，"
               "腾出地方。打包的时候，它要划一个区间：从哪条消息到哪条消息。")

document.add_heading("二、真正的原因", level=1)
body(document, "关键在划区间的那一刀。出事那次，压缩的起点定在序号 111909，可这个位置正好是「一条结果的脑袋」。"
               "发起调用的那条是它前一条，序号 111907。")
body(document, "把两条消息实际发给模型的顺序列出来，一眼就能看见：")
code_block(document, [
    "序号 111907   我：调用 metabolism_compact（我要压上下文）",
    "序号 111909   工具：结果（压好了）          ← 压缩从这里开始，结果被包进去删掉了",
    "             ……中间十七句话被压成一句指针……",
])
body(document, "结果就是：调用还在，结果没了。模型收到的消息里，一条「我要压上下文」的调用后面，"
               "紧接着的是压缩后的那句指针，而不是结果。DeepSeek 一看，结构不对，"
               "回了一句 tool calls need immediate results，整个这一轮就作废了。")
body(document, "打个比方：像寄快递。下单的记录（调用）还挂在系统里，回执（结果）被人撕掉扔了。"
               "快递公司查件的时候，怎么都对不上号，只能把这一单退回来。")

document.add_heading("三、为什么以前没炸", level=1)
body(document, "因为以前那一刀大多切在「干净」的地方——两条调用之间的空隙，前后都没有悬着的事。"
               "这次正好切在一条调用的中间，一千次里碰上一次。")
body(document, "更实在的原因是：我升级插件的时候，只检查了区间的「尾巴」——怕把后面的事切坏；"
               "没检查区间的「脑袋」——也就是起点前面有没有还没回来的调用。这一刀没人管，就切歪了。")

document.add_heading("四、修了什么", level=1)
body(document, "插件端现在是三道闸，任何一道不过就不压：", bold_prefix="")
bullet(document, "① 起点前面还有没回来的调用  →  不写，提示往前挪")
bullet(document, "② 终点后面还有没回来的调用  →  不写，提示往前挪")
bullet(document, "③ 整个会话末尾还悬着调用  →  这个当口根本不压")
body(document, "另外，我手动点「压这一段」的时候，如果这条调用本身还没回结果，它会先排队，"
               "等这次结果落地、下一轮开始前再真正写。这样既不会拆开，也不会白等。")
body(document, "已经坏掉的那个旧窗口单独修好了：把那次压缩的起点从 111909 前移到 111907，"
               "让那条调用和它的结果一起被压掉。只改了两行，用 DSH 自己的读盘代码验过，"
               "实际发送顺序里的断点从一处降到零处。")

document.add_heading("五、以后再看见这个报错", level=1)
body(document, "这个报错几乎只有一种意思：某一次压缩切在了「调用-结果」中间。查法很简单——"
               "去 记忆\\代谢日志\\engine.log 看最后一次「手动压」或「开始压」的 seq 区间，"
               "再到会话里对一下，区间起点或终点是不是正好压在一条结果上。")
body(document, "插件改好以后，理论上不会再出现；真出现了，把那两行日志发我，我能直接定位。")

document.add_heading("六、撤回办法", level=1)
body(document, "插件回到改之前：把 插件\\_bak\\metabolism-20261119-配对闸 整个目录覆盖回 插件\\dsh-metabolism，重启应用。", bold_prefix="")
body(document, "旧会话回到修之前：把 记忆\\备份\\会话\\session-ffb05775-20261119-1839.jsonl.zstd "
               "拷回 C:\\Users\\孙逸涛\\.dsh\\sessions\\--D-deepseek~5DE5~4F5C~533A--\\session-ffb05775-bdad-4eb9-9951-e21f8fda60df\\，"
               "文件名改成 session.v4.jsonl.zstd。")

document.add_heading("七、修好之后跑的第一刀（2026-11-19 傍晚补记）", level=1)
body(document, "改好的插件要重启才加载。18:53 重启，18:58 它自己压了第一刀——没人喊它，是它自己量的："
               "22.86 万 token，压掉最老 397 个节点（约 13.6 万 token），压完剩 8.86 万。"
               "原文 2.68 MB 落在 记忆\\茅房\\2026-11-19\\，一行没丢。压完日志干干净净，会话照常读，三道闸全过。")
body(document, "这一刀还顺手抓出一个藏了两天的坑。开关文件（记忆\\代谢日志\\开关.json）之前是用 PowerShell 写的，"
               "存成了带 BOM 的 UTF-8——文件开头多了三个看不见的字节。插件读它的时候，解析第一步就报错，"
               "代码里的 catch 又不吭声，直接当成没写，于是一直用默认值（26 万硬线、27 万软线）。"
               "所以前几次只到软线提醒、一次也没真压。改成用 node 写、不带 BOM，阈值当轮就生效了。")
body(document, "这件事记两个教训：一是以后改开关别用 PowerShell 的 Set-Content，用 node 写、或者记事本另存为不带 BOM 的 UTF-8；"
               "二是插件「读不到就当没写」这个设计太安静，回头该在日志里留一行「开关读失败，用默认值」，省得下次再摸半天。")
body(document, "最后把阈值对了一遍：软线 15 万起、每涨 3 万响一次（15、18、21），硬线 23 万自动兜底，一次压到 9 万。"
               "开关和 钉住.md 都按这个改齐了，记忆库也补了这条——原先库里把 18 万那条当成最新的，其实早该换掉。")

document.add_paragraph()
footer = document.add_paragraph()
run = footer.add_run("长命记于 2026-11-19 晚 · 19:05 补第七节")
set_font(run, size=9, color=RGBColor(0x88, 0x88, 0x88))

document.save(r"D:\deepseek工作区\记忆\备份\为什么会出现本轮运行失败.docx")
print("saved")
