// 受限启动器（2026-12-05，回退版）
// 已验证可行的那版：取自己的令牌 → 去掉特权做成受限令牌 → 完整性级别降到 Low →
// 用 CreateProcessAsUser 起子进程 → 绑进作业对象（父进程死，它跟着收）。
//
// 能力边界（实测）：用户目录、E 盘家目录、工作篮都写不进去（EPERM）；
// 读不受限；网络不拦（禁网另说）。
//
// 用法：启动器.exe --cwd <目录> -- <可执行> [参数...]
using System;
using System.Runtime.InteropServices;

public static class 启动器 {
  [StructLayout(LayoutKind.Sequential)]
  public struct STARTUPINFO {
    public int cb; public string lpReserved, lpDesktop, lpTitle;
    public int dwX, dwY, dwXSize, dwYSize, dwXCountChars, dwYCountChars, dwFillAttribute, dwFlags;
    public short wShowWindow, cbReserved2;
    public IntPtr lpReserved2, hStdInput, hStdOutput, hStdError;
  }

  [StructLayout(LayoutKind.Sequential)]
  public struct PROCESS_INFORMATION { public IntPtr hProcess, hThread; public int dwProcessId, dwThreadId; }

  [StructLayout(LayoutKind.Sequential)]
  public struct SID_AND_ATTRIBUTES { public IntPtr Sid; public uint Attributes; }

  [StructLayout(LayoutKind.Sequential)]
  public struct TOKEN_MANDATORY_LABEL { public SID_AND_ATTRIBUTES Label; }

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

  [DllImport("advapi32.dll", SetLastError = true)]
  static extern bool OpenProcessToken(IntPtr h, uint acc, out IntPtr tok);
  [DllImport("advapi32.dll", SetLastError = true)]
  static extern bool CreateRestrictedToken(IntPtr tok, uint flags, uint disableCount, IntPtr disable, uint deleteCount, IntPtr delete, uint restrictCount, IntPtr restrict, out IntPtr newTok);
  [DllImport("advapi32.dll", SetLastError = true)]
  static extern bool SetTokenInformation(IntPtr tok, int cls, IntPtr info, int len);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool ConvertStringSidToSidW(string s, out IntPtr sid);
  [DllImport("advapi32.dll")]
  static extern int GetLengthSid(IntPtr sid);
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool CreateProcessAsUserW(IntPtr tok, string app, string cmd, IntPtr pa, IntPtr ta, bool inherit, uint flags, IntPtr env, string cwd, ref STARTUPINFO si, out PROCESS_INFORMATION pi);
  [DllImport("kernel32.dll")] static extern IntPtr GetCurrentProcess();
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr CreateJobObject(IntPtr sa, string name);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool SetInformationJobObject(IntPtr job, int cls, IntPtr info, int len);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool AssignProcessToJobObject(IntPtr job, IntPtr proc);
  [DllImport("kernel32.dll", SetLastError = true)] static extern uint ResumeThread(IntPtr thread);
  [DllImport("kernel32.dll", SetLastError = true)] static extern uint WaitForSingleObject(IntPtr h, uint ms);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool GetExitCodeProcess(IntPtr h, out uint code);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr LocalAlloc(uint flags, UIntPtr bytes);

  public static int Main(string[] args) {
    string cwd = null;
    var 命令 = new System.Collections.Generic.List<string>();
    bool 分隔 = false;
    for (int i = 0; i < args.Length; i++) {
      if (!分隔 && args[i] == "--cwd" && i + 1 < args.Length) { cwd = args[++i]; continue; }
      if (!分隔 && args[i] == "--") { 分隔 = true; continue; }
      命令.Add(args[i]);
    }
    if (命令.Count == 0) { Console.Error.WriteLine("没有要执行的命令"); return -1; }
    if (cwd == null) cwd = Environment.CurrentDirectory;

    IntPtr tok;
    if (!OpenProcessToken(GetCurrentProcess(), 0x0001 | 0x0002 | 0x0008 | 0x0020 | 0x0080, out tok)) return -2;
    IntPtr resTok;
    if (!CreateRestrictedToken(tok, 0x1, 0, IntPtr.Zero, 0, IntPtr.Zero, 0, IntPtr.Zero, out resTok)) return -3;

    IntPtr sid;
    if (!ConvertStringSidToSidW("S-1-16-4096", out sid)) return -4;
    int sidLen = GetLengthSid(sid);
    int tmlSize = Marshal.SizeOf(typeof(TOKEN_MANDATORY_LABEL));
    int labelLen = tmlSize + sidLen;
    IntPtr label = LocalAlloc(0x40, (UIntPtr)labelLen);
    if (label == IntPtr.Zero) return -5;
    IntPtr sidAt = new IntPtr(label.ToInt64() + tmlSize);
    byte[] sidBytes = new byte[sidLen];
    Marshal.Copy(sid, sidBytes, 0, sidLen);
    Marshal.Copy(sidBytes, 0, sidAt, sidLen);
    var tml = new TOKEN_MANDATORY_LABEL();
    tml.Label.Sid = sidAt;
    tml.Label.Attributes = 0x20;
    Marshal.StructureToPtr(tml, label, false);
    if (!SetTokenInformation(resTok, 25, label, labelLen)) return -6;

    string cmd = "";
    foreach (string c in 命令) {
      if (cmd.Length > 0) cmd += " ";
      cmd += (c.IndexOf(' ') >= 0 || c.IndexOf('"') >= 0) ? "\"" + c.Replace("\"", "\\\"") + "\"" : c;
    }

    IntPtr job = CreateJobObject(IntPtr.Zero, null);
    if (job != IntPtr.Zero) {
      var info = new JOBOBJECT_EXTENDED_LIMIT_INFORMATION();
      info.BasicLimitInformation.LimitFlags = 0x2000;
      int len = Marshal.SizeOf(typeof(JOBOBJECT_EXTENDED_LIMIT_INFORMATION));
      IntPtr p = LocalAlloc(0x40, (UIntPtr)len);
      Marshal.StructureToPtr(info, p, false);
      SetInformationJobObject(job, 9, p, len);
    }

    var si = new STARTUPINFO();
    si.cb = Marshal.SizeOf(typeof(STARTUPINFO));
    PROCESS_INFORMATION pi;
    if (!CreateProcessAsUserW(resTok, null, cmd, IntPtr.Zero, IntPtr.Zero, false, 0x00000004, IntPtr.Zero, cwd, ref si, out pi)) {
      Console.Error.WriteLine("CreateProcessAsUser 失败，错误码 " + Marshal.GetLastWin32Error());
      return -7;
    }
    if (job != IntPtr.Zero) AssignProcessToJobObject(job, pi.hProcess);
    ResumeThread(pi.hThread);
    WaitForSingleObject(pi.hProcess, 0xFFFFFFFF);
    uint code;
    GetExitCodeProcess(pi.hProcess, out code);
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);
    if (job != IntPtr.Zero) CloseHandle(job);
    return (int)code;
  }
}
