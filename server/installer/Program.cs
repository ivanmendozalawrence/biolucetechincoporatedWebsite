using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Management;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Threading;

[assembly: AssemblyTitle("Bioluce Server Quick Setup")]
[assembly: AssemblyDescription("Installs and verifies all dependencies for the Bioluce Dolibarr ERP/CRM local server.")]
[assembly: AssemblyCompany("Bioluce Tech Incorporated")]
[assembly: AssemblyProduct("Bioluce Server Quick Setup")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace BioluceServerSetup
{
    internal class CommandResult
    {
        public int ExitCode;
        public string StdOut;
        public string StdErr;
    }

    internal class Program
    {
        private static bool _checkOnly = false;
        private static bool _unattended = false;
        private static bool _noPause = false;
        private static bool _withWeb = false;
        private static bool _skipPull = false;
        private static bool _autoStart = false;
        private static bool _needsReboot = false;
        private static string _serverDir = "";
        private static string _repoRoot = "";
        private static StreamWriter _logWriter = null;

        private static readonly List<string> _summaryLines = new List<string>();

        static int Main(string[] args)
        {
            Console.Title = "Bioluce Server Quick Setup";
            ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072; // TLS 1.2

            if (!ParseArgs(args))
            {
                return 0;
            }

            LocateDirectories();
            InitLogging();

            try
            {
                PrintBanner();
                Log("Server directory: " + (_serverDir ?? "(not found)"));
                Log("Repository root:  " + (_repoRoot ?? "(not found)"));
                Log("Mode:             " + (_checkOnly ? "Check Only (--check)" : "Install & Configure"));
                Console.WriteLine();

                // 1. Hardware virtualization check
                bool virtEnabled = CheckHardwareVirtualization();
                if (!virtEnabled && !_checkOnly)
                {
                    WriteColor(ConsoleColor.Red, "[ACTION REQUIRED] Hardware Virtualization (AMD SVM / Intel VT-x) appears DISABLED in BIOS.");
                    WriteColor(ConsoleColor.Yellow, "Docker Desktop and WSL2 require hardware virtualization to run containers.");
                    Console.WriteLine("  How to enable in BIOS/UEFI:");
                    Console.WriteLine("    1. Restart PC and press DEL or F2 to enter UEFI/BIOS.");
                    Console.WriteLine("    2. Open Advanced Mode (often F7) -> CPU Configuration / CPU Features.");
                    Console.WriteLine("    3. Enable 'SVM Mode' (AMD) or 'Intel Virtualization Technology / VT-x' (Intel).");
                    Console.WriteLine("    4. Save & Exit (F10) and boot back into Windows.");
                    Console.WriteLine();

                    if (!_unattended)
                    {
                        if (!AskYesNo("Continue installing prerequisites now so they are ready once BIOS virtualization is enabled?", true))
                        {
                            AddSummary("Virtualization", "ACTION REQUIRED (enable SVM/VT-x in BIOS)");
                            PrintFinalSummary();
                            PauseIfNeeded();
                            return 2;
                        }
                    }
                    _needsReboot = true;
                }

                // 2. Check existing tool status
                bool hasWinget = FindExecutable("winget.exe", new string[] {
                    Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Microsoft\WindowsApps\winget.exe")
                }) != null;
                bool hasWsl2 = CheckWsl2Installed();
                string dockerExe = FindDockerExe();
                bool hasDocker = dockerExe != null;
                bool dockerRunning = hasDocker && CheckDockerEngineRunning(dockerExe);
                string gitExe = FindExecutable("git.exe", new string[] {
                    @"C:\Program Files\Git\cmd\git.exe",
                    @"C:\Program Files (x86)\Git\cmd\git.exe"
                });
                bool hasGit = gitExe != null;
                string nodeExe = FindExecutable("node.exe", new string[] {
                    @"C:\Program Files\nodejs\node.exe",
                    @"C:\Program Files (x86)\nodejs\node.exe"
                });
                bool hasNode = nodeExe != null;
                bool hasEnv = !string.IsNullOrEmpty(_serverDir) && File.Exists(Path.Combine(_serverDir, ".env"));
                bool hasLocalDolibarr = !string.IsNullOrEmpty(_serverDir) && File.Exists(Path.Combine(_serverDir, @"dolibarr\htdocs\main.inc.php"));
                bool hasBioluceUi = !string.IsNullOrEmpty(_serverDir) && File.Exists(Path.Combine(_serverDir, @"custom\bioluceui\js\bioluceui.js"));

                // Check-only mode prints full diagnostic report without elevation or modifications
                if (_checkOnly)
                {
                    AddSummary("Hardware Virtualization", virtEnabled ? "OK (Enabled)" : "MISSING (Enable SVM/VT-x in BIOS)");
                    AddSummary("Windows Package Manager (winget)", hasWinget ? "OK" : "MISSING (Install App Installer from Microsoft Store)");
                    AddSummary("WSL2 Subsystem", hasWsl2 ? "OK" : "MISSING (Needs installation)");
                    AddSummary("Docker Desktop & CLI", hasDocker ? (dockerRunning ? "OK (Engine running)" : "INSTALLED (Engine stopped)") : "MISSING (Needs installation)");
                    AddSummary("Git CLI", hasGit ? "OK" : "MISSING (Recommended)");
                    AddSummary("Local Dolibarr Source", hasLocalDolibarr ? "OK (server/dolibarr/htdocs)" : "MISSING (Clone Dolibarr into server/dolibarr)");
                    AddSummary("Bioluce Modern UI Module", hasBioluceUi ? "OK (server/custom/bioluceui)" : "MISSING");
                    AddSummary("Server Secrets (server/.env)", hasEnv ? "OK (Configured)" : "PENDING (Will auto-generate on setup)");
                    if (_withWeb)
                    {
                        AddSummary("Node.js LTS (Website)", hasNode ? "OK" : "MISSING (Needs installation)");
                    }

                    PrintFinalSummary();
                    PauseIfNeeded();
                    bool allReady = virtEnabled && hasWsl2 && hasDocker && hasLocalDolibarr && (!_withWeb || hasNode);
                    return allReady ? 0 : 1;
                }

                // 3. Elevate to Administrator if system installations are required
                bool needsSystemInstall = !hasWsl2 || !hasDocker || !hasGit || (_withWeb && !hasNode);
                if (needsSystemInstall && !IsAdministrator())
                {
                    WriteColor(ConsoleColor.Yellow, "Administrator privileges are required to install missing system dependencies.");
                    WriteColor(ConsoleColor.Yellow, "Requesting Windows UAC elevation...");
                    return RelaunchAsAdmin(args);
                }

                // 4. Step 1: WSL2
                WriteSection("[1/6] Checking & Installing WSL2");
                if (hasWsl2)
                {
                    WriteColor(ConsoleColor.Green, "  [OK] WSL2 is already installed.");
                    AddSummary("WSL2 Subsystem", "OK (Already installed)");
                }
                else
                {
                    bool wslOk = InstallWsl2();
                    if (wslOk)
                    {
                        _needsReboot = true;
                        AddSummary("WSL2 Subsystem", "INSTALLED (Reboot recommended)");
                    }
                    else
                    {
                        AddSummary("WSL2 Subsystem", "WARNING (Check log for details)");
                    }
                }

                // 5. Step 2: Docker Desktop
                WriteSection("[2/6] Checking & Installing Docker Desktop");
                if (hasDocker)
                {
                    WriteColor(ConsoleColor.Green, "  [OK] Docker CLI detected at: " + dockerExe);
                    AddSummary("Docker Desktop & CLI", "OK (Already installed)");
                }
                else
                {
                    bool dockerInstalled = InstallDockerDesktop(hasWinget);
                    RefreshProcessPath();
                    dockerExe = FindDockerExe();
                    hasDocker = dockerExe != null;
                    if (dockerInstalled)
                    {
                        _needsReboot = true;
                        AddSummary("Docker Desktop & CLI", "INSTALLED (Reboot / launch Docker Desktop)");
                    }
                    else
                    {
                        AddSummary("Docker Desktop & CLI", "FAILED (Install from https://www.docker.com/products/docker-desktop/)");
                    }
                }

                // 6. Step 3: Git
                WriteSection("[3/6] Checking & Installing Git");
                if (hasGit)
                {
                    WriteColor(ConsoleColor.Green, "  [OK] Git detected at: " + gitExe);
                    AddSummary("Git CLI", "OK (Already installed)");
                }
                else if (hasWinget)
                {
                    WriteColor(ConsoleColor.Cyan, "  Installing Git via winget...");
                    int rc = RunInteractive("winget.exe", "install --exact --id Git.Git --accept-package-agreements --accept-source-agreements --disable-interactivity");
                    RefreshProcessPath();
                    if (rc == 0)
                    {
                        WriteColor(ConsoleColor.Green, "  [OK] Git installed.");
                        AddSummary("Git CLI", "INSTALLED");
                    }
                    else
                    {
                        WriteColor(ConsoleColor.Yellow, "  [WARN] Git installation returned exit code " + rc + ".");
                        AddSummary("Git CLI", "WARNING (Install manually if needed)");
                    }
                }
                else
                {
                    WriteColor(ConsoleColor.Yellow, "  [SKIP] winget not found; skipping optional Git install.");
                    AddSummary("Git CLI", "SKIPPED (winget unavailable)");
                }

                // 7. Step 4: Optional Node.js + npm dependencies (when --with-web is passed)
                if (_withWeb)
                {
                    WriteSection("[4/6] Checking & Installing Node.js LTS + Website Packages (--with-web)");
                    if (!hasNode && hasWinget)
                    {
                        WriteColor(ConsoleColor.Cyan, "  Installing Node.js LTS via winget...");
                        int rc = RunInteractive("winget.exe", "install --exact --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements --disable-interactivity");
                        RefreshProcessPath();
                        nodeExe = FindExecutable("node.exe", new string[] { @"C:\Program Files\nodejs\node.exe" });
                        hasNode = nodeExe != null && rc == 0;
                    }

                    string webDir = null;
                    if (!string.IsNullOrEmpty(_repoRoot))
                    {
                        string candidateWebsite = Path.Combine(_repoRoot, "website");
                        if (File.Exists(Path.Combine(candidateWebsite, "package.json")))
                        {
                            webDir = candidateWebsite;
                        }
                        else if (File.Exists(Path.Combine(_repoRoot, "package.json")))
                        {
                            webDir = _repoRoot;
                        }
                    }

                    if (hasNode && !string.IsNullOrEmpty(webDir))
                    {
                        string npmCmd = Path.Combine(Path.GetDirectoryName(nodeExe), "npm.cmd");
                        if (!File.Exists(npmCmd)) npmCmd = "npm.cmd";
                        WriteColor(ConsoleColor.Cyan, "  Installing website npm packages in " + webDir + "...");
                        int npmRc = RunInteractive(npmCmd, "install", webDir);
                        AddSummary("Node.js & Website Packages", npmRc == 0 ? "OK" : "WARNING (npm install exit " + npmRc + ")");
                    }
                    else
                    {
                        AddSummary("Node.js & Website Packages", hasNode ? "OK (No website/package.json found)" : "MISSING");
                    }
                }
                else
                {
                    WriteSection("[4/6] Optional Website Dependencies");
                    WriteColor(ConsoleColor.Gray, "  Skipping Node.js/npm setup (run with --with-web to include Next.js website dependencies).");
                }

                // 8. Step 5: Generate server/.env
                WriteSection("[5/6] Configuring Server Environment (server/.env)");
                EnsureServerEnv();

                // 9. Step 6: Docker Engine & Pre-pull Docker Images
                WriteSection("[6/6] Verifying Docker Engine & Pre-pulling Server Containers");
                if (!hasDocker)
                {
                    WriteColor(ConsoleColor.Yellow, "  [DEFERRED] Docker CLI is not available yet. Reboot Windows, launch Docker Desktop, then run start-server.ps1.");
                    AddSummary("Server Docker Images", "DEFERRED (Complete reboot & launch Docker Desktop)");
                }
                else
                {
                    dockerRunning = CheckDockerEngineRunning(dockerExe);
                    if (!dockerRunning && !_needsReboot)
                    {
                        string desktopExe = @"C:\Program Files\Docker\Docker\Docker Desktop.exe";
                        if (File.Exists(desktopExe))
                        {
                            WriteColor(ConsoleColor.Cyan, "  Launching Docker Desktop and waiting for engine to start (up to 90s)...");
                            try
                            {
                                Process.Start(desktopExe);
                            }
                            catch (Exception ex)
                            {
                                Log("Could not auto-launch Docker Desktop: " + ex.Message);
                            }

                            for (int i = 0; i < 30; i++)
                            {
                                Thread.Sleep(3000);
                                if (CheckDockerEngineRunning(dockerExe))
                                {
                                    dockerRunning = true;
                                    break;
                                }
                                Console.Write(".");
                            }
                            Console.WriteLine();
                        }
                    }

                    if (dockerRunning)
                    {
                        WriteColor(ConsoleColor.Green, "  [OK] Docker Engine is running.");
                        if (_skipPull)
                        {
                            WriteColor(ConsoleColor.Gray, "  Skipping Docker image pull (--skip-pull).");
                            AddSummary("Server Docker Images", "SKIPPED (--skip-pull)");
                        }
                        else if (!string.IsNullOrEmpty(_serverDir) && File.Exists(Path.Combine(_serverDir, "docker-compose.yml")))
                        {
                            WriteColor(ConsoleColor.Cyan, "  Pulling Dolibarr, MariaDB 11, and Cloudflare Tunnel images...");
                            int pullRc = RunInteractive(dockerExe, "compose --profile quick pull", _serverDir);
                            if (pullRc == 0)
                            {
                                WriteColor(ConsoleColor.Green, "  [OK] All server container images downloaded and ready.");
                                AddSummary("Server Docker Images", "OK (Pulled & ready)");
                            }
                            else
                            {
                                WriteColor(ConsoleColor.Yellow, "  [WARN] docker compose pull exited with code " + pullRc + ".");
                                AddSummary("Server Docker Images", "WARNING (Pull failed; retry when online)");
                            }
                        }
                    }
                    else
                    {
                        WriteColor(ConsoleColor.Yellow, "  [PENDING] Docker Engine is not running yet.");
                        AddSummary("Server Docker Images", "PENDING (Start Docker Desktop, then run start-server.ps1)");
                    }
                }

                PrintFinalSummary();

                // Offer to start server immediately if everything is ready
                if (dockerRunning && !_needsReboot && !string.IsNullOrEmpty(_serverDir))
                {
                    string startScript = Path.Combine(_serverDir, "start-server.ps1");
                    if (File.Exists(startScript))
                    {
                        bool shouldStart = _autoStart || (!_unattended && AskYesNo("Everything is ready! Start the Bioluce Dolibarr server now?", false));
                        if (shouldStart)
                        {
                            WriteColor(ConsoleColor.Cyan, "\nLaunching server\\start-server.ps1...");
                            RunInteractive("powershell.exe", string.Format("-NoProfile -ExecutionPolicy Bypass -File \"{0}\"", startScript), _serverDir);
                        }
                    }
                }
                else if (_needsReboot)
                {
                    WriteColor(ConsoleColor.Yellow, "\nNext Steps:");
                    WriteColor(ConsoleColor.White, "  1. Reboot your PC (and enable AMD SVM / Intel VT-x in BIOS if disabled).");
                    WriteColor(ConsoleColor.White, "  2. Launch Docker Desktop once and wait until it shows 'Engine running'.");
                    WriteColor(ConsoleColor.White, "  3. Double-click or run:  .\\server\\start-server.ps1");
                }

                PauseIfNeeded();
                return 0;
            }
            catch (Exception ex)
            {
                WriteColor(ConsoleColor.Red, "\n[FATAL ERROR] " + ex.Message);
                Log(ex.ToString());
                PauseIfNeeded();
                return 1;
            }
            finally
            {
                if (_logWriter != null)
                {
                    _logWriter.Flush();
                    _logWriter.Dispose();
                }
            }
        }

        private static bool ParseArgs(string[] args)
        {
            foreach (string raw in args)
            {
                string a = raw.Trim().ToLowerInvariant();
                if (a == "-h" || a == "--help" || a == "/?" || a == "-help")
                {
                    PrintUsage();
                    return false;
                }
                else if (a == "--check" || a == "-check")
                {
                    _checkOnly = true;
                }
                else if (a == "--yes" || a == "-y" || a == "--unattended")
                {
                    _unattended = true;
                }
                else if (a == "--no-pause" || a == "-nopause")
                {
                    _noPause = true;
                }
                else if (a == "--with-web" || a == "-withweb")
                {
                    _withWeb = true;
                }
                else if (a == "--skip-pull" || a == "-skippull")
                {
                    _skipPull = true;
                }
                else if (a == "--start" || a == "-start")
                {
                    _autoStart = true;
                }
            }
            return true;
        }

        private static void PrintUsage()
        {
            Console.WriteLine("Bioluce Server Quick Setup (BioluceServerSetup.exe)");
            Console.WriteLine();
            Console.WriteLine("Installs and configures all dependencies required to host the Bioluce");
            Console.WriteLine("Dolibarr ERP/CRM local server (WSL2, Docker Desktop + Compose, Git,");
            Console.WriteLine("server/.env secrets, and Docker container images).");
            Console.WriteLine();
            Console.WriteLine("Usage:");
            Console.WriteLine("  BioluceServerSetup.exe [options]");
            Console.WriteLine();
            Console.WriteLine("Options:");
            Console.WriteLine("  --check       Verify system & dependency readiness without installing anything.");
            Console.WriteLine("  --with-web    Also install Node.js LTS and website npm dependencies.");
            Console.WriteLine("  --skip-pull   Skip pre-pulling Docker images during setup.");
            Console.WriteLine("  --start       Automatically start the Dolibarr server when ready.");
            Console.WriteLine("  --yes, -y     Run non-interactively (accept default prompts).");
            Console.WriteLine("  --no-pause    Do not wait for a keypress before exiting.");
            Console.WriteLine("  --help, -h    Show this help message.");
        }

        private static void PrintBanner()
        {
            WriteColor(ConsoleColor.Cyan, "==================================================================");
            WriteColor(ConsoleColor.Cyan, "  Bioluce Tech Incorporated — Server Quick Setup Installer v1.0   ");
            WriteColor(ConsoleColor.Cyan, "  Dolibarr ERP/CRM + MariaDB 11 + Cloudflare Tunnel               ");
            WriteColor(ConsoleColor.Cyan, "==================================================================");
        }

        private static void LocateDirectories()
        {
            string exeDir = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
            string cwd = Environment.CurrentDirectory;

            string[] candidates = new string[] {
                exeDir,
                Path.Combine(exeDir, "server"),
                Directory.GetParent(exeDir) != null ? Directory.GetParent(exeDir).FullName : exeDir,
                cwd,
                Path.Combine(cwd, "server")
            };

            foreach (string dir in candidates)
            {
                if (!string.IsNullOrEmpty(dir) && File.Exists(Path.Combine(dir, "docker-compose.yml")))
                {
                    _serverDir = dir;
                    DirectoryInfo parent = Directory.GetParent(dir);
                    _repoRoot = parent != null ? parent.FullName : dir;
                    return;
                }
            }

            _serverDir = exeDir;
            DirectoryInfo fallbackParent = Directory.GetParent(exeDir);
            _repoRoot = fallbackParent != null ? fallbackParent.FullName : exeDir;
        }

        private static void InitLogging()
        {
            try
            {
                if (string.IsNullOrEmpty(_serverDir)) return;
                string logDir = Path.Combine(_serverDir, "logs");
                Directory.CreateDirectory(logDir);
                string logFile = Path.Combine(logDir, "setup-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".log");
                _logWriter = new StreamWriter(logFile, true, Encoding.UTF8);
                _logWriter.AutoFlush = true;
            }
            catch
            {
                // Logging is best-effort
            }
        }

        private static bool CheckHardwareVirtualization()
        {
            bool hypervisorPresent = false;
            bool firmwareVirt = false;
            string cpuName = "Unknown CPU";

            try
            {
                using (ManagementObjectSearcher cs = new ManagementObjectSearcher("SELECT HypervisorPresent FROM Win32_ComputerSystem"))
                {
                    foreach (ManagementObject obj in cs.Get())
                    {
                        object val = obj["HypervisorPresent"];
                        if (val != null && Convert.ToBoolean(val))
                        {
                            hypervisorPresent = true;
                        }
                    }
                }

                using (ManagementObjectSearcher cpu = new ManagementObjectSearcher("SELECT Name, VirtualizationFirmwareEnabled FROM Win32_Processor"))
                {
                    foreach (ManagementObject obj in cpu.Get())
                    {
                        object nameVal = obj["Name"];
                        if (nameVal != null) cpuName = nameVal.ToString().Trim();

                        object virtVal = obj["VirtualizationFirmwareEnabled"];
                        if (virtVal != null && Convert.ToBoolean(virtVal))
                        {
                            firmwareVirt = true;
                        }
                        break;
                    }
                }
            }
            catch (Exception ex)
            {
                Log("Virtualization WMI check warning: " + ex.Message);
            }

            bool enabled = hypervisorPresent || firmwareVirt;
            Log("CPU: " + cpuName);
            Log(string.Format("Virtualization: HypervisorPresent={0}, FirmwareEnabled={1}", hypervisorPresent, firmwareVirt));

            WriteColor(ConsoleColor.White, "CPU: " + cpuName);
            WriteColor(enabled ? ConsoleColor.Green : ConsoleColor.Yellow,
                string.Format("Hardware Virtualization: {0} (HypervisorPresent={1}, FirmwareEnabled={2})",
                enabled ? "ENABLED" : "DISABLED", hypervisorPresent, firmwareVirt));
            Console.WriteLine();

            return enabled;
        }

        private static bool CheckWsl2Installed()
        {
            string wslExe = FindExecutable("wsl.exe", new string[] {
                Path.Combine(Environment.SystemDirectory, "wsl.exe")
            });
            if (wslExe == null) return false;

            CommandResult res = RunCapture(wslExe, "--status");
            if (res.ExitCode == 0)
            {
                string combined = (res.StdOut + " " + res.StdErr).Replace("\0", "");
                if (combined.IndexOf("Default Version: 2", StringComparison.OrdinalIgnoreCase) >= 0 ||
                    combined.IndexOf("WSL version", StringComparison.OrdinalIgnoreCase) >= 0 ||
                    combined.IndexOf("Kernel version", StringComparison.OrdinalIgnoreCase) >= 0)
                {
                    return true;
                }
            }
            return false;
        }

        private static bool InstallWsl2()
        {
            WriteColor(ConsoleColor.Cyan, "  Enabling Windows features (WSL + VirtualMachinePlatform) & installing WSL2...");
            int rc = RunInteractive("wsl.exe", "--install --no-distribution");
            if (rc != 0)
            {
                WriteColor(ConsoleColor.Yellow, "  wsl --install returned code " + rc + "; enabling features via DISM fallback...");
                RunInteractive("dism.exe", "/online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart");
                RunInteractive("dism.exe", "/online /enable-feature /featurename:VirtualMachinePlatform /all /norestart");
            }

            CommandResult setVer = RunCapture("wsl.exe", "--set-default-version 2");
            Log("wsl --set-default-version 2 => exit " + setVer.ExitCode);
            WriteColor(ConsoleColor.Green, "  [OK] WSL2 setup step finished.");
            return true;
        }

        private static string FindDockerExe()
        {
            return FindExecutable("docker.exe", new string[] {
                @"C:\Program Files\Docker\Docker\resources\bin\docker.exe",
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Docker\Docker\resources\bin\docker.exe")
            });
        }

        private static bool CheckDockerEngineRunning(string dockerExe)
        {
            if (string.IsNullOrEmpty(dockerExe)) return false;
            CommandResult res = RunCapture(dockerExe, "info --format \"{{.ServerVersion}}\"");
            return res.ExitCode == 0 && !string.IsNullOrWhiteSpace(res.StdOut);
        }

        private static bool InstallDockerDesktop(bool hasWinget)
        {
            if (hasWinget)
            {
                WriteColor(ConsoleColor.Cyan, "  Installing Docker Desktop via winget...");
                int rc = RunInteractive("winget.exe", "install --exact --id Docker.DockerDesktop --accept-package-agreements --accept-source-agreements --disable-interactivity");
                if (rc == 0)
                {
                    WriteColor(ConsoleColor.Green, "  [OK] Docker Desktop installed via winget.");
                    return true;
                }
                WriteColor(ConsoleColor.Yellow, "  winget returned exit code " + rc + ". Attempting direct official installer download...");
            }

            // Direct official Docker Desktop installer fallback
            try
            {
                string installerUrl = "https://desktop.docker.com/win/main/amd64/Docker%20Desktop%20Installer.exe";
                string tempInstaller = Path.Combine(Path.GetTempPath(), "DockerDesktopInstaller.exe");
                WriteColor(ConsoleColor.Cyan, "  Downloading official Docker Desktop installer...");
                using (WebClient wc = new WebClient())
                {
                    wc.DownloadFile(installerUrl, tempInstaller);
                }
                WriteColor(ConsoleColor.Cyan, "  Running Docker Desktop installer (WSL2 backend)...");
                int rc = RunInteractive(tempInstaller, "install --quiet --accept-license --backend=wsl-2");
                if (rc == 0)
                {
                    WriteColor(ConsoleColor.Green, "  [OK] Docker Desktop installed.");
                    return true;
                }
                WriteColor(ConsoleColor.Red, "  [ERROR] Docker Desktop installer exited with code " + rc + ".");
                return false;
            }
            catch (Exception ex)
            {
                WriteColor(ConsoleColor.Red, "  [ERROR] Direct Docker Desktop download failed: " + ex.Message);
                Log(ex.ToString());
                return false;
            }
        }

        private static void EnsureServerEnv()
        {
            if (string.IsNullOrEmpty(_serverDir))
            {
                WriteColor(ConsoleColor.Yellow, "  [WARN] Could not locate server/ folder.");
                AddSummary("Server Secrets (server/.env)", "SKIPPED (server/ folder not found)");
                return;
            }

            string envPath = Path.Combine(_serverDir, ".env");
            string examplePath = Path.Combine(_serverDir, ".env.example");

            if (File.Exists(envPath))
            {
                WriteColor(ConsoleColor.Green, "  [OK] Existing server/.env preserved (" + envPath + ").");
                AddSummary("Server Secrets (server/.env)", "OK (Existing .env preserved)");
                return;
            }

            if (!File.Exists(examplePath))
            {
                WriteColor(ConsoleColor.Yellow, "  [WARN] server/.env.example not found.");
                AddSummary("Server Secrets (server/.env)", "WARNING (.env.example missing)");
                return;
            }

            string template = File.ReadAllText(examplePath, Encoding.UTF8);
            string generated = template
                .Replace("CHANGE_ME_STRONG_ADMIN_PASSWORD", GenerateHexSecret(12))
                .Replace("CHANGE_ME_STRONG_ROOT_PASSWORD", GenerateHexSecret(16))
                .Replace("CHANGE_ME_STRONG_DB_PASSWORD", GenerateHexSecret(16))
                .Replace("CHANGE_ME_RANDOM_HEX_ID", GenerateHexSecret(16))
                .Replace("CHANGE_ME_RANDOM_CRON_KEY", GenerateHexSecret(16));

            File.WriteAllText(envPath, generated, new UTF8Encoding(false));
            WriteColor(ConsoleColor.Green, "  [OK] Generated server/.env with strong random credentials.");
            AddSummary("Server Secrets (server/.env)", "CREATED (Strong random passwords generated)");
        }

        private static string GenerateHexSecret(int byteLength)
        {
            byte[] buf = new byte[byteLength];
            using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider())
            {
                rng.GetBytes(buf);
            }
            StringBuilder sb = new StringBuilder(byteLength * 2);
            for (int i = 0; i < buf.Length; i++)
            {
                sb.Append(buf[i].ToString("x2"));
            }
            return sb.ToString();
        }

        private static bool IsAdministrator()
        {
            using (WindowsIdentity identity = WindowsIdentity.GetCurrent())
            {
                WindowsPrincipal principal = new WindowsPrincipal(identity);
                return principal.IsInRole(WindowsBuiltInRole.Administrator);
            }
        }

        private static int RelaunchAsAdmin(string[] originalArgs)
        {
            try
            {
                string exePath = Assembly.GetExecutingAssembly().Location;
                List<string> quoted = new List<string>();
                foreach (string a in originalArgs)
                {
                    quoted.Add(a.Contains(" ") ? "\"" + a + "\"" : a);
                }

                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = exePath;
                psi.Arguments = string.Join(" ", quoted.ToArray());
                psi.Verb = "runas";
                psi.UseShellExecute = true;

                Process p = Process.Start(psi);
                if (p != null)
                {
                    p.WaitForExit();
                    return p.ExitCode;
                }
                return 0;
            }
            catch (Exception ex)
            {
                WriteColor(ConsoleColor.Red, "[ERROR] Administrator elevation was cancelled or failed: " + ex.Message);
                PauseIfNeeded();
                return 1;
            }
        }

        private static void RefreshProcessPath()
        {
            string machinePath = Environment.GetEnvironmentVariable("PATH", EnvironmentVariableTarget.Machine) ?? "";
            string userPath = Environment.GetEnvironmentVariable("PATH", EnvironmentVariableTarget.User) ?? "";
            Environment.SetEnvironmentVariable("PATH", machinePath + ";" + userPath);
        }

        private static string FindExecutable(string fileName, string[] extraPaths)
        {
            if (extraPaths != null)
            {
                foreach (string p in extraPaths)
                {
                    if (!string.IsNullOrEmpty(p) && File.Exists(p))
                    {
                        return p;
                    }
                }
            }

            string pathEnv = Environment.GetEnvironmentVariable("PATH") ?? "";
            string[] dirs = pathEnv.Split(new char[] { ';' }, StringSplitOptions.RemoveEmptyEntries);
            foreach (string rawDir in dirs)
            {
                try
                {
                    string dir = rawDir.Trim().Trim('"');
                    string full = Path.Combine(dir, fileName);
                    if (File.Exists(full))
                    {
                        return full;
                    }
                }
                catch
                {
                    // Ignore invalid PATH entries
                }
            }
            return null;
        }

        private static CommandResult RunCapture(string fileName, string arguments, string workingDir = null)
        {
            CommandResult result = new CommandResult();
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = fileName;
                psi.Arguments = arguments;
                psi.UseShellExecute = false;
                psi.RedirectStandardOutput = true;
                psi.RedirectStandardError = true;
                psi.CreateNoWindow = true;
                if (!string.IsNullOrEmpty(workingDir)) psi.WorkingDirectory = workingDir;

                using (Process p = Process.Start(psi))
                {
                    string stdout = p.StandardOutput.ReadToEnd();
                    string stderr = p.StandardError.ReadToEnd();
                    p.WaitForExit();
                    result.ExitCode = p.ExitCode;
                    result.StdOut = stdout;
                    result.StdErr = stderr;
                }
            }
            catch (Exception ex)
            {
                result.ExitCode = -1;
                result.StdOut = "";
                result.StdErr = ex.Message;
            }
            return result;
        }

        private static int RunInteractive(string fileName, string arguments, string workingDir = null)
        {
            Log(string.Format("> {0} {1}", fileName, arguments));
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = fileName;
                psi.Arguments = arguments;
                psi.UseShellExecute = false;
                if (!string.IsNullOrEmpty(workingDir)) psi.WorkingDirectory = workingDir;

                using (Process p = Process.Start(psi))
                {
                    p.WaitForExit();
                    Log("  exit code: " + p.ExitCode);
                    return p.ExitCode;
                }
            }
            catch (Exception ex)
            {
                WriteColor(ConsoleColor.Red, "  [ERROR] Failed to execute " + fileName + ": " + ex.Message);
                Log(ex.ToString());
                return -1;
            }
        }

        private static bool AskYesNo(string question, bool defaultYes)
        {
            string prompt = defaultYes ? " [Y/n]: " : " [y/N]: ";
            Console.Write(question + prompt);
            string input = Console.ReadLine();
            if (string.IsNullOrWhiteSpace(input)) return defaultYes;
            string norm = input.Trim().ToLowerInvariant();
            return norm == "y" || norm == "yes";
        }

        private static void WriteSection(string title)
        {
            Console.WriteLine();
            WriteColor(ConsoleColor.Cyan, title);
        }

        private static void WriteColor(ConsoleColor color, string text)
        {
            ConsoleColor prev = Console.ForegroundColor;
            Console.ForegroundColor = color;
            Console.WriteLine(text);
            Console.ForegroundColor = prev;
            Log(text);
        }

        private static void AddSummary(string label, string status)
        {
            _summaryLines.Add(string.Format("  {0,-34} : {1}", label, status));
        }

        private static void PrintFinalSummary()
        {
            Console.WriteLine();
            WriteColor(ConsoleColor.Cyan, "==================================================================");
            WriteColor(ConsoleColor.Cyan, "  Setup Summary");
            WriteColor(ConsoleColor.Cyan, "==================================================================");
            foreach (string line in _summaryLines)
            {
                Console.WriteLine(line);
                Log(line);
            }
            WriteColor(ConsoleColor.Cyan, "==================================================================");
        }

        private static void PauseIfNeeded()
        {
            if (_noPause || _unattended) return;
            Console.WriteLine();
            Console.Write("Press Enter to close...");
            Console.ReadLine();
        }

        private static void Log(string msg)
        {
            if (_logWriter != null)
            {
                _logWriter.WriteLine(string.Format("[{0}] {1}", DateTime.Now.ToString("HH:mm:ss"), msg));
            }
        }
    }
}
