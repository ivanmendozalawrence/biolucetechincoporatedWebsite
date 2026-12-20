using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;

namespace BioluceServerLauncher
{
    internal enum TunnelMode
    {
        Quick,
        Named
    }

    internal enum CsvExportMode
    {
        SingleFile,
        PerTableFolder
    }

    internal class CommandResult
    {
        public int ExitCode;
        public string StdOut = "";
        public string StdErr = "";
    }

    internal class ServerSnapshot
    {
        public string ServerDir = "";
        public bool ServerDirValid;
        public bool HasLocalDolibarr;
        public bool HasEnvFile;
        public bool DockerInstalled;
        public bool DockerRunning;
        public string DockerVersion = "";

        public string MariaDbState = "Stopped";
        public string DolibarrState = "Stopped";
        public string TunnelState = "Stopped";

        public bool MariaDbRunning;
        public bool DolibarrRunning;
        public bool TunnelRunning;
        public bool TunnelConnected;
        public TunnelMode ActiveTunnelMode = TunnelMode.Quick;
        public bool HasNamedTunnelToken;

        public string LocalPort = "8080";
        public string LocalUrl = "http://localhost:8080";
        public string PublicUrl = "";
        public string ConfiguredUrlRoot = "";
        public string AdminLogin = "admin";
        public string CompanyName = "Bioluce Technologies";
        public string DatabaseName = "dolidb";

        public bool IsStackRunning
        {
            get { return MariaDbRunning && DolibarrRunning && TunnelRunning; }
        }

        public bool IsAnyServiceRunning
        {
            get { return MariaDbRunning || DolibarrRunning || TunnelRunning; }
        }
    }

    internal class CsvBackupResult
    {
        public bool Success;
        public string ErrorMessage = "";
        public string OutputPath = "";
        public CsvExportMode ExportMode;
        public int TablesExported;
        public int TotalTablesScanned;
        public long TotalRowsExported;
        public long TotalBytesWritten;
        public TimeSpan Elapsed;
    }

    internal class ServerController
    {
        public string ServerDir { get; private set; }
        public string DockerExe { get; private set; }

        public event Action<string> LogMessage;

        private static readonly Regex QuickTunnelUrlRegex =
            new Regex(@"https://[a-z0-9-]+\.trycloudflare\.com", RegexOptions.Compiled | RegexOptions.IgnoreCase);

        private static readonly Regex SafeTableNameRegex =
            new Regex(@"^[A-Za-z0-9_]+$", RegexOptions.Compiled);

        public ServerController()
        {
            LocateServerDirectory();
            DockerExe = FindDockerExe();
        }

        public void SetServerDirectory(string dir)
        {
            if (!string.IsNullOrWhiteSpace(dir) && Directory.Exists(dir))
            {
                ServerDir = dir;
            }
        }

        public string GetBackupsDirectory()
        {
            if (string.IsNullOrEmpty(ServerDir))
            {
                return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "BioluceBackups");
            }
            return Path.Combine(ServerDir, "backups");
        }

        public string GetDockerDesktopExe()
        {
            string[] candidates = new string[] {
                @"C:\Program Files\Docker\Docker\Docker Desktop.exe",
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Docker\Docker\Docker Desktop.exe")
            };
            foreach (string c in candidates)
            {
                if (!string.IsNullOrEmpty(c) && File.Exists(c)) return c;
            }
            return null;
        }

        private void Log(string msg)
        {
            Action<string> handler = LogMessage;
            if (handler != null)
            {
                handler(string.Format("[{0}] {1}", DateTime.Now.ToString("HH:mm:ss"), msg));
            }
        }

        private void LocateServerDirectory()
        {
            string exeDir = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location) ?? "";
            string cwd = Environment.CurrentDirectory ?? "";
            DirectoryInfo parentExe = !string.IsNullOrEmpty(exeDir) ? Directory.GetParent(exeDir) : null;
            DirectoryInfo grandParentExe = parentExe != null ? Directory.GetParent(parentExe.FullName) : null;

            string[] candidates = new string[] {
                exeDir,
                Path.Combine(exeDir, "server"),
                parentExe != null ? parentExe.FullName : "",
                grandParentExe != null ? Path.Combine(grandParentExe.FullName, "server") : "",
                cwd,
                Path.Combine(cwd, "server")
            };

            foreach (string dir in candidates)
            {
                if (!string.IsNullOrEmpty(dir) && File.Exists(Path.Combine(dir, "docker-compose.yml")))
                {
                    ServerDir = dir;
                    return;
                }
            }

