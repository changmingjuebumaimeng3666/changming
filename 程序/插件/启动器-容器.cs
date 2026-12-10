// 容器启动器（2026-12-10 用最小容器9.cs 重写 + 修命令行转义）
// 之前重写版（加了作业对象、--建档案、取Sid 兜底一堆）建进程报 5，探针（最小容器9）能通。
// 根因：探针源码拼命令行时不做引号转义，长引导代码传不对。
// 这版 = 最小容器9 的逻辑 + 转义修复 + 无限等待，包名跟探针一致（Changming.Box9）。
using System;
using System.Runtime.InteropServices;

public static class 启动器 {
  const string 包名 = "Changming.Box9";

  [StructLayout(LayoutKind.Sequential)]
  public struct STARTUPINFO {
    public int cb; public string lpReserved, lpDesktop, lpTitle;
    public int dwX, dwY, dwXSize, dwYSize, dwXCountChars, dwYCountChars, dwFillAttribute, dwFlags;
    public short wShowWindow, cbReserved2;
    public IntPtr lpReserved2, hStdInput, hStdOutput, hStdError;
  }

  [StructLayout(LayoutKind.Sequential)]
  public struct STARTUPINFOEX { public STARTUPINFO StartupInfo; public IntPtr lpAttributeList; }

  [StructLayout(LayoutKind.Sequential)]
  public struct PROCESS_INFORMATION { public IntPtr hProcess, hThread; public int dwProcessId, dwThreadId; }

  [StructLayout(LayoutKind.Sequential)]
  public struct SECURITY_CAPABILITIES {
    public IntPtr AppContainerSid; public IntPtr Capabilities; public uint CapabilityCount; public uint Reserved;
  }

  [DllImport("userenv.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern int CreateAppContainerProfile(string name, string displayName, string description, IntPtr caps, uint count, out IntPtr sid);
  [DllImport("userenv.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern int DeriveAppContainerSidFromAppContainerName(string name, out IntPtr sid);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool ConvertSidToStringSidW(IntPtr sid, out IntPtr str);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool CreateProcessAsUserW(IntPtr tok, string app, System.Text.StringBuilder cmd, IntPtr pa, IntPtr ta, bool inherit, uint flags, IntPtr env, string cwd, ref STARTUPINFOEX si, out PROCESS_INFORMATION pi);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool InitializeProcThreadAttributeList(IntPtr list, int count, int flags, ref IntPtr size);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool UpdateProcThreadAttribute(IntPtr list, uint flags, IntPtr attr, IntPtr value, IntPtr size, IntPtr prev, IntPtr ret);
  [DllImport("kernel32.dll")] static extern IntPtr GetProcessHeap();
  [DllImport("kernel32.dll")] static extern IntPtr HeapAlloc(IntPtr heap, uint flags, UIntPtr bytes);
  [DllImport("kernel32.dll", SetLastError = true)] static extern uint WaitForSingleObject(IntPtr h, uint ms);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool GetExitCodeProcess(IntPtr h, out uint code);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);

  public static int Main(string[] args) {
    bool 只取SID = args.Length > 0 && args[0] == "--sid";
    string cwd = null;
    var 命令 = new System.Collections.Generic.List<string>();
    bool 分隔 = false;
    for (int i = 0; i < args.Length; i++) {
      if (args[i] == "--sid") continue;
      if (!分隔 && args[i] == "--cwd" && i + 1 < args.Length) { cwd = args[++i]; continue; }
      if (!分隔 && args[i] == "--") { 分隔 = true; continue; }
      命令.Add(args[i]);
    }

    IntPtr sid;
    int hr = CreateAppContainerProfile(包名, "长命插件容器", "长命的外来插件运行容器", IntPtr.Zero, 0, out sid);
    if (hr == unchecked((int)0x800700B7)) {
      // 档案已存在：直接按名字取 SID（2026-12-10 修：之前把「已存在」当失败，--sid 直接退 1）
      hr = DeriveAppContainerSidFromAppContainerName(包名, out sid);
    } else if (hr != 0) {
      // 建不了（受限令牌下常见 5）：档案目录在，就按名字取 SID
      string 档案目录 = System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Packages", 包名);
      if (System.IO.Directory.Exists(档案目录)) hr = DeriveAppContainerSidFromAppContainerName(包名, out sid);
    }
    if (hr != 0) { Console.Error.WriteLine("建档案失败 0x" + hr.ToString("X8")); return 1; }

    IntPtr 串;
    if (ConvertSidToStringSidW(sid, out 串)) Console.WriteLine("SID=" + Marshal.PtrToStringUni(串));
    if (只取SID) return 0;

    if (命令.Count == 0) { Console.Error.WriteLine("没有要跑的命令"); return 2; }
    if (cwd == null) cwd = Environment.CurrentDirectory;

    IntPtr 大小 = IntPtr.Zero;
    InitializeProcThreadAttributeList(IntPtr.Zero, 1, 0, ref 大小);
    IntPtr 表 = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)大小.ToInt64());
    if (表 == IntPtr.Zero) return 3;
    if (!InitializeProcThreadAttributeList(表, 1, 0, ref 大小)) { Console.Error.WriteLine("初始化属性表失败 " + Marshal.GetLastWin32Error()); return 4; }

    var 能力 = new SECURITY_CAPABILITIES();
    能力.AppContainerSid = sid;
    IntPtr 块 = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)Marshal.SizeOf(typeof(SECURITY_CAPABILITIES)));
    Marshal.StructureToPtr(能力, 块, false);
    if (!UpdateProcThreadAttribute(表, 0, new IntPtr(0x00020009), 块, new IntPtr(Marshal.SizeOf(typeof(SECURITY_CAPABILITIES))), IntPtr.Zero, IntPtr.Zero)) {
      Console.Error.WriteLine("挂容器属性失败 " + Marshal.GetLastWin32Error()); return 5;
    }

    var si = new STARTUPINFOEX();
    si.StartupInfo.cb = Marshal.SizeOf(typeof(STARTUPINFOEX));
    si.lpAttributeList = 表;

    string cmd = "";
    foreach (string c in 命令) {
      if (cmd.Length > 0) cmd += " ";
      // 2026-12-10 修：带空格就加引号，并转义内部的引号——探针原版不转义，长引导代码传不对。
      cmd += (c.IndexOf(' ') >= 0) ? "\"" + c.Replace("\"", "\\\"") + "\"" : c;
    }

    PROCESS_INFORMATION pi;
    if (!CreateProcessAsUserW(IntPtr.Zero, null, new System.Text.StringBuilder(cmd), IntPtr.Zero, IntPtr.Zero, false, 0x00080000, IntPtr.Zero, cwd, ref si, out pi)) {
      Console.Error.WriteLine("创建进程失败 " + Marshal.GetLastWin32Error());
      return 6;
    }
    WaitForSingleObject(pi.hProcess, 0xFFFFFFFF);
    uint code;
    GetExitCodeProcess(pi.hProcess, out code);
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);
    return (int)code;
  }
}
