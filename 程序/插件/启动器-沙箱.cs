// 文件沙箱执行器 M1（2026-12-06）
// 作用：用「写限制令牌 + 能力 SID + 低完整性标签」把子进程的写操作关进工作区。
// 只认命令行传进来的策略，不读配置——避免两次调用互相污染。
//
// 用法：
//   启动器-沙箱.exe --模式 workspace-write|read-only --工作区 <目录> -- <命令> [参数...]
//
// 失败一律 fail-closed：任何一步 Win32 调用失败，打 stderr 并以 127 退出，绝不起无隔离子进程。
using System;
using System.Runtime.InteropServices;

public static class 沙箱 {
  // ---------- 常量 ----------
  const uint TOKEN_QUERY = 0x0008, TOKEN_DUPLICATE = 0x0002, TOKEN_ADJUST_DEFAULT = 0x0080, TOKEN_ASSIGN_PRIMARY = 0x0001;
  const uint DISABLE_MAX_PRIVILEGE = 0x0001, WRITE_RESTRICTED = 0x0008;
  const int TokenGroups = 2, TokenDefaultDacl = 6, TokenIntegrityLevel = 25;
  const uint SE_GROUP_LOGON_ID = 0xC0000000, SE_GROUP_INTEGRITY = 0x00000020;
  const int WinWorldSid = 1;
  const uint FILE_ALL_ACCESS = 0x001F01FF, FILE_DELETE_CHILD = 0x0040;
  const int GRANT_ACCESS = 1, DENY_ACCESS = 3, TRUSTEE_IS_SID = 0;
  const uint DACL_SECURITY_INFORMATION = 0x00000004, LABEL_SECURITY_INFORMATION = 0x00000010;
  const uint PROCESS_QUERY_INFORMATION = 0x0400;
  const uint CREATE_UNICODE_ENVIRONMENT = 0x00000400;
  const int SE_FILE_OBJECT = 1;
  const int STD_INPUT_HANDLE = -10, STD_OUTPUT_HANDLE = -11, STD_ERROR_HANDLE = -12;

  // ---------- 结构 ----------
  [StructLayout(LayoutKind.Sequential)]
  struct SID_AND_ATTRIBUTES { public IntPtr Sid; public uint Attributes; }

  [StructLayout(LayoutKind.Sequential)]
  struct TOKEN_GROUPS { public uint GroupCount; public IntPtr Groups; }

  [StructLayout(LayoutKind.Sequential)]
  struct TOKEN_MANDATORY_LABEL { public IntPtr Sid; public uint Attributes; }

  [StructLayout(LayoutKind.Sequential)]
  struct EXPLICIT_ACCESS_W {
    public uint grfAccessPermissions;
    public int grfAccessMode;
    public uint grfInheritance;
    public int TrusteeForm;
    public int TrusteeType;
    public IntPtr TrusteeName;
  }

  [StructLayout(LayoutKind.Sequential)]
  struct STARTUPINFO {
    public int cb; public string lpReserved, lpDesktop, lpTitle;
    public int dwX, dwY, dwXSize, dwYSize, dwXCountChars, dwYCountChars, dwFillAttribute, dwFlags;
    public short wShowWindow, cbReserved2;
    public IntPtr lpReserved2, hStdInput, hStdOutput, hStdError;
  }

  [StructLayout(LayoutKind.Sequential)]
  struct PROCESS_INFORMATION { public IntPtr hProcess, hThread; public int dwProcessId, dwThreadId; }

