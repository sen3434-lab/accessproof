/* AccessProof audit model
 * Turns axe-core results into a project model, an aggregated issue list,
 * a defensible score, and a print-ready report document.
 * No network calls, no dependencies. Works in the extension and on the site.
 */
(function (root) {
  'use strict';
  const R = root.AccessProofRules;

  const SEVERITY_ORDER = ['critical', 'serious', 'moderate', 'minor', 'unknown'];
  const WEIGHT = { critical: 10, serious: 5, moderate: 2, minor: 1, unknown: 1 };
  const SEVERITY_LABEL = {
    critical: 'Critical', serious: 'Serious', moderate: 'Moderate', minor: 'Minor', unknown: 'Review'
  };
  const STATUS = { open: 'Open', fixed: 'Fixed', ignored: 'Accepted risk' };

  function uid(prefix) {
    const s = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
    return (prefix || 'id') + '_' + s;
  }

  /* ---------- ingest ---------- */

  // Normalises one axe run (or a page object already in this shape).
  function ingestPage(raw, meta) {
    meta = meta || {};
    const violations = (raw.violations || []).map(function (v) {
      return {
        id: v.id,
        impact: v.impact || 'unknown',
        description: v.description || '',
        help: v.help || '',
        helpUrl: v.helpUrl || '',
        tags: v.tags || [],
        nodes: (v.nodes || []).map(function (n) {
          return {
            target: Array.isArray(n.target) ? n.target.join(' ') : String(n.target || ''),
            html: (n.html || '').slice(0, 600),
            summary: (n.failureSummary || '').slice(0, 600)
          };
        })
      };
    });
    const counts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    violations.forEach(function (v) { if (counts[v.impact] === undefined) counts[v.impact] = 0; counts[v.impact]++; });
    return {
      id: meta.id || uid('page'),
      url: meta.url || raw.url || '',
      title: meta.title || raw.title || meta.url || 'Untitled page',
      scannedAt: meta.scannedAt || raw.timestamp || new Date().toISOString(),
      engine: (raw.testEngine && raw.testEngine.version) ? ('axe-core ' + raw.testEngine.version) : (meta.engine || 'axe-core'),
      counts: counts,
      nodeTotal: violations.reduce(function (a, v) { return a + v.nodes.length; }, 0),
      incomplete: (raw.incomplete || []).length,
      violations: violations
    };
  }

  function pageScore(page) {
    if (!page) return 0;
    const penalty = (page.counts.critical || 0) * WEIGHT.critical +
      (page.counts.serious || 0) * WEIGHT.serious +
      (page.counts.moderate || 0) * WEIGHT.moderate +
      (page.counts.minor || 0) * WEIGHT.minor +
      (page.counts.unknown || 0) * WEIGHT.unknown;
    return Math.max(0, Math.min(100, Math.round(100 - penalty)));
  }

  function projectScore(project) {
    const pages = (project && project.pages) || [];
    if (!pages.length) return 0;
    const total = pages.reduce(function (a, p) { return a + pageScore(p); }, 0);
    return Math.round(total / pages.length);
  }

  /* ---------- aggregate ---------- */

  // One row per axe rule, across every scanned page in the project.
  function aggregate(project) {
    const pages = (project && project.pages) || [];
    const map = new Map();
    pages.forEach(function (p) {
      p.violations.forEach(function (v) {
        let row = map.get(v.id);
        if (!row) {
          row = {
            id: v.id,
            impact: v.impact,
            help: v.help,
            description: v.description,
            helpUrl: v.helpUrl,
            tags: v.tags,
            criteria: R ? R.criterionFromTags(v.tags) : [],
            level: R ? R.levelFromTags(v.tags) : 'AA',
            version: R ? R.versionFromTags(v.tags) : '2.2',
            pages: [],
            nodes: 0,
            samples: []
          };
          map.set(v.id, row);
        }
        row.pages.push({ id: p.id, title: p.title, url: p.url, nodes: v.nodes.length });
        row.nodes += v.nodes.length;
        if (SEVERITY_ORDER.indexOf(v.impact) < SEVERITY_ORDER.indexOf(row.impact)) row.impact = v.impact;
        v.nodes.slice(0, 2).forEach(function (n) {
          if (row.samples.length < 3) row.samples.push({ page: p.title, target: n.target, html: n.html, summary: n.summary });
        });
      });
    });
    const rows = Array.from(map.values());
    rows.sort(function (a, b) {
      const d = SEVERITY_ORDER.indexOf(a.impact) - SEVERITY_ORDER.indexOf(b.impact);
      if (d !== 0) return d;
      if (b.nodes !== a.nodes) return b.nodes - a.nodes;
      return String(a.id).localeCompare(String(b.id));
    });
    rows.forEach(function (row) {
      const st = (project.issues && project.issues[row.id]) || {};
      row.status = st.status || 'open';
      row.note = st.note || '';
      row.guidance = R ? R.guidance(row.id) : { why: row.description, fix: '', code: '' };
    });
    return rows;
  }

  function totals(rows) {
    const t = { critical: 0, serious: 0, moderate: 0, minor: 0, unknown: 0, open: 0, fixed: 0, accepted: 0, rules: rows.length, nodes: 0 };
    rows.forEach(function (r) {
      t[r.impact] = (t[r.impact] || 0) + 1;
      t.nodes += r.nodes;
      if (r.status === 'fixed') t.fixed++; else if (r.status === 'ignored') t.accepted++; else t.open++;
    });
    return t;
  }

  /* ---------- report ---------- */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) { return ''; }
  }

  function severityBadge(impact) {
    return '<span class="ap-badge ap-' + esc(impact) + '">' + esc(SEVERITY_LABEL[impact] || 'Review') + '</span>';
  }

  function buildReport(project, opts) {
    opts = opts || {};
    const rows = aggregate(project);
    const t = totals(rows);
    const score = projectScore(project);
    const pages = project.pages || [];
    const date = fmtDate(new Date().toISOString());
    const client = project.client || 'Client';
    const agency = (project.brand && project.brand.agency) || '';
    const contact = (project.brand && project.brand.contact) || '';
    const email = (project.brand && project.brand.email) || '';
    const site = pages.length ? (pages[0].url || '') : '';
    const standard = project.standard || 'WCAG 2.2 AA';
    const engine = pages.length ? pages[0].engine : 'axe-core';
    const top = rows.filter(function (r) { return r.status !== 'fixed'; }).slice(0, 5);
    const watermark = opts.watermark !== false;

    let h = '';
    h += '<article class="ap-doc">';

    /* cover */
    h += '<header class="ap-cover">';
    h += '<div class="ap-cover-top"><div class="ap-kicker">Accessibility audit report</div>';
    h += '<div class="ap-cover-score"><div class="ap-score-num">' + score + '</div><div class="ap-score-label">automated score<br>out of 100</div></div></div>';
    h += '<h1>' + esc(client) + '</h1>';
    if (site) h += '<p class="ap-cover-site">' + esc(site) + '</p>';
    h += '<dl class="ap-cover-meta">';
    h += '<div><dt>Standard assessed</dt><dd>' + esc(standard) + ' (WCAG 2.2 level AA criteria plus EN 301 549 web clauses)</dd></div>';
    h += '<div><dt>Pages in scope</dt><dd>' + pages.length + '</dd></div>';
    h += '<div><dt>Report date</dt><dd>' + esc(date) + '</dd></div>';
    h += '<div><dt>Testing engine</dt><dd>' + esc(engine) + ' — automated rules only</dd></div>';
    if (agency) h += '<div><dt>Prepared by</dt><dd>' + esc(agency) + '</dd></div>';
    h += '</dl></header>';

    /* summary */
    h += '<section class="ap-section"><h2>1. Summary</h2>';
    h += '<p class="ap-lead">' + (t.open === 0
      ? 'Automated testing found no remaining failures on the pages in scope. This is not a conformance certificate: manual checks (keyboard-only use, screen reader output, meaningful alt text, caption accuracy) still decide whether the site is accessible.'
      : 'Automated testing found <strong>' + t.open + '</strong> open issue' + (t.open === 1 ? '' : 's') + ' across <strong>' + pages.length + '</strong> page' + (pages.length === 1 ? '' : 's') + ', affecting <strong>' + t.nodes + '</strong> element' + (t.nodes === 1 ? '' : 's') + '. Fixing the critical and serious items first removes the failures that block the largest number of people.') + '</p>';
    h += '<table class="ap-table ap-counts"><thead><tr><th>Severity</th><th>Rules failing</th><th>What it means</th></tr></thead><tbody>';
    h += '<tr><td>' + severityBadge('critical') + '</td><td>' + (t.critical || 0) + '</td><td>Blocks a group of users from completing a task.</td></tr>';
    h += '<tr><td>' + severityBadge('serious') + '</td><td>' + (t.serious || 0) + '</td><td>Makes a task much harder or impossible without workarounds.</td></tr>';
    h += '<tr><td>' + severityBadge('moderate') + '</td><td>' + (t.moderate || 0) + '</td><td>Adds friction; assistive technology may misannounce content.</td></tr>';
    h += '<tr><td>' + severityBadge('minor') + '</td><td>' + (t.minor || 0) + '</td><td>Annoyance or inconsistency; still worth fixing.</td></tr>';
    h += '</tbody></table>';

    if (top.length) {
      h += '<h3>Fix these first</h3><ol class="ap-top">';
      top.forEach(function (r) {
        h += '<li><strong>' + esc(r.help || r.id) + '</strong> ' + severityBadge(r.impact) +
          ' <span class="ap-muted">' + r.nodes + ' element' + (r.nodes === 1 ? '' : 's') + ' on ' + r.pages.length + ' page' + (r.pages.length === 1 ? '' : 's') + '</span></li>';
      });
      h += '</ol>';
    }
    h += '</section>';

    /* scope + method */
    h += '<section class="ap-section"><h2>2. Scope and method</h2>';
    h += '<p>Every page listed below was loaded in a real browser and checked with ' + esc(engine) + '. Rules were run against WCAG 2.2 level A and AA success criteria, with results mapped to the criteria shown in section 3. No content behind a login, no form submission, and no interaction beyond the initial page load was tested unless stated.</p>';
    h += '<table class="ap-table"><thead><tr><th>Page</th><th>URL</th><th>Scanned</th><th>Automated score</th><th>Open elements</th></tr></thead><tbody>';
    pages.forEach(function (p) {
      h += '<tr><td>' + esc(p.title) + '</td><td class="ap-url">' + esc(p.url) + '</td><td>' + esc(fmtDate(p.scannedAt)) + '</td><td>' + pageScore(p) + '/100</td><td>' + (p.nodeTotal || 0) + '</td></tr>';
    });
    h += '</tbody></table>';
    h += '<p class="ap-note"><strong>What automated testing cannot tell you.</strong> Industry experience puts automated coverage at roughly 30–40% of accessibility barriers. Colour contrast, missing names, and broken structure are caught reliably; reading order, whether alt text is <em>useful</em>, caption accuracy, and whether a screen reader makes sense of a flow are not. Treat this report as a prioritised work list, not a certificate.</p>';
    h += '</section>';

    /* findings */
    h += '<section class="ap-section"><h2>3. Findings</h2>';
    if (!rows.length) {
      h += '<p>No automated failures were recorded for the pages in scope.</p>';
    } else {
      rows.forEach(function (r, i) {
        const crit = r.criteria.length ? r.criteria.join(', ') : '—';
        h += '<div class="ap-finding">';
        h += '<div class="ap-finding-head"><span class="ap-finding-num">' + (i + 1) + '</span><h3>' + esc(r.help || r.id) + '</h3>' + severityBadge(r.impact) + '</div>';
        h += '<div class="ap-finding-meta"><span>WCAG ' + esc(crit) + ' (' + esc(r.level) + ')</span><span>' + r.nodes + ' element' + (r.nodes === 1 ? '' : 's') + '</span><span>' + r.pages.length + ' page' + (r.pages.length === 1 ? '' : 's') + '</span><span class="ap-status ap-status-' + esc(r.status) + '">' + esc(STATUS[r.status] || 'Open') + '</span></div>';
        h += '<p class="ap-why">' + esc(r.guidance.why) + '</p>';
        if (r.guidance.fix) h += '<p class="ap-fix"><strong>How to fix.</strong> ' + esc(r.guidance.fix) + '</p>';
        if (r.guidance.code) h += '<pre class="ap-code"><code>' + esc(r.guidance.code) + '</code></pre>';
        if (r.samples.length) {
          h += '<div class="ap-samples"><div class="ap-samples-title">Examples found</div>';
          r.samples.forEach(function (s) {
            h += '<div class="ap-sample"><div class="ap-sample-loc">' + esc(s.page) + ' — <code>' + esc(s.target) + '</code></div><pre class="ap-code"><code>' + esc(s.html) + '</code></pre></div>';
          });
          h += '</div>';
        }
        if (r.note) h += '<p class="ap-note">Note: ' + esc(r.note) + '</p>';
        h += '</div>';
      });
    }
    h += '</section>';

    /* next steps */
    h += '<section class="ap-section"><h2>4. Recommended next steps</h2><ol class="ap-steps">';
    h += '<li>Fix every <strong>critical</strong> and <strong>serious</strong> finding, then re-scan the same pages and record the result.</li>';
    h += '<li>Complete the manual checks: navigate each key task with the keyboard only, zoom to 200%, and listen to the main flow with a screen reader (NVDA, VoiceOver, or TalkBack).</li>';
    h += '<li>Publish an accessibility statement that names the standard targeted, known limitations, and a contact route for feedback.</li>';
    h += '<li>Keep the scans. A dated record of what was fixed and when is what shows progress; a single clean scan proves very little.</li>';
    h += '</ol>';
    h += '<p class="ap-note">This report records automated test results only. It is not legal advice and does not certify conformance with the European Accessibility Act, EN 301 549, the ADA, or any other law.</p>';
    h += '</section>';

    /* footer */
    h += '<footer class="ap-footer"><div>' + esc(agency || 'Accessibility audit') + (contact ? ' · ' + esc(contact) : '') + (email ? ' · ' + esc(email) : '') + '</div><div>' + esc(date) + ' · ' + esc(engine) + '</div></footer>';
    if (watermark) h += '<div class="ap-watermark">Prepared with AccessProof — free version</div>';
    h += '</article>';
    return h;
  }

  /* ---------- project helpers ---------- */

  function newProject(name) {
    return {
      id: uid('prj'),
      name: name || 'Untitled audit',
      client: name || '',
      standard: 'WCAG 2.2 AA',
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      brand: { agency: '', contact: '', email: '', website: '', logo: '' },
      pages: [],
      issues: {}
    };
  }

  function addPage(project, page) {
    const existing = project.pages.findIndex(function (p) { return p.url === page.url; });
    if (existing >= 0) {
      page.id = project.pages[existing].id;
      project.pages[existing] = page;
    } else {
      project.pages.push(page);
    }
    project.updatedAt = new Date().toISOString();
    return project;
  }

  function csvOf(project) {
    const rows = aggregate(project);
    const head = ['Severity', 'Rule', 'WCAG', 'Level', 'Elements', 'Pages', 'Status', 'Help'];
    const lines = [head.join(',')];
    rows.forEach(function (r) {
      lines.push([r.impact, r.id, r.criteria.join(' '), r.level, r.nodes, r.pages.length, r.status, '"' + String(r.help || '').replace(/"/g, '""') + '"'].join(','));
    });
    return lines.join('\n');
  }

  const API = {
    ingestPage: ingestPage, pageScore: pageScore, projectScore: projectScore,
    aggregate: aggregate, totals: totals, buildReport: buildReport,
    newProject: newProject, addPage: addPage, csvOf: csvOf, uid: uid,
    SEVERITY_ORDER: SEVERITY_ORDER, SEVERITY_LABEL: SEVERITY_LABEL
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.AccessProof = API;
})(typeof self !== 'undefined' ? self : this);
