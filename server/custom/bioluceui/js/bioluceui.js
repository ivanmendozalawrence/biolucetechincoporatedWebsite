/**
 * Bioluce Modern UI for Dolibarr 24.0.3
 * Turns every Dolibarr module into a Discord-style draggable UI component with
 * collapsible categories, custom groups, pin-to-top, compact rail, Ctrl+K quick jump,
 * draggable dashboard widgets, and server + localStorage layout persistence.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "bioluceui_workspace_layout_v1";
  var LAYOUT_API = "/custom/bioluceui/ajax/layout.php";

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
    try {
      ChartRef.defaults.font.family = FONT_STACK;
      ChartRef.defaults.font.size = 11.5;
      ChartRef.defaults.color = "#5f6368";
      ChartRef.defaults.borderColor = "rgba(15, 23, 42, 0.06)";
      ChartRef.defaults.animation = {
        duration: 460,
        easing: "easeOutQuart"
      };
      if (ChartRef.defaults.plugins && ChartRef.defaults.plugins.tooltip) {
        var tt = ChartRef.defaults.plugins.tooltip;
        tt.backgroundColor = "rgba(24, 31, 46, 0.95)";
        tt.titleColor = "#f8fafc";
        tt.bodyColor = "#e2e8f0";
        tt.borderColor = "rgba(255, 255, 255, 0.10)";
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
        ChartRef.defaults.plugins.legend.labels.color = "#444746";
        ChartRef.defaults.plugins.legend.labels.font = { family: FONT_STACK, size: 11.5, weight: "500" };
      }
    } catch (e) {}

    // Global Plugin: Modernizes Every Chart Instance Automatically
    var modernPlugin = {
      id: "bioluceModernCharts",
      beforeInit: function (chart) {
        var cfg = chart.config || {};
        var type = (cfg.type || "").toLowerCase();
        var opts = chart.options || (chart.options = {});
        var data = chart.data || {};
        var datasets = Array.isArray(data.datasets) ? data.datasets : [];

        // Ensure responsive fluid sizing inside modern cards
        opts.responsive = true;
        opts.maintainAspectRatio = false;

        // Modern legend & tooltip polish
        opts.plugins = opts.plugins || {};
        if (opts.plugins.legend && opts.plugins.legend.display !== false) {
          opts.plugins.legend.labels = opts.plugins.legend.labels || {};
          opts.plugins.legend.labels.usePointStyle = true;
          opts.plugins.legend.labels.pointStyle = "circle";
          opts.plugins.legend.labels.boxWidth = 8;
          opts.plugins.legend.labels.boxHeight = 8;
          opts.plugins.legend.labels.padding = 12;
          opts.plugins.legend.labels.color = "#444746";
          if (opts.plugins.legend.maxWidth && opts.plugins.legend.maxWidth < 200) {
            delete opts.plugins.legend.maxWidth;
          }
        }

        opts.plugins.tooltip = opts.plugins.tooltip || {};
        opts.plugins.tooltip.backgroundColor = "rgba(24, 31, 46, 0.95)";
        opts.plugins.tooltip.titleColor = "#f8fafc";
        opts.plugins.tooltip.bodyColor = "#e2e8f0";
        opts.plugins.tooltip.borderColor = "rgba(255, 255, 255, 0.10)";
        opts.plugins.tooltip.borderWidth = 1;
        opts.plugins.tooltip.cornerRadius = 10;
        opts.plugins.tooltip.padding = 11;
        opts.plugins.tooltip.boxPadding = 6;
        opts.plugins.tooltip.usePointStyle = true;

        if (type === "bar" || type === "line") {
          opts.interaction = opts.interaction || { mode: "index", intersect: false };
          opts.scales = opts.scales || {};

          opts.scales.x = opts.scales.x || {};
          opts.scales.x.grid = opts.scales.x.grid || {};
          opts.scales.x.grid.display = false;
          opts.scales.x.grid.drawBorder = false;
          opts.scales.x.ticks = opts.scales.x.ticks || {};
          opts.scales.x.ticks.color = "#5f6368";
          opts.scales.x.ticks.padding = 6;
          opts.scales.x.ticks.font = { family: FONT_STACK, size: 11, weight: "500" };

          opts.scales.y = opts.scales.y || {};
          opts.scales.y.grid = opts.scales.y.grid || {};
          opts.scales.y.grid.color = "rgba(15, 23, 42, 0.07)";
          opts.scales.y.grid.drawBorder = false;
          opts.scales.y.grid.borderDash = [3, 3];
          opts.scales.y.ticks = opts.scales.y.ticks || {};
          opts.scales.y.ticks.color = "#5f6368";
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
          opts.layout = opts.layout || { padding: 6 };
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
            ds.pointBackgroundColor = "#ffffff";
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
            ds.borderColor = "#ffffff";
            ds.borderWidth = 2.5;
            ds.borderRadius = 5;
            ds.hoverOffset = 6;
          }
        }
      },

      // Crisp Material 3 Center Summary on Full Doughnut Charts (skips semicircles)
      afterDraw: function (chart) {
        var cfg = chart.config || {};
        if ((cfg.type || "").toLowerCase() !== "doughnut") return;
        var opts = chart.options || {};
        // Skip semicircle doughnuts (circumference <= 180 or <= PI)
        if (opts.circumference && opts.circumference <= 185) return;
        var meta = chart.getDatasetMeta && chart.getDatasetMeta(0);
        if (!meta || !meta.data || !meta.data.length) return;
        var ds = chart.data && chart.data.datasets && chart.data.datasets[0];
        if (!ds || !Array.isArray(ds.data)) return;

        var total = 0;
        for (var i = 0; i < ds.data.length; i++) {
          var v = Number(ds.data[i]);
          if (!isNaN(v) && chart.getDataVisibility(i)) total += v;
        }
        if (total <= 0) return;

        var area = chart.chartArea;
        if (!area || (area.bottom - area.top) < 110) return;
        var cx = (area.left + area.right) / 2;
        var cy = (area.top + area.bottom) / 2;
        var ctx = chart.ctx;
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#1f1f1f";
        ctx.font = "600 18px " + FONT_STACK;
        ctx.fillText(compactTick(Math.round(total * 100) / 100), cx, cy - 6);
        ctx.fillStyle = "#5f6368";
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
    schedule: matIcon("M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z", 14)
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
      groups: [
        { id: "pinned", name: "Pinned", collapsed: false, items: pinned, system: true },
        { id: "core", name: "Operations", collapsed: false, items: core, system: true },
        { id: "finance", name: "Sales & Finance", collapsed: false, items: finance, system: true },
        { id: "workspace", name: "Workspace & Tools", collapsed: false, items: workspace, system: true }
      ],
      widgetOrder: [],
      pinnedWidgets: []
    };
  }

  function reconcileLayout(layout, modules) {
    var moduleIds = modules.map(function (m) { return m.id; });
    if (!layout || !Array.isArray(layout.groups) || layout.groups.length === 0) {
      return buildDefaultLayout(modules);
    }
    if (!Array.isArray(layout.widgetOrder)) layout.widgetOrder = [];
    if (!Array.isArray(layout.pinnedWidgets)) layout.pinnedWidgets = [];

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

      var loginBlock = topHeader.querySelector(".login_block");
      if (loginBlock) {
        topRight.appendChild(loginBlock);
        upgradeHeaderAndProfileIcons(loginBlock, settingsUrl);
      }

      topHeader.insertBefore(topRight, topHeader.firstChild);
      topHeader.insertBefore(topCenter, topHeader.firstChild);
      topHeader.insertBefore(topLeft, topHeader.firstChild);

      // Single Gmail Hamburger Button handles Desktop Compact Rail AND Mobile Drawer
      document.getElementById("bui-rail-toggle-btn").addEventListener("click", function () {
        if (window.innerWidth <= 1024) {
          document.body.classList.toggle("bui-mobile-open");
        } else {
          layout.compact = !layout.compact;
          document.body.classList.toggle("bui-dock-is-compact", layout.compact);
          saveLayout(layout);
        }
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
      renderGroups();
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

          // Render Active Module Sub-Channels right below the active module
          if (mod.active && submenus.length > 0 && !filterQuery) {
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

    renderGroups();
    initDraggableWidgets();

    // Hydrate from server-side Dolibarr llx_user_param if available
    fetchServerLayout(function (serverLayout) {
      layout = reconcileLayout(serverLayout, modules);
      document.body.classList.toggle("bui-dock-is-compact", !!layout.compact);
      renderGroups();
      syncPinnedWidgetsUI();
    });
  }

    /* ----------------------------------------------------------------------
       Replace Clunky Header & Profile FontAwesome Icons with Google Material Icons
       ---------------------------------------------------------------------- */
    function upgradeHeaderAndProfileIcons(loginBlock, settingsUrl) {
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
