// 最小容器 v9（2026-12-05）：v8 基础上加打印 SID、支持传映像和参数，用来验联网。
using System;
using System.Runtime.InteropServices;

public static class 最小容器9 {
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
    int hr = CreateAppContainerProfile(包名, "最小容器9", "最小复现9", IntPtr.Zero, 0, out sid);
    if (hr == unchecked((int)0x800700B7)) hr = DeriveAppContainerSidFromAppContainerName(包名, out sid);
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
      cmd += (c.IndexOf(' ') >= 0) ? "\"" + c + "\"" : c;
    }

    PROCESS_INFORMATION pi;
    if (!CreateProcessAsUserW(IntPtr.Zero, null, new System.Text.StringBuilder(cmd), IntPtr.Zero, IntPtr.Zero, false, 0x00080000, IntPtr.Zero, cwd, ref si, out pi)) {
      Console.Error.WriteLine("创建进程失败 " + Marshal.GetLastWin32Error());
      return 6;
    }
    WaitForSingleObject(pi.hProcess, 30000);
    uint code;
    GetExitCodeProcess(pi.hProcess, out code);
    Console.WriteLine("子进程退出码：" + code);
    return 0;
  }
}