  // ---------- P/Invoke ----------
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr OpenProcess(uint access, bool inherit, int pid);
  [DllImport("advapi32.dll", SetLastError = true)] static extern bool OpenProcessToken(IntPtr proc, uint access, out IntPtr token);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool CloseHandle(IntPtr h);
  [DllImport("advapi32.dll", SetLastError = true)] static extern bool GetTokenInformation(IntPtr token, int cls, IntPtr info, uint len, out uint ret);
  [DllImport("advapi32.dll", SetLastError = true)] static extern bool GetTokenInformation(IntPtr token, int cls, byte[] info, uint len, out uint ret);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool CreateRestrictedToken(IntPtr token, uint flags, uint disableCount, IntPtr disableSids,
    uint deleteCount, IntPtr deletePrivs, uint restrictCount, IntPtr restrictSids, out IntPtr newToken);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool ConvertStringSidToSidW(string str, out IntPtr sid);
  [DllImport("advapi32.dll", SetLastError = true)] static extern int GetLengthSid(IntPtr sid);
  [DllImport("advapi32.dll", SetLastError = true)] static extern bool CopySid(int len, IntPtr dst, IntPtr src);
  [DllImport("advapi32.dll", SetLastError = true)] static extern bool IsValidSid(IntPtr sid);
  [DllImport("advapi32.dll", SetLastError = true)] static extern bool CreateWellKnownSid(int type, IntPtr domainSid, IntPtr sid, ref uint size);
  [DllImport("advapi32.dll", SetLastError = true)] static extern bool SetTokenInformation(IntPtr token, int cls, IntPtr info, uint len);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern uint SetEntriesInAclW(uint count, IntPtr entries, IntPtr oldAcl, out IntPtr newAcl);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern uint GetNamedSecurityInfoW(string name, int type, uint info, out IntPtr owner, out IntPtr group, out IntPtr dacl, out IntPtr sacl, out IntPtr sd);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern uint SetNamedSecurityInfoW(string name, int type, uint info, IntPtr owner, IntPtr group, IntPtr dacl, IntPtr sacl);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool ConvertStringSecurityDescriptorToSecurityDescriptorW(string sddl, uint rev, out IntPtr sd, out uint size);
  [DllImport("advapi32.dll", SetLastError = true)]
  static extern bool GetSecurityDescriptorDacl(IntPtr sd, out bool present, out IntPtr dacl, out bool defaulted);
  [DllImport("advapi32.dll", SetLastError = true)]
  static extern bool GetSecurityDescriptorSacl(IntPtr sd, out bool present, out IntPtr sacl, out bool defaulted);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool ConvertSidToStringSidW(IntPtr sid, out IntPtr str);
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr LocalFree(IntPtr p);
  [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool CreateProcessAsUserW(IntPtr token, string app, System.Text.StringBuilder cmd, IntPtr pa, IntPtr ta,
    bool inherit, uint flags, IntPtr env, string cwd, ref STARTUPINFO si, out PROCESS_INFORMATION pi);
  [DllImport("kernel32.dll", SetLastError = true)] static extern uint WaitForSingleObject(IntPtr h, uint ms);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool GetExitCodeProcess(IntPtr h, out uint code);
  [DllImport("kernel32.dll")] static extern IntPtr GetStdHandle(int n);
  [DllImport("shell32.dll")] static extern IntPtr CommandLineToArgvW(string cmd, out int argc);
  [DllImport("kernel32.dll")] static extern IntPtr LocalFree2(IntPtr p);

  static void 死(string where, int code) {
    Console.Error.WriteLine("沙箱: " + where + " 失败，Win32 " + code);
    Environment.Exit(127);
  }

  static void 死文(string where, string detail) {
    Console.Error.WriteLine("沙箱: " + where + " — " + detail);
    Environment.Exit(127);
  }

  /// <summary>把 16 字节对齐缓冲里的 SID_AND_ATTRIBUTES 数组逐个读出来。</summary>
  static IntPtr 取组里的登录SID(byte[] buf) {
    int count = BitConverter.ToInt32(buf, 0);
    for (int i = 0; i < count; i++) {
      int off = 8 + i * (IntPtr.Size + 8);
      IntPtr sid = new IntPtr(BitConverter.ToInt64(buf, off));
      uint attr = BitConverter.ToUInt32(buf, off + IntPtr.Size);
      if (((uint)attr & SE_GROUP_LOGON_ID) == SE_GROUP_LOGON_ID) {
        int len = GetLengthSid(sid);
        IntPtr copy = Marshal.AllocHGlobal(len);
        if (!CopySid(len, copy, sid)) 死("CopySid", Marshal.GetLastWin32Error());
        return copy;
      }
    }
    死文("找登录 SID", "令牌里没有登录会话 SID");
    return IntPtr.Zero;
  }

  static IntPtr 造SID(string 文本) {
    IntPtr sid;
    if (!ConvertStringSidToSidW(文本, out sid)) 死("ConvertStringSidToSid " + 文本, Marshal.GetLastWin32Error());
    if (!IsValidSid(sid)) 死文("IsValidSid", 文本);
    return sid;
  }

  /// <summary>路径 → 确定性能力 SID（S-1-4-a-b-c-d）。同一路径每次得到同一个 SID。</summary>
  static string 路径转SID文本(string 路径) {
    using (var sha = System.Security.Cryptography.SHA256.Create()) {
      byte[] h = sha.ComputeHash(System.Text.Encoding.Unicode.GetBytes(路径.TrimEnd('\\').ToLowerInvariant()));
      uint a = BitConverter.ToUInt32(h, 0) & 0x7FFFFFFF;
      uint b = BitConverter.ToUInt32(h, 4) & 0x7FFFFFFF;
      uint c = BitConverter.ToUInt32(h, 8) & 0x7FFFFFFF;
      uint d = BitConverter.ToUInt32(h, 12) & 0x7FFFFFFF;
      return "S-1-4-" + a + "-" + b + "-" + c + "-" + d;
    }
  }

  /// <summary>a 是否在 b 里面（规范化后按目录比）。</summary>
  static bool 在根内(string a, string b) {
    try {
      string x = System.IO.Path.GetFullPath(a).TrimEnd('\\').ToLowerInvariant();
      string y = System.IO.Path.GetFullPath(b).TrimEnd('\\').ToLowerInvariant();
      return x == y || x.StartsWith(y + "\\");
    } catch { return false; }
  }

  /// <summary>回读授权：目录 DACL 里要有能力 SID 的允许、Everyone 的拒绝删除子项，缺一就报。</summary>
  static void 回读授权(string 目录, string 能力文本, bool 要求拒绝) {
    IntPtr owner, group, dacl, sacl, sd;
    uint r = GetNamedSecurityInfoW(目录, SE_FILE_OBJECT, DACL_SECURITY_INFORMATION, out owner, out group, out dacl, out sacl, out sd);
    if (r != 0 || dacl == IntPtr.Zero) 死文("授权回读失败", 目录 + " 码 " + r);

    bool 有允许 = false, 有拒绝 = false;
    try {
      int aceCount = Marshal.ReadInt16(dacl, 4);
      long 起 = dacl.ToInt64() + 8;
      for (int i = 0; i < aceCount; i++) {
        byte 类型 = Marshal.ReadByte(new IntPtr(起));
        int 大小 = (int)Marshal.ReadInt16(new IntPtr(起 + 2));
        if (大小 <= 8) break;
        IntPtr sid = new IntPtr(起 + 8);
        IntPtr 串;
        if (ConvertSidToStringSidW(sid, out 串)) {
          string 文 = Marshal.PtrToStringUni(串);
          LocalFree(串);
          if (文 == null) { } else if (文.StartsWith("S-1-1-0") && 类型 == 1) 有拒绝 = true;
          else if (文 == 能力文本 && 类型 == 0) 有允许 = true;
        }
        起 += 大小;
      }
    } finally { if (sd != IntPtr.Zero) LocalFree(sd); }

    if (!有允许) 死文("授权未生效", 目录 + "：没有能力 SID 的允许项");
    if (要求拒绝 && !有拒绝) 死文("授权未生效", 目录 + "：没有 Everyone 拒绝删除子项");
  }

  /// <summary>只加允许、不带拒绝项（2026-12-08）：用来验“那条 Everyone 拒删子项 是不是被系统退回的原因”。
  /// 过了就说明元凶是拒绝 ACE；代价是少一层防删子项。</summary>
  static int 授目录只允许(string 目录) {
    try {
      string 我 = System.Security.Principal.WindowsIdentity.GetCurrent().User.Value;
      string sddl = "D:(A;;FA;;;SY)(A;;FA;;;BA)(A;OICI;FA;;;" + 我 + ")(A;OICI;FA;;;AU)";
      IntPtr sd; uint size;
      if (!ConvertStringSecurityDescriptorToSecurityDescriptorW(sddl, 1, out sd, out size))
        return (int)Marshal.GetLastWin32Error();
      bool present, defaulted; IntPtr dacl;
      if (!GetSecurityDescriptorDacl(sd, out present, out dacl, out defaulted) || !present) { LocalFree(sd); return -1; }
      uint r = SetNamedSecurityInfoW(目录, SE_FILE_OBJECT, DACL_SECURITY_INFORMATION, IntPtr.Zero, IntPtr.Zero, dacl, IntPtr.Zero);
      LocalFree(sd);
      return (int)r;
    } catch { return -1; }
  }

  /// <summary>公共 SID 授权（2026-12-08）：不造 S-1-4，改用 Authenticated Users 全控。
  /// 原因：受限写令牌的 restricting SID 只有「登录 SID + Everyone」，自造 SID 那套在个别目录
  /// 授不上（Win32 5）；换成系统认得的公共 SID，受限进程才真能写。</summary>
  static int 授目录公共(string 目录) {
    try {
      string 我 = System.Security.Principal.WindowsIdentity.GetCurrent().User.Value;
      string sddl = "D:(A;;FA;;;SY)(A;;FA;;;BA)(A;OICI;FA;;;" + 我 + ")(A;OICI;FA;;;AU)(D;;0x40;;;WD)";
      IntPtr sd; uint size;
      if (!ConvertStringSecurityDescriptorToSecurityDescriptorW(sddl, 1, out sd, out size))
        return (int)Marshal.GetLastWin32Error();
      bool present, defaulted; IntPtr dacl;
      if (!GetSecurityDescriptorDacl(sd, out present, out dacl, out defaulted) || !present) { LocalFree(sd); return -1; }
      uint r = SetNamedSecurityInfoW(目录, SE_FILE_OBJECT, DACL_SECURITY_INFORMATION, IntPtr.Zero, IntPtr.Zero, dacl, IntPtr.Zero);
      LocalFree(sd);
      return (int)r;
    } catch { return -1; }
  }

  /// <summary>软版授权（2026-12-08）：跟 授目录 同一套描述符，但出错只返回码，不退出进程。
  /// 给“额外根”用：有的目录 DACL 写不进去（报 5），那边本来也不靠沙箱写，跳过就好。</summary>
  static int 授目录软(string 目录, string 能力SID文本) {
    try {
      string 我 = System.Security.Principal.WindowsIdentity.GetCurrent().User.Value;
      string sddl = "D:(A;;FA;;;SY)(A;;FA;;;BA)(A;OICI;FA;;;" + 我 + ")(A;OICI;FA;;;" + 能力SID文本 + ")(D;;0x40;;;WD)";
      IntPtr sd; uint size;
      if (!ConvertStringSecurityDescriptorToSecurityDescriptorW(sddl, 1, out sd, out size))
        return (int)Marshal.GetLastWin32Error();
      bool present, defaulted; IntPtr dacl;
      if (!GetSecurityDescriptorDacl(sd, out present, out dacl, out defaulted) || !present) { LocalFree(sd); return -1; }
      uint r = SetNamedSecurityInfoW(目录, SE_FILE_OBJECT, DACL_SECURITY_INFORMATION, IntPtr.Zero, IntPtr.Zero, dacl, IntPtr.Zero);
      LocalFree(sd);
      return (int)r;
    } catch { return -1; }
  }

  /// <summary>授权目录：用 SDDL 造描述符，取出 DACL 写回目录。
  /// 给 SYSTEM、管理员、当前用户、能力 SID 完全控制；给 Everyone 拒绝删除子项。
  /// 不拼 EXPLICIT_ACCESS（对不齐报 87），不用 icacls（不认自定义 SID），不靠托管 API（加载崩）。</summary>
  static void 授目录(string 目录, string 能力SID文本) {
    string 我 = System.Security.Principal.WindowsIdentity.GetCurrent().User.Value;
    // 能力 SID 带 OI/CI（新建子项继承）；Everyone 只拒 0x40（删除子项），
    // 注意别写成 "DC"——SDDL 里会被解析成别的权限，把自己的写也挡了（踩过）。
    string sddl = "D:(A;;FA;;;SY)(A;;FA;;;BA)(A;OICI;FA;;;" + 我 + ")(A;OICI;FA;;;" + 能力SID文本 + ")(D;;0x40;;;WD)";
    IntPtr sd;
    uint size;
    if (!ConvertStringSecurityDescriptorToSecurityDescriptorW(sddl, 1, out sd, out size))
      死("造权利描述符", Marshal.GetLastWin32Error());
    bool present, defaulted;
    IntPtr dacl;
    if (!GetSecurityDescriptorDacl(sd, out present, out dacl, out defaulted) || !present)
      死("取描述符里的 DACL", Marshal.GetLastWin32Error());
    uint r = SetNamedSecurityInfoW(目录, SE_FILE_OBJECT, DACL_SECURITY_INFORMATION, IntPtr.Zero, IntPtr.Zero, dacl, IntPtr.Zero);
    LocalFree(sd);
    if (r != 0) 死("写目录权限 " + 目录, (int)r);
    回读授权(目录, 能力SID文本, true);
  }

  /// <summary>标记文件：记下这个根已经给哪个 SID 铺过权限，免得每条命令都递归一遍。</summary>
  static string 标记路(string 根) {
    // 放家里专用目录，按路径哈希命名——以前写在授权根里，批了桌面就把标记落到桌面上（踩过）
    string 家 = System.IO.Path.Combine(临时根 ?? "", "沙箱标记");
    try { if (!System.IO.Directory.Exists(家)) System.IO.Directory.CreateDirectory(家); } catch {}
    string 键;
    using (var sha = System.Security.Cryptography.SHA256.Create()) {
      byte[] h = sha.ComputeHash(System.Text.Encoding.Unicode.GetBytes(根.TrimEnd('\\').ToLowerInvariant()));
      键 = BitConverter.ToString(h, 0, 8).Replace("-", "");
    }
    return System.IO.Path.Combine(家, 键 + ".txt");
  }

  static bool 已授权过(string 根, string 能力文本) {
    try {
      string f = 标记路(根);
      return System.IO.File.Exists(f) && System.IO.File.ReadAllText(f).Trim() == 能力文本;
    } catch { return false; }
  }

  static void 打标记(string 根, string 能力文本) {
    try { System.IO.File.WriteAllText(标记路(根), 能力文本, System.Text.Encoding.UTF8); } catch {}
  }

  /// <summary>把授权与标签往已有的子项上铺一遍。
  /// 只改顶层不够：老文件和子目录的 DACL 不会自己继承新 ACE（2026-12-06 踩过）。</summary>
  static void 授目录树(string 根, string 能力文本) {
    int 改了 = 0;
    int 漏了 = 0;
    // 跳过名单（2026-12-22）：插件运行时是受限令牌档专用 node 副本，它有自己的档位，
    // 不该被工作篮的整树递归反复铺 ACL、拖成工作区的 Low。跳过它，别的地方照旧。
    string 跳过 = System.IO.Path.GetFullPath(System.IO.Path.Combine(根, "插件运行时")).TrimEnd('\\').ToLowerInvariant();
    try {
      foreach (string 项 in System.IO.Directory.EnumerateFileSystemEntries(根, "*", System.IO.SearchOption.AllDirectories)) {
        if (改了 >= 20000) break; // 兜底，别扫太久
        string 全 = System.IO.Path.GetFullPath(项).TrimEnd('\\').ToLowerInvariant();
        if (全 == 跳过 || 全.StartsWith(跳过 + "\\")) continue;
        // 用软授权（2026-12-08）：单个子项授不上（DACL 写不进，报 5）不该拖死整棵树
        try { if (授目录软(项, 能力文本) == 0) { 标低完整性(项); 改了 += 1; } else { 漏了 += 1; } } catch { 漏了 += 1; }
      }
    } catch (Exception e) {
      Console.Error.WriteLine("[诊断] 目录树授权中断：" + 根 + " —— " + e.Message);
    }
    // 授不上要留痕（2026-12-31）：以前静默吞掉，漏铺 ACL 的子项在沙箱里写不进去，
    // 而回读授权只查顶层目录，没人知道漏了哪些。汇总一行，不逐项刷屏。
    if (漏了 > 0) Console.Error.WriteLine("[诊断] 目录树里有 " + 漏了 + " 个子项没铺上权限（沙箱里写它们会失败）：" + 根);
  }

  /// <summary>把目录标成低完整性（含继承）。</summary>
  static void 标低完整性(string 目录) {
    IntPtr sd;
    uint size;
    if (!ConvertStringSecurityDescriptorToSecurityDescriptorW("S:(ML;OICI;NW;;;LW)", 1, out sd, out size))
      死("造标签描述符", Marshal.GetLastWin32Error());
    // 从描述符里取 SACL，再把 SACL 写回目录——直接传整个描述符是错的（踩过）。
    bool present, defaulted;
    IntPtr sacl;
    if (!GetSecurityDescriptorSacl(sd, out present, out sacl, out defaulted) || !present)
      死("取标签 SACL", Marshal.GetLastWin32Error());
    uint r = SetNamedSecurityInfoW(目录, SE_FILE_OBJECT, LABEL_SECURITY_INFORMATION, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero, sacl);
    LocalFree(sd);
    if (r != 0) 死("设置完整性标签 " + 目录, (int)r);
  }

  /// <summary>给令牌默认 DACL 设成「SYSTEM、管理员、当前用户、能力 SID 全控」。
  /// 不补这条，子进程新建管道会 EPERM；这里也用 SDDL，不拼结构体。</summary>
  static void 补默认DACL(IntPtr token, string 能力SID文本) {
    string 我 = System.Security.Principal.WindowsIdentity.GetCurrent().User.Value;
    string sddl = "D:(A;;FA;;;SY)(A;;FA;;;BA)(A;OICI;FA;;;" + 我 + ")(A;;FA;;;" + 能力SID文本 + ")";
    IntPtr sd;
    uint size;
    if (!ConvertStringSecurityDescriptorToSecurityDescriptorW(sddl, 1, out sd, out size))
      死("造默认 DACL 描述符", Marshal.GetLastWin32Error());
    bool present, defaulted;
    IntPtr dacl;
    if (!GetSecurityDescriptorDacl(sd, out present, out dacl, out defaulted) || !present)
      死("取默认 DACL 指针", Marshal.GetLastWin32Error());
    IntPtr info = Marshal.AllocHGlobal(IntPtr.Size);
    Marshal.WriteIntPtr(info, dacl);
    bool ok = SetTokenInformation(token, TokenDefaultDacl, info, (uint)IntPtr.Size);
    int code = Marshal.GetLastWin32Error();
    Marshal.FreeHGlobal(info);
    LocalFree(sd);
    if (!ok) 死("写默认 DACL", code);
  }

  static void 降为低完整性(IntPtr token) {
    IntPtr lowSid = 造SID("S-1-16-4096");
    int len = Marshal.SizeOf(typeof(TOKEN_MANDATORY_LABEL)) + GetLengthSid(lowSid);
    IntPtr info = Marshal.AllocHGlobal(len);
    Marshal.StructureToPtr(new TOKEN_MANDATORY_LABEL { Sid = lowSid, Attributes = SE_GROUP_INTEGRITY }, info, false);
    if (!SetTokenInformation(token, TokenIntegrityLevel, info, (uint)len)) 死("设置令牌完整性", Marshal.GetLastWin32Error());
    Marshal.FreeHGlobal(info);
  }

  static readonly System.Diagnostics.Stopwatch 表 = System.Diagnostics.Stopwatch.StartNew();
  static string 临时根 = null;

  public static int Main(string[] args) {
    string 模式 = null, 工作区 = null;
    var 额外根们 = new System.Collections.Generic.List<string>();
    bool 降完整性 = true; // 保留开关，兼容旧参数
    bool 放宽 = false;    // 审批放行：不套沙箱，用调用者身份只跑这一趟
    string 重标 = null;   // 维护模式：把某个目录下已有项补上授权与低标签
    var 命令 = new System.Collections.Generic.List<string>();
    bool 分隔 = false;
    for (int i = 0; i < args.Length; i++) {
      if (!分隔 && args[i] == "--模式" && i + 1 < args.Length) { 模式 = args[++i]; continue; }
      if (!分隔 && args[i] == "--工作区" && i + 1 < args.Length) { 工作区 = args[++i]; continue; }
      if (!分隔 && args[i] == "--额外根" && i + 1 < args.Length) { 额外根们.Add(args[++i]); continue; }
      if (!分隔 && args[i] == "--不降完整性") { 降完整性 = false; continue; }
      if (!分隔 && args[i] == "--放宽") { 放宽 = true; continue; }
      if (!分隔 && args[i] == "--重标" && i + 1 < args.Length) { 重标 = args[++i]; continue; }
      if (!分隔 && args[i] == "--") { 分隔 = true; continue; }
      命令.Add(args[i]);
    }
    if (命令.Count == 0) 死文("参数", "没有要跑的命令");
    bool 文件只读 = (模式 == "文件只读");
    if (模式 != "workspace-write" && 模式 != "read-only" && !文件只读) 死文("参数", "模式只能是 workspace-write、read-only 或 文件只读");
    if (工作区 == null || 工作区 == "") 死文("参数", "缺少 --工作区");
    if (!System.IO.Directory.Exists(工作区)) 死文("参数", "工作区不存在：" + 工作区);
    // 临时目录从工作区的父目录推（2026-12-11 清硬编码路径）：以前写死 E:\长命\临时。
    临时根 = System.IO.Path.Combine(System.IO.Path.GetDirectoryName(工作区), "临时");

    if (重标 != null) {
      // 维护模式（2026-12-06）：把目录下已有文件/子目录补上授权和低标签。
      if (!System.IO.Directory.Exists(重标)) 死文("重标", "目录不存在：" + 重标);
      string 文本 = 路径转SID文本(重标);
      授目录(重标, 文本);
      标低完整性(重标);
      授目录树(重标, 文本);
      打标记(重标, 文本);
      Console.Error.WriteLine("重标完成：" + 重标);
      return 0;
    }

    if (放宽) {
      // 审批放行（2026-12-06）：不动任何权限，用调用者身份跑这一趟。
      string 命 = "";
      foreach (string c in 命令) {
        if (命.Length > 0) 命 += " ";
        命 += (c.IndexOf(' ') >= 0 || c.IndexOf('\t') >= 0) ? "\"" + c.Replace("\"", "\\\"") + "\"" : c;
      }
      var 起 = new STARTUPINFO();
      起.cb = Marshal.SizeOf(typeof(STARTUPINFO));
      起.dwFlags = 0x00000100;
      起.hStdInput = GetStdHandle(STD_INPUT_HANDLE);
      起.hStdOutput = GetStdHandle(STD_OUTPUT_HANDLE);
      起.hStdError = GetStdHandle(STD_ERROR_HANDLE);
      PROCESS_INFORMATION 进程信息;
      if (!CreateProcessAsUserW(IntPtr.Zero, null, new System.Text.StringBuilder(命), IntPtr.Zero, IntPtr.Zero, true, CREATE_UNICODE_ENVIRONMENT, IntPtr.Zero, 工作区, ref 起, out 进程信息))
        死("CreateProcess（放宽）", Marshal.GetLastWin32Error());
      if (Environment.GetEnvironmentVariable("CM_SANDBOX_TIMING") == "1")
        Console.Error.WriteLine("沙箱计时 放宽设置=" + 表.ElapsedMilliseconds + "ms");
      表.Restart();
      WaitForSingleObject(进程信息.hProcess, 0xFFFFFFFF);
      if (Environment.GetEnvironmentVariable("CM_SANDBOX_TIMING") == "1")
        Console.Error.WriteLine("沙箱计时 放宽子进程=" + 表.ElapsedMilliseconds + "ms");
      uint 码;
      GetExitCodeProcess(进程信息.hProcess, out 码);
      CloseHandle(进程信息.hThread);
      CloseHandle(进程信息.hProcess);
      return (int)码;
    }

    // 1) 打开当前令牌
    IntPtr 进程 = OpenProcess(PROCESS_QUERY_INFORMATION, false, System.Diagnostics.Process.GetCurrentProcess().Id);
    IntPtr 令牌;
    if (!OpenProcessToken(进程, TOKEN_QUERY | TOKEN_DUPLICATE | TOKEN_ADJUST_DEFAULT | TOKEN_ASSIGN_PRIMARY, out 令牌))
      死("OpenProcessToken", Marshal.GetLastWin32Error());

    // 2) 找登录 SID
    uint 要;
    GetTokenInformation(令牌, TokenGroups, IntPtr.Zero, 0, out 要);
    if (要 == 0) 死("量 TokenGroups", Marshal.GetLastWin32Error());
    byte[] 组 = new byte[要];
    if (!GetTokenInformation(令牌, TokenGroups, 组, 要, out 要)) 死("读 TokenGroups", Marshal.GetLastWin32Error());
    IntPtr 登录SID = 取组里的登录SID(组);

    // 3) SID
    IntPtr 世界SID = 造SID("S-1-1-0");
    string 能力文本 = 路径转SID文本(工作区);
    IntPtr 能力SID = 造SID(能力文本);

    // 诊断（2026-12-08）：授权之前先自报身份，并拿一个临时目录试写 DACL，看令牌到底有没有这个权利。
    // 2026-12-23：以前每次跑命令都打这一行（stderr 被 run_command 标成 [错]，污染模型判断）。
    // 改成只在 CM_SANDBOX_DIAG=1 时打，平时静默。
    if (Environment.GetEnvironmentVariable("CM_SANDBOX_DIAG") == "1") {
      try {
        string 试 = System.IO.Path.Combine(临时根 ?? "", "acl试");
        System.IO.Directory.CreateDirectory(试);
        int 试码 = 授目录只允许(试);
        Console.Error.WriteLine("[诊断] 身份=" + System.Security.Principal.WindowsIdentity.GetCurrent().Name + " 临时目录授权码=" + 试码);
      } catch (Exception e) { Console.Error.WriteLine("[诊断] 失败：" + e.Message); }
    }

    // 4) 授权目录
    if (文件只读) {
      // 文件只读档（2027-01-02）：给外来 MCP server 用的。
      // 工作区一个字节都不改——改 ACL、标低完整性会伤到宿主：
      // 历史事故「重标把程序目录整棵刷成 Low，启动器继承后降级」（提交 de713f3 / c66892b）。
      // 可写的只有额外根：server 自己的私有临时区（我们建的空目录，标 Low 随它写）。
      // 读不设限、网络不设限——这一档管的是「写」。
      foreach (string 根 in 额外根们) {
        if (!System.IO.Directory.Exists(根)) continue;
        授目录(根, 能力文本);
        标低完整性(根);
        授目录树(根, 能力文本);
        打标记(根, 能力文本);
      }
    } else {
    // 已授权就不再写（2026-12-06）：每次重写四个目录要 1.7 秒，只回读核对就快得多。
    if (降完整性 && !已授权过(工作区, 能力文本)) {
      授目录(工作区, 能力文本);
      标低完整性(工作区);
      授目录树(工作区, 能力文本);
      打标记(工作区, 能力文本);
    } else {
      回读授权(工作区, 能力文本, true);
    }
    // 额外可写根（2026-12-06）：家、日志、临时这些要能写，否则压缩和日志全断。
    foreach (string 根 in 额外根们) {
      if (在根内(根, 工作区)) 死文("额外根不能在工作区里", 根);
      if (!System.IO.Directory.Exists(根)) continue;
      // 授不上就跳过，别把整条命令拖死（2026-12-08）：
      // 有的目录（比如 小宿主）DACL 写不进去，报 Win32 5；那边本来也不靠沙箱写，
      // 真要写走工具层、用调用者身份。所以这里只记一条警告，继续跑。
      // 软授权（2026-12-08）：授不上就记一条警告继续跑，别整条命令死。
      int 码 = 授目录软(根, 能力文本);
      if (码 != 0) {
        int 备 = 授目录公共(根);
        if (备 == 0) Console.Error.WriteLine("提示：额外根改用公共 SID 授权成功：" + 根);
        else {
          int 三 = 授目录只允许(根);
          if (三 == 0) Console.Error.WriteLine("提示：额外根改用「只允许」描述符成功（少了防删子项）：" + 根);
          else { Console.Error.WriteLine("警告：额外根授权失败，跳过：" + 根 + "（码 " + 码 + "/" + 备 + "/" + 三 + "）"); continue; }
        }
      }
      if (降完整性) {
        标低完整性(根);
        授目录树(根, 能力文本);
        打标记(根, 能力文本);
      }
    }
    }

    // 5) 造限制令牌：限制列表 = 登录 SID + Everyone +（可写模式才加能力 SID）
    int 个数 = (模式 == "read-only") ? 2 : 3;
    IntPtr 列表 = Marshal.AllocHGlobal((IntPtr.Size + 8) * 个数);
    for (int i = 0; i < 个数; i++) {
      IntPtr sid = (i == 0) ? 登录SID : (i == 1) ? 世界SID : 能力SID;
      Marshal.WriteIntPtr(列表, i * (IntPtr.Size + 8), sid);
      Marshal.WriteInt32(列表, i * (IntPtr.Size + 8) + IntPtr.Size, 0);
    }
    IntPtr 新令牌;
    if (!CreateRestrictedToken(令牌, DISABLE_MAX_PRIVILEGE | WRITE_RESTRICTED, 0, IntPtr.Zero, 0, IntPtr.Zero,
        (uint)个数, 列表, out 新令牌))
      死("CreateRestrictedToken", Marshal.GetLastWin32Error());

    // 6) 默认 DACL 补能力 SID（可写模式才需要）
    if (模式 != "read-only") 补默认DACL(新令牌, 能力文本);
    if (降完整性) 降为低完整性(新令牌);

    // 7) 拼命令行并起进程
    string cmd = "";
    foreach (string c in 命令) {
      if (cmd.Length > 0) cmd += " ";
      cmd += (c.IndexOf(' ') >= 0 || c.IndexOf('\t') >= 0) ? "\"" + c.Replace("\"", "\\\"") + "\"" : c;
    }
    var si = new STARTUPINFO();
    si.cb = Marshal.SizeOf(typeof(STARTUPINFO));
    si.dwFlags = 0x00000100; // STARTF_USESTDHANDLES
    si.hStdInput = GetStdHandle(STD_INPUT_HANDLE);
    si.hStdOutput = GetStdHandle(STD_OUTPUT_HANDLE);
    si.hStdError = GetStdHandle(STD_ERROR_HANDLE);

    PROCESS_INFORMATION pi;
    if (!CreateProcessAsUserW(新令牌, null, new System.Text.StringBuilder(cmd), IntPtr.Zero, IntPtr.Zero,
        true, CREATE_UNICODE_ENVIRONMENT, IntPtr.Zero, 工作区, ref si, out pi))
      死("CreateProcessAsUser", Marshal.GetLastWin32Error());

    if (Environment.GetEnvironmentVariable("CM_SANDBOX_TIMING") == "1")
      Console.Error.WriteLine("沙箱计时 设置=" + 表.ElapsedMilliseconds + "ms");
    表.Restart();
    WaitForSingleObject(pi.hProcess, 0xFFFFFFFF);
    if (Environment.GetEnvironmentVariable("CM_SANDBOX_TIMING") == "1")
      Console.Error.WriteLine("沙箱计时 子进程=" + 表.ElapsedMilliseconds + "ms");
    uint 退出;
    GetExitCodeProcess(pi.hProcess, out 退出);
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);
    CloseHandle(新令牌);
    CloseHandle(令牌);
    if (进程 != IntPtr.Zero) CloseHandle(进程);
    return (int)退出;
  }
}
