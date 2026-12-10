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

  // 2026-12-10 补回：作业对象（资源上限）。之前排障时拆掉了，其实它不是病因。
  [StructLayout(LayoutKind.Sequential)]
  public struct JOBOBJECT_BASIC_LIMIT_INFORMATION {
    public long PerProcessUserTimeLimit, PerJobUserTimeLimit;
    public uint LimitFlags;
    public UIntPtr MinimumWorkingSetSize, MaximumWorkingSetSize;
    public uint ActiveProcessLimit;
    public UIntPtr Affinity;
    public uint PriorityClass, SchedulingClass;
  }

  [StructLayout(LayoutKind.Sequential)]
  public struct IO_COUNTERS {
    public ulong ReadOperationCount, WriteOperationCount, OtherOperationCount;
    public ulong ReadTransferCount, WriteTransferCount, OtherTransferCount;
  }

  [StructLayout(LayoutKind.Sequential)]
  public struct JOBOBJECT_EXTENDED_LIMIT_INFORMATION {
    public JOBOBJECT_BASIC_LIMIT_INFORMATION BasicLimitInformation;
    public IO_COUNTERS IoInfo;
    public UIntPtr ProcessMemoryLimit, JobMemoryLimit, PeakProcessMemoryUsed, PeakJobMemoryUsed;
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
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr CreateJobObject(IntPtr sa, string name);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool SetInformationJobObject(IntPtr job, int cls, IntPtr info, int len);
  [DllImport("kernel32.dll", SetLastError = true)] static extern uint WaitForSingleObject(IntPtr h, uint ms);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool GetExitCodeProcess(IntPtr h, out uint code);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
  [DllImport("kernel32.dll")] static extern IntPtr GetStdHandle(int n);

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

    // 2026-12-10 补回资源上限：先建作业并设上限，创建进程时用 JOB_LIST 属性一次挂进去（中间没有缝）。
    IntPtr 作业 = CreateJobObject(IntPtr.Zero, null);
    if (作业 != IntPtr.Zero) {
      var 限 = new JOBOBJECT_EXTENDED_LIMIT_INFORMATION();
      uint 标志 = 0x2000; // KILL_ON_JOB_CLOSE：启动器一死，容器跟着收
      限.ProcessMemoryLimit = (UIntPtr)(1024L * 1024L * 1024L); 标志 |= 0x100; // 单进程 1GB
      限.BasicLimitInformation.ActiveProcessLimit = 16; 标志 |= 0x8;            // 最多 16 个进程
      限.BasicLimitInformation.LimitFlags = 标志;
      int 限长 = Marshal.SizeOf(typeof(JOBOBJECT_EXTENDED_LIMIT_INFORMATION));
      IntPtr 限块 = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)限长);
      Marshal.StructureToPtr(限, 限块, false);
      if (!SetInformationJobObject(作业, 9, 限块, 限长)) Console.Error.WriteLine("作业设置失败 " + Marshal.GetLastWin32Error());
    }

    IntPtr 大小 = IntPtr.Zero;
    InitializeProcThreadAttributeList(IntPtr.Zero, 2, 0, ref 大小);
    IntPtr 表 = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)大小.ToInt64());
    if (表 == IntPtr.Zero) return 3;
    if (!InitializeProcThreadAttributeList(表, 2, 0, ref 大小)) { Console.Error.WriteLine("初始化属性表失败 " + Marshal.GetLastWin32Error()); return 4; }

    var 能力 = new SECURITY_CAPABILITIES();
    能力.AppContainerSid = sid;
    IntPtr 块 = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)Marshal.SizeOf(typeof(SECURITY_CAPABILITIES)));
    Marshal.StructureToPtr(能力, 块, false);
    if (!UpdateProcThreadAttribute(表, 0, new IntPtr(0x00020009), 块, new IntPtr(Marshal.SizeOf(typeof(SECURITY_CAPABILITIES))), IntPtr.Zero, IntPtr.Zero)) {
      Console.Error.WriteLine("挂容器属性失败 " + Marshal.GetLastWin32Error()); return 5;
    }

    if (作业 != IntPtr.Zero) {
      // PROC_THREAD_ATTRIBUTE_JOB_LIST = 0x0002000D
      IntPtr 作业块 = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)IntPtr.Size);
      Marshal.WriteIntPtr(作业块, 作业);
      if (!UpdateProcThreadAttribute(表, 0, new IntPtr(0x0002000D), 作业块, new IntPtr(IntPtr.Size), IntPtr.Zero, IntPtr.Zero)) {
        Console.Error.WriteLine("挂作业属性失败 " + Marshal.GetLastWin32Error());
      }
    }

    var si = new STARTUPINFOEX();
    si.StartupInfo.cb = Marshal.SizeOf(typeof(STARTUPINFOEX));
    si.lpAttributeList = 表;
    // 2026-12-10 补回（复审 P0）：标准输入输出当通道，子进程的报错才看得见。
    // 之前排障时这一组被删了，结果容器一坏就只剩"退出码"可猜。
    si.StartupInfo.dwFlags |= 0x00000100; // STARTF_USESTDHANDLES
    si.StartupInfo.hStdInput = GetStdHandle(-10);
    si.StartupInfo.hStdOutput = GetStdHandle(-11);
    si.StartupInfo.hStdError = GetStdHandle(-12);

    string cmd = "";
    foreach (string c in 命令) {
      if (cmd.Length > 0) cmd += " ";
      // 2026-12-10 修：带空格**或带双引号**都要加引号并转义。只判空格的话，`console.error("x")` 这种
      // 没有空格但含引号的参数会被命令行解析吃掉引号（实测：node 收到 console.error(x) 直接 ReferenceError）。
      cmd += (c.IndexOf(' ') >= 0 || c.IndexOf('"') >= 0) ? "\"" + c.Replace("\"", "\\\"") + "\"" : c;
    }

    PROCESS_INFORMATION pi;
    if (!CreateProcessAsUserW(IntPtr.Zero, null, new System.Text.StringBuilder(cmd), IntPtr.Zero, IntPtr.Zero, true, 0x00080000, IntPtr.Zero, cwd, ref si, out pi)) {
      Console.Error.WriteLine("创建进程失败 " + Marshal.GetLastWin32Error());
      return 6;
    }
    WaitForSingleObject(pi.hProcess, 0xFFFFFFFF);
    uint code;
    GetExitCodeProcess(pi.hProcess, out code);
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);
    if (作业 != IntPtr.Zero) CloseHandle(作业);
    return (int)code;
  }
}
