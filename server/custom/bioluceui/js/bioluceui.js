/**
 * Bioluce Modern UI for Dolibarr 24.0.3
 * Turns every Dolibarr module into a Discord-style draggable UI component with
 * collapsible categories, custom groups, pin-to-top, compact rail, Ctrl+K quick jump,
 * draggable dashboard widgets, and server + localStorage layout persistence.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "bioluceui_workspace_layout_v1";
  var TABLE_PREFS_KEY = "bioluceui_table_prefs_v1";
  var PAGE_CACHE_KEY = "bioluceui_page_cache_v1";
  var PSGC_CACHE_KEY = "bioluceui_psgc_cache_v1";
  var DRIVE_NAV_KEY = "bioluceui_drive_nav_v1";
  var DRIVE_OPEN_NEXT_KEY = "bioluceui_drive_open_next";
  var THEME_KEY = "bioluceui_theme_v1";
  var LAYOUT_API = "/custom/bioluceui/ajax/layout.php";
  var PSGC_API = "/custom/bioluceui/ajax/psgc.php";

  function isDarkMode() {
    return document.documentElement.classList.contains("bui-dark");
  }

  function applyThemeMode(mode) {
    var dark = mode === "dark";
    document.documentElement.classList.toggle("bui-dark", dark);
    try {
      window.localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch (e) {}
    rethemeAllCharts();
  }

  // Zero-flash synchronous theme boot before <body> or Chart.js renders
  (function bootThemeSync() {
    try {
      var savedTheme = window.localStorage.getItem(THEME_KEY);
      if (!savedTheme) {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.theme) savedTheme = parsed.theme;
        }
      }
      if (savedTheme === "dark") {
        document.documentElement.classList.add("bui-dark");
      }
    } catch (e) {}
  })();

  function getChartThemeColors() {
    var dark = isDarkMode();
    return {
      dark: dark,
      tick: dark ? "#9aa0a6" : "#5f6368",
      legend: dark ? "#e8eaed" : "#444746",
      grid: dark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.07)",
      doughnutBorder: dark ? "#1b1f27" : "#ffffff",
      pointBg: dark ? "#1b1f27" : "#ffffff",
      centerTotal: dark ? "#e8eaed" : "#1f1f1f",
      centerSub: dark ? "#9aa0a6" : "#5f6368",
      tooltipBg: dark ? "rgba(15, 20, 30, 0.96)" : "rgba(24, 31, 46, 0.95)",
      tooltipBorder: dark ? "rgba(138, 180, 248, 0.22)" : "rgba(255, 255, 255, 0.10)"
    };
  }

  function rethemeAllCharts() {
    if (typeof window.Chart === "undefined") return;
    var ct = getChartThemeColors();
    try {
      if (window.Chart.defaults) {
        window.Chart.defaults.color = ct.tick;
        window.Chart.defaults.borderColor = ct.grid;
        if (window.Chart.defaults.plugins && window.Chart.defaults.plugins.legend && window.Chart.defaults.plugins.legend.labels) {
          window.Chart.defaults.plugins.legend.labels.color = ct.legend;
        }
      }
      var instMap = window.Chart.instances;
      if (!instMap) return;
      var keys = Object.keys(instMap);
      for (var i = 0; i < keys.length; i++) {
        var ch = instMap[keys[i]];
        var rawCfg = ch && ch.config && ch.config._config;
        if (!ch || !rawCfg) continue;
        var rawOpts = rawCfg.options || (rawCfg.options = {});
        var type = (rawCfg.type || "").toLowerCase();

        if (rawOpts.plugins && rawOpts.plugins.legend && rawOpts.plugins.legend.labels) {
          rawOpts.plugins.legend.labels.color = ct.legend;
        }
        if (rawOpts.plugins && rawOpts.plugins.tooltip) {
          rawOpts.plugins.tooltip.backgroundColor = ct.tooltipBg;
          rawOpts.plugins.tooltip.borderColor = ct.tooltipBorder;
        }
        if (rawOpts.scales) {
          if (rawOpts.scales.x && rawOpts.scales.x.ticks) rawOpts.scales.x.ticks.color = ct.tick;
          if (rawOpts.scales.y) {
            if (rawOpts.scales.y.ticks) rawOpts.scales.y.ticks.color = ct.tick;
            if (rawOpts.scales.y.grid) rawOpts.scales.y.grid.color = ct.grid;
          }
        }
        var dsets = (ch.data && Array.isArray(ch.data.datasets)) ? ch.data.datasets : [];
        for (var d = 0; d < dsets.length; d++) {
          var ds = dsets[d];
          var dsType = (ds.type || type).toLowerCase();
          if (dsType === "doughnut" || dsType === "pie" || dsType === "polararea") {
            ds.borderColor = ct.doughnutBorder;
          } else if (dsType === "line") {
            ds.pointBackgroundColor = ct.pointBg;
          }
        }
        if (ch.config && typeof ch.config.clearCache === "function") {
          ch.config.clearCache();
        }
        ch.update("none");
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     Modern Material Design 3 Chart.js v3 Engine
     Runs synchronously right after chart.min.js and BEFORE Dolibarr's inline
     `new Chart(...)` scripts so every graph across dashboards & stats pages
     renders with modern rounded bars, smooth gradient curves, sleek doughnuts,
     subtle dashed gridlines, circular legends, and elevated interactive tooltips.
     ------------------------------------------------------------------------ */
  (function initModernChartEngine() {
    if (typeof window.Chart === "undefined" || !window.Chart.defaults) return;
    if (window.__buiChartEngineReady) return;
    window.__buiChartEngineReady = true;

    var ChartRef = window.Chart;
    var FONT_STACK = '"Google Sans", "Roboto", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

    // Harmonious Google Material 3 Data-Viz Palette
    var PALETTE = [
      { solid: "#1a73e8", hover: "#1557b0", rgb: "26, 115, 232" },  // Google Blue
      { solid: "#00897b", hover: "#00695c", rgb: "0, 137, 123" },   // Material Teal
      { solid: "#f9ab00", hover: "#e37400", rgb: "249, 171, 0" },   // Material Amber
      { solid: "#7b61ff", hover: "#5e43f3", rgb: "123, 97, 255" },  // Material Violet
      { solid: "#e94235", hover: "#c5221f", rgb: "233, 66, 53" },   // Material Coral
      { solid: "#00acc1", hover: "#00838f", rgb: "0, 172, 193" },   // Material Cyan
      { solid: "#1e8e3e", hover: "#137333", rgb: "30, 142, 62" },   // Material Emerald
      { solid: "#d81b60", hover: "#ad1457", rgb: "216, 27, 96" }    // Material Rose
    ];

    function getPaletteEntry(idx) {
      return PALETTE[idx % PALETTE.length];
    }

    function makeVerticalGradient(ctx, chartArea, rgbStr, topAlpha, botAlpha) {
      if (!ctx || !chartArea) return "rgba(" + rgbStr + ", " + topAlpha + ")";
      var g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
      g.addColorStop(0, "rgba(" + rgbStr + ", " + topAlpha + ")");
      g.addColorStop(1, "rgba(" + rgbStr + ", " + botAlpha + ")");
      return g;
    }

    function compactTick(val) {
      var n = Number(val);
      if (isNaN(n)) return val;
      var abs = Math.abs(n);
      if (abs >= 1000000) return (n / 1000000).toFixed(abs >= 10000000 ? 0 : 1).replace(/\.0$/, "") + "M";
      if (abs >= 10000) return (n / 1000).toFixed(0) + "k";
      if (abs >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
      return val;
    }

    // Global Chart.js v3 Defaults
    var initCt = getChartThemeColors();
    try {
      ChartRef.defaults.font.family = FONT_STACK;
      ChartRef.defaults.font.size = 11.5;
      ChartRef.defaults.color = initCt.tick;
      ChartRef.defaults.borderColor = initCt.grid;
      ChartRef.defaults.animation = {
        duration: 460,
        easing: "easeOutQuart"
      };
      if (ChartRef.defaults.plugins && ChartRef.defaults.plugins.tooltip) {
        var tt = ChartRef.defaults.plugins.tooltip;
        tt.backgroundColor = initCt.tooltipBg;
        tt.titleColor = "#f8fafc";
        tt.bodyColor = "#e2e8f0";
        tt.borderColor = initCt.tooltipBorder;
        tt.borderWidth = 1;
        tt.cornerRadius = 10;
        tt.padding = 11;
        tt.boxPadding = 6;
        tt.usePointStyle = true;
        tt.titleFont = { family: FONT_STACK, size: 12, weight: "600" };
        tt.bodyFont = { family: FONT_STACK, size: 12, weight: "500" };
      }
      if (ChartRef.defaults.plugins && ChartRef.defaults.plugins.legend && ChartRef.defaults.plugins.legend.labels) {
        ChartRef.defaults.plugins.legend.labels.usePointStyle = true;
        ChartRef.defaults.plugins.legend.labels.pointStyle = "circle";
        ChartRef.defaults.plugins.legend.labels.boxWidth = 8;
        ChartRef.defaults.plugins.legend.labels.boxHeight = 8;
        ChartRef.defaults.plugins.legend.labels.padding = 14;
        ChartRef.defaults.plugins.legend.labels.color = initCt.legend;
        ChartRef.defaults.plugins.legend.labels.font = { family: FONT_STACK, size: 11.5, weight: "500" };
      }
    } catch (e) {}

    // Global Plugin: Modernizes Every Chart Instance via Plain _config (Never Mutates Proxy!)
    var modernPlugin = {
      id: "bioluceModernCharts",
      beforeInit: function (chart) {
        var rawCfg = chart && chart.config && chart.config._config;
        if (!rawCfg) return;
        var ct = getChartThemeColors();
        var type = (rawCfg.type || "").toLowerCase();
        var opts = rawCfg.options;
        if (!opts || typeof opts !== "object") {
          opts = {};
          rawCfg.options = opts;
        }
        var data = rawCfg.data || {};
        var datasets = Array.isArray(data.datasets) ? data.datasets : [];

        // Ensure responsive fluid sizing inside modern cards
        opts.responsive = true;
        opts.maintainAspectRatio = false;

        // Modern legend & tooltip polish
        if (!opts.plugins || typeof opts.plugins !== "object") opts.plugins = {};
        if (opts.plugins.legend && opts.plugins.legend.display !== false) {
          if (!opts.plugins.legend.labels || typeof opts.plugins.legend.labels !== "object") {
            opts.plugins.legend.labels = {};
          }
          opts.plugins.legend.labels.usePointStyle = true;
          opts.plugins.legend.labels.pointStyle = "circle";
          opts.plugins.legend.labels.boxWidth = 8;
          opts.plugins.legend.labels.boxHeight = 8;
          opts.plugins.legend.labels.padding = 12;
          opts.plugins.legend.labels.color = ct.legend;
          if (opts.plugins.legend.maxWidth && opts.plugins.legend.maxWidth < 200) {
            delete opts.plugins.legend.maxWidth;
          }
        }

        if (!opts.plugins.tooltip || typeof opts.plugins.tooltip !== "object") opts.plugins.tooltip = {};
        opts.plugins.tooltip.backgroundColor = ct.tooltipBg;
        opts.plugins.tooltip.titleColor = "#f8fafc";
        opts.plugins.tooltip.bodyColor = "#e2e8f0";
        opts.plugins.tooltip.borderColor = ct.tooltipBorder;
        opts.plugins.tooltip.borderWidth = 1;
        opts.plugins.tooltip.cornerRadius = 10;
        opts.plugins.tooltip.padding = 11;
        opts.plugins.tooltip.boxPadding = 6;
        opts.plugins.tooltip.usePointStyle = true;

        if (type === "bar" || type === "line") {
          if (!opts.interaction) opts.interaction = { mode: "index", intersect: false };
          if (!opts.scales || typeof opts.scales !== "object") opts.scales = {};

          if (!opts.scales.x || typeof opts.scales.x !== "object") opts.scales.x = {};
          if (!opts.scales.x.grid || typeof opts.scales.x.grid !== "object") opts.scales.x.grid = {};
          opts.scales.x.grid.display = false;
          opts.scales.x.grid.drawBorder = false;
          if (!opts.scales.x.ticks || typeof opts.scales.x.ticks !== "object") opts.scales.x.ticks = {};
          opts.scales.x.ticks.color = ct.tick;
          opts.scales.x.ticks.padding = 6;
          opts.scales.x.ticks.font = { family: FONT_STACK, size: 11, weight: "500" };

          if (!opts.scales.y || typeof opts.scales.y !== "object") opts.scales.y = {};
          if (!opts.scales.y.grid || typeof opts.scales.y.grid !== "object") opts.scales.y.grid = {};
          opts.scales.y.grid.color = ct.grid;
          opts.scales.y.grid.drawBorder = false;
          opts.scales.y.grid.borderDash = [3, 3];
          if (!opts.scales.y.ticks || typeof opts.scales.y.ticks !== "object") opts.scales.y.ticks = {};
          opts.scales.y.ticks.color = ct.tick;
          opts.scales.y.ticks.padding = 8;
          opts.scales.y.ticks.maxTicksLimit = 6;
          opts.scales.y.ticks.font = { family: FONT_STACK, size: 11, weight: "500" };
          if (!opts.scales.y.ticks.callback) {
            opts.scales.y.ticks.callback = compactTick;
          }
        }

        if (type === "doughnut" || type === "pie") {
          if (!opts.cutout && type === "doughnut") {
            opts.cutout = "66%";
          }
          if (!opts.layout) opts.layout = { padding: 6 };
        }

        // Restyle every dataset to Material 3 aesthetics
        for (var i = 0; i < datasets.length; i++) {
          var ds = datasets[i];
          var dsType = (ds.type || type).toLowerCase();
          var pal = getPaletteEntry(i);

          if (dsType === "bar") {
            ds.backgroundColor = pal.solid;
            ds.hoverBackgroundColor = pal.hover;
            ds.borderColor = "transparent";
            ds.borderWidth = 0;
            ds.borderRadius = 6;
            ds.borderSkipped = "bottom";
            ds.maxBarThickness = 26;
            ds.barPercentage = 0.72;
            ds.categoryPercentage = 0.78;
          } else if (dsType === "line") {
            var rgbStr = pal.rgb;
            ds.borderColor = pal.solid;
            ds.borderWidth = 2.5;
            ds.tension = 0.38;
            ds.pointBackgroundColor = ct.pointBg;
            ds.pointBorderColor = pal.solid;
            ds.pointBorderWidth = 2;
            ds.pointRadius = (Array.isArray(ds.data) && ds.data.length <= 14) ? 3 : 0;
            ds.pointHoverRadius = 5.5;
            ds.pointHoverBackgroundColor = pal.solid;
            ds.pointHoverBorderColor = "#ffffff";
            ds.pointHoverBorderWidth = 2;
            if (ds.fill !== false) {
              ds.fill = "origin";
              ds.backgroundColor = (function (rgb) {
                return function (context) {
                  var c = context.chart;
                  return makeVerticalGradient(c.ctx, c.chartArea, rgb, 0.24, 0.0);
                };
              })(rgbStr);
            }
          } else if (dsType === "doughnut" || dsType === "pie" || dsType === "polararea") {
            var len = Array.isArray(ds.data) ? ds.data.length : 1;
            var colors = [];
            var hovers = [];
            for (var k = 0; k < len; k++) {
              var p = getPaletteEntry(k);
              colors.push(p.solid);
              hovers.push(p.hover);
            }
            ds.backgroundColor = colors;
            ds.hoverBackgroundColor = hovers;
            ds.borderColor = ct.doughnutBorder;
            ds.borderWidth = 2.5;
            ds.borderRadius = 5;
            ds.hoverOffset = 6;
          }
        }

        // Clear Chart.js v3 resolver cache so newly added options take effect immediately
        if (chart.config && typeof chart.config.clearCache === "function") {
          chart.config.clearCache();
        }
      },

      // Crisp Material 3 Center Summary on Full Doughnut Charts (skips semicircles)
      afterDraw: function (chart) {
        var rawCfg = chart && chart.config && chart.config._config;
        if (!rawCfg || (rawCfg.type || "").toLowerCase() !== "doughnut") return;
        var opts = rawCfg.options || {};
        if (opts.circumference && opts.circumference <= 185) return;
        var meta = chart.getDatasetMeta && chart.getDatasetMeta(0);
        if (!meta || !meta.data || !meta.data.length) return;
        var ds = rawCfg.data && rawCfg.data.datasets && rawCfg.data.datasets[0];
        if (!ds || !Array.isArray(ds.data)) return;

        var total = 0;
        for (var i = 0; i < ds.data.length; i++) {
          var v = Number(ds.data[i]);
          if (!isNaN(v) && chart.getDataVisibility(i)) total += v;
        }
        if (total <= 0) return;

        var area = chart.chartArea;
        if (!area || (area.bottom - area.top) < 110) return;
        var ct = getChartThemeColors();
        var cx = (area.left + area.right) / 2;
        var cy = (area.top + area.bottom) / 2;
        var ctx = chart.ctx;
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = ct.centerTotal;
        ctx.font = "600 18px " + FONT_STACK;
        ctx.fillText(compactTick(Math.round(total * 100) / 100), cx, cy - 6);
        ctx.fillStyle = ct.centerSub;
        ctx.font = "500 11px " + FONT_STACK;
        ctx.fillText("Total", cx, cy + 12);
        ctx.restore();
      }
    };

    if (typeof ChartRef.register === "function") {
      ChartRef.register(modernPlugin);
    }
  })();

  /* ------------------------------------------------------------------------
     Official Google Material Icons (24x24 Outlined/Filled Paths, Zero CDN)
     ------------------------------------------------------------------------ */
  function matIcon(pathD, size) {
    var s = size || 20;
    return '<svg class="bui-mat-icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + pathD + '"/></svg>';
  }

  var ICONS = {
    home: matIcon("M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8h5zm2-14.19 5 4.5V18h-1v-6H8v6H7v-7.69l5-4.5z", 20),
    companies: matIcon("M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z", 20),
    products: matIcon("M20 6h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10-2h4v2h-4V4zm10 16H4V8h16v12z", 20),
    mrp: matIcon("M22 22H2V10l7-3v2l5-2v3h3l1-8h3l1 8v12zM12 18v-4h-2v4h2zm-4 0v-4H6v4h2zm10 0v-4h-2v4h2z", 20),
    commercial: matIcon("M20 6h-3V4c0-1.11-.89-2-2-2H9c-1.11 0-2 .89-2 2v2H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zM9 4h6v2H9V4zm11 15H4V8h16v11z", 20),
    billing: matIcon("M19.5 3.5 18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2v14H3v3c0 1.66 1.34 3 3 3h12c1.66 0 3-1.34 3-3V2l-1.5 1.5zM15 20H6c-.55 0-1-.45-1-1v-1h10v2zm4-1c0 .55-.45 1-1 1s-1-.45-1-1v-3H8V5h11v14zM9 7h6v2H9zm0 3h6v2H9z", 20),
    bank: matIcon("M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z", 20),
    accountancy: matIcon("M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7zm4-3h2v10h-2zm4 6h2v4h-2z", 20),
    project: matIcon("M3 13h8V3H3v10zm2-8h4v6H5V5zm8 16h8V11h-8v10zm2-8h4v6h-4v-6zM13 3v6h8V3h-8zm6 4h-4V5h4v2zM3 21h8v-6H3v6zm2-4h4v2H5v-2z", 20),
    hrm: matIcon("M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z", 20),
    ecm: matIcon("M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2zm10 14H4V6h5.17l2 2H20v10z", 20),
    agenda: matIcon("M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z", 20),
    ticket: matIcon("M22 10V6c0-1.11-.9-2-2-2H4c-1.1 0-1.99.89-1.99 2v4c1.1 0 1.99.9 1.99 2s-.89 2-2 2v4c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2v-4c-1.1 0-2-.9-2-2s.9-2 2-2zm-2-1.46c-1.19.69-2 1.99-2 3.46s.81 2.77 2 3.46V18H4v-2.54c1.19-.69 2-1.99 2-3.46 0-1.48-.8-2.77-1.99-3.46L4 6h16v2.54z", 20),
    tools: matIcon("M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z", 19),
    members: matIcon("M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z", 20),
    website: matIcon("M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z", 20),
    takepos: matIcon("M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z", 20),
    default: matIcon("M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27-7.38 5.74zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z", 20),

    /* Google Material UI Action & Chrome Icons */
    chevron: '<svg class="bui-chevron" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>',
    expandMore: '<svg class="bui-caret-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>',
    chevronRight: matIcon("M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z", 18),
    grip: matIcon("M11 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-2-8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 4c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z", 16),
    pin: matIcon("M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z", 16),
    up: matIcon("M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6z", 16),
    down: matIcon("M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z", 16),
    plus: matIcon("M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z", 22),
    sidebar: matIcon("M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z", 20),
    reset: matIcon("M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z", 18),
    trash: matIcon("M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z", 15),
    menu: matIcon("M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z", 22),
    search: matIcon("M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z", 20),
    settings: matIcon("M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.31-.07.63-.07.94s.02.63.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z", 20),
    starOutline: matIcon("M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z", 21),
    print: matIcon("M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z", 20),
    helpOutline: matIcon("M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z", 21),
    person: matIcon("M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z", 18),
    badge: matIcon("M20 7h-5V4c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v3H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zm-9-3h2v5h-2V4zm9 16H4V9h5c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2h5v11zm-10-4h4v2h-4v-2zm0-3h4v2h-4v-2z", 18),
    logout: matIcon("M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z", 18),
    business: matIcon("M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10z", 18),
    info: matIcon("M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z", 18),
    verified: matIcon("M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z", 15),
    schedule: matIcon("M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z", 14),
    darkMode: matIcon("M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z", 20),
    lightMode: matIcon("M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z", 20),
    columns: matIcon("M14.67 5v14H9.33V5h5.34zm1 14H21V5h-5.33v14zm-7.34 0V5H3v14h5.33z", 16),
    visibilityOff: matIcon("M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78 3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z", 14),
    folder: matIcon("M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z", 20),
    folderOpen: matIcon("M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z", 20),
    fileDoc: matIcon("M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z", 20),
    addCircle: matIcon("M13 7h-2v4H7v2h4v4h2v-4h4v-2h-4V7zm-1-5C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z", 20),
    listAlt: matIcon("M19 5v14H5V5h14m1.1-2H3.9c-.5 0-.9.4-.9.9v16.2c0 .4.4.9.9.9h16.2c.4 0 .9-.5.9-.9V3.9c0-.5-.5-.9-.9-.9zM11 7h6v2h-6V7zm0 4h6v2h-6v-2zm0 4h6v2h-6v-2zM7 7h2v2H7V7zm0 4h2v2H7v-2zm0 4h2v2H7v-2z", 20),
    barChart: matIcon("M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z", 20),
    gridView: matIcon("M3 3v8h8V3H3zm6 6H5V5h4v4zm-6 4v8h8v-8H3zm6 6H5v-4h4v4zm4-16v8h8V3h-8zm6 6h-4V5h4v4zm-6 4v8h8v-8h-8zm6 6h-4v-4h4v4z", 18),
    viewList: matIcon("M4 14h4v-4H4v4zm0 5h4v-4H4v4zM4 9h4V5H4v4zm5 5h12v-4H9v4zm0 5h12v-4H9v4zM9 5v4h12V5H9z", 18),
    arrowBack: matIcon("M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z", 16)
  };

  function getIconForModule(id) {
    var key = (id || "").toLowerCase();
    if (ICONS[key]) return ICONS[key];
    if (key.indexOf("comp") >= 0 || key.indexOf("soc") >= 0) return ICONS.companies;
    if (key.indexOf("prod") >= 0 || key.indexOf("stock") >= 0) return ICONS.products;
    if (key.indexOf("bill") >= 0 || key.indexOf("fact") >= 0 || key.indexOf("inv") >= 0) return ICONS.billing;
    if (key.indexOf("bank") >= 0) return ICONS.bank;
    if (key.indexOf("acc") >= 0 || key.indexOf("compta") >= 0) return ICONS.accountancy;
    if (key.indexOf("proj") >= 0) return ICONS.project;
    if (key.indexOf("hrm") >= 0 || key.indexOf("user") >= 0 || key.indexOf("holi") >= 0) return ICONS.hrm;
    if (key.indexOf("ecm") >= 0 || key.indexOf("doc") >= 0) return ICONS.ecm;
    if (key.indexOf("agen") >= 0 || key.indexOf("cal") >= 0) return ICONS.agenda;
    if (key.indexOf("tick") >= 0) return ICONS.ticket;
    if (key.indexOf("tool") >= 0 || key.indexOf("admin") >= 0) return ICONS.tools;
    if (key.indexOf("comm") >= 0 || key.indexOf("prop") >= 0) return ICONS.commercial;
    if (key.indexOf("web") >= 0) return ICONS.website;
    if (key.indexOf("pos") >= 0) return ICONS.takepos;
    return ICONS.default;
  }

  function showToast(msg) {
    var toast = document.getElementById("bui-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "bui-toast";
      toast.className = "bui-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("bui-toast-show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove("bui-toast-show");
    }, 2200);
  }

  /* ------------------------------------------------------------------------
     Extract Live Modules & Submenus from Dolibarr DOM
     ------------------------------------------------------------------------ */
  function extractModulesFromDom() {
    var container = document.querySelector("#tmenu_tooltip ul.tmenu, #tmenu_tooltipinvert ul.tmenu");
    if (!container) return [];

    var items = container.querySelectorAll("li");
    var modules = [];

    for (var i = 0; i < items.length; i++) {
      var li = items[i];
      if (li.classList.contains("menuhider")) continue;

      var labelLink = li.querySelector("a.tmenulabel") || li.querySelector("a.tmenuimage");
      if (!labelLink) continue;

      var href = labelLink.getAttribute("href") || "#";
      var rawId = (li.id || "").replace(/^mainmenutd_/, "") || (labelLink.id || "").replace(/^mainmenua_/, "") || ("mod_" + i);
      var spanText = li.querySelector(".mainmenuaspan");
      var title = (spanText ? spanText.textContent : (labelLink.getAttribute("title") || labelLink.textContent || rawId)).trim();
      var active = li.classList.contains("tmenusel") || (labelLink.className && labelLink.className.indexOf("tmenusel") >= 0);

      if (!title) continue;
      modules.push({
        id: rawId,
        title: title,
        href: href,
        target: labelLink.getAttribute("target") || "",
        active: active
      });
    }

    return modules;
  }

  function extractLeftSubmenus() {
    var leftRoot = document.querySelector("#id-left .vmenu");
    if (!leftRoot) return [];

    var sections = [];
    var blocks = leftRoot.querySelectorAll(".blockvmenupair, .blockvmenuimpair, .blockvmenufirst, .blockvmenulast");
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      var titleEl = block.querySelector(".menu_titre a, .menu_titre");
      var links = block.querySelectorAll(".menu_contenu a.vsmenu, .menu_contenu a");
      var secTitle = titleEl ? titleEl.textContent.trim() : "";
      var secHref = titleEl && titleEl.tagName === "A" ? titleEl.getAttribute("href") : "";
      var entries = [];

      for (var j = 0; j < links.length; j++) {
        var a = links[j];
        var txt = a.textContent.trim();
        var href = a.getAttribute("href");
        if (txt && href && href !== "#") {
          entries.push({ title: txt, href: href });
        }
      }

      if (secTitle || entries.length > 0) {
        sections.push({ title: secTitle, href: secHref, entries: entries });
      }
    }
    return sections;
  }

  /* ------------------------------------------------------------------------
     Layout State (Discord-Style Groups + Module Order + Pinned + Compact)
     ------------------------------------------------------------------------ */
  function buildDefaultLayout(modules) {
    var coreIds = ["home", "companies", "products", "mrp", "project"];
    var financeIds = ["commercial", "billing", "bank", "accountancy", "takepos"];

    var pinned = [];
    var core = [];
    var finance = [];
    var workspace = [];

    modules.forEach(function (m) {
      var id = m.id.toLowerCase();
      if (id === "home") {
        pinned.push(m.id);
      } else if (coreIds.indexOf(id) >= 0) {
        core.push(m.id);
      } else if (financeIds.indexOf(id) >= 0) {
        finance.push(m.id);
      } else {
        workspace.push(m.id);
      }
    });

    return {
      compact: false,
      theme: isDarkMode() ? "dark" : "light",
      driveNavMode: true,
      driveViewStyle: "grid",
      groups: [
        { id: "pinned", name: "Pinned", collapsed: false, items: pinned, system: true },
        { id: "core", name: "Operations", collapsed: false, items: core, system: true },
        { id: "finance", name: "Sales & Finance", collapsed: false, items: finance, system: true },
        { id: "workspace", name: "Workspace & Tools", collapsed: false, items: workspace, system: true }
      ],
      widgetOrder: [],
      pinnedWidgets: [],
      tablePrefs: {}
    };
  }

  function reconcileLayout(layout, modules) {
    var moduleIds = modules.map(function (m) { return m.id; });
    if (!layout || !Array.isArray(layout.groups) || layout.groups.length === 0) {
      return buildDefaultLayout(modules);
    }
    if (!Array.isArray(layout.widgetOrder)) layout.widgetOrder = [];
    if (!Array.isArray(layout.pinnedWidgets)) layout.pinnedWidgets = [];
    if (!layout.tablePrefs || typeof layout.tablePrefs !== "object" || Array.isArray(layout.tablePrefs)) {
      layout.tablePrefs = {};
    }
    if (layout.theme !== "dark" && layout.theme !== "light") {
      layout.theme = isDarkMode() ? "dark" : "light";
    }
    if (typeof layout.driveNavMode !== "boolean") {
      try {
        var savedDrive = window.localStorage.getItem(DRIVE_NAV_KEY);
        layout.driveNavMode = savedDrive === "off" ? false : true;
      } catch (e) {
        layout.driveNavMode = true;
      }
    }
    if (layout.driveViewStyle !== "grid" && layout.driveViewStyle !== "list") {
      layout.driveViewStyle = "grid";
    }

    var seen = {};
    layout.groups.forEach(function (g) {
      if (!Array.isArray(g.items)) g.items = [];
      g.items = g.items.filter(function (id) {
        if (moduleIds.indexOf(id) >= 0 && !seen[id]) {
          seen[id] = true;
          return true;
        }
        return false;
      });
    });

    // Append any newly enabled Dolibarr modules into the last group
    var targetGroup = layout.groups[layout.groups.length - 1];
    moduleIds.forEach(function (id) {
      if (!seen[id]) {
        targetGroup.items.push(id);
        seen[id] = true;
      }
    });

    return layout;
  }

  function loadLocalLayout() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function getCsrfToken() {
    var meta = document.querySelector('meta[name="anti-csrf-newtoken"]');
    return meta ? (meta.getAttribute("content") || "") : "";
  }

  var _saveTimer = null;
  function saveLayout(layout, notify) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
    } catch (e) {}

    clearTimeout(_saveTimer);
    _saveTimer = setTimeout(function () {
      if (window.fetch && window.location.protocol !== "file:") {
        var token = getCsrfToken();
        var url = token ? LAYOUT_API + "?token=" + encodeURIComponent(token) : LAYOUT_API;
        window.fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(layout)
        }).catch(function () {});
      }
    }, 350);

    if (notify) {
      showToast(notify);
    }
  }

  function fetchServerLayout(callback) {
    if (!window.fetch || window.location.protocol === "file:") return;
    window.fetch(LAYOUT_API, { credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.ok && data.layout) {
          callback(data.layout);
        }
      })
      .catch(function () {});
  }

  /* ------------------------------------------------------------------------
     Render & Bind Discord-Style Draggable Dock
     ------------------------------------------------------------------------ */
  function initWorkspace() {
    if (document.getElementById("login_line1")) {
      document.body.classList.add("bui-login-page");
      // Floating Night Mode toggle on the login page
      var loginThemeBtn = document.createElement("button");
      loginThemeBtn.type = "button";
      loginThemeBtn.className = "bui-theme-toggle-btn bui-login-theme-btn";
      function syncLoginThemeBtn() {
        var dark = isDarkMode();
        loginThemeBtn.innerHTML = dark ? ICONS.lightMode : ICONS.darkMode;
        loginThemeBtn.title = dark ? "Switch to Light Mode" : "Switch to Night Mode";
        loginThemeBtn.setAttribute("aria-label", loginThemeBtn.title);
      }
      syncLoginThemeBtn();
      loginThemeBtn.addEventListener("click", function () {
        applyThemeMode(isDarkMode() ? "light" : "dark");
        syncLoginThemeBtn();
      });
      document.body.appendChild(loginThemeBtn);
      return;
    }

    var modules = extractModulesFromDom();
    if (modules.length === 0) return;

    var moduleMap = {};
    var activeModule = modules[0];
    modules.forEach(function (m) {
      moduleMap[m.id] = m;
      if (m.active) activeModule = m;
    });

    var submenus = extractLeftSubmenus();
    var layout = reconcileLayout(loadLocalLayout(), modules);
    var filterQuery = "";
    var editMode = false;
    var dragState = null;

    document.body.classList.add("bui-enabled");
    if (submenus.length > 0 && !document.querySelector("#id-left form.searchform")) {
      document.body.classList.add("bui-left-migrated");
    }
    if (layout.compact) {
      document.body.classList.add("bui-dock-is-compact");
    }

    // Mobile backdrop overlay
    var overlay = document.createElement("div");
    overlay.className = "bui-dock-overlay";
    overlay.addEventListener("click", function () {
      document.body.classList.remove("bui-mobile-open");
    });
    document.body.appendChild(overlay);

    // Build Left Material 3 Navigation Drawer / Compact Rail (Gmail Style)
    var dock = document.createElement("aside");
    dock.className = "bui-dock";
    dock.setAttribute("aria-label", "Bioluce Modular Navigation");

    // Gmail-Style Material 3 Extended FAB ("+ New Group")
    var fabWrap = document.createElement("div");
    fabWrap.className = "bui-fab-wrap";
    fabWrap.innerHTML =
      '<button type="button" class="bui-fab-btn" id="bui-new-group-btn" title="Create custom module group">' +
        ICONS.plus + '<span class="bui-fab-label">New Group</span>' +
      '</button>';
    dock.appendChild(fabWrap);

    // Dock Scrollable Groups Container
    var scrollArea = document.createElement("div");
    scrollArea.className = "bui-dock-scroll";
    dock.appendChild(scrollArea);

    // Dock Footer Actions (Move Mode, Reset — Stacks Cleanly in Compact Rail)
    var footer = document.createElement("div");
    footer.className = "bui-dock-footer";
    footer.innerHTML =
      '<button type="button" class="bui-footer-btn" id="bui-edit-btn" title="Toggle reorder controls">' +
        ICONS.grip + '<span class="bui-dock-footer-text">Move</span>' +
      '</button>' +
      '<button type="button" class="bui-icon-btn" id="bui-reset-btn" title="Reset default workspace layout">' +
        ICONS.reset +
      '</button>';
    dock.appendChild(footer);
    document.body.appendChild(dock);

    // Enhance Full-Width Gmail Material 3 Top App Bar (Zero Icon Overlap!)
    var syncThemeControls = null;
    var syncDriveNavControls = null;
    var toggleDriveNavModeFn = null;
    var topHeader = document.getElementById("id-top");
    if (topHeader) {
      var topLeft = document.createElement("div");
      topLeft.className = "bui-topbar-left";
      topLeft.innerHTML =
        '<button type="button" class="bui-rail-toggle-btn" id="bui-rail-toggle-btn" title="Toggle navigation rail" aria-label="Toggle navigation">' + ICONS.menu + '</button>' +
        '<a class="bui-brand" href="' + (moduleMap.home ? moduleMap.home.href : "/index.php") + '">' +
          '<span class="bui-brand-mark">BL</span>' +
          '<span class="bui-brand-text"><span class="bui-brand-title">Bioluce</span></span>' +
        '</a>';

      var topCenter = document.createElement("div");
      topCenter.className = "bui-topbar-center";
      topCenter.innerHTML =
        '<div class="bui-gmail-search-shell">' +
          '<span class="bui-gmail-search-icon">' + ICONS.search + '</span>' +
          '<input type="search" id="bui-gmail-search-input" class="bui-gmail-search-input" placeholder="Search modules..." aria-label="Search modules" autocomplete="off" />' +
          '<button type="button" class="bui-kbd-chip bui-hide-mobile" id="bui-quickjump-btn" title="Open Quick Jump">Ctrl+K</button>' +
        '</div>';

      var topRight = document.createElement("div");
      topRight.className = "bui-topbar-right";
      var activePill = document.createElement("span");
      activePill.className = "bui-active-pill bui-hide-mobile";
      activePill.innerHTML = getIconForModule(activeModule.id) + '<span>' + escapeHtml(activeModule.title) + '</span>';
      topRight.appendChild(activePill);

      // Google Drive Folder Navigation Mode Toggle (On/Off — Reverts to Classic Sidebar Anytime)
      var driveToggleBtn = document.createElement("button");
      driveToggleBtn.type = "button";
      driveToggleBtn.id = "bui-drive-toggle-btn";
      driveToggleBtn.className = "bui-theme-toggle-btn bui-drive-toggle-btn";
      topRight.appendChild(driveToggleBtn);

      // Gmail-Style Night Mode Toggle Button (Material 3 Dark/Light Switch)
      var themeBtn = document.createElement("button");
      themeBtn.type = "button";
      themeBtn.id = "bui-theme-toggle-btn";
      themeBtn.className = "bui-theme-toggle-btn";
      topRight.appendChild(themeBtn);

      // Gmail-Style Settings Gear Button -> Dolibarr Modules & Applications Setup
      var isSettingsPage = window.location.pathname.indexOf("/admin/") >= 0;
      var settingsUrl = window.location.protocol === "file:" ? "#settings-modules" : "/admin/modules.php?mainmenu=home";
      var settingsBtn = document.createElement("a");
      settingsBtn.id = "bui-settings-btn";
      settingsBtn.className = "bui-settings-btn" + (isSettingsPage ? " bui-settings-active" : "");
      settingsBtn.href = settingsUrl;
      settingsBtn.title = "Dolibarr Modules & Settings";
      settingsBtn.setAttribute("aria-label", "Dolibarr Modules and Settings");
      settingsBtn.innerHTML = ICONS.settings;
      if (window.location.protocol === "file:") {
        settingsBtn.addEventListener("click", function (ev) {
          ev.preventDefault();
          showToast("Opens /admin/modules.php in live Dolibarr");
        });
      }
      topRight.appendChild(settingsBtn);

      syncDriveNavControls = function () {
        var enabled = !!layout.driveNavMode;
        document.body.classList.toggle("bui-drive-mode", enabled);
        if (driveToggleBtn) {
          driveToggleBtn.innerHTML = enabled ? ICONS.folderOpen : ICONS.folder;
          driveToggleBtn.classList.toggle("bui-settings-active", enabled);
          driveToggleBtn.title = enabled
            ? "Folder Navigation (Drive style): ON — Click to revert to Classic Sidebar"
            : "Folder Navigation (Drive style): OFF — Click to enable Google Drive folders";
          driveToggleBtn.setAttribute("aria-label", driveToggleBtn.title);
          driveToggleBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
        }
        var menuDriveRow = document.getElementById("bui-account-drive-toggle");
        if (menuDriveRow) {
          var badgeSlot = menuDriveRow.querySelector(".bui-theme-state-pill");
          if (badgeSlot) badgeSlot.textContent = enabled ? "On" : "Off";
        }
      };

      toggleDriveNavModeFn = function () {
        layout.driveNavMode = !layout.driveNavMode;
        try {
          window.localStorage.setItem(DRIVE_NAV_KEY, layout.driveNavMode ? "on" : "off");
        } catch (e) {}
        syncDriveNavControls();
        renderGroups();
        if (typeof applyDriveModeState === "function") {
          applyDriveModeState();
        }
        saveLayout(layout, layout.driveNavMode ? "Drive Folder Navigation enabled" : "Classic Sidebar Navigation restored");
      };

      driveToggleBtn.addEventListener("click", toggleDriveNavModeFn);

      var loginBlock = topHeader.querySelector(".login_block");
      if (loginBlock) {
        topRight.appendChild(loginBlock);
        upgradeHeaderAndProfileIcons(loginBlock, settingsUrl, toggleThemeMode, toggleDriveNavModeFn, !!layout.driveNavMode);
      }

      syncDriveNavControls();

      syncThemeControls = function () {
        var dark = isDarkMode();
        if (themeBtn) {
          themeBtn.innerHTML = dark ? ICONS.lightMode : ICONS.darkMode;
          themeBtn.title = dark ? "Switch to Light Mode" : "Switch to Night Mode";
          themeBtn.setAttribute("aria-label", themeBtn.title);
          themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
        }
        var menuThemeRow = document.getElementById("bui-account-theme-toggle");
        if (menuThemeRow) {
          var iconSlot = menuThemeRow.querySelector(".bui-row-icon");
          var badgeSlot = menuThemeRow.querySelector(".bui-theme-state-pill");
          if (iconSlot) iconSlot.innerHTML = dark ? ICONS.lightMode : ICONS.darkMode;
          if (badgeSlot) badgeSlot.textContent = dark ? "On" : "Off";
        }
      };

      function toggleThemeMode() {
        var next = isDarkMode() ? "light" : "dark";
        layout.theme = next;
        applyThemeMode(next);
        syncThemeControls();
        saveLayout(layout, next === "dark" ? "Night Mode enabled" : "Light Mode enabled");
      }

      themeBtn.addEventListener("click", toggleThemeMode);
      syncThemeControls();

      topHeader.insertBefore(topRight, topHeader.firstChild);
      topHeader.insertBefore(topCenter, topHeader.firstChild);
      topHeader.insertBefore(topLeft, topHeader.firstChild);

      // Single Gmail Hamburger Button handles Desktop Compact Rail AND Mobile Drawer
      document.getElementById("bui-rail-toggle-btn").addEventListener("click", function () {
        if (window.jQuery) {
          window.jQuery("select.select2-hidden-accessible").each(function () {
            try { window.jQuery(this).select2("close"); } catch (e) {}
          });
        }
        if (window.innerWidth <= 1024) {
          document.body.classList.toggle("bui-mobile-open");
        } else {
          layout.compact = !layout.compact;
          document.body.classList.toggle("bui-dock-is-compact", layout.compact);
          saveLayout(layout);
        }
        setTimeout(function () {
          try { window.dispatchEvent(new Event("resize")); } catch (e) {}
        }, 220);
      });

      var searchInput = document.getElementById("bui-gmail-search-input");
      if (searchInput) {
        searchInput.addEventListener("input", function () {
          filterQuery = searchInput.value.trim().toLowerCase();
          if (filterQuery && layout.compact && window.innerWidth > 1024) {
            layout.compact = false;
            document.body.classList.remove("bui-dock-is-compact");
          }
          renderGroups();
        });
        searchInput.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter") {
            ev.preventDefault();
            openQuickJump(searchInput.value);
          }
        });
      }

      var qjBtn = document.getElementById("bui-quickjump-btn");
      if (qjBtn) {
        qjBtn.addEventListener("click", function () {
          openQuickJump(searchInput ? searchInput.value : "");
        });
      }
    }

    document.getElementById("bui-edit-btn").addEventListener("click", function () {
      editMode = !editMode;
      document.body.classList.toggle("bui-edit-mode", editMode);
      this.classList.toggle("bui-btn-active", editMode);
      showToast(editMode ? "Drag modules or use arrows to reorder" : "Reorder controls hidden");
    });

    document.getElementById("bui-new-group-btn").addEventListener("click", function () {
      var name = window.prompt("New module group name (e.g. Lab Inventory, Daily Tasks):");
      if (!name || !name.trim()) return;
      layout.groups.push({
        id: "custom_" + Date.now(),
        name: name.trim(),
        collapsed: false,
        items: [],
        system: false
      });
      saveLayout(layout, 'Created group "' + name.trim() + '"');
      renderGroups();
    });

    document.getElementById("bui-reset-btn").addEventListener("click", function () {
      if (!window.confirm("Reset all modules, groups, and pinned widgets back to the default layout?")) return;
      layout = buildDefaultLayout(modules);
      document.body.classList.remove("bui-dock-is-compact");
      saveLayout(layout, "Workspace layout reset");
      if (typeof syncDriveNavControls === "function") syncDriveNavControls();
      renderGroups();
      if (typeof applyDriveModeState === "function") applyDriveModeState();
      syncPinnedWidgetsUI();
    });

    function moveModule(modId, targetGroupId, targetIndex) {
      // Remove from current group
      for (var i = 0; i < layout.groups.length; i++) {
        var idx = layout.groups[i].items.indexOf(modId);
        if (idx >= 0) {
          layout.groups[i].items.splice(idx, 1);
          if (layout.groups[i].id === targetGroupId && targetIndex > idx) {
            targetIndex--;
          }
          break;
        }
      }
      // Insert into target group
      for (var j = 0; j < layout.groups.length; j++) {
        if (layout.groups[j].id === targetGroupId) {
          layout.groups[j].collapsed = false;
          if (targetIndex < 0 || targetIndex > layout.groups[j].items.length) {
            layout.groups[j].items.push(modId);
          } else {
            layout.groups[j].items.splice(targetIndex, 0, modId);
          }
          break;
        }
      }
      saveLayout(layout, "Module layout saved");
      renderGroups();
    }

    function nudgeModule(modId, groupId, delta) {
      for (var i = 0; i < layout.groups.length; i++) {
        var g = layout.groups[i];
        if (g.id !== groupId) continue;
        var idx = g.items.indexOf(modId);
        var nextIdx = idx + delta;
        if (nextIdx >= 0 && nextIdx < g.items.length) {
          g.items.splice(idx, 1);
          g.items.splice(nextIdx, 0, modId);
          saveLayout(layout, "Module moved");
          renderGroups();
        }
        return;
      }
    }

    function togglePinModule(modId) {
      var pinnedGroup = layout.groups[0];
      if (!pinnedGroup) return;
      var inPinned = pinnedGroup.items.indexOf(modId) >= 0;
      if (inPinned) {
        var fallback = layout.groups[1] || layout.groups[0];
        moveModule(modId, fallback.id, 0);
      } else {
        moveModule(modId, pinnedGroup.id, pinnedGroup.items.length);
      }
    }

    var lastDropEl = null;
    var lastDropClass = "";
    function clearDropMarkers() {
      if (lastDropEl && lastDropClass) {
        lastDropEl.classList.remove(lastDropClass);
      }
      lastDropEl = null;
      lastDropClass = "";
      var groups = scrollArea.querySelectorAll(".bui-group-drop-target");
      for (var i = 0; i < groups.length; i++) {
        groups[i].classList.remove("bui-group-drop-target");
      }
    }

    function renderGroups() {
      scrollArea.innerHTML = "";

      layout.groups.forEach(function (group, gIdx) {
        var visibleItems = group.items.filter(function (id) {
          var mod = moduleMap[id];
          if (!mod) return false;
          if (!filterQuery) return true;
          return mod.title.toLowerCase().indexOf(filterQuery) >= 0 || mod.id.toLowerCase().indexOf(filterQuery) >= 0;
        });

        if (filterQuery && visibleItems.length === 0) return;

        var groupEl = document.createElement("div");
        groupEl.className = "bui-group" + (group.collapsed && !filterQuery ? " bui-collapsed" : "");
        groupEl.setAttribute("data-group-id", group.id);

        // Group Header
        var gHeader = document.createElement("div");
        gHeader.className = "bui-group-header";

        var gToggle = document.createElement("button");
        gToggle.type = "button";
        gToggle.className = "bui-group-toggle";
        gToggle.innerHTML = ICONS.chevron + '<span class="bui-group-title">' + escapeHtml(group.name) + '</span>';
        gToggle.addEventListener("click", function () {
          group.collapsed = !group.collapsed;
          saveLayout(layout);
          renderGroups();
        });
        gHeader.appendChild(gToggle);

        if (!group.system) {
          var gActions = document.createElement("div");
          gActions.className = "bui-group-actions";
          var delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "bui-mini-btn";
          delBtn.title = "Delete custom group (modules move back)";
          delBtn.innerHTML = ICONS.trash;
          delBtn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            var fallback = layout.groups[layout.groups.length - 1];
            if (fallback.id === group.id) fallback = layout.groups[0];
            group.items.forEach(function (id) { fallback.items.push(id); });
            layout.groups.splice(gIdx, 1);
            saveLayout(layout, 'Removed group "' + group.name + '"');
            renderGroups();
          });
          gActions.appendChild(delBtn);
          gHeader.appendChild(gActions);
        }

        groupEl.appendChild(gHeader);

        // Allow dropping a module onto the group header or list
        groupEl.addEventListener("dragover", function (ev) {
          if (!dragState) return;
          ev.preventDefault();
          ev.dataTransfer.dropEffect = "move";
          groupEl.classList.add("bui-group-drop-target");
        });
        groupEl.addEventListener("dragleave", function (ev) {
          if (!groupEl.contains(ev.relatedTarget)) {
            groupEl.classList.remove("bui-group-drop-target");
          }
        });
        groupEl.addEventListener("drop", function (ev) {
          if (!dragState) return;
          ev.preventDefault();
          clearDropMarkers();
          moveModule(dragState.modId, group.id, group.items.length);
          dragState = null;
        });

        // Module Items List
        var listEl = document.createElement("div");
        listEl.className = "bui-group-list";

        if (visibleItems.length === 0) {
          var emptyHint = document.createElement("div");
          emptyHint.className = "bui-group-empty";
          emptyHint.textContent = "Drag modules here";
          listEl.appendChild(emptyHint);
        }

        visibleItems.forEach(function (modId) {
          var mod = moduleMap[modId];
          var itemEl = document.createElement("div");
          itemEl.className = "bui-mod-item" + (mod.active ? " bui-active" : "");
          itemEl.setAttribute("draggable", "true");
          itemEl.setAttribute("data-mod-id", mod.id);
          itemEl.title = mod.title + " — Drag to move";

          var linkEl = document.createElement("a");
          linkEl.className = "bui-mod-link";
          linkEl.href = mod.href;
          if (mod.target) linkEl.target = mod.target;
          linkEl.innerHTML =
            '<span class="bui-mod-icon">' + getIconForModule(mod.id) + '</span>' +
            '<span class="bui-mod-label">' + escapeHtml(mod.title) + '</span>';
          linkEl.addEventListener("click", function (ev) {
            if (!layout.driveNavMode || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
            if (mod.active) {
              if (submenus.length > 0 && typeof openDriveView === "function") {
                ev.preventDefault();
                ev.stopPropagation();
                openDriveView("module", -1);
                document.body.classList.remove("bui-mobile-open");
              }
            } else {
              // On live Dolibarr, remember to open the target module's Folder Hub once loaded
              if (window.location.protocol !== "file:" && window.location.pathname.indexOf("preview.html") < 0) {
                try { window.sessionStorage.setItem(DRIVE_OPEN_NEXT_KEY, mod.id); } catch (e) {}
              } else if (submenus.length > 0 && typeof openDriveView === "function") {
                // Static preview simulation: switch active module & show folders
                ev.preventDefault();
                ev.stopPropagation();
                modules.forEach(function (m) { m.active = (m.id === mod.id); });
                activeModule = mod;
                var pill = document.querySelector(".bui-active-pill");
                if (pill) pill.innerHTML = getIconForModule(mod.id) + '<span>' + escapeHtml(mod.title) + '</span>';
                renderGroups();
                openDriveView("module", -1);
                document.body.classList.remove("bui-mobile-open");
              }
            }
          });
          itemEl.appendChild(linkEl);

          // Inline Controls (Pin, Move Up/Down, Drag Grip)
          var ctrlEl = document.createElement("div");
          ctrlEl.className = "bui-mod-controls";

          var isPinned = layout.groups[0] && layout.groups[0].items.indexOf(mod.id) >= 0;
          var pinBtn = document.createElement("button");
          pinBtn.type = "button";
          pinBtn.className = "bui-mini-btn" + (isPinned ? " bui-pinned" : "");
          pinBtn.title = isPinned ? "Unpin module" : "Pin to top";
          pinBtn.innerHTML = ICONS.pin;
          pinBtn.addEventListener("click", function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            togglePinModule(mod.id);
          });
          ctrlEl.appendChild(pinBtn);

          var upBtn = document.createElement("button");
          upBtn.type = "button";
          upBtn.className = "bui-mini-btn";
          upBtn.title = "Move up";
          upBtn.innerHTML = ICONS.up;
          upBtn.addEventListener("click", function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            nudgeModule(mod.id, group.id, -1);
          });
          ctrlEl.appendChild(upBtn);

          var downBtn = document.createElement("button");
          downBtn.type = "button";
          downBtn.className = "bui-mini-btn";
          downBtn.title = "Move down";
          downBtn.innerHTML = ICONS.down;
          downBtn.addEventListener("click", function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            nudgeModule(mod.id, group.id, 1);
          });
          ctrlEl.appendChild(downBtn);

          var grip = document.createElement("span");
          grip.className = "bui-drag-grip";
          grip.innerHTML = ICONS.grip;
          ctrlEl.appendChild(grip);

          itemEl.appendChild(ctrlEl);

          // Drag-and-Drop Handlers (Discord Channel Feel)
          itemEl.addEventListener("dragstart", function (ev) {
            dragState = { modId: mod.id, fromGroupId: group.id };
            itemEl.classList.add("bui-dragging");
            ev.dataTransfer.effectAllowed = "move";
            try { ev.dataTransfer.setData("text/plain", mod.id); } catch (e) {}
          });

          itemEl.addEventListener("dragend", function () {
            itemEl.classList.remove("bui-dragging");
            clearDropMarkers();
            dragState = null;
          });

          itemEl.addEventListener("dragover", function (ev) {
            if (!dragState || dragState.modId === mod.id) return;
            ev.preventDefault();
            ev.stopPropagation();
            var rect = itemEl.getBoundingClientRect();
            var cls = (ev.clientY - rect.top) < (rect.height / 2) ? "bui-drop-before" : "bui-drop-after";
            if (lastDropEl !== itemEl || lastDropClass !== cls) {
              clearDropMarkers();
              itemEl.classList.add(cls);
              lastDropEl = itemEl;
              lastDropClass = cls;
            }
          });

          itemEl.addEventListener("drop", function (ev) {
            if (!dragState || dragState.modId === mod.id) return;
            ev.preventDefault();
            ev.stopPropagation();
            var rect = itemEl.getBoundingClientRect();
            var isBefore = (ev.clientY - rect.top) < (rect.height / 2);
            var targetIdx = group.items.indexOf(mod.id) + (isBefore ? 0 : 1);
            clearDropMarkers();
            moveModule(dragState.modId, group.id, targetIdx);
            dragState = null;
          });

          listEl.appendChild(itemEl);

          // Render Active Module Sub-Channels right below the active module (only in Classic Sidebar mode)
          if (!layout.driveNavMode && mod.active && submenus.length > 0 && !filterQuery) {
            var subWrap = document.createElement("div");
            subWrap.className = "bui-subchannels";
            submenus.forEach(function (sec) {
              if (sec.title) {
                var secHead = document.createElement("div");
                secHead.className = "bui-subchannel-title";
                secHead.textContent = sec.title;
                subWrap.appendChild(secHead);
              }
              sec.entries.forEach(function (entry) {
                var subA = document.createElement("a");
                subA.className = "bui-subchannel-link";
                subA.href = entry.href;
                subA.innerHTML = '<span class="bui-subchannel-dot"></span><span>' + escapeHtml(entry.title) + '</span>';
                subWrap.appendChild(subA);
              });
            });
            listEl.appendChild(subWrap);
          }
        });

        groupEl.appendChild(listEl);
        scrollArea.appendChild(groupEl);
      });
    }

    /* ----------------------------------------------------------------------
       Quick Jump Modal (Ctrl+K)
       ---------------------------------------------------------------------- */
    function openQuickJump(initialQuery) {
      if (document.getElementById("bui-quickjump-modal")) return;
      var bd = document.createElement("div");
      bd.id = "bui-quickjump-modal";
      bd.className = "bui-modal-backdrop";

      var modal = document.createElement("div");
      modal.className = "bui-modal";

      var inp = document.createElement("input");
      inp.type = "search";
      inp.className = "bui-modal-input";
      inp.placeholder = "Jump to any Dolibarr module...";
      if (typeof initialQuery === "string" && initialQuery) {
        inp.value = initialQuery;
      }

      var list = document.createElement("div");
      list.className = "bui-modal-list";

      function renderQuickList(q) {
        list.innerHTML = "";
        var ql = (q || "").trim().toLowerCase();
        modules.forEach(function (m) {
          if (ql && m.title.toLowerCase().indexOf(ql) < 0 && m.id.toLowerCase().indexOf(ql) < 0) return;
          var a = document.createElement("a");
          a.className = "bui-modal-item";
          a.href = m.href;
          a.innerHTML =
            '<span class="bui-modal-item-icon">' + getIconForModule(m.id) + '</span>' +
            '<span>' + escapeHtml(m.title) + '</span>';
          a.addEventListener("click", function (ev) {
            if (!layout.driveNavMode || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
            if (m.active && submenus.length > 0) {
              ev.preventDefault();
              closeModal();
              openDriveView("module", -1);
            } else if (window.location.protocol !== "file:" && window.location.pathname.indexOf("preview.html") < 0) {
              try { window.sessionStorage.setItem(DRIVE_OPEN_NEXT_KEY, m.id); } catch (e) {}
              closeModal();
            } else {
              ev.preventDefault();
              closeModal();
              navigateFromDriveCard(m.href, true, m);
            }
          });
          list.appendChild(a);
        });
      }

      inp.addEventListener("input", function () { renderQuickList(inp.value); });
      modal.appendChild(inp);
      modal.appendChild(list);
      bd.appendChild(modal);

      function closeModal() {
        if (bd.parentNode) bd.parentNode.removeChild(bd);
        document.removeEventListener("keydown", onEsc);
      }
      function onEsc(e) {
        if (e.key === "Escape") closeModal();
      }
      bd.addEventListener("click", function (ev) {
        if (ev.target === bd) closeModal();
      });
      document.addEventListener("keydown", onEsc);
      document.body.appendChild(bd);
      renderQuickList(inp.value);
      inp.focus();
    }

    document.addEventListener("keydown", function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        openQuickJump();
      }
    });

    /* ----------------------------------------------------------------------
       Dashboard Widget Pinning + Instant Zero-Delay Dragging
       - Pin button on every widget header pins/unpins the widget, anchors
         pinned widgets at the top of their column, and persists across reloads.
       - Live Dolibarr: upgrades jQuery UI sortable (delay:0, distance:3,
         tolerance:'pointer', revert:false) and NEVER attaches conflicting HTML5 DnD.
       - Standalone / Preview: uses 60fps Pointer Events live-reordering.
       ---------------------------------------------------------------------- */
    function isWidgetPinned(boxId) {
      return Array.isArray(layout.pinnedWidgets) && layout.pinnedWidgets.indexOf(boxId) >= 0;
    }

    function promotePinnedWidgetsInContainer(parent) {
      if (!parent) return;
      var children = Array.prototype.slice.call(parent.children);
      var pinned = [];
      for (var i = 0; i < children.length; i++) {
        var el = children[i];
        if (el.classList && el.classList.contains("box") && isWidgetPinned(el.id)) {
          pinned.push(el);
        }
      }
      // Re-insert pinned widgets at the top of the container in their pinned order
      var firstNonPinned = null;
      for (var j = 0; j < parent.children.length; j++) {
        var child = parent.children[j];
        if (child.classList && child.classList.contains("box") && !isWidgetPinned(child.id)) {
          firstNonPinned = child;
          break;
        }
      }
      for (var p = 0; p < pinned.length; p++) {
        if (firstNonPinned) {
          parent.insertBefore(pinned[p], firstNonPinned);
        } else {
          parent.appendChild(pinned[p]);
        }
      }
    }

    function updateWidgetPinVisual(box) {
      if (!box || !box.id) return;
      var pinned = isWidgetPinned(box.id);
      box.classList.toggle("bui-widget-pinned", pinned);

      var btn = box.querySelector(".bui-widget-pin-btn");
      if (btn) {
        btn.classList.toggle("bui-widget-pin-active", pinned);
        btn.title = pinned ? "Unpin widget" : "Pin widget to top";
        btn.setAttribute("aria-pressed", pinned ? "true" : "false");
      }

      var badge = box.querySelector(".bui-widget-pin-badge");
      if (pinned && !badge) {
        badge = document.createElement("span");
        badge.className = "bui-widget-pin-badge";
        badge.textContent = "Pinned";
        var titleSlot = box.querySelector(".box_titre .bui-box-titre-left") || box.querySelector(".box_titre .float") || box.querySelector(".box_titre th, .box_titre td");
        if (titleSlot) {
          titleSlot.appendChild(badge);
        }
      } else if (!pinned && badge && badge.parentNode) {
        badge.parentNode.removeChild(badge);
      }
    }

    function syncPinnedWidgetsUI() {
      var boxes = document.querySelectorAll("#id-right .box");
      var seenParents = [];
      for (var i = 0; i < boxes.length; i++) {
        updateWidgetPinVisual(boxes[i]);
        if (boxes[i].parentNode && seenParents.indexOf(boxes[i].parentNode) < 0) {
          seenParents.push(boxes[i].parentNode);
        }
      }
      for (var p = 0; p < seenParents.length; p++) {
        promotePinnedWidgetsInContainer(seenParents[p]);
      }
    }

    function toggleWidgetPin(box) {
      if (!box || !box.id) return;
      if (!Array.isArray(layout.pinnedWidgets)) layout.pinnedWidgets = [];
      var idx = layout.pinnedWidgets.indexOf(box.id);
      var nowPinned = false;
      if (idx >= 0) {
        layout.pinnedWidgets.splice(idx, 1);
      } else {
        layout.pinnedWidgets.push(box.id);
        nowPinned = true;
      }

      updateWidgetPinVisual(box);
      if (box.parentNode) {
        promotePinnedWidgetsInContainer(box.parentNode);
      }

      layout.widgetOrder = Array.prototype.slice.call(document.querySelectorAll("#id-right .box")).map(function (b) { return b.id; });
      saveLayout(layout, nowPinned ? "Widget pinned to top" : "Widget unpinned");

      if (typeof window.updateBoxOrder === "function") {
        try { window.updateBoxOrder(1); } catch (e) {}
      }
    }

    function attachWidgetPinButton(box) {
      if (!box || box.querySelector(".bui-widget-pin-btn")) return;
      var titreRow = box.querySelector("tr.box_titre");
      if (!titreRow) return;

      var pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = "bui-widget-pin-btn";
      pinBtn.title = "Pin widget to top";
      pinBtn.setAttribute("aria-label", "Pin widget to top");
      pinBtn.innerHTML = ICONS.pin;
      pinBtn.addEventListener("pointerdown", function (ev) {
        ev.stopPropagation();
      });
      pinBtn.addEventListener("mousedown", function (ev) {
        ev.stopPropagation();
      });
      pinBtn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        toggleWidgetPin(box);
      });

      // Live Dolibarr box header has a right-floated .boxclose controls div
      var doliActions = titreRow.querySelector(".boxclose.floatright, .nocellnopadd.floatright");
      if (doliActions) {
        doliActions.insertBefore(pinBtn, doliActions.firstChild);
      } else {
        // Standalone / custom box header cell
        var cell = titreRow.querySelector("th, td");
        if (cell) {
          var wrap = document.createElement("div");
          wrap.className = "bui-box-titre-flex";
          var left = document.createElement("div");
          left.className = "bui-box-titre-left";
          while (cell.firstChild) {
            left.appendChild(cell.firstChild);
          }
          wrap.appendChild(left);
          wrap.appendChild(pinBtn);
          cell.appendChild(wrap);
        }
      }
    }

    function initDraggableWidgets() {
      var boxes = document.querySelectorAll("#id-right .box");
      if (boxes.length === 0) return;

      for (var bi = 0; bi < boxes.length; bi++) {
        if (!boxes[bi].id) boxes[bi].id = "bui_box_" + bi;
        attachWidgetPinButton(boxes[bi]);
      }
      syncPinnedWidgetsUI();

      if (boxes.length < 2) return;

      // Case 1: Live Dolibarr dashboard columns powered by jQuery UI Sortable
      var jq = window.jQuery;
      var hasDolibarrColumns = !!(document.getElementById("boxhalfleft") || document.getElementById("boxhalfright"));
      if (hasDolibarrColumns && jq && jq.fn && jq.fn.sortable) {
        var attempts = 0;
        function enhanceDolibarrSortable() {
          var $cols = jq("#boxhalfleft, #boxhalfright");
          if (!$cols.length) return;

          var initialized = false;
          $cols.each(function () {
            if (jq(this).hasClass("ui-sortable")) initialized = true;
          });

          if (!initialized && attempts < 20) {
            attempts++;
            setTimeout(enhanceDolibarrSortable, 75);
            return;
          }

          var origStop = initialized ? $cols.sortable("option", "stop") : null;
          var opts = {
            handle: ".box_titre, .boxhandle",
            cancel: "a, button, input, select, textarea, .boxclose, .bui-widget-pin-btn",
            items: ".boxdraggable, .box",
            connectWith: "#boxhalfleft, #boxhalfright",
            containment: "document",
            delay: 0,
            distance: 3,
            tolerance: "pointer",
            revert: false,
            cursor: "grabbing",
            opacity: 0.96,
            forcePlaceholderSize: true,
            placeholder: "bui-widget-placeholder",
            scroll: true,
            scrollSensitivity: 60,
            scrollSpeed: 22,
            start: function (ev, ui) {
              ui.placeholder.height(ui.item.outerHeight());
            },
            stop: function (ev, ui) {
              if (ui && ui.item && ui.item[0] && ui.item[0].parentNode) {
                promotePinnedWidgetsInContainer(ui.item[0].parentNode);
              }
              if (typeof origStop === "function") {
                try { origStop.call(this, ev, ui); } catch (e) {}
              } else if (typeof window.updateBoxOrder === "function") {
                try { window.updateBoxOrder(1); } catch (e) {}
              }
              showToast("Dashboard layout saved");
            }
          };

          if (initialized) {
            $cols.sortable("option", opts);
          } else {
            $cols.sortable(opts);
          }
        }

        enhanceDolibarrSortable();
        return;
      }

      // Case 2: Standalone / Preview mode — Zero-delay GPU Pointer Events engine
      var containers = [];
      for (var i = 0; i < boxes.length; i++) {
        if (boxes[i].parentNode && containers.indexOf(boxes[i].parentNode) < 0) {
          containers.push(boxes[i].parentNode);
        }
      }

      // Restore saved widget order if present, then anchor pinned widgets at top
      if (Array.isArray(layout.widgetOrder) && layout.widgetOrder.length > 0) {
        layout.widgetOrder.forEach(function (id) {
          var el = document.getElementById(id);
          if (el && el.parentNode) {
            el.parentNode.appendChild(el);
          }
        });
      }
      syncPinnedWidgetsUI();

      var activeDrag = null;

      function isInteractive(target) {
        return !!(target && target.closest && target.closest("a, button, input, select, textarea, .boxclose, .bui-widget-pin-btn"));
      }

      function onPointerDown(ev) {
        if (ev.button !== 0 || isInteractive(ev.target)) return;
        var box = ev.currentTarget;
        var rect = box.getBoundingClientRect();
        activeDrag = {
          box: box,
          startX: ev.clientX,
          startY: ev.clientY,
          offsetX: ev.clientX - rect.left,
          offsetY: ev.clientY - rect.top,
          width: rect.width,
          height: rect.height,
          started: false,
          placeholder: null
        };
        document.addEventListener("pointermove", onPointerMove, { passive: false });
        document.addEventListener("pointerup", onPointerUp);
        document.addEventListener("pointercancel", onPointerUp);
      }

      function startPointerDrag(d) {
        d.started = true;
        var ph = document.createElement("div");
        ph.className = "bui-widget-placeholder";
        ph.style.height = d.height + "px";
        ph.style.width = d.width + "px";
        d.placeholder = ph;

        var box = d.box;
        box.parentNode.insertBefore(ph, box);

        box.classList.add("bui-ptr-dragging");
        box.style.position = "fixed";
        box.style.left = (d.startX - d.offsetX) + "px";
        box.style.top = (d.startY - d.offsetY) + "px";
        box.style.width = d.width + "px";
        box.style.margin = "0";
        box.style.pointerEvents = "none";
        document.body.style.userSelect = "none";
      }

      function onPointerMove(ev) {
        if (!activeDrag) return;
        var dx = ev.clientX - activeDrag.startX;
        var dy = ev.clientY - activeDrag.startY;
        if (!activeDrag.started) {
          if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
          startPointerDrag(activeDrag);
        }
        ev.preventDefault();

        activeDrag.box.style.transform = "translate3d(" + dx + "px, " + dy + "px, 0)";

        var allBoxes = document.querySelectorAll("#id-right .box");
        var moved = false;
        for (var j = 0; j < allBoxes.length; j++) {
          var target = allBoxes[j];
          if (target === activeDrag.box) continue;
          var r = target.getBoundingClientRect();
          if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
            var before = (ev.clientY - r.top) < (r.height / 2);
            var parent = target.parentNode;
            if (before) {
              if (activeDrag.placeholder.nextSibling !== target) {
                parent.insertBefore(activeDrag.placeholder, target);
              }
            } else {
              if (target.nextSibling !== activeDrag.placeholder) {
                parent.insertBefore(activeDrag.placeholder, target.nextSibling);
              }
            }
            moved = true;
            break;
          }
        }

        if (!moved) {
          for (var c = 0; c < containers.length; c++) {
            var cr = containers[c].getBoundingClientRect();
            if (ev.clientX >= cr.left && ev.clientX <= cr.right && ev.clientY >= cr.top && ev.clientY <= cr.bottom) {
              if (containers[c].querySelectorAll(".box").length === 0 && activeDrag.placeholder.parentNode !== containers[c]) {
                containers[c].appendChild(activeDrag.placeholder);
              }
              break;
            }
          }
        }
      }

      function onPointerUp() {
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerup", onPointerUp);
        document.removeEventListener("pointercancel", onPointerUp);
        if (!activeDrag) return;

        if (activeDrag.started && activeDrag.placeholder && activeDrag.placeholder.parentNode) {
          var box = activeDrag.box;
          box.classList.remove("bui-ptr-dragging");
          box.style.position = "";
          box.style.left = "";
          box.style.top = "";
          box.style.width = "";
          box.style.margin = "";
          box.style.transform = "";
          box.style.pointerEvents = "";
          document.body.style.userSelect = "";

          activeDrag.placeholder.parentNode.insertBefore(box, activeDrag.placeholder);
          activeDrag.placeholder.parentNode.removeChild(activeDrag.placeholder);
          if (box.parentNode) {
            promotePinnedWidgetsInContainer(box.parentNode);
          }

          layout.widgetOrder = Array.prototype.slice.call(document.querySelectorAll("#id-right .box")).map(function (b) { return b.id; });
          saveLayout(layout, "Dashboard widget moved");
        }
        activeDrag = null;
      }

      for (var k = 0; k < boxes.length; k++) {
        boxes[k].addEventListener("pointerdown", onPointerDown);
      }
    }

    /* ----------------------------------------------------------------------
       Interactive Data Tables:
       1. Draggable Column Reordering (Pointer Events, preserves Select2/inputs)
       2. Resizable Column Widths (Drag edge handle + double-click auto-fit)
       3. Instant Client-Side Filtering (Hides non-matching rows in the DOM
          with ZERO page reload and ZERO database re-query)
       ---------------------------------------------------------------------- */
    var enhancedTables = [];

    function loadAllTablePrefs() {
      var merged = {};
      if (layout && layout.tablePrefs && typeof layout.tablePrefs === "object") {
        Object.keys(layout.tablePrefs).forEach(function (k) {
          merged[k] = layout.tablePrefs[k];
        });
      }
      try {
        var raw = window.localStorage.getItem(TABLE_PREFS_KEY);
        if (raw) {
          var local = JSON.parse(raw);
          if (local && typeof local === "object") {
            Object.keys(local).forEach(function (k) {
              merged[k] = local[k];
            });
          }
        }
      } catch (e) {}
      return merged;
    }

    function persistTablePref(tableKey, pref, notifyMsg) {
      var all = loadAllTablePrefs();
      var hasOrder = pref && Array.isArray(pref.order) && pref.order.length > 0;
      var hasWidths = pref && pref.widths && Object.keys(pref.widths).length > 0;
      var hasHidden = pref && Array.isArray(pref.hidden) && pref.hidden.length > 0;

      if (!hasOrder && !hasWidths && !hasHidden) {
        delete all[tableKey];
      } else {
        all[tableKey] = {
          order: hasOrder ? pref.order.slice() : [],
          widths: hasWidths ? Object.assign({}, pref.widths) : {},
          hidden: hasHidden ? pref.hidden.slice() : [],
          ts: Date.now()
        };
      }

      // Keep storage compact (cap at 35 most recently customized tables)
      var keys = Object.keys(all);
      if (keys.length > 35) {
        keys.sort(function (a, b) { return ((all[b] && all[b].ts) || 0) - ((all[a] && all[a].ts) || 0); });
        for (var i = 35; i < keys.length; i++) {
          delete all[keys[i]];
        }
      }

      try {
        window.localStorage.setItem(TABLE_PREFS_KEY, JSON.stringify(all));
      } catch (e) {}

      layout.tablePrefs = all;
      saveLayout(layout, notifyMsg || "");
    }

    function normalizeSearchText(str) {
      var s = String(str || "");
      if (typeof s.normalize === "function") {
        s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      }
      return s.replace(/\s+/g, " ").trim().toLowerCase();
    }

    function extractCellSearchableText(cell) {
      if (!cell) return "";
      var parts = [cell.textContent || ""];
      var titled = cell.querySelectorAll("[title], [alt], [aria-label], [data-original-title]");
      for (var i = 0; i < titled.length; i++) {
        var el = titled[i];
        var t = el.getAttribute("title") || el.getAttribute("data-original-title") || "";
        var a = el.getAttribute("alt") || "";
        var l = el.getAttribute("aria-label") || "";
        if (t) parts.push(t);
        if (a) parts.push(a);
        if (l) parts.push(l);
      }
      var inputs = cell.querySelectorAll("input[type='text'], input[type='number'], select");
      for (var j = 0; j < inputs.length; j++) {
        if (inputs[j].value) parts.push(inputs[j].value);
      }
      return normalizeSearchText(parts.join(" "));
    }

    function parseFlexibleDate(raw, monthFirstHint) {
      var s = String(raw || "").trim();
      if (!s) return null;

      // ISO YYYY-MM-DD (optionally followed by time)
      var iso = s.match(/(\d{4})[-\/\.](\d{1,2})[-\/\.](\d{1,2})/);
      if (iso) {
        var y1 = parseInt(iso[1], 10);
        var m1 = parseInt(iso[2], 10);
        var d1 = parseInt(iso[3], 10);
        if (m1 >= 1 && m1 <= 12 && d1 >= 1 && d1 <= 31) {
          return new Date(y1, m1 - 1, d1).getTime();
        }
      }

      // DD/MM/YYYY or MM/DD/YYYY
      var dmy = s.match(/(\d{1,2})[-\/\.](\d{1,2})[-\/\.](\d{4})/);
      if (dmy) {
        var p1 = parseInt(dmy[1], 10);
        var p2 = parseInt(dmy[2], 10);
        var y2 = parseInt(dmy[3], 10);
        var month, day;
        if (p1 > 12 && p2 <= 12) {
          day = p1; month = p2;
        } else if (p2 > 12 && p1 <= 12) {
          month = p1; day = p2;
        } else if (monthFirstHint) {
          month = p1; day = p2;
        } else {
          day = p1; month = p2;
        }
        if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
          return new Date(y2, month - 1, day).getTime();
        }
      }
      return null;
    }

    function readDolibarrDateInputMs(input, scopeEl) {
      if (!input) return null;
      var val = (input.value || "").trim();
      if (!val) return null;

      // Check companion hidden year/month/day fields that Dolibarr datepicker populates
      var baseName = input.name || input.id || "";
      if (baseName && scopeEl) {
        var yEl = scopeEl.querySelector('input[name="' + baseName + 'year"]');
        var mEl = scopeEl.querySelector('input[name="' + baseName + 'month"]');
        var dEl = scopeEl.querySelector('input[name="' + baseName + 'day"]');
        if (yEl && mEl && dEl && yEl.value && mEl.value && dEl.value) {
          var yy = parseInt(yEl.value, 10);
          var mm = parseInt(mEl.value, 10);
          var dd = parseInt(dEl.value, 10);
          if (!isNaN(yy) && !isNaN(mm) && !isNaN(dd) && yy > 1900 && mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
            return new Date(yy, mm - 1, dd).getTime();
          }
        }
      }

      var hintUS = (document.documentElement.lang || "").toLowerCase().indexOf("en-us") === 0;
      return parseFlexibleDate(val, hintUS);
    }

    function parseNumericValue(str) {
      var cleaned = String(str || "").replace(/\s+/g, "").replace(/[^0-9,.\-]/g, "");
      if (!cleaned) return NaN;
      // Handle European "1.234,56" vs standard "1,234.56"
      var lastComma = cleaned.lastIndexOf(",");
      var lastDot = cleaned.lastIndexOf(".");
      if (lastComma > lastDot) {
        cleaned = cleaned.replace(/\./g, "").replace(",", ".");
      } else {
        cleaned = cleaned.replace(/,/g, "");
      }
      var n = parseFloat(cleaned);
      return isNaN(n) ? NaN : n;
    }

    function textMatchesQuery(haystackNorm, rawQuery) {
      var q = normalizeSearchText(rawQuery);
      if (!q) return true;

      // Numeric comparator support: >=100, <=500, >50, <20
      var cmp = q.match(/^(>=|<=|>|<)\s*(-?[0-9][0-9.,]*)$/);
      if (cmp) {
        var op = cmp[1];
        var target = parseNumericValue(cmp[2]);
        var cellNum = parseNumericValue(haystackNorm);
        if (!isNaN(target) && !isNaN(cellNum)) {
          if (op === ">=") return cellNum >= target;
          if (op === "<=") return cellNum <= target;
          if (op === ">") return cellNum > target;
          if (op === "<") return cellNum < target;
        }
      }

      var tokens = q.split(/\s+/);
      for (var i = 0; i < tokens.length; i++) {
        var tok = tokens[i];
        if (!tok) continue;
        if (tok.charAt(0) === "!" && tok.length > 1) {
          if (haystackNorm.indexOf(tok.slice(1)) >= 0) return false;
        } else {
          if (haystackNorm.indexOf(tok) < 0) return false;
        }
      }
      return true;
    }

    function getDirectTableRows(table) {
      var rows = [];
      for (var i = 0; i < table.children.length; i++) {
        var child = table.children[i];
        var tag = child.tagName;
        if (tag === "TR") {
          rows.push(child);
        } else if (tag === "THEAD" || tag === "TBODY" || tag === "TFOOT") {
          for (var j = 0; j < child.children.length; j++) {
            if (child.children[j].tagName === "TR") {
              rows.push(child.children[j]);
            }
          }
        }
      }
      return rows;
    }

    function isPinnedColumnCell(headerCell, filterCell) {
      var cells = [headerCell, filterCell];
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        if (!c) continue;
        if (c.classList.contains("actioncolumn")) return true;
        if (c.querySelector(".checkallactions, input.checkforselect, .button_search, .button_removefilter, [name^='button_search'], [name^='button_removefilter'], input[name='selectedfields'], .selectedfields, a[onclick*='selectedfields'], .dropdown-selectedfields")) {
          return true;
        }
      }
      return false;
    }

    function deriveColumnKey(headerCell, filterCell, idx, usedKeys) {
      var key = "";
      if (headerCell) {
        key = headerCell.getAttribute("data-key") || headerCell.getAttribute("data-col-key") || "";
      }
      if (!key && filterCell) {
        key = filterCell.getAttribute("data-key") || "";
      }
      if (!key && headerCell) {
        var sortLink = headerCell.querySelector("a[href*='sortfield=']");
        if (sortLink) {
          var m = (sortLink.getAttribute("href") || "").match(/[?&]sortfield=([^&#]+)/);
          if (m && m[1]) key = decodeURIComponent(m[1]);
        }
      }
      if (!key && filterCell) {
        var inp = filterCell.querySelector("input:not([type='hidden']), select");
        if (inp && inp.name) key = inp.name.replace(/\[\]$/, "");
      }
      if (!key && headerCell) {
        key = normalizeSearchText(headerCell.textContent).replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 36);
      }
      if (!key) key = "col_" + idx;

      var unique = key;
      var suffix = 2;
      while (usedKeys[unique]) {
        unique = key + "_" + suffix;
        suffix++;
      }
      usedKeys[unique] = true;
      return unique;
    }

    function enhanceSingleTable(table, tableIdx) {
      if (!table || table.dataset.buiTableReady === "1") return null;
      if (table.closest(".box") || table.classList.contains("boxtable") || table.classList.contains("nobordernopadding") || table.classList.contains("table-fiche-title") || table.classList.contains("notopnoleftnoright") || table.classList.contains("cal_month")) {
        return null;
      }

      var allRows = getDirectTableRows(table);
      if (allRows.length === 0) return null;

      var headerRow = null;
      var filterRow = null;
      for (var r = 0; r < allRows.length; r++) {
        var row = allRows[r];
        if (!filterRow && row.classList.contains("liste_titre_filter")) {
          filterRow = row;
        } else if (!headerRow && row.classList.contains("liste_titre") && !row.classList.contains("liste_titre_filter") && !row.classList.contains("box_titre")) {
          headerRow = row;
        }
      }
      if (!headerRow && table.tHead && table.tHead.rows.length > 0) {
        var headCandidate = table.tHead.rows[0];
        if (!headCandidate.classList.contains("liste_titre_filter")) {
          headerRow = headCandidate;
        }
      }
      if (!headerRow) return null;

      var headerCells = Array.prototype.slice.call(headerRow.children).filter(function (el) {
        return el.tagName === "TH" || el.tagName === "TD";
      });
      if (headerCells.length < 2) return null;

      var colCount = headerCells.length;
      var hasComplexHeaderSpan = headerCells.some(function (c) {
        return (c.colSpan && c.colSpan > 1) || (c.rowSpan && c.rowSpan > 1);
      });

      var filterCells = filterRow ? Array.prototype.slice.call(filterRow.children).filter(function (el) {
        return el.tagName === "TH" || el.tagName === "TD";
      }) : [];
      var filterAligned = !!(filterRow && filterCells.length === colCount && !filterCells.some(function (c) {
        return (c.colSpan && c.colSpan > 1) || (c.rowSpan && c.rowSpan > 1);
      }));

      // Partition data rows and total rows
      var dataRows = [];
      var totalRows = [];
      for (var d = 0; d < allRows.length; d++) {
        var tr = allRows[d];
        if (tr === headerRow || tr === filterRow) continue;
        if (tr.classList.contains("box_titre") || tr.classList.contains("bui-filter-empty-row")) continue;
        if (tr.classList.contains("liste_total")) {
          totalRows.push(tr);
          continue;
        }
        var rowCells = Array.prototype.slice.call(tr.children).filter(function (el) {
          return el.tagName === "TD" || el.tagName === "TH";
        });
        if (rowCells.length === 1 && rowCells[0].colSpan >= colCount - 1) {
          // Dolibarr "No record found" empty placeholder row
          continue;
        }
        if (rowCells.length > 0) {
          dataRows.push(tr);
        }
      }

      table.dataset.buiTableReady = "1";
      table.classList.add("bui-interactive-table");

      var parentForm = table.closest("form");
      var contextInput = parentForm ? parentForm.querySelector('input[name="contextpage"]') : null;
      var tableKey = (window.location.pathname || "page") + "::" + (contextInput && contextInput.value ? contextInput.value : ("t" + tableIdx));

      var usedKeys = {};
      var origOrder = [];
      var pinnedMap = {};
      for (var ci = 0; ci < colCount; ci++) {
        var hCell = headerCells[ci];
        var fCell = filterAligned ? filterCells[ci] : null;
        var cKey = deriveColumnKey(hCell, fCell, ci, usedKeys);
        hCell.dataset.buiColKey = cKey;
        hCell.dataset.buiOrigIdx = String(ci);
        origOrder.push(cKey);
        if (isPinnedColumnCell(hCell, fCell)) {
          pinnedMap[cKey] = true;
          hCell.dataset.buiPinned = "1";
        }
      }

      // Build sleek collapsible table status bar right above the responsive wrapper
      var scrollWrap = table.closest(".div-table-responsive, .div-table-responsive-no-min");
      var toolbarHost = scrollWrap || table;
      var toolbar = document.createElement("div");
      toolbar.className = "bui-table-toolbar" + (hasComplexHeaderSpan ? " bui-hidden" : "");
      toolbar.innerHTML =
        '<div class="bui-table-toolbar-left">' +
          '<span class="bui-filter-pill bui-hidden" data-bui-filter-pill>' +
            '<span class="bui-filter-dot"></span>' +
            '<span data-bui-filter-count></span>' +
          '</span>' +
          '<button type="button" class="bui-tbl-chip-btn bui-hidden" data-bui-clear-filter>Clear filter</button>' +
          '<button type="button" class="bui-tbl-chip-btn bui-tbl-chip-subtle bui-hidden" data-bui-query-db title="Run a full server database search across all pages">Search all pages (DB)</button>' +
        '</div>' +
        '<div class="bui-table-toolbar-right">' +
          '<div class="bui-col-menu-wrap' + (hasComplexHeaderSpan ? ' bui-hidden' : '') + '">' +
            '<button type="button" class="bui-tbl-chip-btn" data-bui-cols-btn aria-haspopup="true" aria-expanded="false" title="Show or hide table columns">' +
              ICONS.columns + '<span>Columns</span><span class="bui-col-hidden-badge bui-hidden" data-bui-hidden-badge></span>' +
            '</button>' +
            '<div class="bui-col-menu bui-hidden" data-bui-cols-menu role="dialog" aria-label="Toggle table columns"></div>' +
          '</div>' +
          '<button type="button" class="bui-tbl-chip-btn bui-hidden" data-bui-reset-cols title="Reset column order, widths, and visibility">' + ICONS.reset + '<span>Reset columns</span></button>' +
        '</div>';
      if (toolbarHost.parentNode) {
        toolbarHost.parentNode.insertBefore(toolbar, toolbarHost);
      }

      var filterPillEl = toolbar.querySelector("[data-bui-filter-pill]");
      var filterCountEl = toolbar.querySelector("[data-bui-filter-count]");
      var clearFilterBtn = toolbar.querySelector("[data-bui-clear-filter]");
      var queryDbBtn = toolbar.querySelector("[data-bui-query-db]");
      var colsMenuBtn = toolbar.querySelector("[data-bui-cols-btn]");
      var hiddenBadgeEl = toolbar.querySelector("[data-bui-hidden-badge]");
      var colsMenuEl = toolbar.querySelector("[data-bui-cols-menu]");
      var resetColsBtn = toolbar.querySelector("[data-bui-reset-cols]");

      var currentWidths = {};
      var hiddenCols = {};
      var isCustomizedCols = false;
      var suppressClickUntil = 0;

      // Capture-phase click suppressor right after drag/resize so sort links never misfire
      table.addEventListener("click", function (ev) {
        if (Date.now() < suppressClickUntil) {
          ev.preventDefault();
          ev.stopPropagation();
        }
      }, true);

      function getCurrentHeaderCells() {
        return Array.prototype.slice.call(headerRow.children).filter(function (el) {
          return el.tagName === "TH" || el.tagName === "TD";
        });
      }

      function getCurrentOrder() {
        return getCurrentHeaderCells().map(function (c) { return c.dataset.buiColKey; });
      }

      function getHiddenKeys() {
        return Object.keys(hiddenCols).filter(function (k) { return !!hiddenCols[k]; });
      }

      function getColumnCleanLabel(th) {
        if (!th) return "Column";
        var clone = th.cloneNode(true);
        var extras = clone.querySelectorAll(".bui-col-grip, .bui-col-resizer, .bui-col-hide-btn");
        for (var i = 0; i < extras.length; i++) {
          if (extras[i].parentNode) extras[i].parentNode.removeChild(extras[i]);
        }
        var txt = (clone.textContent || "").replace(/\s+/g, " ").trim();
        return txt || th.dataset.buiColKey || "Column";
      }

      function isOrderModified() {
        var cur = getCurrentOrder();
        if (cur.length !== origOrder.length) return false;
        for (var i = 0; i < cur.length; i++) {
          if (cur[i] !== origOrder[i]) return true;
        }
        return false;
      }

      function saveCurrentTablePrefs(notifyMsg) {
        persistTablePref(tableKey, {
          order: isOrderModified() ? getCurrentOrder() : [],
          widths: currentWidths,
          hidden: getHiddenKeys()
        }, notifyMsg);
      }

      function getVisibleColumnCount() {
        var curHeaders = getCurrentHeaderCells();
        var count = 0;
        for (var i = 0; i < curHeaders.length; i++) {
          if (!hiddenCols[curHeaders[i].dataset.buiColKey]) count++;
        }
        return Math.max(1, count);
      }

      function updateToolbarState(filterActive, visibleCount, totalCount) {
        var hiddenCount = getHiddenKeys().length;
        isCustomizedCols = isOrderModified() || Object.keys(currentWidths).length > 0 || hiddenCount > 0;
        if (filterPillEl) {
          filterPillEl.classList.toggle("bui-hidden", !filterActive);
          if (filterActive && filterCountEl) {
            filterCountEl.textContent = "Showing " + visibleCount + " of " + totalCount + " rows (instant filter)";
          }
        }
        if (clearFilterBtn) clearFilterBtn.classList.toggle("bui-hidden", !filterActive);
        if (queryDbBtn) queryDbBtn.classList.toggle("bui-hidden", !filterActive || !parentForm || window.location.protocol === "file:");
        if (hiddenBadgeEl) {
          hiddenBadgeEl.classList.toggle("bui-hidden", hiddenCount === 0);
          hiddenBadgeEl.textContent = hiddenCount > 0 ? (hiddenCount + " hidden") : "";
        }
        if (colsMenuBtn) {
          colsMenuBtn.classList.toggle("bui-tbl-chip-active", hiddenCount > 0);
        }
        if (resetColsBtn) resetColsBtn.classList.toggle("bui-hidden", !isCustomizedCols);
        toolbar.classList.toggle("bui-hidden", hasComplexHeaderSpan && !filterActive);
      }

      /* --------------------------------------------------------------------
         Column Visibility (Hide / Show Columns Instantly Without Reload)
         -------------------------------------------------------------------- */
      function setRowCellVisibility(rowEl, hiddenByIdx) {
        if (!rowEl) return;
        var cells = Array.prototype.slice.call(rowEl.children).filter(function (el) {
          return el.tagName === "TD" || el.tagName === "TH" || el.tagName === "COL";
        });
        if (cells.length !== colCount) return;
        for (var i = 0; i < cells.length; i++) {
          if (cells[i].colSpan && cells[i].colSpan > 1) return;
        }
        for (var j = 0; j < cells.length; j++) {
          cells[j].classList.toggle("bui-col-hidden", !!hiddenByIdx[j]);
        }
      }

      function applyColumnVisibility() {
        if (hasComplexHeaderSpan) return;
        var curHeaders = getCurrentHeaderCells();
        var hiddenByIdx = [];
        for (var i = 0; i < curHeaders.length; i++) {
          hiddenByIdx[i] = !!hiddenCols[curHeaders[i].dataset.buiColKey];
        }

        if (colgroup && colgroup.children.length === colCount) {
          setRowCellVisibility(colgroup, hiddenByIdx);
        }
        setRowCellVisibility(headerRow, hiddenByIdx);
        if (filterAligned && filterRow) {
          setRowCellVisibility(filterRow, hiddenByIdx);
        }
        for (var r = 0; r < dataRows.length; r++) {
          setRowCellVisibility(dataRows[r], hiddenByIdx);
        }
        for (var t = 0; t < totalRows.length; t++) {
          setRowCellVisibility(totalRows[t], hiddenByIdx);
        }
        if (emptyRowEl && emptyRowEl.firstChild) {
          emptyRowEl.firstChild.colSpan = getVisibleColumnCount();
        }
        syncTableTotalWidth();
      }

      function countVisibleMovableColumns() {
        var curHeaders = getCurrentHeaderCells();
        var vis = 0;
        for (var i = 0; i < curHeaders.length; i++) {
          var k = curHeaders[i].dataset.buiColKey;
          if (!pinnedMap[k] && !hiddenCols[k]) vis++;
        }
        return vis;
      }

      function toggleColumnVisibility(colKey, shouldShow, notify) {
        if (!colKey || pinnedMap[colKey]) return false;
        if (!shouldShow && !hiddenCols[colKey] && countVisibleMovableColumns() <= 1) {
          showToast("At least one column must remain visible");
          return false;
        }
        if (shouldShow) {
          delete hiddenCols[colKey];
        } else {
          hiddenCols[colKey] = true;
        }
        applyColumnVisibility();
        if (typeof applyClientFilter === "function" && lastFilterState && lastFilterState.active) {
          applyClientFilter(false);
        }
        saveCurrentTablePrefs(notify || "");
        updateToolbarState(lastFilterState.active, lastFilterState.visible, dataRows.length);
        if (colsMenuEl && !colsMenuEl.classList.contains("bui-hidden")) {
          renderColumnsMenu(colsMenuEl.dataset.buiSearch || "");
        }
        return true;
      }

      function renderColumnsMenu(searchStr) {
        if (!colsMenuEl) return;
        var q = normalizeSearchText(searchStr || "");
        colsMenuEl.dataset.buiSearch = searchStr || "";

        var curHeaders = getCurrentHeaderCells();
        var movableHeaders = curHeaders.filter(function (th) { return !pinnedMap[th.dataset.buiColKey]; });
        var visibleMovable = countVisibleMovableColumns();
        var hiddenCount = getHiddenKeys().length;

        colsMenuEl.innerHTML = "";

        var head = document.createElement("div");
        head.className = "bui-col-menu-head";
        head.innerHTML =
          '<span class="bui-col-menu-title">Columns (' + visibleMovable + '/' + movableHeaders.length + ')</span>' +
          '<button type="button" class="bui-col-menu-showall"' + (hiddenCount === 0 ? ' disabled' : '') + '>Show all</button>';
        head.querySelector(".bui-col-menu-showall").addEventListener("click", function (ev) {
          ev.stopPropagation();
          hiddenCols = {};
          applyColumnVisibility();
          if (lastFilterState && lastFilterState.active) applyClientFilter(false);
          saveCurrentTablePrefs("All columns shown");
          updateToolbarState(lastFilterState.active, lastFilterState.visible, dataRows.length);
          renderColumnsMenu(colsMenuEl.dataset.buiSearch || "");
        });
        colsMenuEl.appendChild(head);

        if (movableHeaders.length > 7) {
          var searchWrap = document.createElement("div");
          searchWrap.className = "bui-col-menu-search-wrap";
          var sInp = document.createElement("input");
          sInp.type = "search";
          sInp.className = "bui-col-menu-search";
          sInp.placeholder = "Find column...";
          sInp.value = searchStr || "";
          sInp.addEventListener("input", function () {
            renderColumnsMenu(sInp.value);
            var nextInp = colsMenuEl.querySelector(".bui-col-menu-search");
            if (nextInp) {
              nextInp.focus();
              try { nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); } catch (e) {}
            }
          });
          searchWrap.appendChild(sInp);
          colsMenuEl.appendChild(searchWrap);
        }

        var list = document.createElement("div");
        list.className = "bui-col-menu-list";

        for (var i = 0; i < movableHeaders.length; i++) {
          (function (th) {
            var cKey = th.dataset.buiColKey;
            var label = getColumnCleanLabel(th);
            if (q && normalizeSearchText(label).indexOf(q) < 0) return;
            var isVisible = !hiddenCols[cKey];

            var rowLabel = document.createElement("label");
            rowLabel.className = "bui-col-menu-item" + (isVisible ? "" : " bui-col-menu-item-off");

            var cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = isVisible;
            cb.addEventListener("change", function () {
              var ok = toggleColumnVisibility(cKey, cb.checked, cb.checked ? ('Shown "' + label + '"') : ('Hidden "' + label + '"'));
              if (!ok) cb.checked = true;
            });

            var textSpan = document.createElement("span");
            textSpan.className = "bui-col-menu-label";
            textSpan.textContent = label;

            rowLabel.appendChild(cb);
            rowLabel.appendChild(textSpan);
            list.appendChild(rowLabel);
          })(movableHeaders[i]);
        }

        colsMenuEl.appendChild(list);
      }

      function closeColumnsMenu() {
        if (!colsMenuEl || colsMenuEl.classList.contains("bui-hidden")) return;
        colsMenuEl.classList.add("bui-hidden");
        if (colsMenuBtn) colsMenuBtn.setAttribute("aria-expanded", "false");
      }

      if (colsMenuBtn && colsMenuEl) {
        colsMenuBtn.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          var willOpen = colsMenuEl.classList.contains("bui-hidden");
          // Close any other open column menus on the page
          var openMenus = document.querySelectorAll(".bui-col-menu:not(.bui-hidden)");
          for (var m = 0; m < openMenus.length; m++) {
            openMenus[m].classList.add("bui-hidden");
          }
          if (willOpen) {
            renderColumnsMenu("");
            colsMenuEl.classList.remove("bui-hidden");
            colsMenuBtn.setAttribute("aria-expanded", "true");
          } else {
            colsMenuBtn.setAttribute("aria-expanded", "false");
          }
        });

        colsMenuEl.addEventListener("click", function (ev) {
          ev.stopPropagation();
        });

        document.addEventListener("click", function () {
          closeColumnsMenu();
        });

        document.addEventListener("keydown", function (ev) {
          if (ev.key === "Escape") closeColumnsMenu();
        });
      }

      /* --------------------------------------------------------------------
         Colgroup & Resizable Column Widths
         -------------------------------------------------------------------- */
      var colgroup = null;

      function ensureColgroup() {
        if (colgroup && colgroup.parentNode === table && colgroup.children.length === colCount) {
          return colgroup;
        }
        var existing = table.querySelector(":scope > colgroup");
        if (existing && existing.children.length === colCount) {
          colgroup = existing;
          return colgroup;
        }
        if (existing && existing.parentNode === table) {
          table.removeChild(existing);
        }
        colgroup = document.createElement("colgroup");
        var curHeaders = getCurrentHeaderCells();
        var tableTargetW = Math.round(table.getBoundingClientRect().width || 0);
        var measuredWidths = [];
        var visibleSum = 0;
        var lastVisibleIdx = -1;
        for (var i = 0; i < curHeaders.length; i++) {
          var hKey = curHeaders[i].dataset.buiColKey || "";
          var minInitW = pinnedMap[hKey] ? 44 : 56;
          var isHid = !!hiddenCols[hKey] || curHeaders[i].classList.contains("bui-col-hidden");
          var measured = isHid ? 120 : Math.max(minInitW, Math.round(curHeaders[i].getBoundingClientRect().width || 120));
          measuredWidths.push(measured);
          if (!isHid) {
            visibleSum += measured;
            lastVisibleIdx = i;
          }
        }
        // Absorb any 1-3px subpixel rounding difference into the last visible column so total matches table width exactly
        if (lastVisibleIdx >= 0 && tableTargetW > 0 && Math.abs(tableTargetW - visibleSum) <= 12) {
          measuredWidths[lastVisibleIdx] = Math.max(44, measuredWidths[lastVisibleIdx] + (tableTargetW - visibleSum));
        }
        for (var j = 0; j < curHeaders.length; j++) {
          var col = document.createElement("col");
          var colKey = curHeaders[j].dataset.buiColKey || "";
          col.style.width = measuredWidths[j] + "px";
          col.dataset.buiColKey = colKey;
          if (hiddenCols[colKey]) {
            col.classList.add("bui-col-hidden");
          }
          colgroup.appendChild(col);
        }
        table.insertBefore(colgroup, table.firstChild);
        return colgroup;
      }

      function syncTableTotalWidth() {
        if (!colgroup || !table.classList.contains("bui-table-sized")) return;
        var sum = 0;
        for (var i = 0; i < colgroup.children.length; i++) {
          if (colgroup.children[i].classList.contains("bui-col-hidden")) continue;
          var w = parseFloat(colgroup.children[i].style.width);
          sum += isNaN(w) ? 100 : w;
        }
        if (sum > 0) {
          table.style.setProperty("width", Math.round(sum) + "px", "important");
        }
      }

      function enableSizedMode() {
        if (table.classList.contains("bui-table-sized")) return;
        ensureColgroup();
        var curHeaders = getCurrentHeaderCells();
        for (var i = 0; i < curHeaders.length; i++) {
          var w = parseFloat(colgroup.children[i].style.width);
          if (!isNaN(w) && w > 0) {
            curHeaders[i].style.width = w + "px";
          }
        }
        table.classList.add("bui-table-sized");
        syncTableTotalWidth();
      }

      function findNextVisibleColIdx(colIdx) {
        var curHeaders = getCurrentHeaderCells();
        for (var j = colIdx + 1; j < curHeaders.length; j++) {
          if (!curHeaders[j].classList.contains("bui-col-hidden") && !hiddenCols[curHeaders[j].dataset.buiColKey]) {
            return j;
          }
        }
        return -1;
      }

      function snapshotAllVisibleWidths() {
        if (!colgroup) return;
        var curHeaders = getCurrentHeaderCells();
        for (var i = 0; i < curHeaders.length; i++) {
          if (curHeaders[i].classList.contains("bui-col-hidden")) continue;
          var k = curHeaders[i].dataset.buiColKey;
          var w = Math.round(parseFloat(colgroup.children[i].style.width) || curHeaders[i].getBoundingClientRect().width);
          if (k && w >= 44 && w <= 900) {
            currentWidths[k] = w;
          }
        }
      }

      function setColumnWidthByIdx(colIdx, px) {
        enableSizedMode();
        var curHeaders = getCurrentHeaderCells();
        if (colIdx < 0 || colIdx >= curHeaders.length) return Math.max(44, Math.min(900, Math.round(px)));
        var cKey = curHeaders[colIdx].dataset.buiColKey;
        var minW = pinnedMap[cKey] ? 44 : 56;
        var clamped = Math.max(minW, Math.min(900, Math.round(px)));
        colgroup.children[colIdx].style.width = clamped + "px";
        curHeaders[colIdx].style.width = clamped + "px";
        if (cKey) currentWidths[cKey] = clamped;
        syncTableTotalWidth();
        return clamped;
      }

      function resizeAdjacentColumnPair(colIdx, nextIdx, startW1, startW2, delta) {
        enableSizedMode();
        var curHeaders = getCurrentHeaderCells();
        if (colIdx < 0 || nextIdx < 0 || colIdx >= curHeaders.length || nextIdx >= curHeaders.length) {
          return setColumnWidthByIdx(colIdx, startW1 + delta);
        }
        var k1 = curHeaders[colIdx].dataset.buiColKey;
        var k2 = curHeaders[nextIdx].dataset.buiColKey;
        var minW1 = pinnedMap[k1] ? 44 : 56;
        var minW2 = pinnedMap[k2] ? 44 : 56;
        var minDelta = minW1 - startW1;
        var maxDelta = startW2 - minW2;
        var clampedDelta = Math.max(minDelta, Math.min(maxDelta, Math.round(delta)));
        var newW1 = startW1 + clampedDelta;
        var newW2 = startW2 - clampedDelta;

        colgroup.children[colIdx].style.width = newW1 + "px";
        curHeaders[colIdx].style.width = newW1 + "px";
        colgroup.children[nextIdx].style.width = newW2 + "px";
        curHeaders[nextIdx].style.width = newW2 + "px";

        if (k1) currentWidths[k1] = newW1;
        if (k2) currentWidths[k2] = newW2;
        return newW1;
      }

      function autoFitColumn(colIdx) {
        enableSizedMode();
        var curHeaders = getCurrentHeaderCells();
        if (colIdx < 0 || colIdx >= curHeaders.length) return;
        var th = curHeaders[colIdx];
        var cKey = th.dataset.buiColKey;
        var curW = Math.round(parseFloat(colgroup.children[colIdx].style.width) || th.getBoundingClientRect().width);
        var targetW;

        if (pinnedMap[cKey]) {
          targetW = th.querySelector("dl.dropdown") ? 68 : 48;
        } else {
          var maxW = Math.max(76, Math.ceil((th.scrollWidth || 80) + 18));
          var sampleLimit = Math.min(dataRows.length, 60);
          for (var i = 0; i < sampleLimit; i++) {
            var row = dataRows[i];
            if (row.classList.contains("bui-row-filtered-out")) continue;
            var cell = row.children[colIdx];
            if (!cell) continue;
            var prevWhite = cell.style.whiteSpace;
            cell.style.whiteSpace = "nowrap";
            var sw = cell.scrollWidth + 24;
            cell.style.whiteSpace = prevWhite;
            if (sw > maxW) maxW = sw;
          }
          targetW = Math.max(72, Math.min(520, Math.ceil(maxW)));
        }

        var nextIdx = findNextVisibleColIdx(colIdx);
        if (nextIdx >= 0) {
          var nextW = Math.round(parseFloat(colgroup.children[nextIdx].style.width) || curHeaders[nextIdx].getBoundingClientRect().width);
          resizeAdjacentColumnPair(colIdx, nextIdx, curW, nextW, targetW - curW);
        } else {
          setColumnWidthByIdx(colIdx, targetW);
        }
        snapshotAllVisibleWidths();
        saveCurrentTablePrefs("Column auto-fitted");
        updateToolbarState(lastFilterState.active, lastFilterState.visible, dataRows.length);
      }

      /* --------------------------------------------------------------------
         Move Column Across All Aligned Rows (Preserves Live DOM Nodes)
         -------------------------------------------------------------------- */
      function reorderCellInRow(rowEl, fromIdx, toIdx) {
        if (!rowEl) return;
        var cells = Array.prototype.slice.call(rowEl.children).filter(function (el) {
          return el.tagName === "TD" || el.tagName === "TH" || el.tagName === "COL";
        });
        if (cells.length !== colCount) return;
        for (var i = 0; i < cells.length; i++) {
          if (cells[i].colSpan && cells[i].colSpan > 1) return;
        }
        var moving = cells[fromIdx];
        var target = cells[toIdx];
        if (!moving || !target || moving === target) return;
        if (fromIdx < toIdx) {
          rowEl.insertBefore(moving, target.nextSibling);
        } else {
          rowEl.insertBefore(moving, target);
        }
      }

      function moveColumn(fromIdx, toIdx) {
        if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= colCount || toIdx >= colCount) return;
        if (colgroup && colgroup.children.length === colCount) {
          reorderCellInRow(colgroup, fromIdx, toIdx);
        }
        reorderCellInRow(headerRow, fromIdx, toIdx);
        if (filterAligned && filterRow) {
          reorderCellInRow(filterRow, fromIdx, toIdx);
        }
        for (var i = 0; i < dataRows.length; i++) {
          reorderCellInRow(dataRows[i], fromIdx, toIdx);
        }
        for (var t = 0; t < totalRows.length; t++) {
          reorderCellInRow(totalRows[t], fromIdx, toIdx);
        }
      }

      function applySavedTablePref(pref) {
        if (!pref || typeof pref !== "object" || hasComplexHeaderSpan) return;

        // 1. Apply saved non-pinned column order
        if (Array.isArray(pref.order) && pref.order.length > 0) {
          var curHeaders = getCurrentHeaderCells();
          var movableSlots = [];
          var currentMovableKeys = [];
          for (var i = 0; i < curHeaders.length; i++) {
            var k = curHeaders[i].dataset.buiColKey;
            if (!pinnedMap[k]) {
              movableSlots.push(i);
              currentMovableKeys.push(k);
            }
          }
          var desiredMovable = pref.order.filter(function (k) {
            return !pinnedMap[k] && currentMovableKeys.indexOf(k) >= 0;
          });
          currentMovableKeys.forEach(function (k) {
            if (desiredMovable.indexOf(k) < 0) desiredMovable.push(k);
          });

          for (var s = 0; s < desiredMovable.length; s++) {
            var targetKey = desiredMovable[s];
            var targetSlot = movableSlots[s];
            var nowHeaders = getCurrentHeaderCells();
            var curIdx = -1;
            for (var n = 0; n < nowHeaders.length; n++) {
              if (nowHeaders[n].dataset.buiColKey === targetKey) {
                curIdx = n;
                break;
              }
            }
            if (curIdx >= 0 && curIdx !== targetSlot) {
              moveColumn(curIdx, targetSlot);
            }
          }
        }

        // 2. Apply saved widths
        if (pref.widths && typeof pref.widths === "object" && Object.keys(pref.widths).length > 0) {
          var headersNow = getCurrentHeaderCells();
          var anyValid = false;
          for (var wIdx = 0; wIdx < headersNow.length; wIdx++) {
            var wk = headersNow[wIdx].dataset.buiColKey;
            var savedW = pref.widths[wk];
            if (typeof savedW === "number" && savedW >= 44 && savedW <= 900) {
              anyValid = true;
              break;
            }
          }
          if (anyValid) {
            enableSizedMode();
            for (var h = 0; h < headersNow.length; h++) {
              var hk = headersNow[h].dataset.buiColKey;
              var sw = pref.widths[hk];
              if (typeof sw === "number" && sw >= 44 && sw <= 900) {
                setColumnWidthByIdx(h, sw);
              }
            }
          }
        }

        // 3. Apply saved hidden columns (keep at least 1 movable column visible)
        if (Array.isArray(pref.hidden)) {
          hiddenCols = {};
          var headersForHide = getCurrentHeaderCells();
          var movableKeys = [];
          for (var m = 0; m < headersForHide.length; m++) {
            var mk = headersForHide[m].dataset.buiColKey;
            if (!pinnedMap[mk]) movableKeys.push(mk);
          }
          var validHidden = pref.hidden.filter(function (k) { return movableKeys.indexOf(k) >= 0; });
          if (validHidden.length < movableKeys.length) {
            for (var vh = 0; vh < validHidden.length; vh++) {
              hiddenCols[validHidden[vh]] = true;
            }
          }
          applyColumnVisibility();
        }
      }

      /* --------------------------------------------------------------------
         Attach Drag Handles & Resize Grips to Header Cells
         -------------------------------------------------------------------- */
      if (!hasComplexHeaderSpan) {
        for (var hi = 0; hi < headerCells.length; hi++) {
          (function (th) {
            var cKey = th.dataset.buiColKey;
            var pinned = !!pinnedMap[cKey];
            th.classList.add("bui-col-header");

            if (pinned) {
              if (th.querySelector(".checkallactions") || th.querySelector("dl.dropdown")) {
                th.classList.add("bui-action-check-header");
                var pIdx = getCurrentHeaderCells().indexOf(th);
                if (pIdx >= 0) {
                  if (filterAligned && filterRow && filterRow.children[pIdx]) {
                    filterRow.children[pIdx].classList.add("bui-action-filter-cell");
                  }
                  for (var dr = 0; dr < dataRows.length; dr++) {
                    var dCell = dataRows[dr].children[pIdx];
                    if (dCell && dCell.querySelector("input.checkforselect, input[type='checkbox'][name='toselect[]']")) {
                      dCell.classList.add("bui-action-check-cell");
                    }
                  }
                }
              }
            } else {
              th.classList.add("bui-col-draggable");

              // Subtle drag grip icon (appears on hover)
              if (!th.querySelector(".bui-col-grip")) {
                var gripSpan = document.createElement("span");
                gripSpan.className = "bui-col-grip";
                gripSpan.setAttribute("aria-hidden", "true");
                gripSpan.innerHTML = ICONS.grip;
                th.insertBefore(gripSpan, th.firstChild);
              }

              // Subtle 1-click "Hide column" button (appears on header hover)
              if (!th.querySelector(".bui-col-hide-btn")) {
                var hideBtn = document.createElement("button");
                hideBtn.type = "button";
                hideBtn.className = "bui-col-hide-btn";
                hideBtn.title = "Hide this column";
                hideBtn.setAttribute("aria-label", "Hide column " + getColumnCleanLabel(th));
                hideBtn.innerHTML = ICONS.visibilityOff;
                hideBtn.addEventListener("pointerdown", function (ev) {
                  ev.stopPropagation();
                });
                hideBtn.addEventListener("click", function (ev) {
                  ev.preventDefault();
                  ev.stopPropagation();
                  var lbl = getColumnCleanLabel(th);
                  toggleColumnVisibility(cKey, false, 'Hidden "' + lbl + '" (restore via Columns)');
                });
                th.appendChild(hideBtn);
              }
            }

            // Right-edge column width resizer handle (attached to ALL columns, including checkbox/action)
            if (!th.querySelector(".bui-col-resizer")) {
              var resizer = document.createElement("span");
              resizer.className = "bui-col-resizer";
              resizer.setAttribute("role", "separator");
              resizer.setAttribute("aria-orientation", "vertical");
              resizer.title = "Drag to resize column • Double-click to auto-fit";

              resizer.addEventListener("dblclick", function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                var curIdx = getCurrentHeaderCells().indexOf(th);
                if (curIdx >= 0) autoFitColumn(curIdx);
              });

              resizer.addEventListener("pointerdown", function (ev) {
                if (ev.button !== 0) return;
                ev.preventDefault();
                ev.stopPropagation();

                enableSizedMode();
                var curHeaders = getCurrentHeaderCells();
                var colIdx = curHeaders.indexOf(th);
                if (colIdx < 0) return;

                var startX = ev.clientX;
                var startWidth = Math.round(parseFloat(colgroup.children[colIdx].style.width) || th.getBoundingClientRect().width);
                var nextIdx = findNextVisibleColIdx(colIdx);
                var startNextWidth = nextIdx >= 0
                  ? Math.round(parseFloat(colgroup.children[nextIdx].style.width) || curHeaders[nextIdx].getBoundingClientRect().width)
                  : 0;
                var tableRect = table.getBoundingClientRect();

                // Full-height visual guide line
                var guide = document.createElement("div");
                guide.className = "bui-col-resize-guide";
                guide.style.top = Math.max(0, tableRect.top) + "px";
                guide.style.height = Math.min(window.innerHeight - Math.max(0, tableRect.top), tableRect.height) + "px";
                guide.style.left = Math.round(th.getBoundingClientRect().right) + "px";
                document.body.appendChild(guide);

                document.body.classList.add("bui-is-resizing-col");
                th.classList.add("bui-col-resizing");

                function onResizeMove(mv) {
                  mv.preventDefault();
                  var delta = mv.clientX - startX;
                  var nextW = nextIdx >= 0
                    ? resizeAdjacentColumnPair(colIdx, nextIdx, startWidth, startNextWidth, delta)
                    : setColumnWidthByIdx(colIdx, startWidth + delta);
                  var rNow = th.getBoundingClientRect();
                  guide.style.left = Math.round(rNow.right) + "px";
                  guide.setAttribute("data-width-px", nextW + "px");
                }

                function onResizeUp() {
                  document.removeEventListener("pointermove", onResizeMove);
                  document.removeEventListener("pointerup", onResizeUp);
                  document.removeEventListener("pointercancel", onResizeUp);
                  if (guide.parentNode) guide.parentNode.removeChild(guide);
                  document.body.classList.remove("bui-is-resizing-col");
                  th.classList.remove("bui-col-resizing");
                  suppressClickUntil = Date.now() + 240;

                  snapshotAllVisibleWidths();
                  saveCurrentTablePrefs();
                  updateToolbarState(lastFilterState.active, lastFilterState.visible, dataRows.length);
                }

                document.addEventListener("pointermove", onResizeMove, { passive: false });
                document.addEventListener("pointerup", onResizeUp);
                document.addEventListener("pointercancel", onResizeUp);
              });

              th.appendChild(resizer);
            }

            if (!pinned) {
              // Pointer-based zero-lag column drag-and-drop
              th.addEventListener("pointerdown", function (ev) {
                if (ev.button !== 0) return;
                if (ev.target && ev.target.closest && ev.target.closest(".bui-col-resizer, .bui-col-hide-btn, input, select, textarea, button, label, .dropdown-menu")) {
                  return;
                }

                var startX = ev.clientX;
                var startY = ev.clientY;
                var curHeaders = getCurrentHeaderCells();
                var fromIdx = curHeaders.indexOf(th);
                if (fromIdx < 0) return;

                var started = false;
                var ghost = null;
                var dropTargetIdx = -1;
                var lastHoverTh = null;
                var lastHoverSide = "";

                function clearHoverHighlight() {
                  if (lastHoverTh) {
                    lastHoverTh.classList.remove("bui-col-drop-left", "bui-col-drop-right");
                  }
                  lastHoverTh = null;
                  lastHoverSide = "";
                }

                function startColDrag() {
                  started = true;
                  // Close any open Select2 dropdown before moving DOM cells
                  if (window.jQuery) {
                    window.jQuery("select.select2-hidden-accessible").each(function () {
                      try { window.jQuery(this).select2("close"); } catch (e) {}
                    });
                  }
                  th.classList.add("bui-col-dragging");
                  document.body.classList.add("bui-is-dragging-col");

                  var labelTxt = getColumnCleanLabel(th);
                  ghost = document.createElement("div");
                  ghost.className = "bui-col-drag-ghost";
                  ghost.innerHTML = ICONS.grip + '<span>' + escapeHtml(labelTxt) + '</span>';
                  ghost.style.transform = "translate3d(" + (startX + 12) + "px, " + (startY - 18) + "px, 0)";
                  document.body.appendChild(ghost);
                }

                function onDragMove(mv) {
                  var dx = mv.clientX - startX;
                  var dy = mv.clientY - startY;
                  if (!started) {
                    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
                    startColDrag();
                  }
                  mv.preventDefault();

                  if (ghost) {
                    ghost.style.transform = "translate3d(" + (mv.clientX + 12) + "px, " + (mv.clientY - 18) + "px, 0)";
                  }

                  // Horizontal auto-scroll inside responsive wrapper
                  if (scrollWrap) {
                    var wr = scrollWrap.getBoundingClientRect();
                    if (mv.clientX < wr.left + 44) {
                      scrollWrap.scrollLeft -= 14;
                    } else if (mv.clientX > wr.right - 44) {
                      scrollWrap.scrollLeft += 14;
                    }
                  }

                  var headersNow = getCurrentHeaderCells();
                  var bestTh = null;
                  var bestIdx = -1;
                  var bestDist = Infinity;

                  for (var j = 0; j < headersNow.length; j++) {
                    var cand = headersNow[j];
                    if (cand.dataset.buiPinned === "1" || cand.classList.contains("bui-col-hidden")) continue;
                    var r = cand.getBoundingClientRect();
                    var mid = r.left + r.width / 2;
                    var dist = Math.abs(mv.clientX - mid);
                    if (mv.clientX >= r.left && mv.clientX <= r.right) {
                      bestTh = cand;
                      bestIdx = j;
                      break;
                    }
                    if (dist < bestDist) {
                      bestDist = dist;
                      bestTh = cand;
                      bestIdx = j;
                    }
                  }

                  if (!bestTh || bestIdx === fromIdx) {
                    clearHoverHighlight();
                    dropTargetIdx = -1;
                    return;
                  }

                  var br = bestTh.getBoundingClientRect();
                  var side = mv.clientX < (br.left + br.width / 2) ? "left" : "right";
                  if (lastHoverTh !== bestTh || lastHoverSide !== side) {
                    clearHoverHighlight();
                    bestTh.classList.add(side === "left" ? "bui-col-drop-left" : "bui-col-drop-right");
                    lastHoverTh = bestTh;
                    lastHoverSide = side;
                  }

                  // Calculate resulting index after splice-move
                  var computedIdx = bestIdx;
                  if (side === "right" && fromIdx > bestIdx) {
                    computedIdx = bestIdx + 1;
                  } else if (side === "left" && fromIdx < bestIdx) {
                    computedIdx = bestIdx - 1;
                  }
                  // Never drop onto a pinned column slot
                  if (headersNow[computedIdx] && headersNow[computedIdx].dataset.buiPinned === "1") {
                    computedIdx = bestIdx;
                  }
                  dropTargetIdx = computedIdx;
                }

                function onDragUp() {
                  document.removeEventListener("pointermove", onDragMove);
                  document.removeEventListener("pointerup", onDragUp);
                  document.removeEventListener("pointercancel", onDragUp);

                  if (started) {
                    th.classList.remove("bui-col-dragging");
                    document.body.classList.remove("bui-is-dragging-col");
                    clearHoverHighlight();
                    if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
                    suppressClickUntil = Date.now() + 260;

                    if (dropTargetIdx >= 0 && dropTargetIdx !== fromIdx) {
                      moveColumn(fromIdx, dropTargetIdx);
                      saveCurrentTablePrefs("Column order saved");
                      updateToolbarState(lastFilterState.active, lastFilterState.visible, dataRows.length);
                    }
                  }
                }

                document.addEventListener("pointermove", onDragMove, { passive: false });
                document.addEventListener("pointerup", onDragUp);
                document.addEventListener("pointercancel", onDragUp);
              });
            }
          })(headerCells[hi]);
        }
      }

      /* --------------------------------------------------------------------
         Instant Client-Side Table Filtering (Zero Page Reload / Zero DB Query)
         -------------------------------------------------------------------- */
      var lastFilterState = { active: false, visible: dataRows.length };
      var emptyRowEl = null;

      // Also detect Dolibarr's pre-list filter strip (div.liste_titre_bydiv) inside the same form
      var preFilterBar = null;
      if (parentForm) {
        var preBars = parentForm.querySelectorAll("div.liste_titre_bydiv");
        if (preBars.length === 1) {
          preFilterBar = preBars[0];
        }
      }

      function getSelectActiveFilters(sel) {
        var matches = [];
        if (!sel || !sel.options) return matches;
        for (var i = 0; i < sel.options.length; i++) {
          var opt = sel.options[i];
          if (!opt.selected) continue;
          var val = (opt.value || "").trim();
          var label = normalizeSearchText(opt.textContent || opt.label || "");
          // Ignore Dolibarr's empty / "All" / "-1" / blank placeholder options
          if (val === "" || val === "-1" || val === "-2" && !label || !label || label === "--" || label === "-") {
            continue;
          }
          matches.push({ value: normalizeSearchText(val), label: label });
        }
        return matches;
      }

      function collectColumnFilterRules() {
        var colRules = [];
        var globalRules = [];

        if (filterRow && filterAligned) {
          var curFilterCells = Array.prototype.slice.call(filterRow.children).filter(function (el) {
            return el.tagName === "TD" || el.tagName === "TH";
          });

          for (var c = 0; c < curFilterCells.length; c++) {
            var cell = curFilterCells[c];
            if (cell.classList.contains("actioncolumn") || cell.classList.contains("bui-col-hidden")) continue;

            // 1. Date range cells (nowrapfordate or *_start / *_end / datepicker inputs)
            var dateWraps = cell.querySelectorAll(".nowrapfordate");
            var dateInputs = dateWraps.length > 0
              ? cell.querySelectorAll('.nowrapfordate input[type="text"], .nowrapfordate input[type="date"]')
              : cell.querySelectorAll('input.hasDatepicker, input.maxwidthdate, input[type="date"]');

            if (dateInputs.length > 0) {
              var startRaw = (dateInputs[0].value || "").trim();
              var endRaw = dateInputs.length > 1 ? (dateInputs[1].value || "").trim() : "";
              if (startRaw || endRaw) {
                var startMs = startRaw ? readDolibarrDateInputMs(dateInputs[0], cell) : null;
                var endMs = endRaw ? readDolibarrDateInputMs(dateInputs[1], cell) : null;
                if (endMs !== null) {
                  // Include the full end day (23:59:59.999)
                  endMs += 86399999;
                }
                colRules.push({
                  colIdx: c,
                  kind: "date",
                  startMs: startMs,
                  endMs: endMs,
                  rawText: startRaw || endRaw
                });
              }
              continue;
            }

            // 2. Text / Search / Number inputs
            var textInputs = cell.querySelectorAll('input[type="text"], input[type="search"], input[type="number"]');
            for (var ti = 0; ti < textInputs.length; ti++) {
              var inp = textInputs[ti];
              if (inp.classList.contains("select2-search__field")) continue;
              var v = (inp.value || "").trim();
              if (v) {
                colRules.push({ colIdx: c, kind: "text", query: v });
              }
            }

            // 3. Select / Select2 dropdowns
            var selects = cell.querySelectorAll("select");
            for (var si = 0; si < selects.length; si++) {
              var activeOpts = getSelectActiveFilters(selects[si]);
              if (activeOpts.length > 0) {
                colRules.push({ colIdx: c, kind: "select", options: activeOpts });
              }
            }

            // 4. Checkbox filters
            var checks = cell.querySelectorAll('input[type="checkbox"]');
            for (var chi = 0; chi < checks.length; chi++) {
              if (checks[chi].checked) {
                colRules.push({ colIdx: c, kind: "checkbox" });
              }
            }
          }
        }

        // Pre-list filter bar controls (match across full row text/attributes)
        if (preFilterBar) {
          var preTexts = preFilterBar.querySelectorAll('input[type="text"], input[type="search"], input[type="number"]');
          for (var pt = 0; pt < preTexts.length; pt++) {
            if (preTexts[pt].classList.contains("select2-search__field")) continue;
            var pv = (preTexts[pt].value || "").trim();
            if (pv) globalRules.push({ kind: "text", query: pv });
          }
          var preSelects = preFilterBar.querySelectorAll("select");
          for (var ps = 0; ps < preSelects.length; ps++) {
            var pOpts = getSelectActiveFilters(preSelects[ps]);
            if (pOpts.length > 0) globalRules.push({ kind: "select", options: pOpts });
          }
        }

        return { colRules: colRules, globalRules: globalRules };
      }

      function cellMatchesSelectOptions(cellNorm, options) {
        for (var i = 0; i < options.length; i++) {
          var opt = options[i];
          if (opt.label && cellNorm.indexOf(opt.label) >= 0) return true;
          // Handle composite Dolibarr labels like "Customer / Prospect" or "Open - Pending"
          if (opt.label && opt.label.length > 3) {
            var words = opt.label.split(/[\s\/\-()]+/).filter(function (w) { return w.length >= 3; });
            if (words.length > 0 && words.every(function (w) { return cellNorm.indexOf(w) >= 0; })) {
              return true;
            }
          }
          if (opt.value && opt.value.length > 1 && cellNorm.indexOf(opt.value) >= 0) return true;
        }
        return false;
      }

      function applyClientFilter(notify) {
        if (!filterRow && !preFilterBar) return;

        var rules = collectColumnFilterRules();
        var hasFilters = rules.colRules.length > 0 || rules.globalRules.length > 0;
        var visibleCount = 0;
        var hintUS = (document.documentElement.lang || "").toLowerCase().indexOf("en-us") === 0;

        for (var r = 0; r < dataRows.length; r++) {
          var tr = dataRows[r];
          var matched = true;

          if (hasFilters) {
            var rowCells = tr.children;
            for (var ci = 0; ci < rules.colRules.length; ci++) {
              var rule = rules.colRules[ci];
              var td = rowCells[rule.colIdx];
              if (!td) continue;
              var cellNorm = extractCellSearchableText(td);

              if (rule.kind === "text") {
                if (!textMatchesQuery(cellNorm, rule.query)) {
                  matched = false;
                  break;
                }
              } else if (rule.kind === "select") {
                if (!cellMatchesSelectOptions(cellNorm, rule.options)) {
                  matched = false;
                  break;
                }
              } else if (rule.kind === "date") {
                if (rule.startMs !== null || rule.endMs !== null) {
                  var rowMs = parseFlexibleDate(td.textContent || "", hintUS);
                  if (rowMs === null) {
                    matched = false;
                    break;
                  }
                  if (rule.startMs !== null && rowMs < rule.startMs) {
                    matched = false;
                    break;
                  }
                  if (rule.endMs !== null && rowMs > rule.endMs) {
                    matched = false;
                    break;
                  }
                } else if (!textMatchesQuery(cellNorm, rule.rawText)) {
                  matched = false;
                  break;
                }
              } else if (rule.kind === "checkbox") {
                var hasCheckedIcon = !!td.querySelector(".fa-check, .fa-toggle-on, input[type='checkbox']:checked");
                if (!hasCheckedIcon && (!cellNorm || cellNorm === "no" || cellNorm === "0" || cellNorm === "-")) {
                  matched = false;
                  break;
                }
              }
            }

            if (matched && rules.globalRules.length > 0) {
              var fullRowNorm = extractCellSearchableText(tr);
              for (var gi = 0; gi < rules.globalRules.length; gi++) {
                var gRule = rules.globalRules[gi];
                if (gRule.kind === "text" && !textMatchesQuery(fullRowNorm, gRule.query)) {
                  matched = false;
                  break;
                }
                if (gRule.kind === "select" && !cellMatchesSelectOptions(fullRowNorm, gRule.options)) {
                  matched = false;
                  break;
                }
              }
            }
          }

          tr.classList.toggle("bui-row-filtered-out", !matched);
          if (matched) visibleCount++;
        }

        // Show or hide the inline "No matching rows" indicator without touching real data rows
        if (hasFilters && visibleCount === 0 && dataRows.length > 0) {
          if (!emptyRowEl) {
            emptyRowEl = document.createElement("tr");
            emptyRowEl.className = "bui-filter-empty-row";
            var emptyTd = document.createElement("td");
            emptyTd.colSpan = getVisibleColumnCount();
            emptyTd.innerHTML =
              '<div class="bui-filter-empty-inner">' +
                '<span>No matching rows in the current view.</span>' +
                '<button type="button" class="bui-tbl-chip-btn" data-bui-empty-clear>Clear filter</button>' +
              '</div>';
            emptyTd.querySelector("[data-bui-empty-clear]").addEventListener("click", function () {
              clearAllClientFilters();
            });
            emptyRowEl.appendChild(emptyTd);
          }
          if (!emptyRowEl.parentNode) {
            var bodyParent = (dataRows[dataRows.length - 1] && dataRows[dataRows.length - 1].parentNode) || headerRow.parentNode;
            if (totalRows.length > 0 && totalRows[0].parentNode === bodyParent) {
              bodyParent.insertBefore(emptyRowEl, totalRows[0]);
            } else {
              bodyParent.appendChild(emptyRowEl);
            }
          }
        } else if (emptyRowEl && emptyRowEl.parentNode) {
          emptyRowEl.parentNode.removeChild(emptyRowEl);
        }

        lastFilterState = { active: hasFilters, visible: visibleCount };
        updateToolbarState(hasFilters, visibleCount, dataRows.length);

        if (notify) {
          showToast(hasFilters ? ("Filtered: " + visibleCount + " of " + dataRows.length + " rows") : "Showing all " + dataRows.length + " rows");
        }
      }

      function clearFilterScope(scopeEl) {
        if (!scopeEl) return;
        var inputs = scopeEl.querySelectorAll('input[type="text"], input[type="search"], input[type="number"], input[type="date"]');
        for (var i = 0; i < inputs.length; i++) {
          if (inputs[i].classList.contains("select2-search__field")) continue;
          inputs[i].value = "";
        }
        // Clear companion hidden date fields (day/month/year)
        var hiddenDates = scopeEl.querySelectorAll('input[type="hidden"][name$="day"], input[type="hidden"][name$="month"], input[type="hidden"][name$="year"]');
        for (var h = 0; h < hiddenDates.length; h++) {
          hiddenDates[h].value = "";
        }
        var checks = scopeEl.querySelectorAll('input[type="checkbox"]');
        for (var c = 0; c < checks.length; c++) {
          checks[c].checked = false;
        }
        var selects = scopeEl.querySelectorAll("select");
        for (var s = 0; s < selects.length; s++) {
          var sel = selects[s];
          if (sel.multiple) {
            for (var o = 0; o < sel.options.length; o++) sel.options[o].selected = false;
          } else {
            var resetIdx = -1;
            for (var k = 0; k < sel.options.length; k++) {
              var ov = (sel.options[k].value || "").trim();
              if (ov === "" || ov === "-1") {
                resetIdx = k;
                break;
              }
            }
            sel.selectedIndex = resetIdx >= 0 ? resetIdx : 0;
          }
          if (window.jQuery && sel.classList.contains("select2-hidden-accessible")) {
            try { window.jQuery(sel).trigger("change.select2"); } catch (e) {}
          }
        }
      }

      function clearAllClientFilters() {
        clearFilterScope(filterRow);
        clearFilterScope(preFilterBar);
        applyClientFilter(false);
        showToast("Filters cleared (no reload)");
      }

      function bindFilterScope(scopeEl) {
        if (!scopeEl || scopeEl.dataset.buiFilterBound === "1") return;
        scopeEl.dataset.buiFilterBound = "1";

        // Strip inline onchange="...submit()" on filter dropdowns so they filter live instead of reloading
        var autoSelects = scopeEl.querySelectorAll("select[onchange]");
        for (var a = 0; a < autoSelects.length; a++) {
          var oc = autoSelects[a].getAttribute("onchange") || "";
          if (oc.indexOf("submit") >= 0) {
            autoSelects[a].removeAttribute("onchange");
          }
        }

        // Instant filtering while typing
        scopeEl.addEventListener("input", function (ev) {
          var t = ev.target;
          if (!t || (t.classList && t.classList.contains("select2-search__field"))) return;
          applyClientFilter(false);
        });

        // Instant filtering on select / checkbox / date change
        scopeEl.addEventListener("change", function (ev) {
          var t = ev.target;
          if (!t || (t.classList && t.classList.contains("select2-search__field"))) return;
          applyClientFilter(false);
        });

        // Also listen via jQuery so Select2 & jQuery UI Datepicker trigger instant filtering
        if (window.jQuery) {
          window.jQuery(scopeEl).on("change select2:select select2:unselect select2:clear", "select, input", function () {
            applyClientFilter(false);
          });
        }

        // Prevent Enter key inside filter inputs from submitting the form / reloading
        scopeEl.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" && !ev.shiftKey) {
            var t = ev.target;
            if (t && t.tagName === "INPUT" && t.type !== "submit" && t.type !== "button") {
              ev.preventDefault();
              ev.stopPropagation();
              applyClientFilter(true);
            }
          }
        });

        // Intercept Search & Clear Filter buttons so they filter/clear client-side without DB reload
        var searchBtns = scopeEl.querySelectorAll(".button_search, [name^='button_search']");
        for (var sb = 0; sb < searchBtns.length; sb++) {
          searchBtns[sb].addEventListener("click", function (ev) {
            if (ev.shiftKey) return; // Shift+Click allows intentional DB query
            ev.preventDefault();
            ev.stopPropagation();
            applyClientFilter(true);
          });
        }

        var clearBtns = scopeEl.querySelectorAll(".button_removefilter, [name^='button_removefilter']");
        for (var cb = 0; cb < clearBtns.length; cb++) {
          clearBtns[cb].addEventListener("click", function (ev) {
            if (ev.shiftKey) return;
            ev.preventDefault();
            ev.stopPropagation();
            clearAllClientFilters();
          });
        }
      }

      if (filterRow) bindFilterScope(filterRow);
      if (preFilterBar) bindFilterScope(preFilterBar);

      // Guard parent form submit so filter submissions never reload, while mass actions / selectedfields / limit still work
      if (parentForm && (filterRow || preFilterBar) && !parentForm.dataset.buiFilterFormGuarded) {
        parentForm.dataset.buiFilterFormGuarded = "1";
        parentForm.addEventListener("submit", function (ev) {
          if (parentForm.__buiAllowServerSubmit) {
            parentForm.__buiAllowServerSubmit = false;
            return;
          }
          var submitter = ev.submitter || null;
          var activeEl = document.activeElement;
          var isSearchSubmitter = !!(submitter && (
            submitter.classList.contains("button_search") ||
            submitter.classList.contains("button_removefilter") ||
            /^button_(search|removefilter)/i.test(submitter.name || "")
          ));
          var isFromFilterInput = !!(!submitter && activeEl && (
            (filterRow && filterRow.contains(activeEl)) ||
            (preFilterBar && preFilterBar.contains(activeEl))
          ));

          if (isSearchSubmitter || isFromFilterInput) {
            ev.preventDefault();
            ev.stopPropagation();
            if (submitter && (submitter.classList.contains("button_removefilter") || /^button_removefilter/i.test(submitter.name || ""))) {
              clearAllClientFilters();
            } else {
              applyClientFilter(true);
            }
          }
        });
      }

      // Ensure Select-All checkbox never silently selects hidden filtered-out rows
      var checkAll = headerRow.querySelector("input.checkallactions, input#checkforselects");
      if (checkAll) {
        checkAll.addEventListener("click", function () {
          setTimeout(function () {
            for (var i = 0; i < dataRows.length; i++) {
              if (dataRows[i].classList.contains("bui-row-filtered-out")) {
                var cbs = dataRows[i].querySelectorAll("input.checkforselect, input[type='checkbox'][name='toselect[]']");
                for (var k = 0; k < cbs.length; k++) {
                  cbs[k].checked = false;
                }
              }
            }
          }, 0);
        });
      }

      // Toolbar buttons
      if (clearFilterBtn) {
        clearFilterBtn.addEventListener("click", function () {
          clearAllClientFilters();
        });
      }

      if (queryDbBtn && parentForm) {
        queryDbBtn.addEventListener("click", function () {
          parentForm.__buiAllowServerSubmit = true;
          var hiddenSearch = parentForm.querySelector("input[name='button_search_x']");
          if (!hiddenSearch) {
            hiddenSearch = document.createElement("input");
            hiddenSearch.type = "hidden";
            hiddenSearch.name = "button_search_x";
            hiddenSearch.value = "x";
            parentForm.appendChild(hiddenSearch);
          }
          parentForm.submit();
        });
      }

      if (resetColsBtn) {
        resetColsBtn.addEventListener("click", function () {
          // Restore original column order
          for (var i = 0; i < origOrder.length; i++) {
            var targetKey = origOrder[i];
            var nowHeaders = getCurrentHeaderCells();
            var curIdx = -1;
            for (var j = 0; j < nowHeaders.length; j++) {
              if (nowHeaders[j].dataset.buiColKey === targetKey) {
                curIdx = j;
                break;
              }
            }
            if (curIdx >= 0 && curIdx !== i) {
              moveColumn(curIdx, i);
            }
          }
          // Restore auto column widths
          table.classList.remove("bui-table-sized");
          table.style.removeProperty("width");
          if (colgroup && colgroup.parentNode === table) {
            table.removeChild(colgroup);
            colgroup = null;
          }
          var resetHeaders = getCurrentHeaderCells();
          for (var h = 0; h < resetHeaders.length; h++) {
            resetHeaders[h].style.width = "";
          }
          currentWidths = {};
          hiddenCols = {};
          applyColumnVisibility();
          closeColumnsMenu();
          if (lastFilterState && lastFilterState.active) applyClientFilter(false);
          persistTablePref(tableKey, null, "Table columns reset");
          updateToolbarState(lastFilterState.active, lastFilterState.visible, dataRows.length);
        });
      }

      /* --------------------------------------------------------------------
         Instant Client-Side Column Sorting (Zero Page Reload / Zero DB Query)
         Shift+Click on a sort header still performs a full server DB sort.
         -------------------------------------------------------------------- */
      var activeSortKey = "";
      var activeSortDir = "";

      function extractSortableCellValue(cell, hintUS) {
        var raw = (cell ? (cell.textContent || "") : "").replace(/\s+/g, " ").trim();
        if (!raw || raw === "-" || raw === "--") {
          return { empty: true, kind: "empty", val: "" };
        }
        // Date check
        if (/^\d{1,4}[-\/\.]\d{1,2}[-\/\.]\d{2,4}/.test(raw)) {
          var ms = parseFlexibleDate(raw, hintUS);
          if (ms !== null) return { empty: false, kind: "num", val: ms };
        }
        // Pure numeric / currency / percent check
        if (/^[\s$€£¥₱+\-()]*[0-9][0-9\s.,]*[\s%$€£¥₱a-zA-Z]{0,4}$/.test(raw) && !/[a-zA-Z]{2,}.*[0-9]/.test(raw)) {
          var num = parseNumericValue(raw);
          if (!isNaN(num)) return { empty: false, kind: "num", val: num };
        }
        return { empty: false, kind: "str", val: normalizeSearchText(raw) };
      }

      function sortTableByColumn(colIdx, dir) {
        if (dataRows.length < 2) return;
        var curHeaders = getCurrentHeaderCells();
        if (colIdx < 0 || colIdx >= curHeaders.length) return;

        var hintUS = (document.documentElement.lang || "").toLowerCase().indexOf("en-us") === 0;
        var keyed = dataRows.map(function (row, idx) {
          var cell = row.children[colIdx];
          return { row: row, idx: idx, key: extractSortableCellValue(cell, hintUS) };
        });

        var mult = dir === "desc" ? -1 : 1;
        keyed.sort(function (a, b) {
          if (a.key.empty && b.key.empty) return a.idx - b.idx;
          if (a.key.empty) return 1;
          if (b.key.empty) return -1;
          if (a.key.kind === "num" && b.key.kind === "num") {
            if (a.key.val !== b.key.val) return (a.key.val - b.key.val) * mult;
            return a.idx - b.idx;
          }
          var cmp = String(a.key.val).localeCompare(String(b.key.val), undefined, { numeric: true, sensitivity: "base" });
          return cmp !== 0 ? (cmp * mult) : (a.idx - b.idx);
        });

        var tbody = dataRows[0].parentNode;
        var anchor = (emptyRowEl && emptyRowEl.parentNode === tbody)
          ? emptyRowEl
          : (totalRows.length > 0 && totalRows[0].parentNode === tbody ? totalRows[0] : null);

        var frag = document.createDocumentFragment();
        dataRows = keyed.map(function (item) {
          frag.appendChild(item.row);
          return item.row;
        });
        if (anchor) {
          tbody.insertBefore(frag, anchor);
        } else {
          tbody.appendChild(frag);
        }

        // Update visual sort indicators on headers
        for (var h = 0; h < curHeaders.length; h++) {
          curHeaders[h].classList.remove("bui-sort-asc", "bui-sort-desc");
        }
        curHeaders[colIdx].classList.add(dir === "desc" ? "bui-sort-desc" : "bui-sort-asc");
      }

      headerRow.addEventListener("click", function (ev) {
        if (ev.shiftKey || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (Date.now() < suppressClickUntil) return;
        var sortAnchor = ev.target && ev.target.closest ? ev.target.closest('a[href*="sortfield="], a[href^="#sort-"]') : null;
        if (!sortAnchor) return;
        var th = sortAnchor.closest("th, td");
        if (!th || th.parentNode !== headerRow) return;
        var colIdx = getCurrentHeaderCells().indexOf(th);
        if (colIdx < 0 || dataRows.length < 1) return;

        ev.preventDefault();
        ev.stopPropagation();

        var cKey = th.dataset.buiColKey || ("c" + colIdx);
        var nextDir = (activeSortKey === cKey && activeSortDir === "asc") ? "desc" : "asc";
        activeSortKey = cKey;
        activeSortDir = nextDir;
        sortTableByColumn(colIdx, nextDir);
      });

      // Apply any saved order & widths immediately
      var allPrefs = loadAllTablePrefs();
      if (allPrefs[tableKey]) {
        applySavedTablePref(allPrefs[tableKey]);
      }
      updateToolbarState(false, dataRows.length, dataRows.length);

      return {
        tableKey: tableKey,
        applySavedPref: function (pref) {
          applySavedTablePref(pref);
          updateToolbarState(lastFilterState.active, lastFilterState.visible, dataRows.length);
        }
      };
    }

    function initInteractiveTables() {
      enhancedTables = [];
      var tables = document.querySelectorAll("#id-right table.liste, #id-right table.tagtable, #id-right table.noborder");
      for (var i = 0; i < tables.length; i++) {
        var api = enhanceSingleTable(tables[i], i);
        if (api) enhancedTables.push(api);
      }
    }

    /* ----------------------------------------------------------------------
       Bioluce Turbo SPA Engine:
       - Asynchronous PJAX navigation (keeps dock, top bar & libraries alive)
       - L1 In-Memory + L2 sessionStorage Stale-While-Revalidate Page Cache
       - Predictive Hover / Focus Prefetching (loads pages before click!)
       - Automatic cache invalidation on writes / form mutations
       ---------------------------------------------------------------------- */
    function initTurboNavigation() {
      if (window.location.protocol === "file:") return;
      if (window.location.pathname.indexOf("preview.html") >= 0) return;
      if (!window.fetch || !window.DOMParser || !window.history || !window.history.pushState) return;
      if (window.__buiTurboReady) return;
      window.__buiTurboReady = true;

      var FRESH_TTL_MS = 20000;      // 20s: serve directly from cache with zero server hit
      var STALE_TTL_MS = 600000;     // 10m: serve instantly from cache + revalidate in background
      var MAX_MEM_ENTRIES = 30;
      var MAX_SESSION_ENTRIES = 10;
      var MAX_SESSION_BYTES = 2200000;

      var memCache = new Map();
      var inflightFetches = new Map();
      var loadedScriptUrls = {};
      var loadedStyleUrls = {};
      var activeNavSeq = 0;
      var activePrefetches = 0;
      var currentUrlKey = normalizeUrlKey(window.location.href);

      // Sleek Material 3 Top Navigation Progress Bar
      var progressBar = document.createElement("div");
      progressBar.id = "bui-nav-progress";
      progressBar.className = "bui-nav-progress";
      document.body.appendChild(progressBar);

      // Subtle background sync / refresh chip in top bar
      var syncChip = document.createElement("button");
      syncChip.type = "button";
      syncChip.id = "bui-sync-chip";
      syncChip.className = "bui-sync-chip bui-hidden";
      syncChip.title = "Apply latest server update";
      var topRightEl = document.querySelector(".bui-topbar-right");
      if (topRightEl) {
        topRightEl.insertBefore(syncChip, topRightEl.firstChild);
      }
      var pendingRefreshEntry = null;
      syncChip.addEventListener("click", function () {
        if (pendingRefreshEntry) {
          var entry = pendingRefreshEntry;
          pendingRefreshEntry = null;
          setSyncChipState("hidden");
          applyPageSnapshot(entry, false, entry.url, true);
          showToast("View updated with latest server data");
        }
      });

      function setSyncChipState(mode, label) {
        if (!syncChip) return;
        syncChip.classList.remove("bui-hidden", "bui-sync-spinning", "bui-sync-ready");
        if (mode === "hidden") {
          syncChip.classList.add("bui-hidden");
          syncChip.innerHTML = "";
        } else if (mode === "syncing") {
          syncChip.classList.add("bui-sync-spinning");
          syncChip.innerHTML = '<span class="bui-sync-spinner"></span><span>' + escapeHtml(label || "Syncing") + '</span>';
        } else if (mode === "ready") {
          syncChip.classList.add("bui-sync-ready");
          syncChip.innerHTML = '<span class="bui-sync-dot"></span><span>' + escapeHtml(label || "Fresh data ready • Refresh") + '</span>';
        }
      }

      var _progTimer = null;
      function startProgressBar() {
        clearTimeout(_progTimer);
        progressBar.classList.remove("bui-nav-progress-done");
        progressBar.classList.add("bui-nav-progress-active");
      }

      function finishProgressBar() {
        progressBar.classList.remove("bui-nav-progress-active");
        progressBar.classList.add("bui-nav-progress-done");
        clearTimeout(_progTimer);
        _progTimer = setTimeout(function () {
          progressBar.classList.remove("bui-nav-progress-done");
        }, 260);
      }

      function normalizeUrlKey(rawUrl) {
        try {
          var u = new URL(rawUrl, window.location.href);
          u.hash = "";
          return u.pathname + u.search;
        } catch (e) {
          return String(rawUrl || "");
        }
      }

      function normalizeAssetUrl(rawUrl) {
        try {
          var u = new URL(rawUrl, window.location.href);
          return u.pathname;
        } catch (e) {
          return String(rawUrl || "").split("?")[0];
        }
      }

      // Catalog currently loaded head styles & scripts so we never reload them
      (function indexLoadedAssets() {
        var links = document.querySelectorAll('head link[rel="stylesheet"][href]');
        for (var i = 0; i < links.length; i++) {
          loadedStyleUrls[normalizeAssetUrl(links[i].getAttribute("href"))] = true;
        }
        var scripts = document.querySelectorAll("script[src]");
        for (var j = 0; j < scripts.length; j++) {
          loadedScriptUrls[normalizeAssetUrl(scripts[j].getAttribute("src"))] = true;
        }
      })();

      function getPageNonce() {
        var sc = document.querySelector("script[nonce]");
        return sc ? (sc.nonce || sc.getAttribute("nonce") || "") : "";
      }

      function computeContentHash(html) {
        // Ignore volatile CSRF tokens & nonces so identical pages never look changed
        var cleaned = String(html || "")
          .replace(/nonce="[^"]*"/gi, "")
          .replace(/name="token"\s+value="[^"]*"/gi, "")
          .replace(/value="[^"]*"\s+name="token"/gi, "")
          .replace(/[?&]token=[a-f0-9]+/gi, "");
        var h = 5381;
        var step = cleaned.length > 40000 ? 4 : 1;
        for (var i = 0; i < cleaned.length; i += step) {
          h = ((h << 5) + h + cleaned.charCodeAt(i)) | 0;
        }
        return cleaned.length + ":" + (h >>> 0).toString(36);
      }

      // Hydrate L1 memory cache from L2 sessionStorage on startup
      (function hydrateSessionCache() {
        try {
          var raw = window.sessionStorage.getItem(PAGE_CACHE_KEY);
          if (!raw) return;
          var arr = JSON.parse(raw);
          if (!Array.isArray(arr)) return;
          var now = Date.now();
          for (var i = 0; i < arr.length; i++) {
            var item = arr[i];
            if (item && item.key && item.rightHtml && (now - (item.fetchedAt || 0)) < STALE_TTL_MS) {
              memCache.set(item.key, item);
            }
          }
        } catch (e) {}
      })();

      function flushSessionCache() {
        try {
          var entries = [];
          memCache.forEach(function (val) { entries.push(val); });
          entries.sort(function (a, b) { return (b.fetchedAt || 0) - (a.fetchedAt || 0); });
          var kept = [];
          var totalBytes = 0;
          for (var i = 0; i < entries.length && kept.length < MAX_SESSION_ENTRIES; i++) {
            var approxSize = (entries[i].rightHtml ? entries[i].rightHtml.length : 0) + (entries[i].leftHtml ? entries[i].leftHtml.length : 0) + 512;
            if (totalBytes + approxSize > MAX_SESSION_BYTES) continue;
            kept.push(entries[i]);
            totalBytes += approxSize;
          }
          window.sessionStorage.setItem(PAGE_CACHE_KEY, JSON.stringify(kept));
        } catch (e) {}
      }

      function putCacheEntry(entry) {
        if (!entry || !entry.key) return;
        if (memCache.has(entry.key)) memCache.delete(entry.key);
        memCache.set(entry.key, entry);
        while (memCache.size > MAX_MEM_ENTRIES) {
          var oldestKey = memCache.keys().next().value;
          memCache.delete(oldestKey);
        }
        flushSessionCache();
      }

      function clearPageCache() {
        memCache.clear();
        pendingRefreshEntry = null;
        setSyncChipState("hidden");
        try { window.sessionStorage.removeItem(PAGE_CACHE_KEY); } catch (e) {}
      }

      function parseModulesFromDoc(doc) {
        var container = doc.querySelector("#tmenu_tooltip ul.tmenu, #tmenu_tooltipinvert ul.tmenu");
        if (!container) return { activeId: "", activeTitle: "" };
        var items = container.querySelectorAll("li");
        for (var i = 0; i < items.length; i++) {
          var li = items[i];
          if (li.classList.contains("menuhider")) continue;
          var labelLink = li.querySelector("a.tmenulabel") || li.querySelector("a.tmenuimage");
          if (!labelLink) continue;
          var isActive = li.classList.contains("tmenusel") || (labelLink.className && labelLink.className.indexOf("tmenusel") >= 0);
          if (isActive) {
            var rawId = (li.id || "").replace(/^mainmenutd_/, "") || (labelLink.id || "").replace(/^mainmenua_/, "");
            var spanText = li.querySelector(".mainmenuaspan");
            var title = (spanText ? spanText.textContent : (labelLink.getAttribute("title") || labelLink.textContent || rawId)).trim();
            return { activeId: rawId, activeTitle: title };
          }
        }
        return { activeId: "", activeTitle: "" };
      }

      function snapshotFromDocument(doc, finalUrl) {
        if (!doc || doc.getElementById("login_line1")) return null;
        var rightEl = doc.getElementById("id-right");
        if (!rightEl) return null;

        // Avoid soft-swapping pages that require heavy rich-text/code editors (CKEditor / Ace / Website builder)
        var headScripts = [];
        var scEls = doc.querySelectorAll("script[src]");
        for (var s = 0; s < scEls.length; s++) {
          var src = scEls[s].getAttribute("src") || "";
          if (!src) continue;
          if (/ckeditor|ace\.js|fullcalendar|stripe\.com|tinymce/i.test(src)) {
            return { requiresFullReload: true, url: finalUrl };
          }
          headScripts.push(src);
        }

        var headLinks = [];
        var linkEls = doc.querySelectorAll('head link[rel="stylesheet"][href]');
        for (var l = 0; l < linkEls.length; l++) {
          var href = linkEls[l].getAttribute("href") || "";
          if (href) headLinks.push(href);
        }

        var leftEl = doc.getElementById("id-left");
        var metaCsrf = doc.querySelector('meta[name="anti-csrf-newtoken"]');
        var modInfo = parseModulesFromDoc(doc);
        var rightHtml = rightEl.innerHTML;

        return {
          key: normalizeUrlKey(finalUrl),
          url: finalUrl,
          title: doc.title || document.title,
          bodyClass: doc.body ? (doc.body.className || "") : "",
          rightHtml: rightHtml,
          leftHtml: leftEl ? leftEl.innerHTML : "",
          activeModId: modInfo.activeId,
          activeModTitle: modInfo.activeTitle,
          csrfToken: metaCsrf ? (metaCsrf.getAttribute("content") || "") : "",
          headLinks: headLinks,
          headScripts: headScripts,
          hash: computeContentHash(rightHtml),
          fetchedAt: Date.now()
        };
      }

      // Seed the initial page into cache immediately so Back is 0ms instant
      var initialSnap = snapshotFromDocument(document, window.location.href);
      if (initialSnap && !initialSnap.requiresFullReload) {
        putCacheEntry(initialSnap);
      }
      try {
        window.history.replaceState({ buiUrl: window.location.href, scrollY: window.scrollY || 0 }, document.title, window.location.href);
      } catch (e) {}

      function fetchPageSnapshot(url, isPrefetch) {
        var key = normalizeUrlKey(url);
        if (inflightFetches.has(key)) {
          return inflightFetches.get(key);
        }

        var opts = {
          method: "GET",
          credentials: "same-origin",
          headers: {
            "X-Requested-With": "BioluceSPA",
            "Accept": "text/html,application/xhtml+xml"
          }
        };
        if (isPrefetch) {
          opts.priority = "low";
        }

        var p = window.fetch(url, opts)
          .then(function (resp) {
            if (!resp.ok) throw new Error("HTTP " + resp.status);
            var ct = (resp.headers.get("Content-Type") || "").toLowerCase();
            if (ct.indexOf("text/html") < 0) {
              return { requiresFullReload: true, url: resp.url || url };
            }
            return resp.text().then(function (html) {
              var parser = new window.DOMParser();
              var doc = parser.parseFromString(html, "text/html");
              var snap = snapshotFromDocument(doc, resp.url || url);
              if (!snap) return { requiresFullReload: true, url: resp.url || url };
              if (!snap.requiresFullReload) {
                putCacheEntry(snap);
              }
              return snap;
            });
          })
          .finally(function () {
            inflightFetches.delete(key);
          });

        inflightFetches.set(key, p);
        return p;
      }

      function canSoftNavigateAnchor(a) {
        if (!a || !a.href) return false;
        if (a.hasAttribute("download")) return false;
        var target = (a.getAttribute("target") || "").trim().toLowerCase();
        if (target && target !== "_self") return false;
        var rawHref = (a.getAttribute("href") || "").trim();
        if (!rawHref || rawHref.charAt(0) === "#" || /^(javascript|mailto|tel|data|blob):/i.test(rawHref)) {
          return false;
        }
        if (a.hasAttribute("onclick")) return false;
        if (a.classList.contains("butActionDelete") || a.classList.contains("deletefilelink") || a.classList.contains("pictodelete") || a.classList.contains("documentdownload") || a.classList.contains("multiselectpicto")) {
          return false;
        }
        if (a.closest("tr.liste_titre th") && rawHref.indexOf("sortfield=") >= 0) {
          return false; // Handled by instant client-side column sorter
        }
        if (a.closest("#topmenu-login-dropdown .user-footer, .dropdown-menu")) {
          return false;
        }

        var u;
        try {
          u = new URL(a.href, window.location.href);
        } catch (e) {
          return false;
        }
        if (u.origin !== window.location.origin) return false;
        if (u.protocol !== "http:" && u.protocol !== "https:") return false;

        var pathLower = u.pathname.toLowerCase();
        var searchLower = u.search.toLowerCase();

        // Exclude auth, binary downloads, print views, POS, website builder, and installer
        if (/\/(logout|login|install|website|takepos|document|viewimage|exports)\b/.test(pathLower)) return false;
        if (/\.(pdf|csv|xlsx?|docx?|zip|tar|gz|png|jpe?g|gif|svg|webp|xml|json|txt)$/i.test(pathLower)) return false;
        if (/[?&]optioncss=print\b/.test(searchLower)) return false;

        // Exclude state-mutating GET actions so ERP mutations always hit server directly
        if (/[?&]action=(delete|confirm_|validate|reopen|cancel|close|set|remove|disable|enable|builddoc|pay|classify|clone|merge|send|approve|refuse|unlink|link)/i.test(searchLower)) {
          return false;
        }
        if (/[?&](confirm=yes|massaction=|export=)/i.test(searchLower)) return false;

        return true;
      }

      function cleanupBeforeSwap() {
        // Destroy Chart.js instances inside #id-right to prevent canvas reuse collisions
        if (typeof window.Chart !== "undefined" && window.Chart.instances) {
          try {
            var instMap = window.Chart.instances;
            var keys = Object.keys(instMap);
            for (var i = 0; i < keys.length; i++) {
              var ch = instMap[keys[i]];
              if (ch && typeof ch.destroy === "function") ch.destroy();
            }
          } catch (e) {}
        }

        // Close open Select2 & jQuery UI floating portals attached to document.body
        if (window.jQuery) {
          try {
            window.jQuery("select.select2-hidden-accessible").each(function () {
              try { window.jQuery(this).select2("close"); } catch (e) {}
            });
          } catch (e) {}
        }
        var portals = document.querySelectorAll("body > .select2-container--open, body > .ui-tooltip, body > .ui-autocomplete");
        for (var p = 0; p < portals.length; p++) {
          if (portals[p].parentNode) portals[p].parentNode.removeChild(portals[p]);
        }
        var dp = document.getElementById("ui-datepicker-div");
        if (dp) dp.style.display = "none";
        var qjModal = document.getElementById("bui-quickjump-modal");
        if (qjModal && qjModal.parentNode) qjModal.parentNode.removeChild(qjModal);
      }

      function ensureHeadAssets(entry) {
        var stylePromises = [];
        if (Array.isArray(entry.headLinks)) {
          for (var i = 0; i < entry.headLinks.length; i++) {
            var href = entry.headLinks[i];
            var norm = normalizeAssetUrl(href);
            if (!norm || loadedStyleUrls[norm]) continue;
            loadedStyleUrls[norm] = true;
            var link = document.createElement("link");
            link.rel = "stylesheet";
            link.type = "text/css";
            link.href = href;
            document.head.appendChild(link);
          }
        }

        var missingScripts = [];
        if (Array.isArray(entry.headScripts)) {
          for (var j = 0; j < entry.headScripts.length; j++) {
            var src = entry.headScripts[j];
            var normSrc = normalizeAssetUrl(src);
            if (!normSrc || loadedScriptUrls[normSrc]) continue;
            if (normSrc.indexOf("/bioluceui/") >= 0) {
              loadedScriptUrls[normSrc] = true;
              continue;
            }
            missingScripts.push({ src: src, norm: normSrc });
          }
        }

        var chain = Promise.resolve();
        missingScripts.forEach(function (item) {
          chain = chain.then(function () {
            return new Promise(function (resolve) {
              loadedScriptUrls[item.norm] = true;
              var sc = document.createElement("script");
              sc.src = item.src;
              var nonce = getPageNonce();
              if (nonce) sc.setAttribute("nonce", nonce);
              sc.onload = resolve;
              sc.onerror = resolve;
              document.head.appendChild(sc);
            });
          });
        });
        return Promise.all(stylePromises).then(function () { return chain; });
      }

      function executeInlineScripts(containerEl) {
        if (!containerEl) return;
        var scripts = containerEl.querySelectorAll("script");
        var pageNonce = getPageNonce();
        for (var i = 0; i < scripts.length; i++) {
          var oldSc = scripts[i];
          var type = (oldSc.getAttribute("type") || "").trim().toLowerCase();
          if (type && type !== "text/javascript" && type !== "application/javascript" && type !== "module") {
            continue;
          }
          if (oldSc.src) {
            var normSrc = normalizeAssetUrl(oldSc.src);
            if (loadedScriptUrls[normSrc]) continue;
            loadedScriptUrls[normSrc] = true;
          }
          var newSc = document.createElement("script");
          if (type) newSc.type = type;
          if (pageNonce) newSc.setAttribute("nonce", pageNonce);
          if (oldSc.src) {
            newSc.src = oldSc.src;
          } else {
            newSc.textContent = oldSc.textContent || "";
          }
          try {
            oldSc.parentNode.replaceChild(newSc, oldSc);
          } catch (e) {}
        }
      }

      function isUserEditingPage() {
        var el = document.activeElement;
        if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) {
          if (el.id !== "bui-gmail-search-input") return true;
        }
        // Check if any active filter pill or checked row checkboxes exist inside #id-right
        var right = document.getElementById("id-right");
        if (right) {
          if (right.querySelector(".bui-filter-pill:not(.bui-hidden)")) return true;
          if (right.querySelector("input.checkforselect:checked")) return true;
        }
        return false;
      }

      function syncWorkspaceChrome(entry, targetUrl) {
        // Update CSRF meta token
        if (entry.csrfToken) {
          var meta = document.querySelector('meta[name="anti-csrf-newtoken"]');
          if (meta) meta.setAttribute("content", entry.csrfToken);
        }

        // Update document title
        if (entry.title) document.title = entry.title;

        // Sync non-bui body classes (e.g., bodyforlist, bodyforcard)
        if (entry.bodyClass) {
          var keepBui = Array.prototype.slice.call(document.body.classList).filter(function (c) {
            return c.indexOf("bui-") === 0;
          });
          var incoming = entry.bodyClass.split(/\s+/).filter(function (c) {
            return c && c.indexOf("bui-") !== 0;
          });
          document.body.className = incoming.concat(keepBui).join(" ");
        }

        // Update legacy #id-left DOM and re-extract active module sub-channels
        var leftHost = document.getElementById("id-left");
        if (leftHost && typeof entry.leftHtml === "string") {
          leftHost.innerHTML = entry.leftHtml;
        }
        submenus = extractLeftSubmenus();
        var hasLeftSearchForm = !!(leftHost && leftHost.querySelector("form.searchform"));
        document.body.classList.toggle("bui-left-migrated", submenus.length > 0 && !hasLeftSearchForm);

        // Update active module highlight & top pill
        var matchedMod = entry.activeModId && moduleMap[entry.activeModId] ? moduleMap[entry.activeModId] : null;
        if (matchedMod) {
          activeModule = matchedMod;
          for (var i = 0; i < modules.length; i++) {
            modules[i].active = (modules[i].id === matchedMod.id);
          }
          var pill = document.querySelector(".bui-active-pill");
          if (pill) {
            pill.innerHTML = getIconForModule(matchedMod.id) + '<span>' + escapeHtml(matchedMod.title) + '</span>';
          }
        }

        var settingsBtnEl = document.getElementById("bui-settings-btn");
        if (settingsBtnEl) {
          var uPath = "";
          try { uPath = new URL(targetUrl, window.location.href).pathname; } catch (e) {}
          settingsBtnEl.classList.toggle("bui-settings-active", uPath.indexOf("/admin/") >= 0);
        }

        // Close mobile drawer on navigation
        document.body.classList.remove("bui-mobile-open");
        renderGroups();
      }

      function applyPageSnapshot(entry, pushHistory, targetUrl, preserveScroll) {
        var rightHost = document.getElementById("id-right");
        if (!rightHost || !entry || entry.requiresFullReload) {
          window.location.href = targetUrl;
          return Promise.resolve();
        }

        var prevScrollY = preserveScroll ? (window.scrollY || 0) : 0;

        return ensureHeadAssets(entry).then(function () {
          cleanupBeforeSwap();

          if (pushHistory) {
            try {
              // Save scroll position on the history entry we're leaving
              window.history.replaceState({ buiUrl: window.location.href, scrollY: window.scrollY || 0 }, document.title, window.location.href);
              window.history.pushState({ buiUrl: targetUrl, scrollY: 0 }, entry.title || document.title, targetUrl);
            } catch (e) {}
          }

          currentUrlKey = entry.key;
          pendingRefreshEntry = null;

          rightHost.innerHTML = entry.rightHtml;
          rightHost.classList.remove("bui-page-entering");
          void rightHost.offsetWidth;
          rightHost.classList.add("bui-page-entering");

          syncWorkspaceChrome(entry, targetUrl);
          executeInlineScripts(rightHost);

          // Re-initialize Bioluce Modern UI enhancements on the newly swapped view
          initDraggableWidgets();
          initInteractiveTables();
          initPsgcAddressPickers();
          if (typeof syncDriveOnPageChange === "function") {
            syncDriveOnPageChange();
          }
          rethemeAllCharts();

          // Restore or reset scroll position cleanly
          if (preserveScroll) {
            window.scrollTo(0, prevScrollY);
          } else {
            var hashIdx = targetUrl.indexOf("#");
            if (hashIdx >= 0) {
              var hashId = targetUrl.slice(hashIdx + 1);
              var targetEl = hashId ? document.getElementById(hashId) : null;
              if (targetEl && typeof targetEl.scrollIntoView === "function") {
                targetEl.scrollIntoView();
              } else {
                window.scrollTo(0, 0);
              }
            } else {
              window.scrollTo(0, 0);
            }
          }
        });
      }

      function navigateTo(url, opts) {
        opts = opts || {};
        var pushHistory = opts.pushHistory !== false;
        var forceFresh = !!opts.forceFresh;
        var targetKey = normalizeUrlKey(url);
        var mySeq = ++activeNavSeq;

        pendingRefreshEntry = null;
        setSyncChipState("hidden");

        var cached = !forceFresh ? memCache.get(targetKey) : null;
        var age = cached ? (Date.now() - (cached.fetchedAt || 0)) : Infinity;

        // 1. INSTANT CACHE HIT (0ms UI swap!)
        if (cached && !cached.requiresFullReload && age < STALE_TTL_MS) {
          applyPageSnapshot(cached, pushHistory, url, !!opts.preserveScroll).then(function () {
            if (typeof opts.restoreScrollY === "number") {
              window.scrollTo(0, opts.restoreScrollY);
            }
          });

          // Background Stale-While-Revalidate when entry is older than FRESH_TTL_MS
          if (age >= FRESH_TTL_MS) {
            setSyncChipState("syncing", "Syncing");
            fetchPageSnapshot(url, true)
              .then(function (fresh) {
                if (mySeq !== activeNavSeq || currentUrlKey !== targetKey) {
                  setSyncChipState("hidden");
                  return;
                }
                if (!fresh || fresh.requiresFullReload) {
                  setSyncChipState("hidden");
                  return;
                }
                if (fresh.hash !== cached.hash) {
                  if (isUserEditingPage()) {
                    pendingRefreshEntry = fresh;
                    setSyncChipState("ready", "Updated • Refresh");
                  } else {
                    setSyncChipState("hidden");
                    applyPageSnapshot(fresh, false, fresh.url, true);
                  }
                } else {
                  setSyncChipState("hidden");
                }
              })
              .catch(function () {
                if (mySeq === activeNavSeq) setSyncChipState("hidden");
              });
          }
          return;
        }

        // 2. ASYNC NETWORK FETCH (keeps sidebar, header & assets alive — zero full reload!)
        startProgressBar();
        fetchPageSnapshot(url, false)
          .then(function (snap) {
            if (mySeq !== activeNavSeq) return;
            finishProgressBar();
            if (!snap || snap.requiresFullReload) {
              window.location.href = url;
              return;
            }
            return applyPageSnapshot(snap, pushHistory, snap.url || url, !!opts.preserveScroll).then(function () {
              if (typeof opts.restoreScrollY === "number") {
                window.scrollTo(0, opts.restoreScrollY);
              }
            });
          })
          .catch(function () {
            if (mySeq !== activeNavSeq) return;
            finishProgressBar();
            window.location.href = url;
          });
      }

      function prefetchUrl(url) {
        if (!url) return;
        if (navigator.connection && navigator.connection.saveData) return;
        if (activePrefetches >= 2) return;
        var key = normalizeUrlKey(url);
        if (key === currentUrlKey) return;
        var existing = memCache.get(key);
        if (existing && (Date.now() - (existing.fetchedAt || 0)) < FRESH_TTL_MS) return;
        if (inflightFetches.has(key)) return;

        activePrefetches++;
        fetchPageSnapshot(url, true)
          .catch(function () {})
          .finally(function () {
            activePrefetches = Math.max(0, activePrefetches - 1);
          });
      }

      // Delegated link click interception for instant SPA navigation
      document.addEventListener("click", function (ev) {
        if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
        if (!a) return;

        // Clear cache if user clicks a mutating action link (delete, validate, etc.)
        if (!canSoftNavigateAnchor(a)) {
          if (a.classList.contains("butActionDelete") || /[?&]action=/i.test(a.getAttribute("href") || "")) {
            clearPageCache();
          }
          return;
        }

        // Shift+Click forces a fresh async fetch bypassing cache
        var forceFresh = !!ev.shiftKey || (normalizeUrlKey(a.href) === currentUrlKey);
        ev.preventDefault();
        navigateTo(a.href, { pushHistory: normalizeUrlKey(a.href) !== currentUrlKey, forceFresh: forceFresh });
      });

      // Predictive hover / focus prefetching (starts fetching 65ms into hover)
      var hoverTimer = null;
      var lastHoveredHref = "";
      function schedulePrefetchForAnchor(a) {
        if (!a || !canSoftNavigateAnchor(a)) return;
        var href = a.href;
        if (href === lastHoveredHref) return;
        lastHoveredHref = href;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () {
          prefetchUrl(href);
        }, 65);
      }

      document.addEventListener("pointerover", function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest(".bui-dock a[href], #bui-settings-btn, div.tabs a[href], #id-right a[href]") : null;
        if (a) schedulePrefetchForAnchor(a);
      });

      document.addEventListener("focusin", function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest(".bui-dock a[href], #bui-settings-btn, div.tabs a[href]") : null;
        if (a) schedulePrefetchForAnchor(a);
      });

      // Instant Browser Back / Forward navigation
      window.addEventListener("popstate", function (ev) {
        var targetUrl = (ev.state && ev.state.buiUrl) ? ev.state.buiUrl : window.location.href;
        var savedY = (ev.state && typeof ev.state.scrollY === "number") ? ev.state.scrollY : 0;
        navigateTo(targetUrl, { pushHistory: false, restoreScrollY: savedY });
      });

      // Automatically invalidate page cache on any non-filter form submission (writes/saves/deletes)
      document.addEventListener("submit", function (ev) {
        if (ev.defaultPrevented) return;
        clearPageCache();
      });

      // Expose clean utility API for inspection & debugging
      window.BioluceUI = {
        clearCache: clearPageCache,
        prefetch: prefetchUrl,
        navigate: navigateTo,
        cacheStats: function () {
          return {
            entries: memCache.size,
            keys: Array.from(memCache.keys())
          };
        }
      };
    }

    /* ----------------------------------------------------------------------
       Philippines Standard Geographic Code (PSGC) Cascading Address Picker
       Powered by https://psgc.cloud/api (cached via /custom/bioluceui/ajax/psgc.php
       + browser memory/localStorage). Automatically enhances every Dolibarr
       address form (Company Setup, Third Parties, Contacts, Users, Members,
       Warehouses, etc.) when Country = Philippines (PH).
       ---------------------------------------------------------------------- */
    var psgcMemCache = {};

    function loadPsgcLocalCache() {
      try {
        var raw = window.localStorage.getItem(PSGC_CACHE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) {
        return {};
      }
    }

    function savePsgcLocalCache(cacheKey, items) {
      try {
        var store = loadPsgcLocalCache();
        store[cacheKey] = { ts: Date.now(), items: items };
        var keys = Object.keys(store);
        if (keys.length > 60) {
          keys.sort(function (a, b) { return ((store[b] && store[b].ts) || 0) - ((store[a] && store[a].ts) || 0); });
          for (var i = 60; i < keys.length; i++) delete store[keys[i]];
        }
        window.localStorage.setItem(PSGC_CACHE_KEY, JSON.stringify(store));
      } catch (e) {}
    }

    function fetchPsgcItems(type, code) {
      var cacheKey = type + (code ? ("_" + code) : "");
      if (psgcMemCache[cacheKey]) {
        return Promise.resolve(psgcMemCache[cacheKey]);
      }
      var local = loadPsgcLocalCache();
      if (local[cacheKey] && Array.isArray(local[cacheKey].items) && (Date.now() - (local[cacheKey].ts || 0)) < 86400000) {
        psgcMemCache[cacheKey] = local[cacheKey].items;
        return Promise.resolve(local[cacheKey].items);
      }

      var url;
      if (window.location.protocol === "file:") {
        if (type === "regions") url = "https://psgc.cloud/api/regions";
        else if (type === "provinces") url = "https://psgc.cloud/api/regions/" + encodeURIComponent(code) + "/provinces";
        else if (type === "cities") url = "https://psgc.cloud/api/provinces/" + encodeURIComponent(code) + "/cities-municipalities";
        else if (type === "region_cities") url = "https://psgc.cloud/api/regions/" + encodeURIComponent(code) + "/cities-municipalities";
        else if (type === "barangays") url = "https://psgc.cloud/api/cities-municipalities/" + encodeURIComponent(code) + "/barangays";
        else return Promise.resolve([]);
      } else {
        url = PSGC_API + "?type=" + encodeURIComponent(type) + (code ? ("&code=" + encodeURIComponent(code)) : "");
      }

      return window.fetch(url, { credentials: "same-origin" })
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function (data) {
          var items = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
          psgcMemCache[cacheKey] = items;
          savePsgcLocalCache(cacheKey, items);
          return items;
        })
        .catch(function () {
          return [];
        });
    }

    function isPhilippinesCountrySelect(countrySelect) {
      if (!countrySelect) return true;
      var val = String(countrySelect.value || "").trim().toUpperCase();
      if (val === "182" || val === "PH" || val === "PHL") return true;
      var opt = countrySelect.options && countrySelect.selectedIndex >= 0 ? countrySelect.options[countrySelect.selectedIndex] : null;
      var txt = opt ? normalizeSearchText(opt.textContent || opt.label || "") : "";
      if (txt.indexOf("philippines") >= 0 || /\(ph\)/.test(txt)) return true;
      return false;
    }

    function syncDolibarrStateSelect(stateSelect, provName, provPsgcCode) {
      if (!stateSelect || !stateSelect.options || stateSelect.options.length === 0) return false;
      var targetNorm = normalizeSearchText(provName);
      var prefix5 = String(provPsgcCode || "").replace(/[^0-9]/g, "").slice(0, 5);
      var bestIdx = -1;

      for (var i = 0; i < stateSelect.options.length; i++) {
        var opt = stateSelect.options[i];
        var optTxt = normalizeSearchText(opt.textContent || opt.label || "");
        if (!optTxt) continue;
        if (prefix5 && optTxt.indexOf(prefix5) >= 0) {
          bestIdx = i;
          break;
        }
        if (targetNorm && (optTxt === targetNorm || optTxt.indexOf(targetNorm) >= 0)) {
          bestIdx = i;
          break;
        }
        if (prefix5 === "13000" && (optTxt.indexOf("metro manila") >= 0 || optTxt.indexOf("ncr") >= 0)) {
          bestIdx = i;
          break;
        }
      }

      if (bestIdx >= 0) {
        stateSelect.selectedIndex = bestIdx;
        try {
          stateSelect.dispatchEvent(new Event("change", { bubbles: true }));
        } catch (e) {}
        if (window.jQuery && stateSelect.classList.contains("select2-hidden-accessible")) {
          try { window.jQuery(stateSelect).trigger("change.select2"); } catch (e) {}
        }
        return true;
      }
      return false;
    }

    function populateSelectOptions(sel, items, placeholder) {
      sel.innerHTML = "";
      var defOpt = document.createElement("option");
      defOpt.value = "";
      defOpt.textContent = placeholder;
      sel.appendChild(defOpt);
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var opt = document.createElement("option");
        opt.value = it.code || "";
        opt.textContent = it.name || "";
        if (it.zip_code) opt.dataset.zip = it.zip_code;
        if (it.type) opt.dataset.type = it.type;
        sel.appendChild(opt);
      }
      sel.disabled = items.length === 0;
    }

    function enhanceAddressFieldWithPsgc(addrField) {
      if (!addrField || addrField.dataset.buiPsgcReady === "1") return;
      if (addrField.disabled || addrField.readOnly) return;
      addrField.dataset.buiPsgcReady = "1";

      var formScope = addrField.closest("form") || document.getElementById("id-right") || document.body;
      var townInput = formScope.querySelector('input[name="town"], input[name="MAIN_INFO_SOCIETE_TOWN"]');
      var zipInput = formScope.querySelector('input[name="zipcode"], input[name="zip"], input[name="MAIN_INFO_SOCIETE_ZIP"]');
      var countrySelect = formScope.querySelector('select[name="country_id"], select[name="fk_pays"]');
      var stateSelect = formScope.querySelector('select[name="state_id"], select[name="departement_id"], select[name="fk_departement"]');

      var card = document.createElement("div");
      card.className = "bui-psgc-card";
      card.innerHTML =
        '<div class="bui-psgc-head">' +
          '<div class="bui-psgc-title-wrap">' +
            '<span class="bui-psgc-flag" aria-hidden="true">PH</span>' +
            '<span class="bui-psgc-title">Philippines Address (PSGC)</span>' +
            '<button type="button" class="bui-psgc-code-badge bui-hidden" data-psgc-badge title="Click to copy PSGC code"></button>' +
          '</div>' +
          '<button type="button" class="bui-psgc-clear-btn" data-psgc-clear title="Clear PSGC selection">Clear</button>' +
        '</div>' +
        '<div class="bui-psgc-grid">' +
          '<label class="bui-psgc-field">' +
            '<span>Region</span>' +
            '<select class="bui-psgc-select" data-psgc-region><option value="">Loading regions...</option></select>' +
          '</label>' +
          '<label class="bui-psgc-field">' +
            '<span>Province</span>' +
            '<select class="bui-psgc-select" data-psgc-province disabled><option value="">Select region first</option></select>' +
          '</label>' +
          '<label class="bui-psgc-field">' +
            '<span>City / Municipality</span>' +
            '<select class="bui-psgc-select" data-psgc-city disabled><option value="">Select province first</option></select>' +
          '</label>' +
          '<label class="bui-psgc-field">' +
            '<span>Barangay</span>' +
            '<select class="bui-psgc-select" data-psgc-barangay disabled><option value="">Select city/municipality first</option></select>' +
          '</label>' +
        '</div>' +
        '<label class="bui-psgc-field bui-psgc-street-field">' +
          '<span>Street / Bldg / Unit (optional)</span>' +
          '<input type="text" class="bui-psgc-street" data-psgc-street placeholder="e.g. Unit 4B, 123 Ayala Ave" autocomplete="off" />' +
        '</label>';

      if (addrField.parentNode) {
        addrField.parentNode.insertBefore(card, addrField);
      }

      var regSel = card.querySelector("[data-psgc-region]");
      var provSel = card.querySelector("[data-psgc-province]");
      var citySel = card.querySelector("[data-psgc-city]");
      var brgySel = card.querySelector("[data-psgc-barangay]");
      var streetInp = card.querySelector("[data-psgc-street]");
      var badgeBtn = card.querySelector("[data-psgc-badge]");
      var clearBtn = card.querySelector("[data-psgc-clear]");

      // Preserve any existing leading street text if address doesn't already look PSGC-formatted
      var existingAddr = (addrField.value || "").trim();
      if (existingAddr) {
        var brgySplit = existingAddr.split(/,?\s*Brgy\.?\s+/i);
        if (brgySplit.length > 1 && brgySplit[0].trim()) {
          streetInp.value = brgySplit[0].trim();
        }
      }

      var regionsLoaded = false;

      function getSelectedLabel(sel) {
        if (!sel || sel.selectedIndex < 0) return "";
        var opt = sel.options[sel.selectedIndex];
        return (opt && opt.value) ? (opt.textContent || "").trim() : "";
      }

      function updatePsgcBadge() {
        var activeCode = brgySel.value || citySel.value || provSel.value || regSel.value || "";
        if (activeCode) {
          badgeBtn.textContent = "PSGC " + activeCode;
          badgeBtn.dataset.code = activeCode;
          badgeBtn.classList.remove("bui-hidden");
        } else {
          badgeBtn.textContent = "";
          badgeBtn.dataset.code = "";
          badgeBtn.classList.add("bui-hidden");
        }
      }

      function composeAddressIntoDolibarr() {
        var street = (streetInp.value || "").trim();
        var brgy = getSelectedLabel(brgySel);
        var city = getSelectedLabel(citySel);
        var prov = getSelectedLabel(provSel);
        var reg = getSelectedLabel(regSel);

        updatePsgcBadge();

        if (!reg && !prov && !city && !brgy) return;

        var parts = [];
        if (street) parts.push(street);
        if (brgy) parts.push("Brgy. " + brgy);
        if (city) parts.push(city);
        if (prov) parts.push(prov);
        if (reg && prov.indexOf("NCR") < 0) parts.push(reg);

        addrField.value = parts.join(", ");
        try { addrField.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
        try { addrField.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {}

        if (city && townInput) {
          townInput.value = city;
          try { townInput.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
          try { townInput.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {}
        }

        if (citySel.selectedIndex >= 0 && zipInput) {
          var cityOpt = citySel.options[citySel.selectedIndex];
          var z = cityOpt && cityOpt.dataset ? (cityOpt.dataset.zip || "") : "";
          if (z) {
            zipInput.value = z;
            try { zipInput.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
            try { zipInput.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {}
          }
        }
      }

      function ensureRegionsLoaded() {
        if (regionsLoaded) return;
        regionsLoaded = true;
        fetchPsgcItems("regions", "").then(function (items) {
          if (items.length === 0) {
            populateSelectOptions(regSel, [], "PSGC unavailable (offline)");
            return;
          }
          populateSelectOptions(regSel, items, "-- Select Region --");
        });
      }

      function syncVisibilityForCountry() {
        var isPh = isPhilippinesCountrySelect(countrySelect);
        card.classList.toggle("bui-hidden", !isPh);
        if (isPh) ensureRegionsLoaded();
      }

      regSel.addEventListener("change", function () {
        var regCode = regSel.value;
        populateSelectOptions(provSel, [], regCode ? "Loading provinces..." : "Select region first");
        populateSelectOptions(citySel, [], "Select province first");
        populateSelectOptions(brgySel, [], "Select city/municipality first");
        updatePsgcBadge();

        if (!regCode) return;

        fetchPsgcItems("provinces", regCode).then(function (provs) {
          if (regSel.value !== regCode) return;

          if (provs.length === 0) {
            // NCR (1300000000) has no provinces — auto-select Metro Manila (NCR) & load NCR cities directly
            var ncrItems = [{ code: regCode, name: "Metro Manila (NCR)" }];
            populateSelectOptions(provSel, ncrItems, "-- Select Province --");
            provSel.selectedIndex = 1;

            if (stateSelect) {
              if (!syncDolibarrStateSelect(stateSelect, "Metro Manila (NCR)", "13000")) {
                setTimeout(function () { syncDolibarrStateSelect(stateSelect, "Metro Manila (NCR)", "13000"); }, 450);
              }
            }

            populateSelectOptions(citySel, [], "Loading cities/municipalities...");
            fetchPsgcItems("region_cities", regCode).then(function (cities) {
              if (regSel.value !== regCode) return;
              populateSelectOptions(citySel, cities, "-- Select City / Municipality --");
              composeAddressIntoDolibarr();
            });
          } else {
            populateSelectOptions(provSel, provs, "-- Select Province --");
            composeAddressIntoDolibarr();
          }
        });
      });

      provSel.addEventListener("change", function () {
        var provCode = provSel.value;
        var provName = getSelectedLabel(provSel);
        populateSelectOptions(citySel, [], provCode ? "Loading cities/municipalities..." : "Select province first");
        populateSelectOptions(brgySel, [], "Select city/municipality first");
        updatePsgcBadge();

        if (!provCode) return;

        // Sync Dolibarr's native State/Province dropdown automatically
        if (stateSelect) {
          var code5 = provCode === "1300000000" ? "13000" : provCode.slice(0, 5);
          if (!syncDolibarrStateSelect(stateSelect, provName, code5)) {
            setTimeout(function () { syncDolibarrStateSelect(stateSelect, provName, code5); }, 450);
          }
        }

        var fetchType = (provCode === regSel.value) ? "region_cities" : "cities";
        fetchPsgcItems(fetchType, provCode).then(function (cities) {
          if (provSel.value !== provCode) return;
          populateSelectOptions(citySel, cities, "-- Select City / Municipality --");
          composeAddressIntoDolibarr();
        });
      });

      citySel.addEventListener("change", function () {
        var cityCode = citySel.value;
        populateSelectOptions(brgySel, [], cityCode ? "Loading barangays..." : "Select city/municipality first");
        composeAddressIntoDolibarr();

        if (!cityCode) return;

        fetchPsgcItems("barangays", cityCode).then(function (brgys) {
          if (citySel.value !== cityCode) return;
          populateSelectOptions(brgySel, brgys, "-- Select Barangay --");
        });
      });

      brgySel.addEventListener("change", function () {
        composeAddressIntoDolibarr();
      });

      streetInp.addEventListener("input", function () {
        if (regSel.value || provSel.value || citySel.value || brgySel.value) {
          composeAddressIntoDolibarr();
        }
      });

      badgeBtn.addEventListener("click", function () {
        var c = badgeBtn.dataset.code || "";
        if (!c) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(c).then(function () {
            showToast("Copied PSGC code " + c);
          }).catch(function () {});
        }
      });

      clearBtn.addEventListener("click", function () {
        regSel.selectedIndex = 0;
        populateSelectOptions(provSel, [], "Select region first");
        populateSelectOptions(citySel, [], "Select province first");
        populateSelectOptions(brgySel, [], "Select city/municipality first");
        streetInp.value = "";
        updatePsgcBadge();
        showToast("PSGC address selection cleared");
      });

      if (countrySelect) {
        countrySelect.addEventListener("change", syncVisibilityForCountry);
        if (window.jQuery) {
          window.jQuery(countrySelect).on("change select2:select", syncVisibilityForCountry);
        }
      }

      syncVisibilityForCountry();
    }

    function initPsgcAddressPickers() {
      var fields = document.querySelectorAll('#id-right textarea[name="address"], #id-right textarea[name="MAIN_INFO_SOCIETE_ADDRESS"], #id-right input[name="address"]');
      for (var i = 0; i < fields.length; i++) {
        enhanceAddressFieldWithPsgc(fields[i]);
      }
    }

    /* ----------------------------------------------------------------------
       Google Drive-Style Folder Navigation & Top Breadcrumb Pathing
       - Uncongests the left sidebar (no deep nested sub-channel clutter)
       - Clicking any module opens its Subfolders Grid inside #id-right
       - Clicking a subfolder opens its ERP Functions Grid/List
       - Top Drive-style breadcrumb bar (Workspace > Module > Folder > Page)
         allows instant 1-click jumping to any parent level
       - Toggleable On/Off anytime via top bar icon or Account Settings menu
       ---------------------------------------------------------------------- */
    var driveState = { view: "page", folderIdx: -1, query: "" };
    var drivePathbarEl = null;
    var driveStageEl = null;

    function getDriveItemIcon(label) {
      var l = normalizeSearchText(label);
      if (/^(new|add|create)\b/.test(l)) return ICONS.addCircle;
      if (/\b(list|all|directory|catalog|entries)\b/.test(l)) return ICONS.listAlt;
      if (/\b(stat|report|balance|monthly|comparison|chart|overview|dashboard|summary)\b/.test(l)) return ICONS.barChart;
      if (/\b(setup|setting|config|module|dictionary|admin|log|permission)\b/.test(l)) return ICONS.settings;
      return ICONS.fileDoc;
    }

    function normalizeMenuHrefForMatch(href) {
      try {
        var u = new URL(href, window.location.href);
        return { path: u.pathname, search: u.search, full: u.pathname + u.search };
      } catch (e) {
        return { path: String(href || ""), search: "", full: String(href || "") };
      }
    }

    function findActiveSubmenuTrail() {
      var curPath = window.location.pathname || "";
      var curSearch = window.location.search || "";
      var curFull = curPath + curSearch;
      var best = null;
      var bestScore = 0;

      for (var s = 0; s < submenus.length; s++) {
        var sec = submenus[s];
        if (sec.href) {
          var sh = normalizeMenuHrefForMatch(sec.href);
          if (sh.full === curFull && 4 > bestScore) {
            bestScore = 4;
            best = { folderIdx: s, folderTitle: sec.title || activeModule.title, itemTitle: "" };
          } else if (sh.path === curPath && sh.path !== "/" && 2 > bestScore) {
            bestScore = 2;
            best = { folderIdx: s, folderTitle: sec.title || activeModule.title, itemTitle: "" };
          }
        }
        for (var e = 0; e < sec.entries.length; e++) {
          var ent = sec.entries[e];
          var eh = normalizeMenuHrefForMatch(ent.href);
          if (eh.full === curFull && 5 > bestScore) {
            bestScore = 5;
            best = { folderIdx: s, folderTitle: sec.title || activeModule.title, itemTitle: ent.title };
          } else if (eh.path === curPath && eh.path !== "/" && 3 > bestScore) {
            bestScore = 3;
            best = { folderIdx: s, folderTitle: sec.title || activeModule.title, itemTitle: ent.title };
          }
        }
      }
      return best;
    }

    function getCurrentPageHeading() {
      var titre = document.querySelector("#id-right table.table-fiche-title .titre, #id-right .fiche h1, #id-right .titre");
      if (titre) {
        var t = (titre.textContent || "").replace(/\s+/g, " ").trim();
        if (t && t.length <= 64) return t;
      }
      var docT = (document.title || "").split(" - ")[0].trim();
      return docT || "Overview";
    }

    function ensureDriveContainers() {
      var rightHost = document.getElementById("id-right");
      if (!rightHost) return null;

      drivePathbarEl = rightHost.querySelector(":scope > #bui-drive-pathbar");
      if (!drivePathbarEl) {
        drivePathbarEl = document.createElement("nav");
        drivePathbarEl.id = "bui-drive-pathbar";
        drivePathbarEl.className = "bui-drive-pathbar";
        drivePathbarEl.setAttribute("aria-label", "Workspace path");
        rightHost.insertBefore(drivePathbarEl, rightHost.firstChild);
      }

      driveStageEl = rightHost.querySelector(":scope > #bui-drive-stage");
      if (!driveStageEl) {
        driveStageEl = document.createElement("section");
        driveStageEl.id = "bui-drive-stage";
        driveStageEl.className = "bui-drive-stage bui-hidden";
        driveStageEl.setAttribute("aria-label", "Folder Navigation");
        rightHost.insertBefore(driveStageEl, drivePathbarEl.nextSibling);
      }
      return rightHost;
    }

    function navigateFromDriveCard(href, openFoldersOnArrival, modObj) {
      if (!href || href === "#") return;
      if (openFoldersOnArrival) {
        if (window.location.protocol !== "file:" && window.location.pathname.indexOf("preview.html") < 0) {
          try { window.sessionStorage.setItem(DRIVE_OPEN_NEXT_KEY, (modObj && modObj.id) ? modObj.id : "1"); } catch (e) {}
        } else if (modObj) {
          modules.forEach(function (m) { m.active = (m.id === modObj.id); });
          activeModule = modObj;
          var pill = document.querySelector(".bui-active-pill");
          if (pill) pill.innerHTML = getIconForModule(modObj.id) + '<span>' + escapeHtml(modObj.title) + '</span>';
          renderGroups();
          openDriveView("module", -1);
          return;
        }
      } else {
        try { window.sessionStorage.removeItem(DRIVE_OPEN_NEXT_KEY); } catch (e) {}
        if (href.charAt(0) === "#") {
          openDriveView("page", -1);
          showToast("Opened " + href.replace(/^#/, ""));
          return;
        }
      }

      if (window.BioluceUI && typeof window.BioluceUI.navigate === "function") {
        window.BioluceUI.navigate(href, { pushHistory: true });
      } else {
        window.location.href = href;
      }
    }

    function renderDrivePathbar() {
      var rightHost = ensureDriveContainers();
      if (!rightHost || !drivePathbarEl) return;

      if (!layout.driveNavMode) {
        drivePathbarEl.classList.add("bui-hidden");
        return;
      }
      drivePathbarEl.classList.remove("bui-hidden");

      var trail = findActiveSubmenuTrail();
      var crumbs = [];

      // Crumb 0: Workspace Root
      crumbs.push({
        label: "Workspace",
        icon: ICONS.home,
        active: driveState.view === "root",
        onClick: function () { openDriveView("root", -1); }
      });

      if (driveState.view !== "root") {
        // Crumb 1: Active Module
        crumbs.push({
          label: activeModule ? activeModule.title : "Module",
          icon: activeModule ? getIconForModule(activeModule.id) : ICONS.folder,
          active: driveState.view === "module",
          onClick: function () {
            if (submenus.length > 0) {
              openDriveView("module", -1);
            } else {
              openDriveView("page", -1);
            }
          }
        });

        if (driveState.view === "folder" && submenus[driveState.folderIdx]) {
          crumbs.push({
            label: submenus[driveState.folderIdx].title || "Folder",
            icon: ICONS.folderOpen,
            active: true,
            onClick: null
          });
        } else if (driveState.view === "page") {
          if (trail && trail.folderTitle) {
            (function (fIdx) {
              crumbs.push({
                label: trail.folderTitle,
                icon: ICONS.folder,
                active: !trail.itemTitle,
                onClick: function () { openDriveView("folder", fIdx); }
              });
            })(trail.folderIdx);
            if (trail.itemTitle) {
              crumbs.push({
                label: trail.itemTitle,
                icon: null,
                active: true,
                onClick: null
              });
            }
          } else {
            var leafTitle = getCurrentPageHeading();
            if (leafTitle && normalizeSearchText(leafTitle) !== normalizeSearchText(activeModule ? activeModule.title : "")) {
              crumbs.push({
                label: leafTitle,
                icon: null,
                active: true,
                onClick: null
              });
            }
          }
        }
      }

      drivePathbarEl.innerHTML = "";
      var crumbsWrap = document.createElement("div");
      crumbsWrap.className = "bui-drive-crumbs";

      for (var i = 0; i < crumbs.length; i++) {
        if (i > 0) {
          var sep = document.createElement("span");
          sep.className = "bui-drive-sep";
          sep.setAttribute("aria-hidden", "true");
          sep.innerHTML = ICONS.chevronRight;
          crumbsWrap.appendChild(sep);
        }
        var c = crumbs[i];
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bui-drive-crumb" + (c.active ? " bui-drive-crumb-active" : "");
        btn.innerHTML = (c.icon ? '<span class="bui-drive-crumb-icon">' + c.icon + '</span>' : '') + '<span>' + escapeHtml(c.label) + '</span>';
        if (c.onClick && !c.active) {
          btn.addEventListener("click", c.onClick);
        }
        crumbsWrap.appendChild(btn);
      }
      drivePathbarEl.appendChild(crumbsWrap);

      var actionsWrap = document.createElement("div");
      actionsWrap.className = "bui-drive-path-actions";

      if (driveState.view === "page") {
        if (submenus.length > 0) {
          var browseBtn = document.createElement("button");
          browseBtn.type = "button";
          browseBtn.className = "bui-tbl-chip-btn bui-drive-action-btn";
          browseBtn.innerHTML = ICONS.folderOpen + '<span>Browse ' + escapeHtml(activeModule ? activeModule.title : "Folders") + '</span>';
          browseBtn.addEventListener("click", function () {
            openDriveView("module", -1);
          });
          actionsWrap.appendChild(browseBtn);
        }
      } else {
        var backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "bui-tbl-chip-btn bui-drive-action-btn";
        backBtn.innerHTML = ICONS.arrowBack + '<span>Back to page</span>';
        backBtn.addEventListener("click", function () {
          openDriveView("page", -1);
        });
        actionsWrap.appendChild(backBtn);
      }

      drivePathbarEl.appendChild(actionsWrap);
    }

    function renderDriveStage() {
      var rightHost = ensureDriveContainers();
      if (!rightHost || !driveStageEl) return;

      var browsing = !!(layout.driveNavMode && driveState.view !== "page");
      rightHost.classList.toggle("bui-drive-browsing", browsing);
      driveStageEl.classList.toggle("bui-hidden", !browsing);
      if (!browsing) return;

      var q = normalizeSearchText(driveState.query || "");
      var viewStyle = layout.driveViewStyle === "list" ? "list" : "grid";
      var stageTitle = "Workspace";
      var stageSub = modules.length + " modules";
      var stageIcon = ICONS.home;

      if (driveState.view === "module") {
        stageTitle = activeModule ? activeModule.title : "Module";
        stageSub = submenus.length + (submenus.length === 1 ? " folder" : " folders");
        stageIcon = activeModule ? getIconForModule(activeModule.id) : ICONS.folder;
      } else if (driveState.view === "folder" && submenus[driveState.folderIdx]) {
        var secObj = submenus[driveState.folderIdx];
        stageTitle = secObj.title || "Folder";
        stageSub = secObj.entries.length + (secObj.entries.length === 1 ? " function" : " functions");
        stageIcon = ICONS.folderOpen;
      }

      driveStageEl.innerHTML = "";

      // Stage Header: Title + Instant Filter + Grid/List Toggle
      var head = document.createElement("div");
      head.className = "bui-drive-stage-head";
      head.innerHTML =
        '<div class="bui-drive-stage-title-wrap">' +
          '<span class="bui-drive-stage-icon">' + stageIcon + '</span>' +
          '<div>' +
            '<h2 class="bui-drive-stage-title">' + escapeHtml(stageTitle) + '</h2>' +
            '<div class="bui-drive-stage-sub">' + escapeHtml(stageSub) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="bui-drive-stage-controls">' +
          '<div class="bui-drive-filter-box">' +
            '<span class="bui-drive-filter-ico">' + ICONS.search + '</span>' +
            '<input type="search" class="bui-drive-filter-input" placeholder="Filter in ' + escapeHtml(stageTitle) + '..." value="' + escapeHtml(driveState.query || "") + '" autocomplete="off" />' +
          '</div>' +
          '<div class="bui-drive-view-switch" role="group" aria-label="View layout">' +
            '<button type="button" class="bui-drive-view-btn' + (viewStyle === "grid" ? " bui-active" : "") + '" data-drive-style="grid" title="Grid view">' + ICONS.gridView + '</button>' +
            '<button type="button" class="bui-drive-view-btn' + (viewStyle === "list" ? " bui-active" : "") + '" data-drive-style="list" title="List view">' + ICONS.viewList + '</button>' +
          '</div>' +
        '</div>';

      var fInp = head.querySelector(".bui-drive-filter-input");
      fInp.addEventListener("input", function () {
        driveState.query = fInp.value;
        renderDriveStage();
        var nextInp = driveStageEl.querySelector(".bui-drive-filter-input");
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); } catch (e) {}
        }
      });

      var styleBtns = head.querySelectorAll("[data-drive-style]");
      for (var sb = 0; sb < styleBtns.length; sb++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            layout.driveViewStyle = btn.getAttribute("data-drive-style") === "list" ? "list" : "grid";
            saveLayout(layout);
            renderDriveStage();
          });
        })(styleBtns[sb]);
      }

      driveStageEl.appendChild(head);

      var body = document.createElement("div");
      body.className = "bui-drive-stage-body bui-drive-style-" + viewStyle;

      if (driveState.view === "root") {
        // Level 0: All ERP Modules grouped by sidebar groups
        var rootCount = 0;
        layout.groups.forEach(function (grp) {
          var mods = grp.items.map(function (id) { return moduleMap[id]; }).filter(function (m) {
            if (!m) return false;
            if (!q) return true;
            return normalizeSearchText(m.title).indexOf(q) >= 0 || normalizeSearchText(m.id).indexOf(q) >= 0;
          });
          if (mods.length === 0) return;

          var secLabel = document.createElement("div");
          secLabel.className = "bui-drive-section-label";
          secLabel.textContent = grp.name;
          body.appendChild(secLabel);

          var grid = document.createElement("div");
          grid.className = "bui-drive-grid";

          mods.forEach(function (m) {
            rootCount++;
            var card = document.createElement("a");
            card.className = "bui-drive-card bui-drive-folder-card" + (m.active ? " bui-drive-card-current" : "");
            card.href = m.href;
            card.innerHTML =
              '<span class="bui-drive-card-icon bui-drive-icon-folder">' + getIconForModule(m.id) + '</span>' +
              '<span class="bui-drive-card-text">' +
                '<span class="bui-drive-card-title">' + escapeHtml(m.title) + '</span>' +
                '<span class="bui-drive-card-meta">' + (m.active ? (submenus.length + " folders • Active") : "Open module folders") + '</span>' +
              '</span>' +
              '<span class="bui-drive-card-arrow">' + ICONS.chevronRight + '</span>';
            card.addEventListener("click", function (ev) {
              if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
              ev.preventDefault();
              ev.stopPropagation();
              if (m.active && submenus.length > 0) {
                openDriveView("module", -1);
              } else {
                navigateFromDriveCard(m.href, true, m);
              }
            });
            grid.appendChild(card);
          });

          body.appendChild(grid);
        });

        if (rootCount === 0) {
          var emptyRoot = document.createElement("div");
          emptyRoot.className = "bui-drive-empty";
          emptyRoot.textContent = "No modules match your search.";
          body.appendChild(emptyRoot);
        }
      } else if (driveState.view === "module") {
        // Level 1: Module Subfolders + Matching Direct Functions when Searching
        var folderGrid = document.createElement("div");
        folderGrid.className = "bui-drive-grid";
        var matchedFolders = 0;

        for (var i = 0; i < submenus.length; i++) {
          (function (idx, sec) {
            var title = sec.title || (activeModule ? activeModule.title : "General");
            var previewNames = sec.entries.slice(0, 3).map(function (e) { return e.title; }).join(", ");
            var matchesFolder = !q || normalizeSearchText(title).indexOf(q) >= 0 || sec.entries.some(function (e) {
              return normalizeSearchText(e.title).indexOf(q) >= 0;
            });
            if (!matchesFolder) return;

            matchedFolders++;
            var card = document.createElement("button");
            card.type = "button";
            card.className = "bui-drive-card bui-drive-folder-card";
            card.innerHTML =
              '<span class="bui-drive-card-icon bui-drive-icon-folder">' + ICONS.folder + '</span>' +
              '<span class="bui-drive-card-text">' +
                '<span class="bui-drive-card-title">' + escapeHtml(title) + '</span>' +
                '<span class="bui-drive-card-meta">' +
                  sec.entries.length + (sec.entries.length === 1 ? " item" : " items") +
                  (previewNames ? (" • " + escapeHtml(previewNames) + (sec.entries.length > 3 ? "…" : "")) : "") +
                '</span>' +
              '</span>' +
              '<span class="bui-drive-card-arrow">' + ICONS.chevronRight + '</span>';
            card.addEventListener("click", function () {
              if (sec.entries.length === 0 && sec.href && sec.href !== "#") {
                navigateFromDriveCard(sec.href, false, null);
              } else {
                openDriveView("folder", idx);
              }
            });
            folderGrid.appendChild(card);
          })(i, submenus[i]);
        }

        if (matchedFolders > 0) {
          var fLabel = document.createElement("div");
          fLabel.className = "bui-drive-section-label";
          fLabel.textContent = "Folders";
          body.appendChild(fLabel);
          body.appendChild(folderGrid);
        }

        // When typing a filter inside the Module view, also surface matching direct function items immediately!
        if (q) {
          var directGrid = document.createElement("div");
          directGrid.className = "bui-drive-grid";
          var directMatches = 0;
          submenus.forEach(function (sec) {
            sec.entries.forEach(function (ent) {
              if (normalizeSearchText(ent.title).indexOf(q) < 0) return;
              directMatches++;
              var itemCard = document.createElement("a");
              itemCard.className = "bui-drive-card bui-drive-file-card";
              itemCard.href = ent.href;
              itemCard.innerHTML =
                '<span class="bui-drive-card-icon bui-drive-icon-file">' + getDriveItemIcon(ent.title) + '</span>' +
                '<span class="bui-drive-card-text">' +
                  '<span class="bui-drive-card-title">' + escapeHtml(ent.title) + '</span>' +
                  '<span class="bui-drive-card-meta">' + escapeHtml(sec.title || "") + '</span>' +
                '</span>';
              itemCard.addEventListener("click", function (ev) {
                if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
                ev.preventDefault();
                ev.stopPropagation();
                navigateFromDriveCard(ent.href, false, null);
              });
              directGrid.appendChild(itemCard);
            });
          });
          if (directMatches > 0) {
            var dLabel = document.createElement("div");
            dLabel.className = "bui-drive-section-label";
            dLabel.textContent = "Matching Functions";
            body.appendChild(dLabel);
            body.appendChild(directGrid);
          }
        }

        // Quick shortcut card to open the native Dolibarr overview page for this module
        if (!q) {
          var ovLabel = document.createElement("div");
          ovLabel.className = "bui-drive-section-label";
          ovLabel.textContent = "Overview";
          body.appendChild(ovLabel);

          var ovGrid = document.createElement("div");
          ovGrid.className = "bui-drive-grid";
          var ovCard = document.createElement("button");
          ovCard.type = "button";
          ovCard.className = "bui-drive-card bui-drive-file-card";
          ovCard.innerHTML =
            '<span class="bui-drive-card-icon bui-drive-icon-overview">' + ICONS.barChart + '</span>' +
            '<span class="bui-drive-card-text">' +
              '<span class="bui-drive-card-title">Open ' + escapeHtml(activeModule ? activeModule.title : "Module") + ' Page</span>' +
              '<span class="bui-drive-card-meta">View current overview, charts &amp; widgets</span>' +
            '</span>' +
            '<span class="bui-drive-card-arrow">' + ICONS.chevronRight + '</span>';
          ovCard.addEventListener("click", function () {
            openDriveView("page", -1);
          });
          ovGrid.appendChild(ovCard);
          body.appendChild(ovGrid);
        }

        if (matchedFolders === 0 && !body.querySelector(".bui-drive-file-card")) {
          var emptyMod = document.createElement("div");
          emptyMod.className = "bui-drive-empty";
          emptyMod.textContent = "No folders or functions match your filter.";
          body.appendChild(emptyMod);
        }
      } else if (driveState.view === "folder" && submenus[driveState.folderIdx]) {
        // Level 2: Inside a Specific Subfolder (e.g. HRM > Leave)
        var folder = submenus[driveState.folderIdx];
        var itemsGrid = document.createElement("div");
        itemsGrid.className = "bui-drive-grid";
        var shownCount = 0;

        // If the folder title itself has a direct link not duplicated in entries, expose it cleanly
        var hasSecHrefInEntries = folder.href && folder.entries.some(function (e) { return e.href === folder.href; });
        var folderItems = [];
        if (folder.href && folder.href !== "#" && !hasSecHrefInEntries) {
          folderItems.push({ title: (folder.title || "Overview") + " Overview", href: folder.href, isOverview: true });
        }
        folder.entries.forEach(function (ent) { folderItems.push(ent); });

        folderItems.forEach(function (ent) {
          if (q && normalizeSearchText(ent.title).indexOf(q) < 0) return;
          shownCount++;
          var fileCard = document.createElement("a");
          fileCard.className = "bui-drive-card bui-drive-file-card";
          fileCard.href = ent.href;
          fileCard.innerHTML =
            '<span class="bui-drive-card-icon ' + (ent.isOverview ? "bui-drive-icon-overview" : "bui-drive-icon-file") + '">' +
              getDriveItemIcon(ent.title) +
            '</span>' +
            '<span class="bui-drive-card-text">' +
              '<span class="bui-drive-card-title">' + escapeHtml(ent.title) + '</span>' +
              '<span class="bui-drive-card-meta">' + escapeHtml((activeModule ? activeModule.title + " / " : "") + (folder.title || "")) + '</span>' +
            '</span>' +
            '<span class="bui-drive-card-arrow">' + ICONS.chevronRight + '</span>';
          fileCard.addEventListener("click", function (ev) {
            if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
            ev.preventDefault();
            ev.stopPropagation();
            navigateFromDriveCard(ent.href, false, null);
          });
          itemsGrid.appendChild(fileCard);
        });

        if (shownCount > 0) {
          var iLabel = document.createElement("div");
          iLabel.className = "bui-drive-section-label";
          iLabel.textContent = "Functions";
          body.appendChild(iLabel);
          body.appendChild(itemsGrid);
        } else {
          var emptyFold = document.createElement("div");
          emptyFold.className = "bui-drive-empty";
          emptyFold.textContent = "No functions match your filter in this folder.";
          body.appendChild(emptyFold);
        }
      }

      driveStageEl.appendChild(body);
    }

    function openDriveView(view, folderIdx) {
      if (!layout.driveNavMode) return;
      driveState.view = view || "page";
      driveState.folderIdx = typeof folderIdx === "number" ? folderIdx : -1;
      driveState.query = "";
      renderDrivePathbar();
      renderDriveStage();
      if (driveState.view !== "page") {
        window.scrollTo(0, 0);
      }
    }

    function applyDriveModeState() {
      if (!layout.driveNavMode) {
        driveState = { view: "page", folderIdx: -1, query: "" };
        var rightHost = document.getElementById("id-right");
        if (rightHost) rightHost.classList.remove("bui-drive-browsing");
        if (drivePathbarEl) drivePathbarEl.classList.add("bui-hidden");
        if (driveStageEl) driveStageEl.classList.add("bui-hidden");
        return;
      }
      renderDrivePathbar();
      renderDriveStage();
    }

    function syncDriveOnPageChange() {
      if (!layout.driveNavMode) {
        applyDriveModeState();
        return;
      }
      var shouldOpenFolders = false;
      try {
        var flag = window.sessionStorage.getItem(DRIVE_OPEN_NEXT_KEY);
        if (flag) {
          window.sessionStorage.removeItem(DRIVE_OPEN_NEXT_KEY);
          shouldOpenFolders = true;
        }
      } catch (e) {}

      if (shouldOpenFolders && submenus.length > 0) {
        openDriveView("module", -1);
      } else {
        openDriveView("page", -1);
      }
    }

    renderGroups();
    initDraggableWidgets();
    initInteractiveTables();
    initPsgcAddressPickers();
    initTurboNavigation();
    syncDriveOnPageChange();

    // Hydrate from server-side Dolibarr llx_user_param if available
    fetchServerLayout(function (serverLayout) {
      layout = reconcileLayout(serverLayout, modules);
      document.body.classList.toggle("bui-dock-is-compact", !!layout.compact);
      if (layout.theme === "dark" || layout.theme === "light") {
        applyThemeMode(layout.theme);
        if (typeof syncThemeControls === "function") syncThemeControls();
      }
      if (typeof syncDriveNavControls === "function") syncDriveNavControls();
      renderGroups();
      applyDriveModeState();
      syncPinnedWidgetsUI();
      if (layout.tablePrefs && enhancedTables.length > 0) {
        var merged = loadAllTablePrefs();
        for (var ti = 0; ti < enhancedTables.length; ti++) {
          var tPref = merged[enhancedTables[ti].tableKey];
          if (tPref) enhancedTables[ti].applySavedPref(tPref);
        }
      }
    });
  }

    /* ----------------------------------------------------------------------
       Replace Clunky Header & Profile FontAwesome Icons with Google Material Icons
       ---------------------------------------------------------------------- */
    function upgradeHeaderAndProfileIcons(loginBlock, settingsUrl, onToggleTheme, onToggleDriveNav, driveNavEnabled) {
      // 1. Top-bar Bookmarks, Print & Help -> crisp Google Material Icons
      var bmIcon = loginBlock.querySelector("#topmenu-bookmark-dropdown > a.dropdown-toggle i, #topmenu-bookmark-dropdown > a.dropdown-toggle span.fa");
      if (bmIcon && bmIcon.parentNode) {
        bmIcon.outerHTML = ICONS.starOutline;
      }

      var otherLinks = loginBlock.querySelectorAll(".login_block_other a");
      for (var i = 0; i < otherLinks.length; i++) {
        var lnk = otherLinks[i];
        if (lnk.querySelector(".fa-print")) {
          lnk.innerHTML = ICONS.print;
        } else if (lnk.classList.contains("help") || lnk.querySelector(".fa-question-circle")) {
          lnk.innerHTML = ICONS.helpOutline;
        }
      }

      // 2. Account Pill Trigger: Centered Google Avatar Initial + Aligned Caret
      var userDropdown = loginBlock.querySelector("#topmenu-login-dropdown");
      if (!userDropdown) return;

      var userToggle = userDropdown.querySelector(":scope > a.dropdown-toggle");
      var userNameEl = userToggle ? userToggle.querySelector(".atoploginusername") : null;
      var userLabel = userNameEl ? userNameEl.textContent.trim() : "U";
      var initial = (userLabel || "U").charAt(0).toUpperCase();

      if (userToggle) {
        var oldPhoto = userToggle.querySelector("span.userphoto, span.photouserphoto");
        if (oldPhoto && oldPhoto.tagName !== "IMG") {
          var avatar = document.createElement("span");
          avatar.className = "bui-google-avatar-sm";
          avatar.textContent = initial;
          oldPhoto.parentNode.replaceChild(avatar, oldPhoto);
        }
        if (!userToggle.querySelector(".bui-caret-icon")) {
          var caretWrap = document.createElement("span");
          caretWrap.className = "bui-pill-caret";
          caretWrap.innerHTML = ICONS.expandMore;
          userToggle.appendChild(caretWrap);
        }
      }

      // 3. Profile Popover Avatar: Replace legacy user_anonymous.png with crisp Google Initial Avatar
      var bigImg = userDropdown.querySelector(".user-header img.dropdown-user-image");
      if (bigImg && (bigImg.getAttribute("src") || "").indexOf("user_anonymous") >= 0) {
        var bigAvatar = document.createElement("div");
        bigAvatar.className = "bui-google-avatar-lg";
        bigAvatar.textContent = initial;
        bigImg.parentNode.replaceChild(bigAvatar, bigImg);
      }

      // Replace header star & clock icons cleanly
      var headerStar = userDropdown.querySelector(".user-header .fa-star");
      if (headerStar) headerStar.outerHTML = '<span class="bui-inline-mat bui-mat-blue">' + ICONS.verified + '</span>';
      var headerClocks = userDropdown.querySelectorAll(".user-header .fa-user-clock");
      for (var c = 0; c < headerClocks.length; c++) {
        headerClocks[c].outerHTML = '<span class="bui-inline-mat">' + ICONS.schedule + '</span>';
      }

      // 4. Profile Menu Rows: Uniform 20px Material Icon Column + Aligned Labels + Chevron
      var userBody = userDropdown.querySelector(".user-body");
      if (userBody) {
        if (!userBody.querySelector(".bui-account-settings-link")) {
          var acctSettings = document.createElement("a");
          acctSettings.className = "bui-account-settings-link";
          acctSettings.href = settingsUrl;
          acctSettings.innerHTML =
            '<span class="bui-row-icon">' + ICONS.settings + '</span>' +
            '<span class="bui-row-label">Customize Modules &amp; Settings</span>' +
            '<span class="bui-row-chevron">' + ICONS.chevronRight + '</span>';
          userBody.insertBefore(acctSettings, userBody.firstChild);

          if (typeof onToggleTheme === "function" && !userBody.querySelector("#bui-account-theme-toggle")) {
            var dark = isDarkMode();
            var themeRow = document.createElement("button");
            themeRow.type = "button";
            themeRow.id = "bui-account-theme-toggle";
            themeRow.className = "bui-account-settings-link bui-account-theme-btn";
            themeRow.innerHTML =
              '<span class="bui-row-icon">' + (dark ? ICONS.lightMode : ICONS.darkMode) + '</span>' +
              '<span class="bui-row-label">Night Mode</span>' +
              '<span class="bui-theme-state-pill">' + (dark ? "On" : "Off") + '</span>';
            themeRow.addEventListener("click", function (ev) {
              ev.preventDefault();
              ev.stopPropagation();
              onToggleTheme();
            });
            acctSettings.parentNode.insertBefore(themeRow, acctSettings.nextSibling);

            if (typeof onToggleDriveNav === "function" && !userBody.querySelector("#bui-account-drive-toggle")) {
              var driveRow = document.createElement("button");
              driveRow.type = "button";
              driveRow.id = "bui-account-drive-toggle";
              driveRow.className = "bui-account-settings-link bui-account-theme-btn";
              driveRow.innerHTML =
                '<span class="bui-row-icon">' + ICONS.folderOpen + '</span>' +
                '<span class="bui-row-label">Folder Navigation (Drive)</span>' +
                '<span class="bui-theme-state-pill">' + (driveNavEnabled ? "On" : "Off") + '</span>';
              driveRow.addEventListener("click", function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                onToggleDriveNav();
              });
              themeRow.parentNode.insertBefore(driveRow, themeRow.nextSibling);
            }
          }
        }

        function upgradeInfoToggle(selector, iconHtml) {
          var el = userBody.querySelector(selector);
          if (!el || el.dataset.buiUpgraded) return;
          el.dataset.buiUpgraded = "1";
          var txt = el.textContent.trim();
          el.innerHTML =
            '<span class="bui-row-icon">' + iconHtml + '</span>' +
            '<span class="bui-row-label">' + escapeHtml(txt) + '</span>' +
            '<span class="bui-row-chevron">' + ICONS.chevronRight + '</span>';
        }
        upgradeInfoToggle("#topmenulogincompanyinfo-btn", ICONS.business);
        upgradeInfoToggle("#topmenuloginmoreinfo-btn", ICONS.info);
      }

      // 5. Profile Footer Buttons (Card, Badge/ID, Logout) -> Google Material Icons
      var footerBtns = userDropdown.querySelectorAll(".user-footer a.button-top-menu-dropdown");
      for (var f = 0; f < footerBtns.length; f++) {
        var btn = footerBtns[f];
        var iconEl = btn.querySelector("span.fa, span.fas, span.far, i.fa, i.fas, i.far");
        if (!iconEl) continue;
        var cls = iconEl.className || "";
        var replacement = null;
        if (btn.id === "top-menu-action-logout" || cls.indexOf("sign-out") >= 0) {
          replacement = ICONS.logout;
        } else if (cls.indexOf("id-card") >= 0 || cls.indexOf("address-card") >= 0) {
          replacement = ICONS.badge;
        } else if (cls.indexOf("user") >= 0) {
          replacement = ICONS.person;
        }
        if (replacement) {
          iconEl.outerHTML = '<span class="bui-btn-mat-icon">' + replacement + '</span>';
        }
      }
    }

    function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWorkspace);
  } else {
    initWorkspace();
  }
})();