            ServerDir = exeDir;
        }

        private static string FindDockerExe()
        {
            string[] extraPaths = new string[] {
                @"C:\Program Files\Docker\Docker\resources\bin\docker.exe",
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Docker\Docker\resources\bin\docker.exe")
            };

            foreach (string p in extraPaths)
            {
                if (!string.IsNullOrEmpty(p) && File.Exists(p)) return p;
            }

            string pathEnv = Environment.GetEnvironmentVariable("PATH") ?? "";
            string[] dirs = pathEnv.Split(new char[] { ';' }, StringSplitOptions.RemoveEmptyEntries);
            foreach (string rawDir in dirs)
            {
                try
                {
                    string dir = rawDir.Trim().Trim('"');
                    string full = Path.Combine(dir, "docker.exe");
                    if (File.Exists(full)) return full;
                }
                catch { }
            }
            return null;
        }

        public Dictionary<string, string> ReadEnvMap()
        {
            Dictionary<string, string> map = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            if (string.IsNullOrEmpty(ServerDir)) return map;

            string envPath = Path.Combine(ServerDir, ".env");
            if (!File.Exists(envPath)) return map;

            foreach (string line in File.ReadAllLines(envPath, Encoding.UTF8))
            {
                string trimmed = line.Trim();
                if (string.IsNullOrEmpty(trimmed) || trimmed.StartsWith("#")) continue;
                int eq = trimmed.IndexOf('=');
                if (eq <= 0) continue;
                string key = trimmed.Substring(0, eq).Trim();
                string val = trimmed.Substring(eq + 1).Trim();
                if ((val.StartsWith("\"") && val.EndsWith("\"")) || (val.StartsWith("'") && val.EndsWith("'")))
                {
                    if (val.Length >= 2) val = val.Substring(1, val.Length - 2);
                }
                map[key] = val;
            }
            return map;
        }

        private bool EnsureEnvFile()
        {
            if (string.IsNullOrEmpty(ServerDir)) return false;
            string envPath = Path.Combine(ServerDir, ".env");
            if (File.Exists(envPath)) return true;

            string examplePath = Path.Combine(ServerDir, ".env.example");
            if (!File.Exists(examplePath)) return false;

            Log("Creating server/.env with strong random credentials from .env.example...");
            string template = File.ReadAllText(examplePath, Encoding.UTF8);
            string generated = template
                .Replace("CHANGE_ME_STRONG_ADMIN_PASSWORD", GenerateHexSecret(12))
                .Replace("CHANGE_ME_STRONG_ROOT_PASSWORD", GenerateHexSecret(16))
                .Replace("CHANGE_ME_STRONG_DB_PASSWORD", GenerateHexSecret(16))
                .Replace("CHANGE_ME_RANDOM_HEX_ID", GenerateHexSecret(16))
                .Replace("CHANGE_ME_RANDOM_CRON_KEY", GenerateHexSecret(16));

            File.WriteAllText(envPath, generated, new UTF8Encoding(false));
            Log("Generated server/.env successfully.");
            return true;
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

        public Task<ServerSnapshot> GetStatusAsync()
        {
            return Task.Run(() => GetStatusSync());
        }

        public ServerSnapshot GetStatusSync()
        {
            ServerSnapshot snap = new ServerSnapshot();
            snap.ServerDir = ServerDir ?? "";
            snap.ServerDirValid = !string.IsNullOrEmpty(ServerDir) && File.Exists(Path.Combine(ServerDir, "docker-compose.yml"));
            snap.HasLocalDolibarr = snap.ServerDirValid && File.Exists(Path.Combine(ServerDir, @"dolibarr\htdocs\main.inc.php"));
            snap.HasEnvFile = snap.ServerDirValid && File.Exists(Path.Combine(ServerDir, ".env"));

            Dictionary<string, string> env = ReadEnvMap();
            string port;
            if (env.TryGetValue("DOLI_HOST_PORT", out port) && !string.IsNullOrWhiteSpace(port))
            {
                snap.LocalPort = port.Trim();
            }
            snap.LocalUrl = "http://localhost:" + snap.LocalPort;

            string val;
            if (env.TryGetValue("DOLI_ADMIN_LOGIN", out val) && !string.IsNullOrWhiteSpace(val)) snap.AdminLogin = val;
            if (env.TryGetValue("DOLI_COMPANY_NAME", out val) && !string.IsNullOrWhiteSpace(val)) snap.CompanyName = val;
            if (env.TryGetValue("MYSQL_DATABASE", out val) && !string.IsNullOrWhiteSpace(val)) snap.DatabaseName = val;
            if (env.TryGetValue("DOLI_URL_ROOT", out val) && !string.IsNullOrWhiteSpace(val)) snap.ConfiguredUrlRoot = val;
            if (env.TryGetValue("CLOUDFLARE_TUNNEL_TOKEN", out val) && !string.IsNullOrWhiteSpace(val)) snap.HasNamedTunnelToken = true;

            if (string.IsNullOrEmpty(DockerExe))
            {
                DockerExe = FindDockerExe();
            }
            snap.DockerInstalled = !string.IsNullOrEmpty(DockerExe);
            if (!snap.DockerInstalled)
            {
                return snap;
            }

            CommandResult infoRes = RunCapture(DockerExe, "info --format \"{{.ServerVersion}}\"", null, 6000);
            if (infoRes.ExitCode != 0 || string.IsNullOrWhiteSpace(infoRes.StdOut))
            {
                snap.DockerRunning = false;
                return snap;
            }

            snap.DockerRunning = true;
            snap.DockerVersion = infoRes.StdOut.Trim();

            // Inspect all relevant containers in one fast call
            CommandResult psRes = RunCapture(DockerExe, "ps -a --format \"{{.Names}}|{{.State}}|{{.Status}}\"", null, 6000);
            if (psRes.ExitCode == 0)
            {
                string[] lines = psRes.StdOut.Split(new char[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries);
                foreach (string line in lines)
                {
                    string[] parts = line.Split('|');
                    if (parts.Length < 3) continue;
                    string name = parts[0].Trim();
                    string state = parts[1].Trim().ToLowerInvariant();
                    string statusText = parts[2].Trim();

                    if (name == "dolibarr-mariadb")
                    {
                        snap.MariaDbRunning = (state == "running");
                        if (state == "running")
                        {
                            snap.MariaDbState = statusText.IndexOf("healthy", StringComparison.OrdinalIgnoreCase) >= 0
                                ? "Healthy"
                                : (statusText.IndexOf("starting", StringComparison.OrdinalIgnoreCase) >= 0 ? "Starting" : "Running");
                        }
                        else
                        {
                            snap.MariaDbState = Capitalize(state);
                        }
                    }
                    else if (name == "dolibarr-web")
                    {
                        snap.DolibarrRunning = (state == "running");
                        snap.DolibarrState = state == "running" ? "Running" : Capitalize(state);
                    }
                    else if (name == "dolibarr-cloudflared" && state == "running")
                    {
                        snap.TunnelRunning = true;
                        snap.ActiveTunnelMode = TunnelMode.Quick;
                        snap.TunnelState = "Connected";
                    }
                    else if (name == "dolibarr-cloudflared-named" && state == "running")
                    {
                        snap.TunnelRunning = true;
                        snap.ActiveTunnelMode = TunnelMode.Named;
                        snap.TunnelState = "Connected";
                    }
                }
            }

            // Retrieve active Cloudflare public URL
            if (snap.TunnelRunning)
            {
                if (snap.ActiveTunnelMode == TunnelMode.Quick)
                {
                    string url;
                    bool registered;
                    TryGetQuickTunnelInfo(out url, out registered);
                    snap.PublicUrl = url ?? "";
                    snap.TunnelConnected = !string.IsNullOrEmpty(snap.PublicUrl) && registered;
                    snap.TunnelState = snap.TunnelConnected
                        ? "Connected"
                        : (!string.IsNullOrEmpty(snap.PublicUrl) ? "Connecting" : "Starting");
                }
                else
                {
                    snap.PublicUrl = snap.ConfiguredUrlRoot;
                    snap.TunnelConnected = true;
                    snap.TunnelState = "Connected";
                }
            }

            return snap;
        }

        private void TryGetQuickTunnelInfo(out string latestUrl, out bool registered)
        {
            latestUrl = "";
            registered = false;
            if (string.IsNullOrEmpty(DockerExe)) return;

            CommandResult logsRes = RunCapture(DockerExe, "logs --tail 120 dolibarr-cloudflared", null, 5000);
            string combined = (logsRes.StdOut ?? "") + "\n" + (logsRes.StdErr ?? "");

            MatchCollection matches = QuickTunnelUrlRegex.Matches(combined);
            if (matches.Count > 0)
            {
                latestUrl = matches[matches.Count - 1].Value;
            }
            if (combined.IndexOf("Registered tunnel connection", StringComparison.OrdinalIgnoreCase) >= 0)
            {
                registered = true;
            }
        }

        public Task<Tuple<bool, string, ServerSnapshot>> StartServerAsync(
            TunnelMode tunnelMode,
            Action<string> onProgress,
            CancellationToken ct)
        {
            return Task.Run(() =>
            {
                Action<string> report = (msg) =>
                {
                    Log(msg);
                    if (onProgress != null) onProgress(msg);
                };

                try
                {
                    if (string.IsNullOrEmpty(ServerDir) || !File.Exists(Path.Combine(ServerDir, "docker-compose.yml")))
                    {
                        return Tuple.Create(false, "Could not locate server/docker-compose.yml. Place this executable inside the server folder.", GetStatusSync());
                    }

                    string localMain = Path.Combine(ServerDir, @"dolibarr\htdocs\main.inc.php");
                    if (!File.Exists(localMain))
                    {
                        return Tuple.Create(false, "Local Dolibarr source files were not found at server/dolibarr/htdocs/.", GetStatusSync());
                    }

                    if (string.IsNullOrEmpty(DockerExe))
                    {
                        DockerExe = FindDockerExe();
                    }
                    if (string.IsNullOrEmpty(DockerExe))
                    {
                        return Tuple.Create(false, "Docker CLI was not found. Make sure Docker Desktop is installed before running this launcher.", GetStatusSync());
                    }

                    report("Checking Docker Engine status...");
                    CommandResult info = RunCapture(DockerExe, "info --format \"{{.ServerVersion}}\"", null, 8000);
                    if (info.ExitCode != 0 || string.IsNullOrWhiteSpace(info.StdOut))
                    {
                        return Tuple.Create(false, "Docker Desktop is not running yet. Please open Docker Desktop, wait for the engine to start, and try again.", GetStatusSync());
                    }

                    if (!EnsureEnvFile())
                    {
                        return Tuple.Create(false, "Missing server/.env and server/.env.example configuration files.", GetStatusSync());
                    }

                    Dictionary<string, string> env = ReadEnvMap();
                    string port = env.ContainsKey("DOLI_HOST_PORT") && !string.IsNullOrWhiteSpace(env["DOLI_HOST_PORT"])
                        ? env["DOLI_HOST_PORT"].Trim()
                        : "8080";

                    if (tunnelMode == TunnelMode.Named)
                    {
                        string token;
                        if (!env.TryGetValue("CLOUDFLARE_TUNNEL_TOKEN", out token) || string.IsNullOrWhiteSpace(token))
                        {
                            return Tuple.Create(false, "CLOUDFLARE_TUNNEL_TOKEN is empty in server/.env. Switch to Quick Tunnel or add your token in server/.env.", GetStatusSync());
                        }
                        // Ensure quick tunnel container isn't also running
                        RunCapture(DockerExe, "rm -f dolibarr-cloudflared", ServerDir, 10000);
                        report("Starting MariaDB, Dolibarr ERP, and Cloudflare Named Tunnel...");
                        CommandResult up = RunCapture(DockerExe, "compose --profile named up -d", ServerDir, 180000);
                        if (up.ExitCode != 0)
                        {
                            string err = string.IsNullOrWhiteSpace(up.StdErr) ? up.StdOut : up.StdErr;
                            return Tuple.Create(false, "Failed to start Docker containers: " + TrimForDisplay(err, 260), GetStatusSync());
                        }
                    }
                    else
                    {
                        // Ensure named tunnel container isn't also running
                        RunCapture(DockerExe, "rm -f dolibarr-cloudflared-named", ServerDir, 10000);
                        report("Starting MariaDB, Dolibarr ERP, and Cloudflare Quick Tunnel...");
                        CommandResult up = RunCapture(DockerExe, "compose --profile quick up -d", ServerDir, 180000);
                        if (up.ExitCode != 0)
                        {
                            string err = string.IsNullOrWhiteSpace(up.StdErr) ? up.StdOut : up.StdErr;
                            return Tuple.Create(false, "Failed to start Docker containers: " + TrimForDisplay(err, 260), GetStatusSync());
                        }
                    }

                    // Wait for Dolibarr HTTP locally
                    report("Waiting for Dolibarr ERP to respond on http://localhost:" + port + "...");
                    bool httpReady = false;
                    for (int i = 0; i < 45 && !ct.IsCancellationRequested; i++)
                    {
                        if (ProbeLocalHttp("http://127.0.0.1:" + port + "/"))
                        {
                            httpReady = true;
                            break;
                        }
                        Thread.Sleep(2000);
                    }

                    if (httpReady)
                    {
                        Log("Dolibarr HTTP endpoint is live on http://localhost:" + port);
                    }
                    else
                    {
                        Log("Dolibarr is still initializing in the background (first run may take 1-2 minutes).");
                    }

                    // Wait for Cloudflare Tunnel URL
                    if (tunnelMode == TunnelMode.Quick)
                    {
                        report("Connecting to Cloudflare Tunnel & retrieving public HTTPS URL...");
                        string foundUrl = "";
                        bool registered = false;
                        for (int i = 0; i < 25 && !ct.IsCancellationRequested; i++)
                        {
                            TryGetQuickTunnelInfo(out foundUrl, out registered);
                            if (!string.IsNullOrEmpty(foundUrl) && registered)
                            {
                                break;
                            }
                            Thread.Sleep(1000);
                        }
                        if (!string.IsNullOrEmpty(foundUrl))
                        {
                            Log("Cloudflare Tunnel ready: " + foundUrl);
                        }
                        else
                        {
                            Log("Cloudflare Tunnel is still connecting; click Refresh in a few seconds.");
                        }
                    }
                    else
                    {
                        report("Cloudflare Named Tunnel container started.");
                    }

                    ServerSnapshot finalSnap = GetStatusSync();
                    string okMsg = !string.IsNullOrEmpty(finalSnap.PublicUrl)
                        ? "Server is online and connected to Cloudflare!"
                        : "Server started! Cloudflare Tunnel is finishing connection.";
                    return Tuple.Create(true, okMsg, finalSnap);
                }
                catch (Exception ex)
                {
                    Log("Start error: " + ex.Message);
                    return Tuple.Create(false, ex.Message, GetStatusSync());
                }
            }, ct);
        }

        public Task<Tuple<bool, string, ServerSnapshot>> StopServerAsync(Action<string> onProgress)
        {
            return Task.Run(() =>
            {
                Action<string> report = (msg) =>
                {
                    Log(msg);
                    if (onProgress != null) onProgress(msg);
                };

                try
                {
                    if (string.IsNullOrEmpty(DockerExe)) DockerExe = FindDockerExe();
                    if (string.IsNullOrEmpty(DockerExe))
                    {
                        return Tuple.Create(false, "Docker CLI not found.", GetStatusSync());
                    }

                    report("Stopping Dolibarr, MariaDB, and Cloudflare Tunnel (data preserved)...");
                    CommandResult down = RunCapture(DockerExe, "compose --profile quick --profile named down", ServerDir, 60000);
                    if (down.ExitCode != 0)
                    {
                        string err = string.IsNullOrWhiteSpace(down.StdErr) ? down.StdOut : down.StdErr;
                        return Tuple.Create(false, "Error stopping server: " + TrimForDisplay(err, 220), GetStatusSync());
                    }

                    Log("Server stopped cleanly. Database and document volumes are safely preserved.");
                    return Tuple.Create(true, "Server stopped cleanly. All database data is preserved.", GetStatusSync());
                }
                catch (Exception ex)
                {
                    Log("Stop error: " + ex.Message);
                    return Tuple.Create(false, ex.Message, GetStatusSync());
                }
            });
        }

        public Task<CsvBackupResult> ExportDatabaseToCsvAsync(
            string outputPath,
            CsvExportMode mode,
            bool populatedOnly,
            Action<string, double> onProgress,
            CancellationToken ct)
        {
            return Task.Run(() =>
            {
                Stopwatch sw = Stopwatch.StartNew();
                CsvBackupResult res = new CsvBackupResult();
                res.OutputPath = outputPath;
                res.ExportMode = mode;

                Action<string, double> report = (msg, pct) =>
                {
                    if (onProgress != null) onProgress(msg, pct);
                };

                try
                {
                    if (string.IsNullOrEmpty(DockerExe)) DockerExe = FindDockerExe();
                    if (string.IsNullOrEmpty(DockerExe))
                    {
                        res.ErrorMessage = "Docker CLI was not found.";
                        return res;
                    }

                    ServerSnapshot snap = GetStatusSync();
                    if (!snap.DockerRunning)
                    {
                        res.ErrorMessage = "Docker Engine is not running. Please open Docker Desktop first.";
                        return res;
                    }
                    if (!snap.MariaDbRunning)
                    {
                        res.ErrorMessage = "The Dolibarr database container (dolibarr-mariadb) is stopped. Click 'Start Server' first, then export your CSV backup.";
                        return res;
                    }

                    Dictionary<string, string> env = ReadEnvMap();
                    string dbUser, dbPass, dbName;
                    if (!env.TryGetValue("MYSQL_USER", out dbUser) || string.IsNullOrWhiteSpace(dbUser)) dbUser = "dolidbuser";
                    if (!env.TryGetValue("MYSQL_DATABASE", out dbName) || string.IsNullOrWhiteSpace(dbName)) dbName = "dolidb";
                    if (!env.TryGetValue("MYSQL_PASSWORD", out dbPass) || string.IsNullOrWhiteSpace(dbPass))
                    {
                        res.ErrorMessage = "MYSQL_PASSWORD is missing in server/.env.";
                        return res;
                    }

                    Log("Starting Dolibarr MariaDB CSV backup (" + (mode == CsvExportMode.SingleFile ? "Single CSV file" : "Per-table CSV folder") + ")...");
                    report("Fetching Dolibarr database schema...", 5);

                    // Step 1: Fetch all base table names and their columns in one fast query
                    string schemaSql =
                        "SELECT table_name, column_name FROM information_schema.columns " +
                        "WHERE table_schema = DATABASE() " +
                        "AND table_name IN (SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE') " +
                        "ORDER BY table_name, ordinal_position;";

                    CommandResult schemaRes = RunMariaDbQuery(dbUser, dbPass, dbName, schemaSql, 30000);
                    if (schemaRes.ExitCode != 0)
                    {
                        res.ErrorMessage = "Failed to query MariaDB schema: " + TrimForDisplay(schemaRes.StdErr, 240);
                        return res;
                    }

                    List<string> tableNames = new List<string>();
                    Dictionary<string, List<string>> tableColumns = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);

                    string[] schemaLines = schemaRes.StdOut.Split(new char[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries);
                    for (int i = 1; i < schemaLines.Length; i++) // skip header row
                    {
                        string[] cols = schemaLines[i].Split('\t');
                        if (cols.Length < 2) continue;
                        string tbl = cols[0].Trim();
                        string col = cols[1].Trim();
                        if (!SafeTableNameRegex.IsMatch(tbl)) continue;

                        List<string> list;
                        if (!tableColumns.TryGetValue(tbl, out list))
                        {
                            list = new List<string>();
                            tableColumns[tbl] = list;
                            tableNames.Add(tbl);
                        }
                        list.Add(col);
                    }

                    res.TotalTablesScanned = tableNames.Count;
                    if (tableNames.Count == 0)
                    {
                        res.ErrorMessage = "No tables found in Dolibarr database '" + dbName + "'. Wait for Dolibarr initialization to finish first.";
                        return res;
                    }

                    Log("Discovered " + tableNames.Count + " Dolibarr tables. Streaming data...");
                    report("Streaming " + tableNames.Count + " tables from MariaDB...", 15);

                    // Prepare output target
                    if (mode == CsvExportMode.SingleFile)
                    {
                        string parentDir = Path.GetDirectoryName(outputPath);
                        if (!string.IsNullOrEmpty(parentDir)) Directory.CreateDirectory(parentDir);
                    }
                    else
                    {
                        Directory.CreateDirectory(outputPath);
                    }

                    // Build one batched SQL script with cryptographically unique table markers
                    string runToken = Guid.NewGuid().ToString("N");
                    string markerCol = "__b_m_" + runToken;
                    string markerPrefix = "__BIOLUCE_TBL_" + runToken + "__:";

                    StringBuilder sqlBatch = new StringBuilder(tableNames.Count * 96);
                    foreach (string tbl in tableNames)
                    {
                        sqlBatch.Append("SELECT '").Append(markerPrefix).Append(tbl).Append("' AS ").Append(markerCol).Append(";\n");
                        sqlBatch.Append("SELECT * FROM `").Append(tbl).Append("`;\n");
                    }

                    // Launch single mariadb streaming process
                    ProcessStartInfo psi = new ProcessStartInfo();
                    psi.FileName = DockerExe;
                    psi.Arguments = string.Format(
                        "exec -i -e MYSQL_PWD dolibarr-mariadb mariadb -u \"{0}\" \"{1}\" --batch --default-character-set=utf8mb4",
                        dbUser.Replace("\"", ""),
                        dbName.Replace("\"", ""));
                    psi.UseShellExecute = false;
                    psi.RedirectStandardInput = true;
                    psi.RedirectStandardOutput = true;
                    psi.RedirectStandardError = true;
                    psi.CreateNoWindow = true;
                    psi.StandardOutputEncoding = new UTF8Encoding(false);
                    psi.StandardErrorEncoding = new UTF8Encoding(false);
                    psi.EnvironmentVariables["MYSQL_PWD"] = dbPass;

                    UTF8Encoding utf8Bom = new UTF8Encoding(true);
                    List<Tuple<string, long, string>> summaryEntries = new List<Tuple<string, long, string>>();
                    long totalBytes = 0;

                    using (Process proc = Process.Start(psi))
                    {
                        // Write SQL batch asynchronously to avoid stdin/stdout pipe deadlock
                        string sqlPayload = sqlBatch.ToString();
                        Task stdinTask = Task.Run(() =>
                        {
                            try
                            {
                                using (StreamWriter swIn = new StreamWriter(proc.StandardInput.BaseStream, new UTF8Encoding(false)))
                                {
                                    swIn.Write(sqlPayload);
                                    swIn.Flush();
                                }
                            }
                            catch { }
                        });

                        Task<string> stderrTask = Task.Run(() =>
                        {
                            try { return proc.StandardError.ReadToEnd(); }
                            catch { return ""; }
                        });

                        StreamWriter singleWriter = null;
                        StreamWriter currentTableWriter = null;
                        string currentTableFilePath = null;

                        try
                        {
                            if (mode == CsvExportMode.SingleFile)
                            {
                                singleWriter = new StreamWriter(outputPath, false, utf8Bom, 65536);
                                singleWriter.WriteLine(FormatCsvRow(new string[] {
                                    "BIOLUCE DOLIBARR DATABASE BACKUP (CSV)",
                                    "Database", dbName,
                                    "Exported At", DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"),
                                    "Mode", populatedOnly ? "Populated Tables Only" : "All Tables"
                                }));
                                singleWriter.WriteLine();
                            }

                            string activeTable = null;
                            bool activeTableHeaderWritten = false;
                            long activeTableRows = 0;
                            int tablesSeen = 0;
                            bool expectingMarkerValue = false;

                            Action flushActiveTable = () =>
                            {
                                if (string.IsNullOrEmpty(activeTable)) return;

                                // If table had 0 rows and user requested ALL tables, emit schema headers
                                if (!activeTableHeaderWritten && !populatedOnly)
                                {
                                    List<string> schemaCols;
                                    if (tableColumns.TryGetValue(activeTable, out schemaCols) && schemaCols.Count > 0)
                                    {
                                        if (mode == CsvExportMode.SingleFile)
                                        {
                                            singleWriter.WriteLine(FormatCsvRow(new string[] { "=== TABLE: " + activeTable + " ===" }));
                                            singleWriter.WriteLine(FormatCsvRow(schemaCols.ToArray()));
                                            singleWriter.WriteLine();
                                            res.TablesExported++;
                                        }
                                        else
                                        {
                                            string fName = activeTable + ".csv";
                                            string fPath = Path.Combine(outputPath, fName);
                                            using (StreamWriter emptyW = new StreamWriter(fPath, false, utf8Bom))
                                            {
                                                emptyW.WriteLine(FormatCsvRow(schemaCols.ToArray()));
                                            }
                                            totalBytes += new FileInfo(fPath).Length;
                                            summaryEntries.Add(Tuple.Create(activeTable, 0L, fName));
                                            res.TablesExported++;
                                        }
                                    }
                                }
                                else if (activeTableHeaderWritten)
                                {
                                    if (mode == CsvExportMode.SingleFile)
                                    {
                                        singleWriter.WriteLine();
                                    }
                                    else if (currentTableWriter != null)
                                    {
                                        currentTableWriter.Flush();
                                        currentTableWriter.Dispose();
                                        currentTableWriter = null;
                                        if (!string.IsNullOrEmpty(currentTableFilePath) && File.Exists(currentTableFilePath))
                                        {
                                            totalBytes += new FileInfo(currentTableFilePath).Length;
                                        }
                                        summaryEntries.Add(Tuple.Create(activeTable, activeTableRows, activeTable + ".csv"));
                                    }
                                    res.TablesExported++;
                                }

                                activeTable = null;
                                activeTableHeaderWritten = false;
                                activeTableRows = 0;
                                currentTableFilePath = null;
                            };

                            string line;
                            while ((line = proc.StandardOutput.ReadLine()) != null)
                            {
                                if (ct.IsCancellationRequested)
                                {
                                    try { proc.Kill(); } catch { }
                                    res.ErrorMessage = "Backup cancelled by user.";
                                    return res;
                                }

                                if (line == markerCol)
                                {
                                    expectingMarkerValue = true;
                                    continue;
                                }

                                if (expectingMarkerValue && line.StartsWith(markerPrefix, StringComparison.Ordinal))
                                {
                                    expectingMarkerValue = false;
                                    flushActiveTable();

                                    activeTable = line.Substring(markerPrefix.Length).Trim();
                                    tablesSeen++;

                                    if (tablesSeen % 10 == 0 || tablesSeen == tableNames.Count)
                                    {
                                        double pct = 15.0 + (80.0 * tablesSeen / Math.Max(1, tableNames.Count));
                                        report(string.Format("Exporting tables ({0}/{1}): {2}", tablesSeen, tableNames.Count, activeTable), pct);
                                    }
                                    continue;
                                }

                                expectingMarkerValue = false;
                                if (string.IsNullOrEmpty(activeTable)) continue;

                                // Convert MariaDB TSV line into RFC-4180 CSV line
                                string csvLine = ConvertMariaDbTsvLineToCsv(line, !activeTableHeaderWritten);

                                if (!activeTableHeaderWritten)
                                {
                                    if (mode == CsvExportMode.SingleFile)
                                    {
                                        singleWriter.WriteLine(FormatCsvRow(new string[] { "=== TABLE: " + activeTable + " ===" }));
                                        singleWriter.WriteLine(csvLine);
                                    }
                                    else
                                    {
                                        currentTableFilePath = Path.Combine(outputPath, activeTable + ".csv");
                                        currentTableWriter = new StreamWriter(currentTableFilePath, false, utf8Bom, 32768);
                                        currentTableWriter.WriteLine(csvLine);
                                    }
                                    activeTableHeaderWritten = true;
                                }
                                else
                                {
                                    if (mode == CsvExportMode.SingleFile)
                                    {
                                        singleWriter.WriteLine(csvLine);
                                    }
                                    else if (currentTableWriter != null)
                                    {
                                        currentTableWriter.WriteLine(csvLine);
                                    }
                                    activeTableRows++;
                                    res.TotalRowsExported++;
                                }
                            }

                            flushActiveTable();

                            if (mode == CsvExportMode.SingleFile && singleWriter != null)
                            {
                                singleWriter.Flush();
                                singleWriter.Dispose();
                                singleWriter = null;
                                if (File.Exists(outputPath))
                                {
                                    totalBytes = new FileInfo(outputPath).Length;
                                }
                            }
                            else if (mode == CsvExportMode.PerTableFolder)
                            {
                                string summaryPath = Path.Combine(outputPath, "_backup_summary.csv");
                                using (StreamWriter sumW = new StreamWriter(summaryPath, false, utf8Bom))
                                {
                                    sumW.WriteLine(FormatCsvRow(new string[] { "table_name", "row_count", "csv_file", "exported_at" }));
                                    string stamp = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                                    foreach (Tuple<string, long, string> entry in summaryEntries)
                                    {
                                        sumW.WriteLine(FormatCsvRow(new string[] {
                                            entry.Item1,
                                            entry.Item2.ToString(),
                                            entry.Item3,
                                            stamp
                                        }));
                                    }
                                }
                                totalBytes += new FileInfo(summaryPath).Length;
                            }
                        }
                        finally
                        {
                            if (currentTableWriter != null) { currentTableWriter.Dispose(); }
                            if (singleWriter != null) { singleWriter.Dispose(); }
                        }

                        proc.WaitForExit(15000);
                        Task.WaitAll(new Task[] { stdinTask, stderrTask }, 5000);

                        if (proc.ExitCode != 0)
                        {
                            string errOut = stderrTask.IsCompleted ? stderrTask.Result : "";
                            res.ErrorMessage = "MariaDB export exited with code " + proc.ExitCode +
                                (string.IsNullOrWhiteSpace(errOut) ? "" : ": " + TrimForDisplay(errOut, 220));
                            return res;
                        }
                    }

                    sw.Stop();
                    res.TotalBytesWritten = totalBytes;
                    res.Elapsed = sw.Elapsed;
                    res.Success = true;

                    report("CSV backup complete!", 100);
                    Log(string.Format("CSV backup complete: {0} tables, {1:N0} rows ({2}) in {3:0.0}s -> {4}",
                        res.TablesExported, res.TotalRowsExported, FormatBytes(res.TotalBytesWritten), res.Elapsed.TotalSeconds, res.OutputPath));
                    return res;
                }
                catch (Exception ex)
                {
                    sw.Stop();
                    res.Elapsed = sw.Elapsed;
                    res.ErrorMessage = ex.Message;
                    Log("CSV backup failed: " + ex.Message);
                    return res;
                }
            }, ct);
        }

        private CommandResult RunMariaDbQuery(string dbUser, string dbPass, string dbName, string sql, int timeoutMs)
        {
            CommandResult result = new CommandResult();
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = DockerExe;
                psi.Arguments = string.Format(
                    "exec -i -e MYSQL_PWD dolibarr-mariadb mariadb -u \"{0}\" \"{1}\" --batch --default-character-set=utf8mb4",
                    dbUser.Replace("\"", ""),
                    dbName.Replace("\"", ""));
                psi.UseShellExecute = false;
                psi.RedirectStandardInput = true;
                psi.RedirectStandardOutput = true;
                psi.RedirectStandardError = true;
                psi.CreateNoWindow = true;
                psi.StandardOutputEncoding = new UTF8Encoding(false);
                psi.StandardErrorEncoding = new UTF8Encoding(false);
                psi.EnvironmentVariables["MYSQL_PWD"] = dbPass;

                using (Process p = Process.Start(psi))
                {
                    Task inTask = Task.Run(() =>
                    {
                        try
                        {
                            using (StreamWriter sw = new StreamWriter(p.StandardInput.BaseStream, new UTF8Encoding(false)))
                            {
                                sw.Write(sql);
                                sw.Flush();
                            }
                        }
                        catch { }
                    });

                    Task<string> outTask = Task.Run(() => p.StandardOutput.ReadToEnd());
                    Task<string> errTask = Task.Run(() => p.StandardError.ReadToEnd());

                    if (!p.WaitForExit(timeoutMs))
                    {
                        try { p.Kill(); } catch { }
                        result.ExitCode = -1;
                        result.StdErr = "Database query timed out.";
                        return result;
                    }

                    Task.WaitAll(new Task[] { inTask, outTask, errTask }, 5000);
                    result.ExitCode = p.ExitCode;
                    result.StdOut = outTask.IsCompleted ? outTask.Result : "";
                    result.StdErr = errTask.IsCompleted ? errTask.Result : "";
                }
            }
            catch (Exception ex)
            {
                result.ExitCode = -1;
                result.StdErr = ex.Message;
            }
            return result;
        }

        /// <summary>
        /// Losslessly converts a MariaDB --batch TSV row (with \t, \n, \r, \\, \0, NULL)
        /// into a strict RFC-4180 CSV row.
        /// </summary>
        private static string ConvertMariaDbTsvLineToCsv(string tsvLine, bool isHeaderRow)
        {
            string[] rawFields = tsvLine.Split('\t');
            StringBuilder row = new StringBuilder(tsvLine.Length + rawFields.Length * 4);

            for (int i = 0; i < rawFields.Length; i++)
            {
                if (i > 0) row.Append(',');
                string val = rawFields[i];
                if (!isHeaderRow && val == "NULL")
                {
                    val = "";
                }
                else if (val.IndexOf('\\') >= 0)
                {
                    val = UnescapeMariaDbField(val);
                }
                AppendCsvCell(row, val);
            }
            return row.ToString();
        }

        private static string UnescapeMariaDbField(string raw)
        {
            StringBuilder sb = new StringBuilder(raw.Length);
            for (int i = 0; i < raw.Length; i++)
            {
                char c = raw[i];
                if (c == '\\' && i + 1 < raw.Length)
                {
                    char next = raw[++i];
                    switch (next)
                    {
                        case 'n': sb.Append('\n'); break;
                        case 'r': sb.Append('\r'); break;
                        case 't': sb.Append('\t'); break;
                        case '\\': sb.Append('\\'); break;
                        case '0': /* strip embedded NUL for clean CSV */ break;
                        default:
                            sb.Append('\\');
                            sb.Append(next);
                            break;
                    }
                }
                else
                {
                    sb.Append(c);
                }
            }
            return sb.ToString();
        }

        private static string FormatCsvRow(string[] fields)
        {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < fields.Length; i++)
            {
                if (i > 0) sb.Append(',');
                AppendCsvCell(sb, fields[i] ?? "");
            }
            return sb.ToString();
        }

        private static void AppendCsvCell(StringBuilder sb, string value)
        {
            bool needsQuotes = false;
            for (int i = 0; i < value.Length; i++)
            {
                char c = value[i];
                if (c == ',' || c == '"' || c == '\r' || c == '\n')
                {
                    needsQuotes = true;
                    break;
                }
            }

            if (!needsQuotes)
            {
                sb.Append(value);
                return;
            }

            sb.Append('"');
            for (int i = 0; i < value.Length; i++)
            {
                char c = value[i];
                if (c == '"') sb.Append("\"\"");
                else sb.Append(c);
            }
            sb.Append('"');
        }

        private static bool ProbeLocalHttp(string url)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                req.Method = "GET";
                req.Timeout = 3000;
                req.ReadWriteTimeout = 3000;
                req.AllowAutoRedirect = false;

                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    int code = (int)resp.StatusCode;
                    return code >= 200 && code < 400;
                }
            }
            catch (WebException wex)
            {
                HttpWebResponse resp = wex.Response as HttpWebResponse;
                if (resp != null)
                {
                    int code = (int)resp.StatusCode;
                    return code >= 200 && code < 400;
                }
                return false;
            }
            catch
            {
                return false;
            }
        }

        private static CommandResult RunCapture(string fileName, string arguments, string workingDir, int timeoutMs)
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
                psi.StandardOutputEncoding = new UTF8Encoding(false);
                psi.StandardErrorEncoding = new UTF8Encoding(false);
                if (!string.IsNullOrEmpty(workingDir)) psi.WorkingDirectory = workingDir;

                using (Process p = Process.Start(psi))
                {
                    Task<string> outTask = Task.Run(() => p.StandardOutput.ReadToEnd());
                    Task<string> errTask = Task.Run(() => p.StandardError.ReadToEnd());

                    if (!p.WaitForExit(timeoutMs))
                    {
                        try { p.Kill(); } catch { }
                        result.ExitCode = -1;
                        result.StdErr = "Command timed out.";
                        return result;
                    }

                    Task.WaitAll(new Task[] { outTask, errTask }, 3000);
                    result.ExitCode = p.ExitCode;
                    result.StdOut = outTask.IsCompleted ? outTask.Result : "";
                    result.StdErr = errTask.IsCompleted ? errTask.Result : "";
                }
            }
            catch (Exception ex)
            {
                result.ExitCode = -1;
                result.StdErr = ex.Message;
            }
            return result;
        }

        public static string FormatBytes(long bytes)
        {
            if (bytes < 1024) return bytes + " B";
            if (bytes < 1024 * 1024) return (bytes / 1024.0).ToString("0.0") + " KB";
            return (bytes / (1024.0 * 1024.0)).ToString("0.00") + " MB";
        }

        private static string Capitalize(string s)
        {
            if (string.IsNullOrEmpty(s)) return "Stopped";
            return char.ToUpperInvariant(s[0]) + s.Substring(1);
        }

        private static string TrimForDisplay(string text, int maxLen)
        {
            if (string.IsNullOrEmpty(text)) return "";
            string clean = text.Replace("\r", " ").Replace("\n", " ").Trim();
            while (clean.Contains("  ")) clean = clean.Replace("  ", " ");
            if (clean.Length <= maxLen) return clean;
            return clean.Substring(0, maxLen) + "...";
        }
    }
}
