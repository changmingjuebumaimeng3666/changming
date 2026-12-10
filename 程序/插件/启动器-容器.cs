// 容器启动器（2026-12-05，验证通过的那版）：把子进程放进零能力 AppContainer。
// 关键点（踩出来的）：
//   1) 档案必须先 CreateAppContainerProfile；Derive 那个函数不看档案存不存在，永远成功，别拿它当存在性判断。
//   2) 包策略那个属性只有 LPAC 模式能挂，普通容器挂了报 87。
//
// 用法：启动器.exe --cwd <目录> -- <可执行> [参数...]
using System;
using System.Runtime.InteropServices;

public static class 启动器 {
  const string 包名 = "Changming.Plugin.Box";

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
  public struct SECURITY_CAPABILITIES { public IntPtr AppContainerSid; public IntPtr Capabilities; public uint CapabilityCount; public uint Reserved; }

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
  [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool CreateProcessW(string app, System.Text.StringBuilder cmd, IntPtr pa, IntPtr ta, bool inherit, uint flags, IntPtr env, string cwd, ref STARTUPINFOEX si, out PROCESS_INFORMATION pi);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool CreateProcessAsUserW(IntPtr tok, string app, System.Text.StringBuilder cmd, IntPtr pa, IntPtr ta, bool inherit, uint flags, IntPtr env, string cwd, ref STARTUPINFOEX si, out PROCESS_INFORMATION pi);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool InitializeProcThreadAttributeList(IntPtr list, int count, int flags, ref IntPtr size);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool UpdateProcThreadAttribute(IntPtr list, uint flags, IntPtr attr, IntPtr value, IntPtr size, IntPtr prev, IntPtr ret);
  [DllImport("kernel32.dll")] static extern IntPtr GetProcessHeap();
  [DllImport("kernel32.dll")] static extern IntPtr HeapAlloc(IntPtr heap, uint flags, UIntPtr bytes);
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr CreateJobObject(IntPtr sa, string name);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool SetInformationJobObject(IntPtr job, int cls, IntPtr info, int len);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool AssignProcessToJobObject(IntPtr job, IntPtr proc);
  [DllImport("kernel32.dll", SetLastError = true)] static extern uint WaitForSingleObject(IntPtr h, uint ms);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool GetExitCodeProcess(IntPtr h, out uint code);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
  [DllImport("kernel32.dll")] static extern IntPtr GetStdHandle(int n);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool ConvertSidToStringSidW(IntPtr sid, out IntPtr str);

  // 取容器身份：先建档案，已存在才按名字算 SID（反了就会拿不到真档案）。
  static int 取Sid(out IntPtr sid) {
    int hr = CreateAppContainerProfile(包名, "长命插件容器", "长命的外来插件运行容器", IntPtr.Zero, 0, out sid);
    // 2026-12-08：不只认“已存在”（B7）。今天遇到的是 5（没权限建），可档案明明在
    // （changming.plugin.box 等）。所以只要建失败，就按名字取一次 SID；取不到才算真失败。
    // 2026-12-09 改（按 DSH 诊断）：
    // 建成功(0) 或 已存在(B7) 都算好；建不了（普通权限一般是 5）时，
    // 只要 Packages 下真有这个档案目录，就直接按名字取 SID —— 日常运行根本不该再建档案。
    if (hr != 0 && hr != unchecked((int)0x800700B7)) {
      string 档案目录 = System.IO.Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Packages", 包名);
      if (System.IO.Directory.Exists(档案目录)) {
        int 取 = DeriveAppContainerSidFromAppContainerName(包名, out sid);
        if (取 == 0) hr = 0;
        else Console.Error.WriteLine("按名字取 SID 失败 0x" + 取.ToString("X8"));
      } else {
        Console.Error.WriteLine("建容器档案失败 0x" + hr.ToString("X8") + "（档案目录不存在，请先以管理员运行 --建档案）");
      }
    }
    return hr;
  }

  public static int Main(string[] args) {
    if (args.Length > 0 && args[0] == "--建档案") {
      IntPtr s2;
      int r2 = CreateAppContainerProfile(包名, "长命插件容器", "长命的外来插件运行容器", IntPtr.Zero, 0, out s2);
      Console.WriteLine("建档案结果：0x" + r2.ToString("X8"));
      return (r2 == 0 || r2 == unchecked((int)0x800700B7)) ? 0 : r2;
    }

    if (args.Length > 0 && args[0] == "--sid") {
      IntPtr s;
      int r = 取Sid(out s);
      if (r != 0) return r;
      IntPtr 串;
      if (!ConvertSidToStringSidW(s, out 串)) return -21;
      Console.WriteLine(Marshal.PtrToStringUni(串));
      return 0;
    }
    string cwd = null;
    long 内存MB = 0;      // 单个进程的内存上限
    long 作业内存MB = 0;  // 整个作业的内存上限
    uint 进程数 = 0;      // 最多允许多少个进程
    long cpu秒 = 0;       // CPU 时间上限
    var 命令 = new System.Collections.Generic.List<string>();
    bool 分隔 = false;
    for (int i = 0; i < args.Length; i++) {
      if (!分隔 && args[i] == "--cwd" && i + 1 < args.Length) { cwd = args[++i]; continue; }
      if (!分隔 && args[i] == "--内存MB" && i + 1 < args.Length) { 内存MB = long.Parse(args[++i]); continue; }
      if (!分隔 && args[i] == "--作业内存MB" && i + 1 < args.Length) { 作业内存MB = long.Parse(args[++i]); continue; }
      if (!分隔 && args[i] == "--进程数" && i + 1 < args.Length) { 进程数 = uint.Parse(args[++i]); continue; }
      if (!分隔 && args[i] == "--cpu秒" && i + 1 < args.Length) { cpu秒 = long.Parse(args[++i]); continue; }
      if (!分隔 && args[i] == "--") { 分隔 = true; continue; }
      命令.Add(args[i]);
    }
    if (命令.Count == 0) { Console.Error.WriteLine("没有要跑的命令"); return 1; }
    if (cwd == null) cwd = Environment.CurrentDirectory;

    IntPtr sid;
    // 2026-12-08：这里原来自己又建一次档案，没走 取Sid，所以 --sid 能成、带命令必死在 5。
    // 改成走同一个函数：建不成会按名字取，取到就算成功。
    int hr = 取Sid(out sid);
    if (hr != 0) return 2;

    // 先建作业并设上限，再在创建进程时把作业一起挂上（2026-12-05）。
    // 老写法是先起进程、后塞作业：中间有缝，塞失败就等于没上限，社区有人踩过。
    IntPtr job = CreateJobObject(IntPtr.Zero, null);
    if (job != IntPtr.Zero) {
      var info = new JOBOBJECT_EXTENDED_LIMIT_INFORMATION();
      uint 标志 = 0x2000; // KILL_ON_JOB_CLOSE
      if (内存MB > 0) { info.ProcessMemoryLimit = (UIntPtr)(内存MB * 1024L * 1024L); 标志 |= 0x100; }
      if (作业内存MB > 0) { info.JobMemoryLimit = (UIntPtr)(作业内存MB * 1024L * 1024L); 标志 |= 0x200; }
      if (进程数 > 0) { info.BasicLimitInformation.ActiveProcessLimit = 进程数; 标志 |= 0x8; }
      if (cpu秒 > 0) { info.BasicLimitInformation.PerJobUserTimeLimit = -cpu秒 * 10000000L; 标志 |= 0x4; }
      info.BasicLimitInformation.LimitFlags = 标志;
      int len = Marshal.SizeOf(typeof(JOBOBJECT_EXTENDED_LIMIT_INFORMATION));
      IntPtr p = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)len);
      Marshal.StructureToPtr(info, p, false);
      if (!SetInformationJobObject(job, 9, p, len)) Console.Error.WriteLine("作业设置失败 " + Marshal.GetLastWin32Error());
    }

