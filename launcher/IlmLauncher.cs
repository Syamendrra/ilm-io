using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;

namespace IlmIoLauncher
{
    static class Program
    {
        [STAThread]
        static int Main(string[] args)
        {
            if (args != null)
            {
                for (int i = 0; i < args.Length; i++)
                {
                    if (string.Equals(args[i], "--smoke-test", StringComparison.OrdinalIgnoreCase))
                    {
                        return SmokeTestRunner.Run();
                    }
                }
            }

            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new LauncherForm());
            return 0;
        }
    }

    static class ServerHelper
    {
        public static string FindProjectRoot()
        {
            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            if (File.Exists(Path.Combine(baseDir, "package.json")))
            {
                return baseDir.TrimEnd('\\', '/');
            }
            DirectoryInfo parent = Directory.GetParent(baseDir.TrimEnd('\\', '/'));
            if (parent != null && File.Exists(Path.Combine(parent.FullName, "package.json")))
            {
                return parent.FullName;
            }
            return baseDir.TrimEnd('\\', '/');
        }

        public static string CheckHealthJson(int port, int timeoutMs)
        {
            try
            {
                string url = string.Format("http://127.0.0.1:{0}/api/health", port);
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                req.Timeout = timeoutMs;
                req.ReadWriteTimeout = timeoutMs;
                req.Method = "GET";
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    if (resp.StatusCode != HttpStatusCode.OK) return null;
                    using (StreamReader sr = new StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                    {
                        return sr.ReadToEnd();
                    }
                }
            }
            catch
            {
                return null;
            }
        }

        public static string ExtractJsonString(string json, string key)
        {
            if (string.IsNullOrEmpty(json)) return "";
            Match m = Regex.Match(json, "\"" + Regex.Escape(key) + "\"\\s*:\\s*\"([^\"]+)\"");
            return m.Success ? m.Groups[1].Value : "";
        }

        public static bool IsPortFree(int port)
        {
            TcpListener listener = null;
            try
            {
                listener = new TcpListener(IPAddress.Loopback, port);
                listener.Start();
                return true;
            }
            catch
            {
                return false;
            }
            finally
            {
                if (listener != null)
                {
                    try { listener.Stop(); } catch { }
                }
            }
        }

        public static int FindFreePort(int startPort, int endPort)
        {
            for (int p = startPort; p <= endPort; p++)
            {
                if (IsPortFree(p)) return p;
            }
            return startPort;
        }

        public static Process StartServerProcess(
            string projectRoot,
            int port,
            DataReceivedEventHandler onOutput)
        {
            ProcessStartInfo psi = new ProcessStartInfo();
            psi.FileName = "cmd.exe";
            psi.Arguments = string.Format("/c npm run start -- -p {0}", port);
            psi.WorkingDirectory = projectRoot;
            psi.UseShellExecute = false;
            psi.CreateNoWindow = true;
            psi.RedirectStandardOutput = true;
            psi.RedirectStandardError = true;
            psi.StandardOutputEncoding = Encoding.UTF8;
            psi.StandardErrorEncoding = Encoding.UTF8;

            Process proc = new Process();
            proc.StartInfo = psi;
            proc.EnableRaisingEvents = true;
            if (onOutput != null)
            {
                proc.OutputDataReceived += onOutput;
                proc.ErrorDataReceived += onOutput;
            }
            proc.Start();
            if (onOutput != null)
            {
                proc.BeginOutputReadLine();
                proc.BeginErrorReadLine();
            }
            return proc;
        }

        public static int RunNpmBuild(string projectRoot, DataReceivedEventHandler onOutput)
        {
            ProcessStartInfo psi = new ProcessStartInfo();
            psi.FileName = "cmd.exe";
            psi.Arguments = "/c npm run build";
            psi.WorkingDirectory = projectRoot;
            psi.UseShellExecute = false;
            psi.CreateNoWindow = true;
            psi.RedirectStandardOutput = true;
            psi.RedirectStandardError = true;
            psi.StandardOutputEncoding = Encoding.UTF8;
            psi.StandardErrorEncoding = Encoding.UTF8;

            using (Process proc = new Process())
            {
                proc.StartInfo = psi;
                if (onOutput != null)
                {
                    proc.OutputDataReceived += onOutput;
                    proc.ErrorDataReceived += onOutput;
                }
                proc.Start();
                if (onOutput != null)
                {
                    proc.BeginOutputReadLine();
                    proc.BeginErrorReadLine();
                }
                proc.WaitForExit();
                return proc.ExitCode;
            }
        }

        public static void KillProcessTree(Process proc)
        {
            if (proc == null) return;
            try
            {
                if (!proc.HasExited)
                {
                    ProcessStartInfo ki = new ProcessStartInfo();
                    ki.FileName = "taskkill";
                    ki.Arguments = string.Format("/PID {0} /T /F", proc.Id);
                    ki.UseShellExecute = false;
                    ki.CreateNoWindow = true;
                    using (Process killer = Process.Start(ki))
                    {
                        if (killer != null) killer.WaitForExit(5000);
                    }
                }
            }
            catch { }
            try { proc.Dispose(); } catch { }
        }
    }

    static class SmokeTestRunner
    {
        public static int Run()
        {
            string root = ServerHelper.FindProjectRoot();
            string dataDir = Path.Combine(root, "data");
            if (!Directory.Exists(dataDir)) Directory.CreateDirectory(dataDir);
            string reportPath = Path.Combine(dataDir, "launcher-smoke.txt");

            int port = ServerHelper.FindFreePort(3088, 3098);
            Process proc = null;
            StringBuilder logs = new StringBuilder();
            try
            {
                if (!File.Exists(Path.Combine(root, ".next", "BUILD_ID")))
                {
                    int bCode = ServerHelper.RunNpmBuild(root, null);
                    if (bCode != 0)
                    {
                        File.WriteAllText(reportPath, "FAIL: npm run build exited with " + bCode);
                        return 1;
                    }
                }

                proc = ServerHelper.StartServerProcess(root, port, delegate(object s, DataReceivedEventArgs e)
                {
                    if (!string.IsNullOrEmpty(e.Data))
                    {
                        lock (logs) { logs.AppendLine(e.Data); }
                    }
                });

                string healthJson = null;
                for (int i = 0; i < 90; i++)
                {
                    Thread.Sleep(400);
                    healthJson = ServerHelper.CheckHealthJson(port, 1500);
                    if (!string.IsNullOrEmpty(healthJson) && healthJson.Contains("ilm.io v2"))
                    {
                        break;
                    }
                }

                if (string.IsNullOrEmpty(healthJson))
                {
                    File.WriteAllText(reportPath, "FAIL: health endpoint did not respond on port " + port + "\n" + logs.ToString());
                    return 1;
                }

                string model = ServerHelper.ExtractJsonString(healthJson, "model");
                string mode = ServerHelper.ExtractJsonString(healthJson, "mode");
                string summary = string.Format(
                    "PASS\nPort: {0}\nRoot: {1}\nModel: {2}\nMode: {3}\nHealth: {4}\n",
                    port, root, model, mode, healthJson);
                File.WriteAllText(reportPath, summary, Encoding.UTF8);
                return 0;
            }
            catch (Exception ex)
            {
                File.WriteAllText(reportPath, "FAIL: " + ex.ToString(), Encoding.UTF8);
                return 1;
            }
            finally
            {
                ServerHelper.KillProcessTree(proc);
            }
        }
    }

    public class LauncherForm : Form
    {
        private readonly string _projectRoot;
        private int _port = 3000;
        private Process _serverProc = null;
        private bool _reusedServer = false;
        private bool _logsVisible = false;
        private bool _isClosing = false;

        private PictureBox _logoBox;
        private Label _titleLabel;
        private Label _subtitleLabel;
        private Panel _statusCard;
        private Panel _statusDot;
        private Label _statusLabel;
        private Label _detailLabel;
        private ProgressBar _progressBar;
        private Button _btnHome;
        private Button _btnEducator;
        private Button _btnStudent;
        private Button _btnLogs;
        private Button _btnStop;
        private TextBox _logBox;

        // ilm.io warm parchment palette
        private readonly Color _cream = Color.FromArgb(247, 243, 236);
        private readonly Color _parch = Color.FromArgb(251, 248, 243);
        private readonly Color _sand = Color.FromArgb(237, 229, 216);
        private readonly Color _sandMid = Color.FromArgb(212, 197, 181);
        private readonly Color _barkDeep = Color.FromArgb(61, 43, 31);
        private readonly Color _barkSoft = Color.FromArgb(139, 111, 95);
        private readonly Color _sage = Color.FromArgb(126, 154, 125);
        private readonly Color _sageHi = Color.FromArgb(77, 108, 75);
        private readonly Color _terra = Color.FromArgb(194, 125, 110);
        private readonly Color _honey = Color.FromArgb(212, 168, 83);

        public LauncherForm()
        {
            _projectRoot = ServerHelper.FindProjectRoot();
            BuildUi();
            LoadEmbeddedBrandAssets();
            this.Shown += delegate { StartBackgroundBoot(); };
            this.FormClosing += OnLauncherClosing;
        }

        private void BuildUi()
        {
            this.Text = "ilm.io v2 — Launcher";
            this.ClientSize = new Size(500, 325);
            this.FormBorderStyle = FormBorderStyle.FixedSingle;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.BackColor = _cream;
            this.ForeColor = _barkDeep;
            this.Font = new Font("Segoe UI", 9.5f, FontStyle.Regular);

            // Header Logo
            _logoBox = new PictureBox();
            _logoBox.Location = new Point(24, 22);
            _logoBox.Size = new Size(64, 64);
            _logoBox.SizeMode = PictureBoxSizeMode.Zoom;
            _logoBox.BackColor = _parch;
            _logoBox.BorderStyle = BorderStyle.FixedSingle;
            this.Controls.Add(_logoBox);

            _titleLabel = new Label();
            _titleLabel.Text = "ilm.io v2";
            _titleLabel.Font = new Font("Georgia", 20f, FontStyle.Bold);
            _titleLabel.ForeColor = _barkDeep;
            _titleLabel.Location = new Point(102, 24);
            _titleLabel.AutoSize = true;
            this.Controls.Add(_titleLabel);

            _subtitleLabel = new Label();
            _subtitleLabel.Text = "Inclusive Agentic AI Learning Platform  •  Gemini RAG";
            _subtitleLabel.Font = new Font("Segoe UI", 9f, FontStyle.Regular);
            _subtitleLabel.ForeColor = _barkSoft;
            _subtitleLabel.Location = new Point(104, 60);
            _subtitleLabel.AutoSize = true;
            this.Controls.Add(_subtitleLabel);

            // Status Card
            _statusCard = new Panel();
            _statusCard.Location = new Point(24, 106);
            _statusCard.Size = new Size(452, 82);
            _statusCard.BackColor = _parch;
            _statusCard.BorderStyle = BorderStyle.FixedSingle;
            this.Controls.Add(_statusCard);

            _statusDot = new Panel();
            _statusDot.Location = new Point(16, 19);
            _statusDot.Size = new Size(12, 12);
            _statusDot.BackColor = _honey;
            _statusDot.Paint += delegate(object s, PaintEventArgs e)
            {
                GraphicsPath gp = new GraphicsPath();
                gp.AddEllipse(0, 0, _statusDot.Width - 1, _statusDot.Height - 1);
                _statusDot.Region = new Region(gp);
            };
            _statusCard.Controls.Add(_statusDot);

            _statusLabel = new Label();
            _statusLabel.Text = "Starting local server...";
            _statusLabel.Font = new Font("Segoe UI", 10.5f, FontStyle.Bold);
            _statusLabel.ForeColor = _barkDeep;
            _statusLabel.Location = new Point(36, 14);
            _statusLabel.Size = new Size(400, 22);
            _statusCard.Controls.Add(_statusLabel);

            _detailLabel = new Label();
            _detailLabel.Text = _projectRoot;
            _detailLabel.Font = new Font("Segoe UI", 8.5f, FontStyle.Regular);
            _detailLabel.ForeColor = _barkSoft;
            _detailLabel.Location = new Point(36, 38);
            _detailLabel.Size = new Size(400, 18);
            _statusCard.Controls.Add(_detailLabel);

            _progressBar = new ProgressBar();
            _progressBar.Location = new Point(16, 61);
            _progressBar.Size = new Size(418, 10);
            _progressBar.Style = ProgressBarStyle.Marquee;
            _progressBar.MarqueeAnimationSpeed = 28;
            _statusCard.Controls.Add(_progressBar);

            // Launch buttons row
            _btnHome = MakeButton("Open Home", 24, 206, 142, 40, _barkDeep, Color.White);
            _btnHome.Enabled = false;
            _btnHome.Click += delegate { OpenUrl(""); };
            this.Controls.Add(_btnHome);

            _btnEducator = MakeButton("Educator Studio", 179, 206, 142, 40, _terra, Color.White);
            _btnEducator.Enabled = false;
            _btnEducator.Click += delegate { OpenUrl("/educator"); };
            this.Controls.Add(_btnEducator);

            _btnStudent = MakeButton("Student Studio", 334, 206, 142, 40, _sage, Color.White);
            _btnStudent.Enabled = false;
            _btnStudent.Click += delegate { OpenUrl("/student"); };
            this.Controls.Add(_btnStudent);

            // Bottom utility row
            _btnLogs = MakeButton("Show Logs", 24, 260, 120, 38, _sand, _barkDeep);
            _btnLogs.FlatAppearance.BorderSize = 1;
            _btnLogs.FlatAppearance.BorderColor = _sandMid;
            _btnLogs.Click += ToggleLogs;
            this.Controls.Add(_btnLogs);

            _btnStop = MakeButton("Stop Server & Exit", 286, 260, 190, 38, Color.FromArgb(245, 221, 217), Color.FromArgb(139, 77, 64));
            _btnStop.FlatAppearance.BorderSize = 1;
            _btnStop.FlatAppearance.BorderColor = _terra;
            _btnStop.Click += delegate { this.Close(); };
            this.Controls.Add(_btnStop);

            // Collapsible log box
            _logBox = new TextBox();
            _logBox.Location = new Point(24, 314);
            _logBox.Size = new Size(452, 175);
            _logBox.Multiline = true;
            _logBox.ReadOnly = true;
            _logBox.ScrollBars = ScrollBars.Vertical;
            _logBox.BackColor = Color.FromArgb(38, 32, 26);
            _logBox.ForeColor = Color.FromArgb(237, 229, 216);
            _logBox.Font = new Font("Consolas", 8.2f, FontStyle.Regular);
            _logBox.Visible = false;
            this.Controls.Add(_logBox);
        }

        private Button MakeButton(string text, int x, int y, int w, int h, Color bg, Color fg)
        {
            Button btn = new Button();
            btn.Text = text;
            btn.Location = new Point(x, y);
            btn.Size = new Size(w, h);
            btn.BackColor = bg;
            btn.ForeColor = fg;
            btn.FlatStyle = FlatStyle.Flat;
            btn.FlatAppearance.BorderSize = 0;
            btn.Font = new Font("Segoe UI", 9.2f, FontStyle.Bold);
            btn.Cursor = Cursors.Hand;
            return btn;
        }

        private void LoadEmbeddedBrandAssets()
        {
            try
            {
                Icon assoc = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
                if (assoc != null) this.Icon = assoc;
            }
            catch { }

            try
            {
                Assembly asm = Assembly.GetExecutingAssembly();
                using (Stream s = asm.GetManifestResourceStream("ilmio.logo.png"))
                {
                    if (s != null)
                    {
                        _logoBox.Image = Image.FromStream(s);
                        return;
                    }
                }
            }
            catch { }

            string diskLogo = Path.Combine(_projectRoot, "public", "ilmio-logo-mark.png");
            if (File.Exists(diskLogo))
            {
                try { _logoBox.Image = Image.FromFile(diskLogo); } catch { }
            }
        }

        private void AppendLog(string line)
        {
            if (_isClosing || string.IsNullOrEmpty(line)) return;
            try
            {
                if (this.InvokeRequired)
                {
                    this.BeginInvoke(new Action<string>(AppendLog), line);
                    return;
                }
                if (_logBox.TextLength > 24000)
                {
                    _logBox.Clear();
                }
                _logBox.AppendText(line + Environment.NewLine);
            }
            catch { }
        }

        private void SetStatus(string title, string detail, Color dotColor, bool showProgress, bool enableButtons)
        {
            if (_isClosing) return;
            try
            {
                if (this.InvokeRequired)
                {
                    this.BeginInvoke(new Action(delegate
                    {
                        SetStatus(title, detail, dotColor, showProgress, enableButtons);
                    }));
                    return;
                }
                _statusLabel.Text = title;
                _detailLabel.Text = detail;
                _statusDot.BackColor = dotColor;
                _progressBar.Visible = showProgress;
                _btnHome.Enabled = enableButtons;
                _btnEducator.Enabled = enableButtons;
                _btnStudent.Enabled = enableButtons;
            }
            catch { }
        }

        private void ToggleLogs(object sender, EventArgs e)
        {
            _logsVisible = !_logsVisible;
            _logBox.Visible = _logsVisible;
            _btnLogs.Text = _logsVisible ? "Hide Logs" : "Show Logs";
            this.ClientSize = _logsVisible ? new Size(500, 508) : new Size(500, 325);
        }

        private void OpenUrl(string path)
        {
            try
            {
                string url = string.Format("http://localhost:{0}{1}", _port, path);
                ProcessStartInfo psi = new ProcessStartInfo(url);
                psi.UseShellExecute = true;
                Process.Start(psi);
            }
            catch (Exception ex)
            {
                MessageBox.Show("Could not open browser: " + ex.Message, "ilm.io Launcher",
                    MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }

        private void StartBackgroundBoot()
        {
            Thread t = new Thread(BootWorker);
            t.IsBackground = true;
            t.Start();
        }

        private void BootWorker()
        {
            if (!File.Exists(Path.Combine(_projectRoot, "package.json")))
            {
                SetStatus(
                    "Project folder not found",
                    "Keep ilm-io.exe inside the ilm.io project directory.",
                    _terra,
                    false,
                    false);
                return;
            }

            // 1. Reuse already running server on port 3000 if healthy
            string existing = ServerHelper.CheckHealthJson(3000, 900);
            if (!string.IsNullOrEmpty(existing) && existing.Contains("ilm.io v2"))
            {
                _port = 3000;
                _reusedServer = true;
                string model = ServerHelper.ExtractJsonString(existing, "model");
                AppendLog("[launcher] Reusing running ilm.io v2 server on http://localhost:3000");
                SetStatus(
                    "Running on http://localhost:3000",
                    string.Format("Attached to active server  •  Gemini: {0}", string.IsNullOrEmpty(model) ? "ready" : model),
                    _sageHi,
                    false,
                    true);
                this.BeginInvoke(new Action(delegate { OpenUrl(""); }));
                return;
            }

            // 2. First-time production build if .next/BUILD_ID is missing
            if (!File.Exists(Path.Combine(_projectRoot, ".next", "BUILD_ID")))
            {
                SetStatus("First-time build in progress...", "Preparing optimized Next.js bundle", _honey, true, false);
                AppendLog("[launcher] .next/BUILD_ID missing — running npm run build...");
                int exitCode = ServerHelper.RunNpmBuild(_projectRoot, delegate(object s, DataReceivedEventArgs e)
                {
                    if (!string.IsNullOrEmpty(e.Data)) AppendLog(e.Data);
                });
                if (exitCode != 0)
                {
                    SetStatus("Build failed (exit " + exitCode + ")", "Click 'Show Logs' for details.", _terra, false, false);
                    return;
                }
            }

            // 3. Pick free port and launch Next.js server
            _port = ServerHelper.FindFreePort(3000, 3010);
            SetStatus(
                string.Format("Starting server on port {0}...", _port),
                "Loading Hybrid RAG (4 sources) & Gemini API",
                _honey,
                true,
                false);
            AppendLog(string.Format("[launcher] Launching Next.js server on http://localhost:{0}", _port));

            try
            {
                _serverProc = ServerHelper.StartServerProcess(_projectRoot, _port, delegate(object s, DataReceivedEventArgs e)
                {
                    if (!string.IsNullOrEmpty(e.Data)) AppendLog(e.Data);
                });
            }
            catch (Exception ex)
            {
                AppendLog("[launcher ERROR] " + ex.Message);
                SetStatus("Failed to start server", ex.Message, _terra, false, false);
                return;
            }

            // 4. Wait for /api/health
            string healthJson = null;
            for (int i = 0; i < 110; i++)
            {
                if (_isClosing) return;
                if (_serverProc != null && _serverProc.HasExited)
                {
                    SetStatus("Server exited unexpectedly", "Click 'Show Logs' to inspect error output.", _terra, false, false);
                    return;
                }
                Thread.Sleep(400);
                healthJson = ServerHelper.CheckHealthJson(_port, 1200);
                if (!string.IsNullOrEmpty(healthJson) && healthJson.Contains("ilm.io v2"))
                {
                    break;
                }
            }

            if (string.IsNullOrEmpty(healthJson))
            {
                SetStatus("Startup timed out", "Click 'Show Logs' to check server output.", _terra, false, false);
                return;
            }

            string activeModel = ServerHelper.ExtractJsonString(healthJson, "model");
            string mode = ServerHelper.ExtractJsonString(healthJson, "mode");
            SetStatus(
                string.Format("Running on http://localhost:{0}", _port),
                string.Format("Gemini Ready ({0} · {1})", string.IsNullOrEmpty(activeModel) ? "configured" : activeModel, mode),
                _sageHi,
                false,
                true);

            this.BeginInvoke(new Action(delegate { OpenUrl(""); }));
        }

        private void OnLauncherClosing(object sender, FormClosingEventArgs e)
        {
            _isClosing = true;
            if (!_reusedServer && _serverProc != null)
            {
                ServerHelper.KillProcessTree(_serverProc);
                _serverProc = null;
            }
        }
    }
}
