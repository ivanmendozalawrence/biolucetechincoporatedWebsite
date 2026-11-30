using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Effects;
using System.Windows.Shapes;
using System.Windows.Threading;
using Microsoft.Win32;
using WinForms = System.Windows.Forms;

[assembly: AssemblyTitle("Bioluce Server Control")]
[assembly: AssemblyDescription("Modern launcher and CSV database backup utility for the Bioluce Dolibarr ERP/CRM server and Cloudflare Tunnel.")]
[assembly: AssemblyCompany("Bioluce Tech Incorporated")]
[assembly: AssemblyProduct("Bioluce Server Control")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace BioluceServerLauncher
{
    internal static class Program
    {
        [STAThread]
        static int Main(string[] args)
        {
            // Optional headless CLI mode for automated CSV backup testing:
            // BioluceServer.exe --export-csv "C:\path\to\backup.csv" [--all-tables]
            if (args != null && args.Length >= 2 &&
                (args[0].Equals("--export-csv", StringComparison.OrdinalIgnoreCase) ||
                 args[0].Equals("--export-csv-folder", StringComparison.OrdinalIgnoreCase)))
            {
                bool folderMode = args[0].Equals("--export-csv-folder", StringComparison.OrdinalIgnoreCase);
                bool populatedOnly = true;
                for (int i = 2; i < args.Length; i++)
                {
                    if (args[i].Equals("--all-tables", StringComparison.OrdinalIgnoreCase)) populatedOnly = false;
                }
                ServerController ctrl = new ServerController();
                CsvBackupResult res = ctrl.ExportDatabaseToCsvAsync(
                    args[1],
                    folderMode ? CsvExportMode.PerTableFolder : CsvExportMode.SingleFile,
                    populatedOnly,
                    null,
                    CancellationToken.None).GetAwaiter().GetResult();
                return res.Success ? 0 : 1;
            }

            Application app = new Application();
            MainWindow window = new MainWindow();
            app.Run(window);
            return 0;
        }
    }

    internal static class Theme
    {
        // Bioluce Material Design 3 Palette (matching server/custom/bioluceui/css/bioluceui.css)
        public static readonly SolidColorBrush CanvasBg = Brush("#F6F8FC");
        public static readonly SolidColorBrush CardBg = Brush("#FFFFFF");
        public static readonly SolidColorBrush SurfaceSubtle = Brush("#F8FAFC");
        public static readonly SolidColorBrush SurfaceTonal = Brush("#EDF2FA");
        public static readonly SolidColorBrush SurfaceTonalHover = Brush("#DCE7F8");
        public static readonly SolidColorBrush SurfaceTonalPressed = Brush("#C8DCF7");

        public static readonly SolidColorBrush Primary = Brush("#0B57D0");
        public static readonly SolidColorBrush PrimaryHover = Brush("#0842A0");
        public static readonly SolidColorBrush PrimaryPressed = Brush("#06357F");
        public static readonly SolidColorBrush PrimaryDisabled = Brush("#B8C9E8");
        public static readonly SolidColorBrush OnPrimary = Brush("#FFFFFF");

        public static readonly SolidColorBrush TextPrimary = Brush("#111827");
        public static readonly SolidColorBrush TextSecondary = Brush("#4B5563");
        public static readonly SolidColorBrush TextMuted = Brush("#6B7280");

        public static readonly SolidColorBrush BorderWindow = Brush("#D8E1EE");
        public static readonly SolidColorBrush BorderCard = Brush("#E2E8F0");
        public static readonly SolidColorBrush BorderLight = Brush("#EDF2F7");

        public static readonly SolidColorBrush SuccessBg = Brush("#E6F4EA");
        public static readonly SolidColorBrush SuccessFg = Brush("#146C2E");
        public static readonly SolidColorBrush SuccessDot = Brush("#1E8E3E");

        public static readonly SolidColorBrush WarningBg = Brush("#FEF7E0");
        public static readonly SolidColorBrush WarningFg = Brush("#9A5700");
        public static readonly SolidColorBrush WarningDot = Brush("#E37400");

        public static readonly SolidColorBrush ErrorBg = Brush("#FCE8E6");
        public static readonly SolidColorBrush ErrorBgHover = Brush("#F8D2CE");
        public static readonly SolidColorBrush ErrorBgPressed = Brush("#F3BCB6");
        public static readonly SolidColorBrush ErrorFg = Brush("#B3261E");
        public static readonly SolidColorBrush ErrorDot = Brush("#D93025");

        public static readonly SolidColorBrush NeutralBg = Brush("#F1F5F9");
        public static readonly SolidColorBrush NeutralFg = Brush("#475569");
        public static readonly SolidColorBrush NeutralDot = Brush("#94A3B8");

        public static readonly SolidColorBrush LogBg = Brush("#0F172A");
        public static readonly SolidColorBrush LogFg = Brush("#E2E8F0");

        public static readonly FontFamily UiFont = new FontFamily("Segoe UI Variable Text, Segoe UI, Arial");
        public static readonly FontFamily DisplayFont = new FontFamily("Segoe UI Variable Display, Segoe UI, Arial");
        public static readonly FontFamily MonoFont = new FontFamily("Cascadia Mono, Consolas, Courier New");

        public static SolidColorBrush Brush(string hex)
        {
            SolidColorBrush b = (SolidColorBrush)(new BrushConverter().ConvertFromString(hex));
            b.Freeze();
            return b;
        }
    }

    internal static class Icons
    {
        public const string Server = "M4,4 H20 A2,2 0 0 1 22,6 V10 A2,2 0 0 1 20,12 H4 A2,2 0 0 1 2,10 V6 A2,2 0 0 1 4,4 Z M4,14 H20 A2,2 0 0 1 22,16 V20 A2,2 0 0 1 20,22 H4 A2,2 0 0 1 2,20 V16 A2,2 0 0 1 4,14 Z M6,8 H8 M6,18 H8";
        public const string Play = "M6,4 L20,12 L6,20 Z";
        public const string Stop = "M5,5 H19 V19 H5 Z";
        public const string Refresh = "M21,12 A9,9 0 1 1 18.36,5.64 M21,4 V10 H15";
        public const string Globe = "M12,2 A10,10 0 1 0 12,22 A10,10 0 1 0 12,2 Z M2,12 H22 M12,2 A15,15 0 0 1 16,12 A15,15 0 0 1 12,22 A15,15 0 0 1 8,12 A15,15 0 0 1 12,2 Z";
        public const string ExternalLink = "M14,3 H21 V10 M10,14 L21,3 M21,14 V19 A2,2 0 0 1 19,21 H5 A2,2 0 0 1 3,19 V5 A2,2 0 0 1 5,3 H10";
        public const string Copy = "M9,9 H20 V20 H9 Z M5,15 H4 A1,1 0 0 1 3,14 V4 A1,1 0 0 1 4,3 H14 A1,1 0 0 1 15,4 V5";
        public const string Check = "M5,13 L9,17 L19,7";
        public const string Database = "M4,6 C4,3.8 7.6,2 12,2 C16.4,2 20,3.8 20,6 C20,8.2 16.4,10 12,10 C7.6,10 4,8.2 4,6 Z M4,6 V18 C4,20.2 7.6,22 12,22 C16.4,22 20,20.2 20,18 V6 M4,12 C4,14.2 7.6,16 12,16 C16.4,16 20,14.2 20,12";
        public const string Download = "M12,3 V15 M7,10 L12,15 L17,10 M4,19 H20";
        public const string Folder = "M3,7 A2,2 0 0 1 5,5 H9 L11,7 H19 A2,2 0 0 1 21,9 V18 A2,2 0 0 1 19,20 H5 A2,2 0 0 1 3,18 Z";
        public const string Cloud = "M7,19 H18 A4,4 0 0 0 18.6,11.1 A5.5,5.5 0 0 0 8,9.5 A4.5,4.5 0 0 0 7,19 Z";
        public const string Close = "M6,6 L18,18 M18,6 L6,18";
        public const string Minimize = "M5,12 H19";
        public const string ChevronDown = "M6,9 L12,15 L18,9";
        public const string ChevronUp = "M6,15 L12,9 L18,15";
        public const string Alert = "M12,3 L22,20 H2 Z M12,9 V14 M12,17 H12.01";

        public static UIElement MakeStroke(string pathData, Brush stroke, double size, double thickness = 1.9)
        {
            Canvas canvas = new Canvas { Width = 24, Height = 24 };
            System.Windows.Shapes.Path p = new System.Windows.Shapes.Path
            {
                Data = Geometry.Parse(pathData),
                Stroke = stroke,
                StrokeThickness = thickness,
                StrokeStartLineCap = PenLineCap.Round,
                StrokeEndLineCap = PenLineCap.Round,
                StrokeLineJoin = PenLineJoin.Round,
                Fill = Brushes.Transparent
            };
            canvas.Children.Add(p);
            return new Viewbox
            {
                Width = size,
                Height = size,
                Stretch = Stretch.Uniform,
                Child = canvas,
                VerticalAlignment = VerticalAlignment.Center
            };
        }

        public static UIElement MakeFilled(string pathData, Brush fill, double size)
        {
            Canvas canvas = new Canvas { Width = 24, Height = 24 };
            System.Windows.Shapes.Path p = new System.Windows.Shapes.Path
            {
                Data = Geometry.Parse(pathData),
                Fill = fill
            };
            canvas.Children.Add(p);
            return new Viewbox
            {
                Width = size,
                Height = size,
                Stretch = Stretch.Uniform,
                Child = canvas,
                VerticalAlignment = VerticalAlignment.Center
            };
        }
    }

    internal class MainWindow : Window
    {
        private readonly ServerController _controller;
        private readonly DispatcherTimer _pollTimer;
        private ServerSnapshot _snapshot = new ServerSnapshot();

        private bool _isServerBusy = false;
        private bool _isBackupBusy = false;
        private bool _tunnelModeInitialized = false;
        private TunnelMode _selectedTunnelMode = TunnelMode.Quick;
        private CsvExportMode _selectedCsvMode = CsvExportMode.SingleFile;
        private string _lastBackupPath = "";
        private bool _logExpanded = false;
        private readonly StringBuilder _logBuffer = new StringBuilder();

        // Header status pill
        private Border _headerStatusPill;
        private Ellipse _headerStatusDot;
        private TextBlock _headerStatusText;

        // Alert banner
        private Border _alertBanner;
        private TextBlock _alertText;
        private Button _alertActionBtn;

        // Tunnel selector
        private Button _btnQuickTunnel;
        private Button _btnNamedTunnel;

        // Service tiles
        private Ellipse _dotMariaDb, _dotDolibarr, _dotTunnel;
        private TextBlock _txtMariaDb, _txtDolibarr, _txtTunnel, _txtTunnelSub;

        // Primary Server Action buttons
        private Button _btnStartServer;
        private Button _btnOpenPublicPrimary;
        private Button _btnRestartServer;
        private Button _btnStopServer;
        private StackPanel _serverProgressPanel;
        private ProgressBar _serverProgressBar;
        private TextBlock _serverProgressText;

        // Endpoint rows
        private Border _publicUrlBox;
        private TextBlock _txtPublicUrl;
        private Button _btnCopyPublic;
        private Button _btnOpenPublic;
        private TextBlock _txtLocalUrl;
        private Button _btnCopyLocal;
        private Button _btnOpenLocal;

        // Backup controls
        private Button _btnCsvSingle;
        private Button _btnCsvFolder;
        private CheckBox _chkPopulatedOnly;
        private Button _btnExportCsv;
        private Button _btnOpenBackupsDir;
        private StackPanel _backupProgressPanel;
        private ProgressBar _backupProgressBar;
        private TextBlock _backupProgressText;
        private Border _backupResultBanner;
        private TextBlock _backupResultText;
        private Button _btnOpenLastBackup;

        // Footer & Log
        private TextBlock _txtServerDir;
        private Button _btnToggleLog;
        private Border _logDrawer;
        private TextBox _logTextBox;

        public MainWindow()
        {
            _controller = new ServerController();
            _controller.LogMessage += OnControllerLog;

            Title = "Bioluce Server Control";
            Width = 780;
            SizeToContent = SizeToContent.Height;
            MaxHeight = SystemParameters.WorkArea.Height - 24;
            WindowStartupLocation = WindowStartupLocation.CenterScreen;
            WindowStyle = WindowStyle.None;
            AllowsTransparency = true;
            Background = Brushes.Transparent;
            ResizeMode = ResizeMode.CanMinimize;
            FontFamily = Theme.UiFont;
            TextOptions.SetTextFormattingMode(this, TextFormattingMode.Ideal);
            TextOptions.SetTextRenderingMode(this, TextRenderingMode.ClearType);
            UseLayoutRounding = true;
            SnapsToDevicePixels = true;

            BuildUi();

            _pollTimer = new DispatcherTimer();
            _pollTimer.Interval = TimeSpan.FromSeconds(8);
            _pollTimer.Tick += async (s, e) =>
            {
                if (!_isServerBusy && !_isBackupBusy)
                {
                    await RefreshStatusAsync(false);
                }
            };

            Loaded += async (s, e) =>
            {
                AppendLog("Bioluce Server Control initialized.");
                AppendLog("Server folder: " + (_controller.ServerDir ?? "(not found)"));
                await RefreshStatusAsync(true);
                _pollTimer.Start();
            };
        }

        private void BuildUi()
        {
            // Outer rounded window shell with soft elevation shadow
            Border shell = new Border
            {
                Margin = new Thickness(16),
                CornerRadius = new CornerRadius(20),
                Background = Theme.CanvasBg,
                BorderBrush = Theme.BorderWindow,
                BorderThickness = new Thickness(1),
                Effect = new DropShadowEffect
                {
                    BlurRadius = 26,
                    ShadowDepth = 6,
                    Opacity = 0.16,
                    Color = Color.FromRgb(15, 23, 42)
                }
            };

            DockPanel root = new DockPanel { LastChildFill = true };

            // 1. Top Header Bar (Draggable)
            Border header = BuildHeaderBar();
            DockPanel.SetDock(header, Dock.Top);
            root.Children.Add(header);

            // 2. Bottom Footer + Collapsible Log Drawer
            StackPanel footerWrap = BuildFooterAndLog();
            DockPanel.SetDock(footerWrap, Dock.Bottom);
            root.Children.Add(footerWrap);

            // 3. Main Content Body (ScrollViewer for smaller screens)
            ScrollViewer scroller = new ScrollViewer
            {
                VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
                HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
                Padding = new Thickness(22, 4, 22, 16)
            };

            StackPanel body = new StackPanel();

            // Alert Banner (hidden by default)
            _alertBanner = BuildAlertBanner();
            body.Children.Add(_alertBanner);

            // Card 1: Server & Cloudflare Control
            body.Children.Add(BuildServerControlCard());

            // Card 2: Live Access URLs
            body.Children.Add(BuildEndpointsCard());

            // Card 3: Dolibarr Database Backup (CSV)
            body.Children.Add(BuildBackupCard());

            scroller.Content = body;
            root.Children.Add(scroller);

            shell.Child = root;
            Content = shell;
        }

        private Border BuildHeaderBar()
        {
            Border header = new Border
            {
                Background = Brushes.Transparent,
                Padding = new Thickness(22, 18, 18, 12)
            };
            header.MouseLeftButtonDown += (s, e) =>
            {
                if (e.ButtonState == MouseButtonState.Pressed) DragMove();
            };

            Grid grid = new Grid();
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

            // Left: Brand Logo Badge + Title
            StackPanel brandStack = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };

            Border logoBadge = new Border
            {
                Width = 42,
                Height = 42,
                CornerRadius = new CornerRadius(12),
                Margin = new Thickness(0, 0, 14, 0),
                Background = new LinearGradientBrush(
                    Color.FromRgb(11, 87, 208),
                    Color.FromRgb(37, 99, 235),
                    new Point(0, 0),
                    new Point(1, 1)),
                Effect = new DropShadowEffect
                {
                    BlurRadius = 10,
                    ShadowDepth = 2,
                    Opacity = 0.22,
                    Color = Color.FromRgb(11, 87, 208)
                },
                Child = Icons.MakeStroke(Icons.Server, Brushes.White, 21, 2.0)
            };
            brandStack.Children.Add(logoBadge);

            StackPanel titles = new StackPanel { VerticalAlignment = VerticalAlignment.Center };
            titles.Children.Add(new TextBlock
            {
                Text = "Bioluce Server Control",
                FontFamily = Theme.DisplayFont,
                FontSize = 18,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.TextPrimary
            });
            titles.Children.Add(new TextBlock
            {
                Text = "Dolibarr ERP/CRM  ·  Cloudflare Tunnel  ·  CSV Backup",
                FontSize = 12,
                Foreground = Theme.TextMuted,
                Margin = new Thickness(0, 2, 0, 0)
            });
            brandStack.Children.Add(titles);
            Grid.SetColumn(brandStack, 0);
            grid.Children.Add(brandStack);

            // Right: Live status pill + Refresh + Minimize + Close
            StackPanel rightBar = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };

            _headerStatusPill = new Border
            {
                CornerRadius = new CornerRadius(999),
                Padding = new Thickness(12, 6, 12, 6),
                Background = Theme.NeutralBg,
                Margin = new Thickness(0, 0, 10, 0),
                VerticalAlignment = VerticalAlignment.Center
            };
            StackPanel pillContent = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };
            _headerStatusDot = new Ellipse
            {
                Width = 8,
                Height = 8,
                Fill = Theme.NeutralDot,
                Margin = new Thickness(0, 0, 7, 0),
                VerticalAlignment = VerticalAlignment.Center
            };
            _headerStatusText = new TextBlock
            {
                Text = "Checking...",
                FontSize = 12,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.NeutralFg,
                VerticalAlignment = VerticalAlignment.Center
            };
            pillContent.Children.Add(_headerStatusDot);
            pillContent.Children.Add(_headerStatusText);
            _headerStatusPill.Child = pillContent;
            rightBar.Children.Add(_headerStatusPill);

            Button btnRefresh = CreateIconCircleButton(Icons.Refresh, "Refresh live server status", Theme.TextSecondary, Theme.SurfaceTonal);
            btnRefresh.Margin = new Thickness(0, 0, 6, 0);
            btnRefresh.Click += async (s, e) => await RefreshStatusAsync(true);
            rightBar.Children.Add(btnRefresh);

            Button btnMin = CreateIconCircleButton(Icons.Minimize, "Minimize", Theme.TextSecondary, Theme.SurfaceTonal);
            btnMin.Margin = new Thickness(0, 0, 4, 0);
            btnMin.Click += (s, e) => WindowState = WindowState.Minimized;
            rightBar.Children.Add(btnMin);

            Button btnClose = CreateIconCircleButton(Icons.Close, "Close", Theme.TextSecondary, Theme.ErrorBg);
            btnClose.Click += (s, e) => Close();
            rightBar.Children.Add(btnClose);

            Grid.SetColumn(rightBar, 1);
            grid.Children.Add(rightBar);

            header.Child = grid;
            return header;
        }

        private Border BuildAlertBanner()
        {
            Border banner = new Border
            {
                CornerRadius = new CornerRadius(12),
                Background = Theme.WarningBg,
                BorderBrush = Theme.Brush("#F6D58E"),
                BorderThickness = new Thickness(1),
                Padding = new Thickness(14, 10, 14, 10),
                Margin = new Thickness(0, 0, 0, 12),
                Visibility = Visibility.Collapsed
            };

            DockPanel dock = new DockPanel { LastChildFill = true };

            UIElement icon = Icons.MakeStroke(Icons.Alert, Theme.WarningFg, 18, 2.0);
            FrameworkElement iconFe = (FrameworkElement)icon;
            iconFe.Margin = new Thickness(0, 0, 10, 0);
            DockPanel.SetDock(iconFe, Dock.Left);
            dock.Children.Add(iconFe);

            _alertActionBtn = CreateTonalButton("Open Docker Desktop", null);
            _alertActionBtn.Padding = new Thickness(12, 6, 12, 6);
            _alertActionBtn.FontSize = 12;
            _alertActionBtn.Margin = new Thickness(10, 0, 0, 0);
            _alertActionBtn.Visibility = Visibility.Collapsed;
            DockPanel.SetDock(_alertActionBtn, Dock.Right);
            dock.Children.Add(_alertActionBtn);

            _alertText = new TextBlock
            {
                TextWrapping = TextWrapping.Wrap,
                FontSize = 12.5,
                Foreground = Theme.WarningFg,
                VerticalAlignment = VerticalAlignment.Center
            };
            dock.Children.Add(_alertText);

            banner.Child = dock;
            return banner;
        }

        private Border BuildServerControlCard()
        {
            Border card = CreateCard(new Thickness(0, 0, 0, 14));
            StackPanel stack = new StackPanel();

            // Card Header + Tunnel Segmented Control
            Grid topRow = new Grid { Margin = new Thickness(0, 0, 0, 14) };
            topRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            topRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

            StackPanel titleCol = new StackPanel();
            titleCol.Children.Add(new TextBlock
            {
                Text = "Server & Cloudflare Tunnel",
                FontFamily = Theme.DisplayFont,
                FontSize = 15,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.TextPrimary
            });
            titleCol.Children.Add(new TextBlock
            {
                Text = "Launches Dolibarr ERP, MariaDB, and connects an encrypted Cloudflare HTTPS tunnel.",
                FontSize = 12,
                Foreground = Theme.TextMuted,
                Margin = new Thickness(0, 2, 0, 0)
            });
            Grid.SetColumn(titleCol, 0);
            topRow.Children.Add(titleCol);

            // Segmented Tunnel Selector
            Border segShell = new Border
            {
                CornerRadius = new CornerRadius(10),
                Background = Theme.SurfaceTonal,
                Padding = new Thickness(3),
                VerticalAlignment = VerticalAlignment.Center
            };
            StackPanel segRow = new StackPanel { Orientation = Orientation.Horizontal };
            _btnQuickTunnel = CreateSegmentButton("Quick Tunnel", true);
            _btnQuickTunnel.ToolTip = "Instant free https://*.trycloudflare.com URL (no Cloudflare account required)";
            _btnQuickTunnel.Click += (s, e) => SetTunnelMode(TunnelMode.Quick);

            _btnNamedTunnel = CreateSegmentButton("Named Tunnel", false);
            _btnNamedTunnel.ToolTip = "Permanent custom domain using CLOUDFLARE_TUNNEL_TOKEN in server/.env";
            _btnNamedTunnel.Click += (s, e) => SetTunnelMode(TunnelMode.Named);

            segRow.Children.Add(_btnQuickTunnel);
            segRow.Children.Add(_btnNamedTunnel);
            segShell.Child = segRow;
            Grid.SetColumn(segShell, 1);
            topRow.Children.Add(segShell);

            stack.Children.Add(topRow);

            // 3 Service Status Tiles
            Grid tiles = new Grid { Margin = new Thickness(0, 0, 0, 16) };
            tiles.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            tiles.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(10) });
            tiles.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            tiles.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(10) });
            tiles.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });

            Border tileDb = CreateServiceTile("MariaDB Database", "dolibarr-mariadb", out _dotMariaDb, out _txtMariaDb);
            Grid.SetColumn(tileDb, 0);
            tiles.Children.Add(tileDb);

            Border tileWeb = CreateServiceTile("Dolibarr ERP", "dolibarr-web", out _dotDolibarr, out _txtDolibarr);
            Grid.SetColumn(tileWeb, 2);
            tiles.Children.Add(tileWeb);

            Border tileCf = CreateServiceTile("Cloudflare Tunnel", "Quick Tunnel", out _dotTunnel, out _txtTunnel, out _txtTunnelSub);
            Grid.SetColumn(tileCf, 4);
            tiles.Children.Add(tileCf);

            stack.Children.Add(tiles);

            // Primary Action Row
            Grid actionRow = new Grid();
            actionRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            actionRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

            // Left: Primary CTA (swaps between Start Server & Open Dolibarr)
            StackPanel primaryGroup = new StackPanel { Orientation = Orientation.Horizontal };

            _btnStartServer = CreatePrimaryButton("Start Server & Connect Cloudflare", Icons.MakeFilled(Icons.Play, Brushes.White, 15));
            _btnStartServer.Height = 42;
            _btnStartServer.Padding = new Thickness(20, 0, 22, 0);
            _btnStartServer.Click += async (s, e) => await StartServerFlowAsync();
            primaryGroup.Children.Add(_btnStartServer);

            _btnOpenPublicPrimary = CreatePrimaryButton("Open Dolibarr ERP", Icons.MakeStroke(Icons.Globe, Brushes.White, 16, 2.0));
            _btnOpenPublicPrimary.Height = 42;
            _btnOpenPublicPrimary.Padding = new Thickness(20, 0, 22, 0);
            _btnOpenPublicPrimary.Visibility = Visibility.Collapsed;
            _btnOpenPublicPrimary.Click += (s, e) => OpenPreferredUrl();
            primaryGroup.Children.Add(_btnOpenPublicPrimary);

            Grid.SetColumn(primaryGroup, 0);
            actionRow.Children.Add(primaryGroup);

            // Right: Restart & Stop controls (visible when stack is running)
            StackPanel secondaryGroup = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };

            _btnRestartServer = CreateTonalButton("Restart", Icons.MakeStroke(Icons.Refresh, Theme.Primary, 14, 2.0));
            _btnRestartServer.Height = 42;
            _btnRestartServer.Margin = new Thickness(0, 0, 8, 0);
            _btnRestartServer.Visibility = Visibility.Collapsed;
            _btnRestartServer.Click += async (s, e) => await RestartServerFlowAsync();
            secondaryGroup.Children.Add(_btnRestartServer);

            _btnStopServer = CreateDangerButton("Stop Server", Icons.MakeFilled(Icons.Stop, Theme.ErrorFg, 12));
            _btnStopServer.Height = 42;
            _btnStopServer.Visibility = Visibility.Collapsed;
            _btnStopServer.Click += async (s, e) => await StopServerFlowAsync();
            secondaryGroup.Children.Add(_btnStopServer);

            Grid.SetColumn(secondaryGroup, 1);
            actionRow.Children.Add(secondaryGroup);

            stack.Children.Add(actionRow);

            // Live Progress Strip (shown during Start / Stop)
            _serverProgressPanel = new StackPanel
            {
                Margin = new Thickness(0, 12, 0, 0),
                Visibility = Visibility.Collapsed
            };
            _serverProgressBar = CreateModernProgressBar(true);
            _serverProgressText = new TextBlock
            {
                FontSize = 12,
                Foreground = Theme.Primary,
                FontWeight = FontWeights.Medium,
                Margin = new Thickness(0, 6, 0, 0)
            };
            _serverProgressPanel.Children.Add(_serverProgressBar);
            _serverProgressPanel.Children.Add(_serverProgressText);
            stack.Children.Add(_serverProgressPanel);

            card.Child = stack;
            return card;
        }

        private Border BuildEndpointsCard()
        {
            Border card = CreateCard(new Thickness(0, 0, 0, 14));
            StackPanel stack = new StackPanel();

            TextBlock heading = new TextBlock
            {
                Text = "Live Connection Endpoints",
                FontFamily = Theme.DisplayFont,
                FontSize = 15,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.TextPrimary,
                Margin = new Thickness(0, 0, 0, 12)
            };
            stack.Children.Add(heading);

            // Row 1: Cloudflare Public URL
            _publicUrlBox = new Border
            {
                CornerRadius = new CornerRadius(12),
                Background = Theme.SurfaceSubtle,
                BorderBrush = Theme.BorderCard,
                BorderThickness = new Thickness(1),
                Padding = new Thickness(14, 10, 10, 10),
                Margin = new Thickness(0, 0, 0, 10)
            };

            Grid pubGrid = new Grid();
            pubGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            pubGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            pubGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

            Border cfIconWrap = new Border
            {
                Width = 34,
                Height = 34,
                CornerRadius = new CornerRadius(9),
                Background = Theme.SurfaceTonal,
                Margin = new Thickness(0, 0, 12, 0),
                Child = Icons.MakeStroke(Icons.Cloud, Theme.Primary, 18, 2.0)
            };
            Grid.SetColumn(cfIconWrap, 0);
            pubGrid.Children.Add(cfIconWrap);

            StackPanel pubTextCol = new StackPanel { VerticalAlignment = VerticalAlignment.Center };
            pubTextCol.Children.Add(new TextBlock
            {
                Text = "CLOUDFLARE PUBLIC HTTPS URL",
                FontSize = 10.5,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.TextMuted
            });
            _txtPublicUrl = new TextBlock
            {
                Text = "Not connected — start the server to generate a live HTTPS link",
                FontFamily = Theme.MonoFont,
                FontSize = 12.5,
                Foreground = Theme.TextMuted,
                TextTrimming = TextTrimming.CharacterEllipsis,
                Margin = new Thickness(0, 2, 10, 0)
            };
            pubTextCol.Children.Add(_txtPublicUrl);
            Grid.SetColumn(pubTextCol, 1);
            pubGrid.Children.Add(pubTextCol);

            StackPanel pubBtns = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };
            _btnCopyPublic = CreateSmallActionButton("Copy", Icons.MakeStroke(Icons.Copy, Theme.TextSecondary, 13, 1.9));
            _btnCopyPublic.Margin = new Thickness(0, 0, 6, 0);
            _btnCopyPublic.Click += (s, e) => CopyToClipboardWithFeedback(_snapshot.PublicUrl, _btnCopyPublic);

            _btnOpenPublic = CreateSmallActionButton("Open", Icons.MakeStroke(Icons.ExternalLink, Theme.Primary, 13, 1.9), true);
            _btnOpenPublic.Click += (s, e) => OpenUrl(_snapshot.PublicUrl);

            pubBtns.Children.Add(_btnCopyPublic);
            pubBtns.Children.Add(_btnOpenPublic);
            Grid.SetColumn(pubBtns, 2);
            pubGrid.Children.Add(pubBtns);

            _publicUrlBox.Child = pubGrid;
            stack.Children.Add(_publicUrlBox);

            // Row 2: Local URL
            Border localBox = new Border
            {
                CornerRadius = new CornerRadius(12),
                Background = Theme.SurfaceSubtle,
                BorderBrush = Theme.BorderCard,
                BorderThickness = new Thickness(1),
                Padding = new Thickness(14, 10, 10, 10)
            };

            Grid locGrid = new Grid();
            locGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            locGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            locGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

            Border locIconWrap = new Border
            {
                Width = 34,
                Height = 34,
                CornerRadius = new CornerRadius(9),
                Background = Theme.NeutralBg,
                Margin = new Thickness(0, 0, 12, 0),
                Child = Icons.MakeStroke(Icons.Globe, Theme.TextSecondary, 17, 1.9)
            };
            Grid.SetColumn(locIconWrap, 0);
            locGrid.Children.Add(locIconWrap);

            StackPanel locTextCol = new StackPanel { VerticalAlignment = VerticalAlignment.Center };
            locTextCol.Children.Add(new TextBlock
            {
                Text = "LOCAL PC ACCESS URL",
                FontSize = 10.5,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.TextMuted
            });
            _txtLocalUrl = new TextBlock
            {
                Text = "http://localhost:8080",
                FontFamily = Theme.MonoFont,
                FontSize = 12.5,
                Foreground = Theme.TextPrimary,
                Margin = new Thickness(0, 2, 10, 0)
            };
            locTextCol.Children.Add(_txtLocalUrl);
            Grid.SetColumn(locTextCol, 1);
            locGrid.Children.Add(locTextCol);

            StackPanel locBtns = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };
            _btnCopyLocal = CreateSmallActionButton("Copy", Icons.MakeStroke(Icons.Copy, Theme.TextSecondary, 13, 1.9));
            _btnCopyLocal.Margin = new Thickness(0, 0, 6, 0);
            _btnCopyLocal.Click += (s, e) => CopyToClipboardWithFeedback(_snapshot.LocalUrl, _btnCopyLocal);

            _btnOpenLocal = CreateSmallActionButton("Open", Icons.MakeStroke(Icons.ExternalLink, Theme.Primary, 13, 1.9), true);
            _btnOpenLocal.Click += (s, e) => OpenUrl(_snapshot.LocalUrl);

            locBtns.Children.Add(_btnCopyLocal);
            locBtns.Children.Add(_btnOpenLocal);
            Grid.SetColumn(locBtns, 2);
            locGrid.Children.Add(locBtns);

            localBox.Child = locGrid;
            stack.Children.Add(localBox);

            card.Child = stack;
            return card;
        }

        private Border BuildBackupCard()
        {
            Border card = CreateCard(new Thickness(0, 0, 0, 4));
            StackPanel stack = new StackPanel();

            // Header Row + CSV Mode Segmented Control
            Grid topRow = new Grid { Margin = new Thickness(0, 0, 0, 14) };
            topRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            topRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

            StackPanel leftHead = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };
            Border dbBadge = new Border
            {
                Width = 36,
                Height = 36,
                CornerRadius = new CornerRadius(10),
                Background = Theme.SurfaceTonal,
                Margin = new Thickness(0, 0, 12, 0),
                Child = Icons.MakeStroke(Icons.Database, Theme.Primary, 18, 2.0)
            };
            leftHead.Children.Add(dbBadge);

            StackPanel titleStack = new StackPanel { VerticalAlignment = VerticalAlignment.Center };
            titleStack.Children.Add(new TextBlock
            {
                Text = "Dolibarr Database Backup (CSV)",
                FontFamily = Theme.DisplayFont,
                FontSize = 15,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.TextPrimary
            });
            titleStack.Children.Add(new TextBlock
            {
                Text = "Export MariaDB tables into Excel-ready UTF-8 CSV format.",
                FontSize = 12,
                Foreground = Theme.TextMuted,
                Margin = new Thickness(0, 2, 0, 0)
            });
            leftHead.Children.Add(titleStack);
            Grid.SetColumn(leftHead, 0);
            topRow.Children.Add(leftHead);

            Border segShell = new Border
            {
                CornerRadius = new CornerRadius(10),
                Background = Theme.SurfaceTonal,
                Padding = new Thickness(3),
                VerticalAlignment = VerticalAlignment.Center
            };
            StackPanel segRow = new StackPanel { Orientation = Orientation.Horizontal };
            _btnCsvSingle = CreateSegmentButton("Single CSV File", true);
            _btnCsvSingle.ToolTip = "Saves all exported Dolibarr tables into one combined .csv file";
            _btnCsvSingle.Click += (s, e) => SetCsvMode(CsvExportMode.SingleFile);

            _btnCsvFolder = CreateSegmentButton("Per-Table CSVs", false);
            _btnCsvFolder.ToolTip = "Saves one clean .csv file per Dolibarr table plus a _backup_summary.csv index";
            _btnCsvFolder.Click += (s, e) => SetCsvMode(CsvExportMode.PerTableFolder);

            segRow.Children.Add(_btnCsvSingle);
            segRow.Children.Add(_btnCsvFolder);
            segShell.Child = segRow;
            Grid.SetColumn(segShell, 1);
            topRow.Children.Add(segShell);

            stack.Children.Add(topRow);

            // Controls Row: Checkbox on left, Backup Buttons on right
            Grid controlsRow = new Grid();
            controlsRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            controlsRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

            _chkPopulatedOnly = new CheckBox
            {
                Content = "Export populated tables only (recommended)",
                IsChecked = true,
                FontSize = 12.5,
                Foreground = Theme.TextSecondary,
                VerticalAlignment = VerticalAlignment.Center,
                Cursor = Cursors.Hand
            };
            Grid.SetColumn(_chkPopulatedOnly, 0);
            controlsRow.Children.Add(_chkPopulatedOnly);

            StackPanel btnRow = new StackPanel { Orientation = Orientation.Horizontal };

            _btnOpenBackupsDir = CreateTonalButton("Backups Folder", Icons.MakeStroke(Icons.Folder, Theme.Primary, 14, 1.9));
            _btnOpenBackupsDir.Height = 38;
            _btnOpenBackupsDir.Margin = new Thickness(0, 0, 8, 0);
            _btnOpenBackupsDir.Click += (s, e) => OpenBackupsDirectory();
            btnRow.Children.Add(_btnOpenBackupsDir);

            _btnExportCsv = CreatePrimaryButton("Backup to CSV", Icons.MakeStroke(Icons.Download, Brushes.White, 15, 2.0));
            _btnExportCsv.Height = 38;
            _btnExportCsv.Padding = new Thickness(16, 0, 18, 0);
            _btnExportCsv.Click += async (s, e) => await ExportCsvBackupFlowAsync();
            btnRow.Children.Add(_btnExportCsv);

            Grid.SetColumn(btnRow, 1);
            controlsRow.Children.Add(btnRow);

            stack.Children.Add(controlsRow);

            // Backup Progress Strip
            _backupProgressPanel = new StackPanel
            {
                Margin = new Thickness(0, 12, 0, 0),
                Visibility = Visibility.Collapsed
            };
            _backupProgressBar = CreateModernProgressBar(false);
            _backupProgressText = new TextBlock
            {
                FontSize = 12,
                Foreground = Theme.Primary,
                FontWeight = FontWeights.Medium,
                Margin = new Thickness(0, 6, 0, 0)
            };
            _backupProgressPanel.Children.Add(_backupProgressBar);
            _backupProgressPanel.Children.Add(_backupProgressText);
            stack.Children.Add(_backupProgressPanel);

            // Backup Success / Result Banner
            _backupResultBanner = new Border
            {
                CornerRadius = new CornerRadius(10),
                Background = Theme.SuccessBg,
                Padding = new Thickness(12, 8, 10, 8),
                Margin = new Thickness(0, 12, 0, 0),
                Visibility = Visibility.Collapsed
            };
            DockPanel resDock = new DockPanel { LastChildFill = true };

            _btnOpenLastBackup = CreateSmallActionButton("Show File", Icons.MakeStroke(Icons.Folder, Theme.SuccessFg, 13, 1.9));
            _btnOpenLastBackup.Margin = new Thickness(10, 0, 0, 0);
            _btnOpenLastBackup.Click += (s, e) => RevealLastBackup();
            DockPanel.SetDock(_btnOpenLastBackup, Dock.Right);
            resDock.Children.Add(_btnOpenLastBackup);

            _backupResultText = new TextBlock
            {
                FontSize = 12,
                FontWeight = FontWeights.Medium,
                Foreground = Theme.SuccessFg,
                TextWrapping = TextWrapping.Wrap,
                VerticalAlignment = VerticalAlignment.Center
            };
            resDock.Children.Add(_backupResultText);
            _backupResultBanner.Child = resDock;
            stack.Children.Add(_backupResultBanner);

            card.Child = stack;
            return card;
        }

        private StackPanel BuildFooterAndLog()
        {
            StackPanel wrap = new StackPanel();

            // Collapsible Log Drawer
            _logDrawer = new Border
            {
                Margin = new Thickness(22, 0, 22, 10),
                CornerRadius = new CornerRadius(12),
                Background = Theme.LogBg,
                Padding = new Thickness(12, 10, 12, 10),
                Visibility = Visibility.Collapsed
            };
            _logTextBox = new TextBox
            {
                Height = 135,
                IsReadOnly = true,
                Background = Brushes.Transparent,
                Foreground = Theme.LogFg,
                BorderThickness = new Thickness(0),
                FontFamily = Theme.MonoFont,
                FontSize = 11.5,
                VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
                HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
                TextWrapping = TextWrapping.Wrap
            };
            _logDrawer.Child = _logTextBox;
            wrap.Children.Add(_logDrawer);

            // Compact Footer Bar
            Border footer = new Border
            {
                BorderBrush = Theme.BorderCard,
                BorderThickness = new Thickness(0, 1, 0, 0),
                Background = Theme.SurfaceSubtle,
                CornerRadius = new CornerRadius(0, 0, 20, 20),
                Padding = new Thickness(22, 9, 20, 9)
            };

            Grid grid = new Grid();
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

            _txtServerDir = new TextBlock
            {
                Text = "Server: " + (_controller.ServerDir ?? ""),
                FontSize = 11.5,
                Foreground = Theme.TextMuted,
                VerticalAlignment = VerticalAlignment.Center,
                TextTrimming = TextTrimming.CharacterEllipsis,
                Cursor = Cursors.Hand,
                ToolTip = "Click to open the server directory in File Explorer"
            };
            _txtServerDir.MouseLeftButtonUp += (s, e) =>
            {
                if (!string.IsNullOrEmpty(_controller.ServerDir) && Directory.Exists(_controller.ServerDir))
                {
                    OpenPathInExplorer(_controller.ServerDir);
                }
            };
            Grid.SetColumn(_txtServerDir, 0);
            grid.Children.Add(_txtServerDir);

            _btnToggleLog = CreateLinkButton("Activity Log", Icons.MakeStroke(Icons.ChevronDown, Theme.TextSecondary, 14, 2.0));
            _btnToggleLog.Click += (s, e) => ToggleLogDrawer();
            Grid.SetColumn(_btnToggleLog, 1);
            grid.Children.Add(_btnToggleLog);

            footer.Child = grid;
            wrap.Children.Add(footer);
            return wrap;
        }

        // =========================================================================
        // UI Actions & Flows
        // =========================================================================

        private async Task RefreshStatusAsync(bool logStatus)
        {
            ServerSnapshot snap = await _controller.GetStatusAsync();
            _snapshot = snap;
            ApplySnapshotToUi(snap);
            if (logStatus)
            {
                if (!snap.DockerInstalled)
                    AppendLog("Status: Docker CLI not detected.");
                else if (!snap.DockerRunning)
                    AppendLog("Status: Docker Desktop engine is not running.");
                else
                    AppendLog(string.Format("Status: MariaDB={0}, Dolibarr={1}, Tunnel={2}{3}",
                        snap.MariaDbState, snap.DolibarrState, snap.TunnelState,
                        string.IsNullOrEmpty(snap.PublicUrl) ? "" : " (" + snap.PublicUrl + ")"));
            }
        }

        private void ApplySnapshotToUi(ServerSnapshot snap)
        {
            _txtServerDir.Text = "Server: " + (string.IsNullOrEmpty(snap.ServerDir) ? "(not found)" : snap.ServerDir);
            _txtLocalUrl.Text = snap.LocalUrl;

            // Sync tunnel selector on initial load (afterwards respect user's manual selection)
            if (!_tunnelModeInitialized && snap.TunnelRunning)
            {
                _tunnelModeInitialized = true;
                _selectedTunnelMode = snap.ActiveTunnelMode;
                UpdateSegmentVisuals(_btnQuickTunnel, _btnNamedTunnel, _selectedTunnelMode == TunnelMode.Quick);
            }

            // Service tiles
            SetServiceTileVisual(_dotMariaDb, _txtMariaDb, snap.MariaDbRunning, snap.MariaDbState);
            SetServiceTileVisual(_dotDolibarr, _txtDolibarr, snap.DolibarrRunning, snap.DolibarrState);
            SetServiceTileVisual(_dotTunnel, _txtTunnel, snap.TunnelRunning && snap.TunnelConnected,
                snap.TunnelRunning ? snap.TunnelState : "Stopped",
                snap.TunnelRunning && !snap.TunnelConnected);
            _txtTunnelSub.Text = (_selectedTunnelMode == TunnelMode.Named) ? "Named Tunnel" : "Quick Tunnel";

            // Header status pill & Alert banner
            _alertBanner.Visibility = Visibility.Collapsed;
            _alertActionBtn.Visibility = Visibility.Collapsed;

            if (!snap.ServerDirValid)
            {
                SetHeaderPill("Server Missing", Theme.ErrorBg, Theme.ErrorFg, Theme.ErrorDot);
                ShowAlert("Could not locate server/docker-compose.yml. Keep this executable inside the server/ folder.", true, "Select Folder", () => PickServerFolder());
            }
            else if (!snap.DockerInstalled)
            {
                SetHeaderPill("Docker Missing", Theme.ErrorBg, Theme.ErrorFg, Theme.ErrorDot);
                ShowAlert("Docker Desktop was not found. Please install prerequisites first (e.g., BioluceServerSetup.exe), then use this app to start the server.", true, null, null);
            }
            else if (!snap.DockerRunning)
            {
                SetHeaderPill("Docker Offline", Theme.WarningBg, Theme.WarningFg, Theme.WarningDot);
                string desktopExe = _controller.GetDockerDesktopExe();
                ShowAlert("Docker Desktop is installed but not currently running. Open Docker Desktop and wait a few seconds before starting the server.",
                    false,
                    desktopExe != null ? "Open Docker Desktop" : null,
                    () => LaunchDockerDesktop(desktopExe));
            }
            else if (snap.IsStackRunning && snap.TunnelConnected)
            {
                SetHeaderPill("Online · Cloudflare Live", Theme.SuccessBg, Theme.SuccessFg, Theme.SuccessDot);
            }
            else if (snap.IsAnyServiceRunning)
            {
                SetHeaderPill("Partially Running", Theme.WarningBg, Theme.WarningFg, Theme.WarningDot);
            }
            else
            {
                SetHeaderPill("Stopped", Theme.NeutralBg, Theme.NeutralFg, Theme.NeutralDot);
            }

            // Cloudflare Public URL box
            bool hasPublic = !string.IsNullOrEmpty(snap.PublicUrl);
            if (hasPublic)
            {
                _publicUrlBox.Background = Theme.SurfaceTonal;
                _publicUrlBox.BorderBrush = Theme.Brush("#C5DAFB");
                _txtPublicUrl.Text = snap.PublicUrl;
                _txtPublicUrl.Foreground = Theme.Primary;
                _txtPublicUrl.FontWeight = FontWeights.SemiBold;
            }
            else
            {
                _publicUrlBox.Background = Theme.SurfaceSubtle;
                _publicUrlBox.BorderBrush = Theme.BorderCard;
                _txtPublicUrl.Text = snap.TunnelRunning
                    ? "Connecting to Cloudflare Tunnel... click Refresh in a moment"
                    : "Not connected — start the server to generate a live HTTPS link";
                _txtPublicUrl.Foreground = Theme.TextMuted;
                _txtPublicUrl.FontWeight = FontWeights.Normal;
            }

            _btnCopyPublic.IsEnabled = hasPublic;
            _btnOpenPublic.IsEnabled = hasPublic;
            _btnCopyLocal.IsEnabled = true;
            _btnOpenLocal.IsEnabled = snap.DolibarrRunning;

            // Primary server buttons
            bool canRun = snap.ServerDirValid && snap.DockerInstalled && snap.DockerRunning && !_isServerBusy;
            if (snap.IsStackRunning)
            {
                _btnStartServer.Visibility = Visibility.Collapsed;
                _btnOpenPublicPrimary.Visibility = Visibility.Visible;
                _btnOpenPublicPrimary.IsEnabled = !_isServerBusy;
                _btnRestartServer.Visibility = Visibility.Visible;
                _btnRestartServer.IsEnabled = canRun;
                _btnStopServer.Visibility = Visibility.Visible;
                _btnStopServer.IsEnabled = canRun;
            }
            else
            {
                _btnStartServer.Visibility = Visibility.Visible;
                _btnStartServer.IsEnabled = canRun;
                _btnOpenPublicPrimary.Visibility = Visibility.Collapsed;
                _btnRestartServer.Visibility = Visibility.Collapsed;
                _btnStopServer.Visibility = snap.IsAnyServiceRunning ? Visibility.Visible : Visibility.Collapsed;
                _btnStopServer.IsEnabled = canRun;
            }

            _btnQuickTunnel.IsEnabled = !_isServerBusy;
            _btnNamedTunnel.IsEnabled = !_isServerBusy;

            // CSV backup button availability
            _btnExportCsv.IsEnabled = !_isBackupBusy && !_isServerBusy && snap.DockerRunning && snap.MariaDbRunning;
            if (!snap.MariaDbRunning && !_isBackupBusy)
            {
                _btnExportCsv.ToolTip = "Start the server first so MariaDB is running before exporting CSV.";
            }
            else
            {
                _btnExportCsv.ToolTip = "Export Dolibarr MariaDB database tables to CSV";
            }
        }

        private async Task StartServerFlowAsync()
        {
            if (_isServerBusy) return;
            _isServerBusy = true;
            SetHeaderPill("Starting...", Theme.WarningBg, Theme.WarningFg, Theme.WarningDot);
            _serverProgressPanel.Visibility = Visibility.Visible;
            _serverProgressText.Text = "Starting Dolibarr server and connecting to Cloudflare...";
            ApplySnapshotToUi(_snapshot);

            Tuple<bool, string, ServerSnapshot> result = await _controller.StartServerAsync(
                _selectedTunnelMode,
                msg => Dispatcher.BeginInvoke(new Action(() => _serverProgressText.Text = msg)),
                CancellationToken.None);

            _isServerBusy = false;
            _serverProgressPanel.Visibility = Visibility.Collapsed;
            _snapshot = result.Item3;
            ApplySnapshotToUi(_snapshot);

            if (!result.Item1)
            {
                ShowAlert(result.Item2, true, null, null);
            }
        }

        private async Task StopServerFlowAsync()
        {
            if (_isServerBusy) return;
            _isServerBusy = true;
            SetHeaderPill("Stopping...", Theme.WarningBg, Theme.WarningFg, Theme.WarningDot);
            _serverProgressPanel.Visibility = Visibility.Visible;
            _serverProgressText.Text = "Stopping server containers cleanly...";
            ApplySnapshotToUi(_snapshot);

            Tuple<bool, string, ServerSnapshot> result = await _controller.StopServerAsync(
                msg => Dispatcher.BeginInvoke(new Action(() => _serverProgressText.Text = msg)));

            _isServerBusy = false;
            _serverProgressPanel.Visibility = Visibility.Collapsed;
            _snapshot = result.Item3;
            ApplySnapshotToUi(_snapshot);

            if (!result.Item1)
            {
                ShowAlert(result.Item2, true, null, null);
            }
        }

        private async Task RestartServerFlowAsync()
        {
            await StopServerFlowAsync();
            if (_snapshot.DockerRunning)
            {
                await StartServerFlowAsync();
            }
        }

        private async Task ExportCsvBackupFlowAsync()
        {
            if (_isBackupBusy) return;

            string defaultBackupDir = _controller.GetBackupsDirectory();
            try { Directory.CreateDirectory(defaultBackupDir); } catch { }

            string stamp = DateTime.Now.ToString("yyyyMMdd-HHmmss");
            string chosenOutput = null;

            if (_selectedCsvMode == CsvExportMode.SingleFile)
            {
                SaveFileDialog sfd = new SaveFileDialog
                {
                    Title = "Save Dolibarr Database Backup (CSV)",
                    InitialDirectory = Directory.Exists(defaultBackupDir) ? defaultBackupDir : Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
                    FileName = "dolibarr-backup-" + stamp + ".csv",
                    Filter = "CSV Spreadsheet (*.csv)|*.csv|All Files (*.*)|*.*",
                    DefaultExt = ".csv",
                    OverwritePrompt = true
                };
                if (sfd.ShowDialog(this) != true) return;
                chosenOutput = sfd.FileName;
            }
            else
            {
                using (WinForms.FolderBrowserDialog fbd = new WinForms.FolderBrowserDialog())
                {
                    fbd.Description = "Choose a parent folder for the timestamped Dolibarr CSV backup folder";
                    fbd.SelectedPath = Directory.Exists(defaultBackupDir) ? defaultBackupDir : Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
                    fbd.ShowNewFolderButton = true;
                    if (fbd.ShowDialog() != WinForms.DialogResult.OK || string.IsNullOrWhiteSpace(fbd.SelectedPath))
                    {
                        return;
                    }
                    chosenOutput = System.IO.Path.Combine(fbd.SelectedPath, "dolibarr-csv-" + stamp);
                }
            }

            _isBackupBusy = true;
            _backupResultBanner.Visibility = Visibility.Collapsed;
            _backupProgressPanel.Visibility = Visibility.Visible;
            _backupProgressBar.Value = 5;
            _backupProgressText.Text = "Preparing Dolibarr database export...";
            ApplySnapshotToUi(_snapshot);

            bool populatedOnly = _chkPopulatedOnly.IsChecked == true;
            CsvBackupResult result = await _controller.ExportDatabaseToCsvAsync(
                chosenOutput,
                _selectedCsvMode,
                populatedOnly,
                (msg, pct) => Dispatcher.BeginInvoke(new Action(() =>
                {
                    _backupProgressBar.Value = Math.Max(0, Math.Min(100, pct));
                    _backupProgressText.Text = msg;
                })),
                CancellationToken.None);

            _isBackupBusy = false;
            _backupProgressPanel.Visibility = Visibility.Collapsed;
            ApplySnapshotToUi(_snapshot);

            if (result.Success)
            {
                _lastBackupPath = result.OutputPath;
                _backupResultBanner.Background = Theme.SuccessBg;
                _backupResultText.Foreground = Theme.SuccessFg;
                _backupResultText.Text = string.Format(
                    "Backup saved! {0} tables · {1:N0} rows ({2}) in {3:0.0}s — {4}",
                    result.TablesExported,
                    result.TotalRowsExported,
                    ServerController.FormatBytes(result.TotalBytesWritten),
                    result.Elapsed.TotalSeconds,
                    System.IO.Path.GetFileName(result.OutputPath));
                _btnOpenLastBackup.Visibility = Visibility.Visible;
                _backupResultBanner.Visibility = Visibility.Visible;
            }
            else
            {
                _backupResultBanner.Background = Theme.ErrorBg;
                _backupResultText.Foreground = Theme.ErrorFg;
                _backupResultText.Text = "Backup failed: " + result.ErrorMessage;
                _btnOpenLastBackup.Visibility = Visibility.Collapsed;
                _backupResultBanner.Visibility = Visibility.Visible;
            }
        }

        private void SetTunnelMode(TunnelMode mode)
        {
            _selectedTunnelMode = mode;
            UpdateSegmentVisuals(_btnQuickTunnel, _btnNamedTunnel, mode == TunnelMode.Quick);
            _txtTunnelSub.Text = mode == TunnelMode.Named ? "Named Tunnel" : "Quick Tunnel";
        }

        private void SetCsvMode(CsvExportMode mode)
        {
            _selectedCsvMode = mode;
            UpdateSegmentVisuals(_btnCsvSingle, _btnCsvFolder, mode == CsvExportMode.SingleFile);
        }

        private void ToggleLogDrawer()
        {
            _logExpanded = !_logExpanded;
            _logDrawer.Visibility = _logExpanded ? Visibility.Visible : Visibility.Collapsed;
            SetLinkButtonContent(_btnToggleLog, _logExpanded ? "Hide Activity Log" : "Activity Log",
                Icons.MakeStroke(_logExpanded ? Icons.ChevronUp : Icons.ChevronDown, Theme.TextSecondary, 14, 2.0));
            if (_logExpanded)
            {
                _logTextBox.ScrollToEnd();
            }
        }

        private void ShowAlert(string message, bool isError, string actionLabel, Action onAction)
        {
            _alertBanner.Background = isError ? Theme.ErrorBg : Theme.WarningBg;
            _alertBanner.BorderBrush = isError ? Theme.Brush("#F5C2BE") : Theme.Brush("#F6D58E");
            _alertText.Foreground = isError ? Theme.ErrorFg : Theme.WarningFg;
            _alertText.Text = message;

            if (!string.IsNullOrEmpty(actionLabel) && onAction != null)
            {
                _alertActionBtn.Visibility = Visibility.Visible;
                SetButtonLabel(_alertActionBtn, actionLabel);
                _alertActionBtn.Tag = onAction;
                _alertActionBtn.Click -= AlertActionClickHandler;
                _alertActionBtn.Click += AlertActionClickHandler;
            }
            else
            {
                _alertActionBtn.Visibility = Visibility.Collapsed;
            }

            _alertBanner.Visibility = Visibility.Visible;
        }

        private void AlertActionClickHandler(object sender, RoutedEventArgs e)
        {
            Action act = _alertActionBtn.Tag as Action;
            if (act != null) act();
        }

        private void LaunchDockerDesktop(string desktopExe)
        {
            if (string.IsNullOrEmpty(desktopExe) || !File.Exists(desktopExe)) return;
            try
            {
                AppendLog("Launching Docker Desktop...");
                Process.Start(desktopExe);
            }
            catch (Exception ex)
            {
                AppendLog("Could not launch Docker Desktop: " + ex.Message);
            }
        }

        private void PickServerFolder()
        {
            using (WinForms.FolderBrowserDialog fbd = new WinForms.FolderBrowserDialog())
            {
                fbd.Description = "Select the Bioluce server/ folder containing docker-compose.yml";
                if (fbd.ShowDialog() == WinForms.DialogResult.OK && !string.IsNullOrWhiteSpace(fbd.SelectedPath))
                {
                    _controller.SetServerDirectory(fbd.SelectedPath);
                    var _ = RefreshStatusAsync(true);
                }
            }
        }

        private void OpenPreferredUrl()
        {
            string url = !string.IsNullOrEmpty(_snapshot.PublicUrl) ? _snapshot.PublicUrl : _snapshot.LocalUrl;
            OpenUrl(url);
        }

        private void OpenUrl(string url)
        {
            if (string.IsNullOrWhiteSpace(url)) return;
            try
            {
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            catch (Exception ex)
            {
                AppendLog("Could not open browser: " + ex.Message);
            }
        }

        private void OpenBackupsDirectory()
        {
            string dir = _controller.GetBackupsDirectory();
            try
            {
                Directory.CreateDirectory(dir);
                OpenPathInExplorer(dir);
            }
            catch (Exception ex)
            {
                AppendLog("Could not open backups directory: " + ex.Message);
            }
        }

        private void RevealLastBackup()
        {
            if (string.IsNullOrEmpty(_lastBackupPath)) return;
            try
            {
                if (File.Exists(_lastBackupPath))
                {
                    Process.Start("explorer.exe", "/select,\"" + _lastBackupPath + "\"");
                }
                else if (Directory.Exists(_lastBackupPath))
                {
                    OpenPathInExplorer(_lastBackupPath);
                }
            }
            catch (Exception ex)
            {
                AppendLog("Could not reveal backup: " + ex.Message);
            }
        }

        private void OpenPathInExplorer(string path)
        {
            try
            {
                Process.Start(new ProcessStartInfo("explorer.exe", "\"" + path + "\"") { UseShellExecute = true });
            }
            catch { }
        }

        private async void CopyToClipboardWithFeedback(string text, Button button)
        {
            if (string.IsNullOrWhiteSpace(text)) return;
            try
            {
                Clipboard.SetText(text);
                AppendLog("Copied to clipboard: " + text);
                object originalContent = button.Content;
                StackPanel okPanel = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };
                okPanel.Children.Add(Icons.MakeStroke(Icons.Check, Theme.SuccessFg, 13, 2.2));
                okPanel.Children.Add(new TextBlock
                {
                    Text = "Copied",
                    Margin = new Thickness(5, 0, 0, 0),
                    Foreground = Theme.SuccessFg,
                    FontWeight = FontWeights.SemiBold,
                    FontSize = 12
                });
                button.Content = okPanel;
                await Task.Delay(1800);
                button.Content = originalContent;
            }
            catch { }
        }

        private void OnControllerLog(string msg)
        {
            Dispatcher.BeginInvoke(new Action(() => AppendLogRaw(msg)));
        }

        private void AppendLog(string msg)
        {
            AppendLogRaw(string.Format("[{0}] {1}", DateTime.Now.ToString("HH:mm:ss"), msg));
        }

        private void AppendLogRaw(string line)
        {
            if (_logBuffer.Length > 24000)
            {
                _logBuffer.Remove(0, 8000);
            }
            _logBuffer.AppendLine(line);
            if (_logTextBox != null)
            {
                _logTextBox.Text = _logBuffer.ToString();
                _logTextBox.ScrollToEnd();
            }
        }

        // =========================================================================
        // Modern Material 3 Component Builders
        // =========================================================================

        private static Border CreateCard(Thickness margin)
        {
            return new Border
            {
                Background = Theme.CardBg,
                CornerRadius = new CornerRadius(16),
                BorderBrush = Theme.BorderCard,
                BorderThickness = new Thickness(1),
                Padding = new Thickness(18, 16, 18, 16),
                Margin = margin,
                Effect = new DropShadowEffect
                {
                    BlurRadius = 10,
                    ShadowDepth = 2,
                    Opacity = 0.045,
                    Color = Color.FromRgb(15, 23, 42)
                }
            };
        }

        private static Border CreateServiceTile(string title, string subtitle, out Ellipse dot, out TextBlock statusText)
        {
            TextBlock dummy;
            return CreateServiceTile(title, subtitle, out dot, out statusText, out dummy);
        }

        private static Border CreateServiceTile(string title, string subtitle, out Ellipse dot, out TextBlock statusText, out TextBlock subtitleBlock)
        {
            Border tile = new Border
            {
                CornerRadius = new CornerRadius(12),
                Background = Theme.SurfaceSubtle,
                BorderBrush = Theme.BorderCard,
                BorderThickness = new Thickness(1),
                Padding = new Thickness(12, 10, 12, 10)
            };

            StackPanel s = new StackPanel();
            s.Children.Add(new TextBlock
            {
                Text = title,
                FontSize = 12.5,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.TextPrimary
            });

            subtitleBlock = new TextBlock
            {
                Text = subtitle,
                FontSize = 11,
                Foreground = Theme.TextMuted,
                Margin = new Thickness(0, 1, 0, 7)
            };
            s.Children.Add(subtitleBlock);

            StackPanel statusRow = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };
            dot = new Ellipse
            {
                Width = 8,
                Height = 8,
                Fill = Theme.NeutralDot,
                Margin = new Thickness(0, 0, 6, 0),
                VerticalAlignment = VerticalAlignment.Center
            };
            statusText = new TextBlock
            {
                Text = "Checking...",
                FontSize = 11.5,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.NeutralFg,
                VerticalAlignment = VerticalAlignment.Center
            };
            statusRow.Children.Add(dot);
            statusRow.Children.Add(statusText);
            s.Children.Add(statusRow);

            tile.Child = s;
            return tile;
        }

        private void SetHeaderPill(string text, Brush bg, Brush fg, Brush dotBrush)
        {
            _headerStatusPill.Background = bg;
            _headerStatusText.Text = text;
            _headerStatusText.Foreground = fg;
            _headerStatusDot.Fill = dotBrush;
        }

        private static void SetServiceTileVisual(Ellipse dot, TextBlock label, bool isHealthy, string stateText, bool isPending = false)
        {
            label.Text = stateText;
            if (isHealthy)
            {
                dot.Fill = Theme.SuccessDot;
                label.Foreground = Theme.SuccessFg;
            }
            else if (isPending || stateText.Equals("Starting", StringComparison.OrdinalIgnoreCase) || stateText.Equals("Connecting", StringComparison.OrdinalIgnoreCase))
            {
                dot.Fill = Theme.WarningDot;
                label.Foreground = Theme.WarningFg;
            }
            else
            {
                dot.Fill = Theme.NeutralDot;
                label.Foreground = Theme.NeutralFg;
            }
        }

        private static Button CreatePrimaryButton(string text, UIElement icon)
        {
            return CreateStyledButton(text, icon, Theme.Primary, Theme.PrimaryHover, Theme.PrimaryPressed, Theme.PrimaryDisabled, Theme.OnPrimary, 12, 13, FontWeights.SemiBold);
        }

        private static Button CreateTonalButton(string text, UIElement icon)
        {
            return CreateStyledButton(text, icon, Theme.SurfaceTonal, Theme.SurfaceTonalHover, Theme.SurfaceTonalPressed, Theme.NeutralBg, Theme.Primary, 12, 12.5, FontWeights.SemiBold);
        }

        private static Button CreateDangerButton(string text, UIElement icon)
        {
            return CreateStyledButton(text, icon, Theme.ErrorBg, Theme.ErrorBgHover, Theme.ErrorBgPressed, Theme.NeutralBg, Theme.ErrorFg, 12, 12.5, FontWeights.SemiBold);
        }

        private static Button CreateSmallActionButton(string text, UIElement icon, bool emphasize = false)
        {
            Button btn = CreateStyledButton(
                text,
                icon,
                emphasize ? Theme.CardBg : Theme.CardBg,
                Theme.SurfaceTonal,
                Theme.SurfaceTonalHover,
                Theme.SurfaceSubtle,
                emphasize ? Theme.Primary : Theme.TextSecondary,
                9,
                12,
                FontWeights.SemiBold);
            btn.Padding = new Thickness(10, 6, 11, 6);
            btn.BorderBrush = Theme.BorderCard;
            btn.BorderThickness = new Thickness(1);
            return btn;
        }

        private static Button CreateStyledButton(
            string text,
            UIElement icon,
            Brush bg,
            Brush hoverBg,
            Brush pressBg,
            Brush disabledBg,
            Brush fg,
            double cornerRadius,
            double fontSize,
            FontWeight weight)
        {
            StackPanel content = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };
            if (icon != null)
            {
                FrameworkElement fe = (FrameworkElement)icon;
                fe.Margin = new Thickness(0, 0, 8, 0);
                content.Children.Add(fe);
            }
            content.Children.Add(new TextBlock
            {
                Text = text,
                FontSize = fontSize,
                FontWeight = weight,
                VerticalAlignment = VerticalAlignment.Center
            });

            Button btn = new Button
            {
                Content = content,
                Background = bg,
                Foreground = fg,
                BorderThickness = new Thickness(0),
                Padding = new Thickness(14, 0, 16, 0),
                Cursor = Cursors.Hand,
                VerticalContentAlignment = VerticalAlignment.Center,
                HorizontalContentAlignment = HorizontalAlignment.Center
            };

            btn.Template = BuildRoundedButtonTemplate(cornerRadius, hoverBg, pressBg, disabledBg);
            return btn;
        }

        private static void SetButtonLabel(Button btn, string newText)
        {
            StackPanel sp = btn.Content as StackPanel;
            if (sp != null)
            {
                foreach (object child in sp.Children)
                {
                    TextBlock tb = child as TextBlock;
                    if (tb != null)
                    {
                        tb.Text = newText;
                        return;
                    }
                }
            }
            btn.Content = newText;
        }

        private static Button CreateIconCircleButton(string pathData, string tooltip, Brush iconBrush, Brush hoverBg)
        {
            Button btn = new Button
            {
                Width = 32,
                Height = 32,
                Background = Brushes.Transparent,
                BorderThickness = new Thickness(0),
                ToolTip = tooltip,
                Cursor = Cursors.Hand,
                Content = Icons.MakeStroke(pathData, iconBrush, 15, 2.0)
            };
            btn.Template = BuildRoundedButtonTemplate(16, hoverBg, hoverBg, Brushes.Transparent);
            return btn;
        }

        private static Button CreateSegmentButton(string text, bool active)
        {
            Button btn = new Button
            {
                Content = text,
                FontSize = 11.5,
                FontWeight = active ? FontWeights.SemiBold : FontWeights.Medium,
                Foreground = active ? Theme.Primary : Theme.TextSecondary,
                Background = active ? Theme.CardBg : Brushes.Transparent,
                BorderThickness = new Thickness(0),
                Padding = new Thickness(11, 5, 11, 5),
                Cursor = Cursors.Hand
            };
            btn.Template = BuildRoundedButtonTemplate(8, active ? Theme.CardBg : Theme.SurfaceTonalHover, Theme.CardBg, Brushes.Transparent);
            return btn;
        }

        private static void UpdateSegmentVisuals(Button first, Button second, bool firstActive)
        {
            ApplySegmentStyle(first, firstActive);
            ApplySegmentStyle(second, !firstActive);
        }

        private static void ApplySegmentStyle(Button btn, bool active)
        {
            btn.Background = active ? Theme.CardBg : Brushes.Transparent;
            btn.Foreground = active ? Theme.Primary : Theme.TextSecondary;
            btn.FontWeight = active ? FontWeights.SemiBold : FontWeights.Medium;
            btn.Template = BuildRoundedButtonTemplate(8, active ? Theme.CardBg : Theme.SurfaceTonalHover, Theme.CardBg, Brushes.Transparent);
        }

        private static Button CreateLinkButton(string text, UIElement trailingIcon)
        {
            Button btn = new Button
            {
                Background = Brushes.Transparent,
                Foreground = Theme.TextSecondary,
                BorderThickness = new Thickness(0),
                Padding = new Thickness(8, 3, 8, 3),
                Cursor = Cursors.Hand
            };
            btn.Template = BuildRoundedButtonTemplate(8, Theme.SurfaceTonal, Theme.SurfaceTonalHover, Brushes.Transparent);
            SetLinkButtonContent(btn, text, trailingIcon);
            return btn;
        }

        private static void SetLinkButtonContent(Button btn, string text, UIElement trailingIcon)
        {
            StackPanel sp = new StackPanel { Orientation = Orientation.Horizontal, VerticalAlignment = VerticalAlignment.Center };
            sp.Children.Add(new TextBlock
            {
                Text = text,
                FontSize = 11.5,
                FontWeight = FontWeights.SemiBold,
                Foreground = Theme.TextSecondary,
                Margin = new Thickness(0, 0, 5, 0),
                VerticalAlignment = VerticalAlignment.Center
            });
            if (trailingIcon != null) sp.Children.Add(trailingIcon);
            btn.Content = sp;
        }

        private static ControlTemplate BuildRoundedButtonTemplate(double radius, Brush hoverBg, Brush pressBg, Brush disabledBg)
        {
            ControlTemplate tpl = new ControlTemplate(typeof(Button));

            FrameworkElementFactory border = new FrameworkElementFactory(typeof(Border), "bd");
            border.SetValue(Border.CornerRadiusProperty, new CornerRadius(radius));
            border.SetValue(Border.BackgroundProperty, new TemplateBindingExtension(Control.BackgroundProperty));
            border.SetValue(Border.BorderBrushProperty, new TemplateBindingExtension(Control.BorderBrushProperty));
            border.SetValue(Border.BorderThicknessProperty, new TemplateBindingExtension(Control.BorderThicknessProperty));
            border.SetValue(Border.PaddingProperty, new TemplateBindingExtension(Control.PaddingProperty));

            FrameworkElementFactory presenter = new FrameworkElementFactory(typeof(ContentPresenter));
            presenter.SetValue(ContentPresenter.HorizontalAlignmentProperty, HorizontalAlignment.Center);
            presenter.SetValue(ContentPresenter.VerticalAlignmentProperty, VerticalAlignment.Center);
            border.AppendChild(presenter);

            tpl.VisualTree = border;

            Trigger hover = new Trigger { Property = UIElement.IsMouseOverProperty, Value = true };
            hover.Setters.Add(new Setter(Border.BackgroundProperty, hoverBg, "bd"));
            tpl.Triggers.Add(hover);

            Trigger pressed = new Trigger { Property = ButtonBase.IsPressedProperty, Value = true };
            pressed.Setters.Add(new Setter(Border.BackgroundProperty, pressBg, "bd"));
            tpl.Triggers.Add(pressed);

            Trigger disabled = new Trigger { Property = UIElement.IsEnabledProperty, Value = false };
            disabled.Setters.Add(new Setter(Border.BackgroundProperty, disabledBg, "bd"));
            disabled.Setters.Add(new Setter(UIElement.OpacityProperty, 0.58, "bd"));
            tpl.Triggers.Add(disabled);

            return tpl;
        }

        private static ProgressBar CreateModernProgressBar(bool indeterminate)
        {
            ProgressBar pb = new ProgressBar
            {
                Height = 6,
                Minimum = 0,
                Maximum = 100,
                Value = 0,
                IsIndeterminate = indeterminate,
                Foreground = Theme.Primary,
                Background = Theme.SurfaceTonal,
                BorderThickness = new Thickness(0)
            };
            return pb;
        }
    }
}