    IntPtr 大小 = IntPtr.Zero;
    InitializeProcThreadAttributeList(IntPtr.Zero, 2, 0, ref 大小);
    IntPtr 表 = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)大小.ToInt64());
    if (表 == IntPtr.Zero) { Console.Error.WriteLine("分配属性表失败"); return 3; }
    if (!InitializeProcThreadAttributeList(表, 2, 0, ref 大小)) { Console.Error.WriteLine("初始化属性表失败 " + Marshal.GetLastWin32Error()); return 4; }

    var 能力 = new SECURITY_CAPABILITIES();
    能力.AppContainerSid = sid;
    IntPtr 块 = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)Marshal.SizeOf(typeof(SECURITY_CAPABILITIES)));
    Marshal.StructureToPtr(能力, 块, false);
    if (!UpdateProcThreadAttribute(表, 0, new IntPtr(0x00020009), 块, new IntPtr(Marshal.SizeOf(typeof(SECURITY_CAPABILITIES))), IntPtr.Zero, IntPtr.Zero)) {
      Console.Error.WriteLine("挂容器属性失败 " + Marshal.GetLastWin32Error()); return 5;
    }

    if (job != IntPtr.Zero) {
      // PROC_THREAD_ATTRIBUTE_JOB_LIST = 0x0002000D：创建那一刻就进作业
      IntPtr 作业句柄块 = HeapAlloc(GetProcessHeap(), 0, (UIntPtr)IntPtr.Size);
      Marshal.WriteIntPtr(作业句柄块, job);
      if (!UpdateProcThreadAttribute(表, 0, new IntPtr(0x0002000D), 作业句柄块, new IntPtr(IntPtr.Size), IntPtr.Zero, IntPtr.Zero)) {
        Console.Error.WriteLine("挂作业属性失败 " + Marshal.GetLastWin32Error());
      }
    }

    string cmd = "";
    foreach (string c in 命令) {
      if (cmd.Length > 0) cmd += " ";
      cmd += (c.IndexOf(' ') >= 0) ? "\"" + c.Replace("\"", "\\\"") + "\"" : c;
    }

    var si = new STARTUPINFOEX();
    si.StartupInfo.cb = Marshal.SizeOf(typeof(STARTUPINFOEX));
    si.lpAttributeList = 表;
    // 标准输入输出当通道（2026-12-05）：继承句柄，不按名字找对象，绕开命名空间隔离。
    // 2026-12-09 试验：不继承句柄时也别塞标准句柄

    PROCESS_INFORMATION pi;
    if (!CreateProcessW(null, new System.Text.StringBuilder(cmd), IntPtr.Zero, IntPtr.Zero, false, 0x00000000, IntPtr.Zero, cwd, ref si, out pi)) {
      Console.Error.WriteLine("创建进程失败 " + Marshal.GetLastWin32Error());
      return 6;
    }

    WaitForSingleObject(pi.hProcess, 0xFFFFFFFF);
    uint code;
    GetExitCodeProcess(pi.hProcess, out code);
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);
    if (job != IntPtr.Zero) CloseHandle(job);
    return (int)code;
  }
}
