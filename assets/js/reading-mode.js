/**
 * Adaptive Reading Mode & Drawer Controller
 * Handles keyboard shortcuts:
 *   [ -> Toggle Left Sidebar
 *   ] -> Toggle Right Panel
 *   \ -> Toggle Article Table of Contents (TOC) Modal
 *   Esc -> Close TOC modal or mobile drawers
 */
(function () {
  function initReadingMode() {
    var body = document.body;
    var isPost = body.classList.contains('layout-post') || body.getAttribute('data-layout') === 'post';
    var layoutBtn = document.getElementById('layout-toggle');
    var sidebarTrigger = document.getElementById('sidebar-trigger');
    var panelTrigger = document.getElementById('panel-trigger');
    var sidebar = document.getElementById('sidebar');
    var panel = document.getElementById('panel-wrapper');
    var topbarWrapper = document.getElementById('topbar-wrapper');
    var mask = document.getElementById('mask');
    var popup = document.getElementById('reading-toc-dialog');
    var popupContent = document.getElementById('reading-toc-content');
    var popupClose = document.getElementById('reading-toc-close');

    // 1. Initialize Body Attributes if not already present
    if (!body.hasAttribute('data-sidebar')) {
      body.setAttribute('data-sidebar', isPost ? 'closed' : 'open');
    }
    if (!body.hasAttribute('data-panel')) {
      body.setAttribute('data-panel', isPost ? 'closed' : 'open');
    }

    var desktopQuery = window.matchMedia('(min-width: 992px)');
    var desktopState = {
      sidebar: body.getAttribute('data-sidebar'),
      panel: body.getAttribute('data-panel')
    };
    if (!desktopQuery.matches) {
      body.setAttribute('data-sidebar', 'closed');
      body.setAttribute('data-panel', 'closed');
    }

    // Non-post layouts (Home, Categories, Tags, Archives, About, and category/tag lists):
    // the left rail is sized by its own content, so publish that content width as
    // --sidebar-w. The shared layout uses it to offset the middle column and to place the
    // right card, which CSS cannot read from a fixed-positioned element on its own.
    var usesContentRail = !isPost;
    var RAIL_SEEDS = '.site-title, #avatar, .nav-item, .sidebar-copyright, .sidebar-license, .sidebar-powered';
    var RAIL_ROW = '.sidebar-bottom';
    var RAIL_ROW_WRAP = '.sidebar-bottom-info';
    var railTries = 0;

    function intrinsicWidth(el, hide) {
      if (!el) return 0;
      var style = el.style;
      var width = style.getPropertyValue('width');
      var priority = style.getPropertyPriority('width');
      var display = hide ? hide.style.display : '';
      // Bootstrap's .w-100 sets width: 100% !important on the icon row, so the probe
      // has to be important too or it would measure the current rail width back at us.
      style.setProperty('width', 'max-content', 'important');
      if (hide) hide.style.display = 'none';
      var w;
      try {
        w = el.getBoundingClientRect().width;
      } finally {
        if (hide) hide.style.display = display;
        if (width) {
          style.setProperty('width', width, priority);
        } else {
          style.removeProperty('width');
        }
      }
      return w;
    }

    function syncRailWidth() {
      if (!sidebar || !usesContentRail) return;
      var cs = window.getComputedStyle(sidebar);
      var frame = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) +
                  parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
      var widest = 0;
      var seeds = sidebar.querySelectorAll(RAIL_SEEDS);
      for (var i = 0; i < seeds.length; i++) {
        var w = intrinsicWidth(seeds[i]);
        if (w > widest) widest = w;
      }
      // The icon row has to stay on one line, so measure it without the wrapped
      // copyright block that shares the same flex container.
      var row = sidebar.querySelector(RAIL_ROW);
      if (row) {
        var rowWidth = intrinsicWidth(row, row.querySelector(RAIL_ROW_WRAP));
        if (rowWidth > widest) widest = rowWidth;
      }
      if (widest > 0) {
        // One spare pixel keeps sub-pixel content from tipping the row into a second line.
        document.documentElement.style.setProperty('--sidebar-w', (Math.ceil(widest) + frame + 1).toFixed(2) + 'px');
        railTries = 0;
        requestLastmodShift();
      } else if (railTries < 20) {
        // The rail is not laid out yet (fonts or first paint still settling): try again.
        railTries++;
        window.requestAnimationFrame(syncRailWidth);
      }
    }

    var railFrame = null;
    function requestRailWidth() {
      if (railFrame) return;
      railFrame = window.requestAnimationFrame(function () {
        railFrame = null;
        syncRailWidth();
      });
    }

    if (usesContentRail) {
      syncRailWidth();
      window.addEventListener('resize', requestRailWidth);
      window.addEventListener('load', syncRailWidth);
      document.addEventListener('site-appearance-change', syncRailWidth);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncRailWidth);
      }
    }

    // Recently Updated: publish how far each title overflows its single-line box, so a
    // hovered or focused row slides exactly to its end and a title that already fits
    // stays put. Runs on every layout because the panel is shared.
    var lastmodFrame = null;

    function syncLastmodShift() {
      var links = document.querySelectorAll('#access-lastmod li a');
      for (var i = 0; i < links.length; i++) {
        var link = links[i];
        var row = link.parentElement;
        if (!row) continue;
        // A closed panel has no laid-out width to compare against; the opening
        // transition re-runs this once the panel has its final width.
        var shift = link.clientWidth > 0 ? Math.max(0, link.scrollWidth - link.clientWidth) : 0;
        row.style.setProperty('--lastmod-shift', shift + 'px');
        if (shift > 0) {
          row.setAttribute('data-overflow', 'true');
          // The visible text is clipped, so keep the full title reachable as a tooltip.
          if (!link.title) link.title = link.textContent.trim();
        } else {
          row.removeAttribute('data-overflow');
          link.removeAttribute('title');
        }
      }
    }

    function requestLastmodShift() {
      if (lastmodFrame) return;
      lastmodFrame = window.requestAnimationFrame(function () {
        lastmodFrame = null;
        syncLastmodShift();
      });
    }

    syncLastmodShift();
    window.addEventListener('resize', requestLastmodShift);
    window.addEventListener('load', syncLastmodShift);
    document.addEventListener('site-appearance-change', syncLastmodShift);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncLastmodShift);
    }
    if (panel) {
      // The panel animates from width 0 when it opens, so measure again once it settles.
      panel.addEventListener('transitionend', function (event) {
        if (event.propertyName === 'width' || event.propertyName === 'max-width') {
          requestLastmodShift();
        }
      });
    }

    function syncPanelFocus(panelElement, open, trigger) {
      if (!panelElement) return;
      if (!open && panelElement.contains(document.activeElement) && trigger) {
        trigger.focus({ preventScroll: true });
      }
      panelElement.inert = !open;
    }

    function updateButtons() {
      var sidebarState = body.getAttribute('data-sidebar');
      var panelState = body.getAttribute('data-panel');

      syncPanelFocus(sidebar, sidebarState === 'open', sidebarTrigger);
      syncPanelFocus(panel, panelState === 'open', panelTrigger);

      var mobile = !desktopQuery.matches;
      body.toggleAttribute('sidebar-display', mobile && sidebarState === 'open');
      body.toggleAttribute('panel-display', mobile && panelState === 'open');
      if (mask) mask.classList.toggle('d-none', !mobile || (sidebarState === 'closed' && panelState === 'closed'));

      // A panel that just opened needs its Recently Updated widths re-measured.
      requestLastmodShift();

      if (sidebarTrigger) {
        var sbOpen = sidebarState === 'open';
        sidebarTrigger.title = sbOpen ? '收起左侧栏，按 [ 键' : '呼出左侧栏，按 [ 键';
        sidebarTrigger.setAttribute('aria-label', sidebarTrigger.title);
        sidebarTrigger.classList.toggle('active', sbOpen);
        sidebarTrigger.setAttribute('aria-expanded', String(sbOpen));
      }

      if (panelTrigger) {
        var pnOpen = panelState === 'open';
        panelTrigger.title = pnOpen ? '收起右侧栏，按 ] 键' : '呼出右侧栏，按 ] 键';
        panelTrigger.setAttribute('aria-label', panelTrigger.title);
        panelTrigger.classList.toggle('active', pnOpen);
        panelTrigger.setAttribute('aria-expanded', String(pnOpen));
      }

      if (layoutBtn) {
        var bothClosed = sidebarState === 'closed' && panelState === 'closed';
        layoutBtn.title = bothClosed ? '展开两侧栏，三栏全貌，按 = 键' : '收起两侧栏，专注阅读，按 = 键';
        layoutBtn.setAttribute('aria-label', layoutBtn.title);
        layoutBtn.classList.toggle('active', bothClosed);
      }
    }

    updateButtons();

    desktopQuery.addEventListener('change', function (event) {
      if (event.matches) {
        body.setAttribute('data-sidebar', desktopState.sidebar);
        body.setAttribute('data-panel', desktopState.panel);
      } else {
        desktopState.sidebar = body.getAttribute('data-sidebar');
        desktopState.panel = body.getAttribute('data-panel');
        body.setAttribute('data-sidebar', 'closed');
        body.setAttribute('data-panel', 'closed');
      }
      updateButtons();
    });

    // 2. Toggle Left Sidebar
    function toggleLeft() {
      var current = body.getAttribute('data-sidebar') || 'closed';
      var next = current === 'open' ? 'closed' : 'open';
      body.setAttribute('data-sidebar', next);

      if (!desktopQuery.matches && next === 'open') body.setAttribute('data-panel', 'closed');
      updateButtons();
    }

    // 3. Toggle Right Panel
    function toggleRight() {
      var current = body.getAttribute('data-panel') || 'closed';
      var next = current === 'open' ? 'closed' : 'open';
      body.setAttribute('data-panel', next);

      if (!desktopQuery.matches && next === 'open') body.setAttribute('data-sidebar', 'closed');
      updateButtons();
    }

    // 4. Toggle Article TOC Modal
    function toggleTocModal() {
      if (!popup) return;
      if (popup.open) {
        popup.close();
        return;
      }

      if (popupContent) {
        var tocNav = document.getElementById('toc');
        if (tocNav && tocNav.innerHTML.trim().length > 0) {
          popupContent.innerHTML = tocNav.innerHTML;
        } else {
          var headings = document.querySelectorAll('main article h2, main article h3, main article h4');
          if (headings.length > 0) {
            var ul = document.createElement('ul');
            ul.className = 'toc-dynamic-list';
            headings.forEach(function (h, idx) {
              if (!h.id) {
                h.id = 'heading-' + idx;
              }
              var li = document.createElement('li');
              li.className = 'toc-item toc-' + h.tagName.toLowerCase();
              var a = document.createElement('a');
              a.href = '#' + h.id;
              a.textContent = h.textContent.replace(/^[#\s]+/, '').trim();
              li.appendChild(a);
              ul.appendChild(li);
            });
            popupContent.innerHTML = '';
            popupContent.appendChild(ul);
          } else {
            popupContent.innerHTML = '<div class="toc-empty-notice"><i class="fa-solid fa-circle-info me-2"></i>本文为全篇连贯随笔，未设置二级/三级标题目录</div>';
          }
        }

        popupContent.querySelectorAll('a').forEach(function (link) {
          link.addEventListener('click', function () {
            popup.close();
          });
        });
      }

      if (typeof popup.showModal === 'function') {
        popup.showModal();
      } else {
        popup.setAttribute('open', '');
      }
    }

    // 5. Layout Toggle Button (Reading Mode)
    function toggleReadingMode() {
      var sidebarState = body.getAttribute('data-sidebar');
      var panelState = body.getAttribute('data-panel');
      if (sidebarState === 'closed' && panelState === 'closed') {
        body.setAttribute('data-sidebar', 'open');
        body.setAttribute('data-panel', desktopQuery.matches ? 'open' : 'closed');
      } else {
        body.setAttribute('data-sidebar', 'closed');
        body.setAttribute('data-panel', 'closed');
      }
      updateButtons();
    }

    if (layoutBtn) {
      layoutBtn.addEventListener('click', function (e) {
        e.preventDefault();
        toggleReadingMode();
      });
    }

    // 6. Click Listeners
    if (sidebarTrigger) {
      sidebarTrigger.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggleLeft();
      });
    }

    if (panelTrigger) {
      panelTrigger.addEventListener('click', function (e) {
        e.preventDefault();
        toggleRight();
      });
    }

    document.querySelectorAll('.reading-toc-trigger').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        toggleTocModal();
      });
    });

    if (mask) {
      mask.addEventListener('click', function () {
        body.setAttribute('data-sidebar', 'closed');
        body.setAttribute('data-panel', 'closed');
        body.removeAttribute('sidebar-display');
        body.removeAttribute('panel-display');
        mask.classList.add('d-none');
        updateButtons();
      });
    }

    if (popupClose) {
      popupClose.addEventListener('click', function () {
        if (popup) popup.close();
      });
    }

    if (popup) {
      popup.addEventListener('click', function (e) {
        if (e.target !== popup) return;
        var rect = popup.getBoundingClientRect();
        var isInDialog = (
          rect.top <= e.clientY &&
          e.clientY <= rect.top + rect.height &&
          rect.left <= e.clientX &&
          e.clientX <= rect.left + rect.width
        );
        if (!isInDialog) {
          popup.close();
        }
      });
    }

    // 7. Keyboard Shortcuts:
    // - -> Go to Home
    // [ -> Toggle left sidebar
    // ] -> Toggle right panel
    // = -> Toggle reading mode (both sidebars)
    // \ -> Toggle article TOC modal
    // Escape -> Close popup or mobile drawers
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      var activeTag = document.activeElement ? document.activeElement.tagName : '';
      if (['INPUT', 'TEXTAREA'].indexOf(activeTag) !== -1) return;
      if (document.activeElement && document.activeElement.isContentEditable) return;

      if (e.key === '-' || e.key === '－' || e.key === '—' || e.code === 'Minus') {
        var homeBtn = document.getElementById('topbar-home-btn');
        if (homeBtn) {
          e.preventDefault();
          homeBtn.click();
        }
      } else if (e.key === '[' || e.key === '【' || e.code === 'BracketLeft') {
        e.preventDefault();
        toggleLeft();
      } else if (e.key === ']' || e.key === '】' || e.code === 'BracketRight') {
        e.preventDefault();
        toggleRight();
      } else if (e.key === '=' || e.key === '＝' || e.code === 'Equal') {
        e.preventDefault();
        toggleReadingMode();
      } else if (e.key === '\\' || e.key === '、' || e.key === '|' || e.code === 'Backslash') {
        if (isPost) {
          e.preventDefault();
          toggleTocModal();
        }
      } else if (e.key === 'Escape' || e.code === 'Escape') {
        if (popup && popup.open) {
          popup.close();
        }
        if (window.innerWidth < 992) {
          body.setAttribute('data-sidebar', 'closed');
          body.setAttribute('data-panel', 'closed');
          updateButtons();
        }
      }
    });

    // 8. Sticky Title on Scroll (方案三: Medium / Ghost 模式)
    if (isPost) {
      var postHeading = document.querySelector('article header h1') || document.querySelector('article h1') || document.querySelector('main h1');
      var topbarPostTitle = document.getElementById('topbar-post-title');

      if (topbarPostTitle) {
        topbarPostTitle.addEventListener('click', function () {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      if (postHeading) {
        var ticking = false;
        function updateStickyTitle() {
          var rect = postHeading.getBoundingClientRect();
          // When the bottom of h1 passes behind the topbar, show sticky title
          var topbarHeight = topbarWrapper ? topbarWrapper.getBoundingClientRect().height : 48;
          if (rect.bottom < topbarHeight + 2) {
            body.classList.add('title-sticky');
          } else {
            body.classList.remove('title-sticky');
          }
          ticking = false;
        }

        window.addEventListener('scroll', function () {
          if (!ticking) {
            window.requestAnimationFrame(updateStickyTitle);
            ticking = true;
          }
        }, { passive: true });

        // Initial check on load (in case page is loaded already scrolled)
        updateStickyTitle();
      }
    }

    // Each appearance owns its font choices and stored preference.
    var fontToggle = document.getElementById('font-toggle');
    var appearance = window.SiteAppearance;
    var fontNames = {
      garamond: 'Garamond 古典', lora: 'Lora 现代', crimson: 'Crimson Pro 自洽',
      sans: 'Inter 现代', kai: '文楷人文', serif: 'Lora 书卷'
    };

    function updateFontButton() {
      if (!fontToggle || !appearance) return;
      var schemes = appearance.themes[appearance.getTheme()].fonts;
      var font = document.documentElement.getAttribute('data-font');
      var next = schemes[(schemes.indexOf(font) + 1) % schemes.length];
      fontToggle.title = '当前字体：' + fontNames[font] + '（点击切换为 ' + fontNames[next] + '）';
      fontToggle.setAttribute('aria-label', fontToggle.title);
      fontToggle.classList.remove('font-active-garamond', 'font-active-lora', 'font-active-crimson', 'font-active-sans', 'font-active-kai', 'font-active-serif');
      fontToggle.classList.add('font-active-' + font);
    }

    document.addEventListener('site-appearance-change', updateFontButton);
    updateFontButton();
    if (fontToggle && appearance) {
      fontToggle.addEventListener('click', function () {
        var schemes = appearance.themes[appearance.getTheme()].fonts;
        var current = document.documentElement.getAttribute('data-font');
        appearance.setFont(schemes[(schemes.indexOf(current) + 1) % schemes.length]);
      });
    }

  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReadingMode);
  } else {
    initReadingMode();
  }
})();
