using System;
using System.Drawing;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("ElectroLab")]
[assembly: AssemblyProduct("ElectroLab")]
[assembly: AssemblyDescription("ElectroLab · 电路实验室")]
[assembly: AssemblyCompany("ElectroLab")]

namespace ElectroLab {
    static class Program {
        [STAThread]
        static void Main() {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            var profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                                       "ElectroLab", "WebView2");
            using (var running = new System.Threading.Mutex(false, @"Local\ElectroLab.20E6AD54"))
            using (var window = new LabWindow()) {
                window.Shown += async delegate {
                    try {
                        await window.StartAsync(profile);
                    } catch (WebView2RuntimeNotFoundException) {
                        var answer = MessageBox.Show(window,
                            "此电脑缺少 Microsoft Edge WebView2 运行时。要打开微软官方下载页吗？\n\n" +
                            "Microsoft Edge WebView2 Runtime is required. Open Microsoft's download page?",
                            "ElectroLab", MessageBoxButtons.YesNo, MessageBoxIcon.Information);
                        if (answer == DialogResult.Yes)
                            Process.Start("https://developer.microsoft.com/microsoft-edge/webview2/");
                        window.Close();
                    } catch (Exception e) {
                        if (window.IsDisposed) return;
                        MessageBox.Show(window, "无法启动电路实验室。请检查安装文件和 WebView2 运行时。\n\n" +
                            e.Message, "ElectroLab", MessageBoxButtons.OK, MessageBoxIcon.Error);
                        window.Close();
                    }
                };
                Application.Run(window);
            }
        }
    }

    public class LabWindow : Form {
        const string Host = "electrolab.invalid";
        const string Home = "https://" + Host + "/index.html";
        readonly WebView2 view = new WebView2();
        public CoreWebView2 Browser { get { return view.CoreWebView2; } }

        public LabWindow() {
            Text = "ElectroLab · 电路实验室";
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            StartPosition = FormStartPosition.CenterScreen;
            MinimumSize = new Size(650, 520);
            Size = new Size(1360, 900);
            WindowState = FormWindowState.Maximized;
            BackColor = Color.FromArgb(14, 19, 27);
            view.Dock = DockStyle.Fill;
            view.AllowExternalDrop = false;
            Controls.Add(view);
        }

        public async Task StartAsync(string profile) {
            string folder = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "web");
            if (!File.Exists(Path.Combine(folder, "index.html")))
                throw new FileNotFoundException("Missing web/index.html");
            var env = await CoreWebView2Environment.CreateAsync(null, profile);
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(env);
            if (IsDisposed) return;
            var core = Browser;
            // Keep a stable localStorage origin across application upgrades and folder moves.
            core.SetVirtualHostNameToFolderMapping(Host, folder, CoreWebView2HostResourceAccessKind.Deny);
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.IsWebMessageEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.IsGeneralAutofillEnabled = false;
            core.Settings.IsPasswordAutosaveEnabled = false;
            core.NavigationStarting += (sender, e) => {
                if (e.Uri != Home && !e.Uri.StartsWith(Home + "#", StringComparison.Ordinal))
                    e.Cancel = true;
            };
            core.NewWindowRequested += (sender, e) => {
                e.Handled = true;
                const string feedback = "https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose";
                if (e.IsUserInitiated && e.Uri == feedback)
                    Process.Start(feedback);
            };
            core.DocumentTitleChanged += delegate {
                if (core.DocumentTitle.StartsWith("ElectroLab")) Text = core.DocumentTitle;
            };
            core.DownloadStarting += SaveExport;
            core.Navigate(Home);
        }

        protected virtual string ChoosePath(string name, string ext) {
            using (var picker = new SaveFileDialog()) {
                picker.FileName = name;
                picker.DefaultExt = ext.Substring(1);
                picker.Filter = ext.Substring(1).ToUpperInvariant() + " (*" + ext + ")|*" + ext;
                picker.RestoreDirectory = true;
                if (picker.ShowDialog(this) == DialogResult.OK) return picker.FileName;
                return null;
            }
        }

        void SaveExport(object sender, CoreWebView2DownloadStartingEventArgs e) {
            // Only allow the file types generated by the lab.
            string name = Path.GetFileName(e.ResultFilePath);
            string ext = Path.GetExtension(name).ToLowerInvariant();
            if (!e.DownloadOperation.Uri.StartsWith("blob:https://" + Host + "/", StringComparison.Ordinal)
                || (ext != ".json" && ext != ".csv" && ext != ".html" && ext != ".png")) {
                e.Cancel = true;
                return;
            }
            var deferred = e.GetDeferral();
            e.Handled = true;
            // WebView2 callbacks must return before a modal Win32 dialog can be opened.
            BeginInvoke((Action)delegate {
                try {
                    string target = ChoosePath(name, ext);
                    if (target != null && String.Equals(Path.GetExtension(target), ext, StringComparison.OrdinalIgnoreCase))
                        e.ResultFilePath = target;
                    else e.Cancel = true;
                } finally {
                    deferred.Complete();
                }
            });
        }
    }
}
