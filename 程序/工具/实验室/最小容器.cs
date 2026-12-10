// 最小复现（2026-12-05）：只做一件事——在零能力 AppContainer 里起 cmd /c ver。
// 每一步都打错误码，方便对比“沙箱内 / 沙箱外 / 管理员”三种环境。
using System;
using System.Runtime.InteropServices;

public static class 最小容器 {
  const string 包名 = "Changming.MinBox";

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
    public IntPtr AppContainerSid;
    public IntPtr Capabilities;
    public uint CapabilityCount;
    public uint Reserved;
  }

  [DllImport("userenv.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern int CreateAppContainerProfile(string name, string displayName, string description, IntPtr caps, uint count, out IntPtr sid);
  [DllImport("userenv.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern int DeriveAppContainerSidFromAppContainerName(string name, out IntPtr sid);
  [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern bool CreateProcessW(string app, System.Text.StringBuilder cmd, IntPtr pa, IntPtr ta, bool inherit, uint flags, IntPtr env, string cwd, ref STARTUPINFOEX si, out PROCESS_INFORMATION pi);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool InitializeProcThreadAttributeList(IntPtr list, int count, int flags, ref IntPtr size);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool UpdateProcThreadAttribute(IntPtr list, uint flags, IntPtr attr, IntPtr value, IntPtr size, IntPtr prev, IntPtr ret);
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr LocalAlloc(uint flags, UIntPtr bytes);
  [DllImport("kernel32.dll", SetLastError = true)] static extern uint WaitForSingleObject(IntPtr h, uint ms);
  [DllImport("kernel32.dll", SetLastError = true)] static extern bool GetExitCodeProcess(IntPtr h, out uint code);

  public static int Main() {
    IntPtr sid;
    int hr = DeriveAppContainerSidFromAppContainerName(包名, out sid);
    Console.WriteLine("1 取档案 SID：0x" + hr.ToString("X8"));
    if (hr != 0) {
      hr = CreateAppContainerProfile(包名, "最小容器", "最小复现", IntPtr.Zero, 0, out sid);
      Console.WriteLine("1b 建档案：0x" + hr.ToString("X8"));
      if (hr != 0) return 1;
    }

    IntPtr 大小 = IntPtr.Zero;
    bool ok = InitializeProcThreadAttributeList(IntPtr.Zero, 1, 0, ref 大小);
    Console.WriteLine("2 量属性表：ok=" + ok + " 需要字节=" + 大小.ToInt64() + " 错误=" + Marshal.GetLastWin32Error());
    IntPtr 表 = LocalAlloc(0x40, (UIntPtr)大小.ToInt64());
    Console.WriteLine("3 分配属性表：" + (表 == IntPtr.Zero ? "失败" : "成功"));
    if (表 == IntPtr.Zero) return 2;
    ok = InitializeProcThreadAttributeList(表, 1, 0, ref 大小);
    Console.WriteLine("4 初始化属性表：ok=" + ok + " 错误=" + Marshal.GetLastWin32Error());
    if (!ok) return 3;

    var 能力 = new SECURITY_CAPABILITIES();
    能力.AppContainerSid = sid;
    IntPtr 块 = LocalAlloc(0x40, (UIntPtr)Marshal.SizeOf(typeof(SECURITY_CAPABILITIES)));
    Marshal.StructureToPtr(能力, 块, false);
    ok = UpdateProcThreadAttribute(表, 0, new IntPtr(0x00020009), 块, new IntPtr(Marshal.SizeOf(typeof(SECURITY_CAPABILITIES))), IntPtr.Zero, IntPtr.Zero);
    Console.WriteLine("5 挂容器属性：ok=" + ok + " 错误=" + Marshal.GetLastWin32Error());
    if (!ok) return 4;

    var si = new STARTUPINFOEX();
    si.StartupInfo.cb = Marshal.SizeOf(typeof(STARTUPINFOEX));
    si.lpAttributeList = 表;

    var  cmd = new System.Text.StringBuilder("\"C:\\Windows\\System32\\cmd.exe\" /c ver");
    PROCESS_INFORMATION pi;
    const uint EXT = 0x00080000;
    ok = CreateProcessW(null, cmd, IntPtr.Zero, IntPtr.Zero, false, EXT, IntPtr.Zero, "C:\\Windows", ref si, out pi);
    Console.WriteLine("6 创建进程：ok=" + ok + " 错误=" + Marshal.GetLastWin32Error());
    if (!ok) return 5;

    WaitForSingleObject(pi.hProcess, 15000);
    uint code;
    GetExitCodeProcess(pi.hProcess, out code);
    Console.WriteLine("7 子进程退出码：" + code);
    return 0;
  }
}

