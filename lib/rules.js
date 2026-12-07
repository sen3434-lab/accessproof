/* AccessProof rules library
 * Maps axe-core rule ids to plain-English explanations and fix guidance.
 * WCAG criterion numbers are derived from the axe result tags (wcagXYZ -> X.Y.Z),
 * so this file carries editorial content only — never a hand-typed criterion.
 */
(function (root) {
  'use strict';

  const FIX = {
    'area-alt': {
      why: 'An image map <area> has no text alternative, so the link is unnamed for screen reader and keyboard users.',
      fix: 'Give every <area> an alt attribute that names its destination ("Reception desk", "Floor plan — east wing"). If the map is decorative, remove it.',
      code: '<area shape="rect" coords="0,0,80,40" href="/desk" alt="Reception desk">'
    },
    'aria-allowed-attr': {
      why: 'An ARIA attribute is not permitted on this role, so assistive technology may ignore or misread the control.',
      fix: 'Remove the unsupported attribute or move it to an element whose role supports it. Check the role first, then the attributes that role allows.',
      code: '<button aria-pressed="false">Mute</button>'
    },
    'aria-hidden-body': {
      why: 'Aria-hidden on <body> hides the entire page from screen readers while it stays visible to everyone else.',
      fix: 'Remove aria-hidden from <body>. Hide individual decorative elements instead, never the document body.',
      code: '<body>…</body>'
    },
    'aria-required-attr': {
      why: 'A role is missing a required ARIA attribute, so the state of the widget is not announced.',
      fix: 'Add the required attributes for the role — for example aria-checked on role="checkbox", aria-valuenow on a slider, aria-expanded on a disclosure button.',
      code: '<div role="checkbox" aria-checked="false" tabindex="0">Email me</div>'
    },
    'aria-roles': {
      why: 'An invalid or abstract ARIA role is used, so the element keeps no meaningful semantics.',
      fix: 'Use a valid, concrete role, or better, use the native HTML element that already carries it (button, nav, ul).',
      code: '<nav aria-label="Main">…</nav>'
    },
    'aria-valid-attr-value': {
      why: 'An ARIA attribute has a value outside its allowed set, so the state may be ignored.',
      fix: 'Correct the value — aria-expanded takes true/false, aria-hidden takes true/false, aria-controls takes an id that exists.',
      code: '<button aria-expanded="false" aria-controls="menu-1">Menu</button>'
    },
    'aria-valid-attr': {
      why: 'An attribute starting with aria- is not a real ARIA attribute and is ignored.',
      fix: 'Fix the spelling — aria-labl becomes aria-label, aria-required true becomes aria-required="true".',
      code: '<input aria-label="Search">'
    },
    'button-name': {
      why: 'A button has no accessible name, so it is announced only as "button".',
      fix: 'Put text inside the button, or add aria-label. An icon-only button still needs a name.',
      code: '<button aria-label="Close dialog"><svg aria-hidden="true">…</svg></button>'
    },
    'bypass': {
      why: 'There is no way to skip the navigation and jump to the main content, which costs keyboard users dozens of keystrokes on every page.',
      fix: 'Add a visible-on-focus "Skip to main content" link as the first focusable element, and mark the destination with id="main".',
      code: '<a class="skip-link" href="#main">Skip to main content</a>'
    },
    'color-contrast': {
      why: 'Text does not reach the minimum contrast against its background, so low-vision users cannot read it.',
      fix: 'Raise the contrast to at least 4.5:1 for normal text (3:1 for text 24px+, or 18.66px+ bold). Darken the text or lighten the background; avoid text over photos unless a solid layer sits behind it.',
      code: 'color: #595959; /* on #ffffff = 7:1 */'
    },
    'document-title': {
      why: 'The page has no <title>, so the browser tab and screen reader announce nothing useful.',
      fix: 'Add a unique, descriptive title that starts with the page-specific words: "Checkout — step 2 of 3 | Acme".',
      code: '<title>Contact us | Acme</title>'
    },
    'duplicate-id-aria': {
      why: 'Duplicate ids break ARIA references — labels and descriptions point at the wrong element.',
      fix: 'Make every id unique, and update aria-labelledby / aria-describedby / aria-controls to the surviving id.',
      code: '<input id="email-1"> … <input id="email-2">'
    },
    'form-field-multiple-labels': {
      why: 'A field has more than one label, so assistive technology may announce conflicting names.',
      fix: 'Keep one <label for> per control. Use aria-describedby for hints and errors instead of a second label.',
      code: '<label for="zip">ZIP</label><input id="zip" aria-describedby="zip-hint">'
    },
    'frame-title': {
      why: 'An iframe has no title, so screen reader users cannot tell what embedded content it holds.',
      fix: 'Give every iframe a title that describes its content ("Booking calendar", "Map of the store").',
      code: '<iframe src="/calendar" title="Booking calendar"></iframe>'
    },
    'html-has-lang': {
      why: 'The page does not declare its language, so screen readers may use the wrong voice and pronunciation.',
      fix: 'Add lang to <html> with the correct BCP 47 code, and set lang on any passage in another language.',
      code: '<html lang="en-GB">'
    },
    'html-lang-valid': {
      why: 'The declared language code is not valid, so it may be ignored.',
      fix: 'Use a real language tag: en, en-US, ko, de, fr-CA. Not "english" or "EN_us".',
      code: '<html lang="en">'
    },
    'image-alt': {
      why: 'An image has no text alternative. Screen reader users hear the file name or nothing.',
      fix: 'Decide the image job: informative images get alt text that conveys the meaning (not the file name); decorative images get alt="" so they are skipped.',
      code: '<img src="chart.png" alt="Revenue rose 12% in Q3"><img src="divider.svg" alt="">'
    },
    'input-button-name': {
      why: 'An input button has no name, so its action is not announced.',
      fix: 'Add a value attribute with the action ("Search", "Subscribe"), or switch to <button> with text.',
      code: '<input type="submit" value="Search">'
    },
    'input-image-alt': {
      why: 'An image submit button has no alt text, so the control is unnamed.',
      fix: 'Give the input type="image" an alt that names the action.',
      code: '<input type="image" src="search.svg" alt="Search">'
    },
    'label': {
      why: 'A form field has no programmatic label, so users of voice control and screen readers cannot tell what to type.',
      fix: 'Link a <label for> to the field id. If a visible label is impossible, use aria-label. Placeholders are not labels.',
      code: '<label for="phone">Phone</label><input id="phone" type="tel">'
    },
    'link-name': {
      why: 'A link has no discernible text — "Read more" with no context, or an icon with no name.',
      fix: 'Write link text that makes sense out of context ("Read the 2026 fee schedule"), or add aria-label. Never use "click here".',
      code: '<a href="/fees">Read the 2026 fee schedule</a>'
    },
    'list': {
      why: 'List markup is malformed, so the item count and structure are not announced.',
      fix: 'Use <ul>/<ol> with <li> children only. Remove stray elements between list tags, or set role="list" where CSS has stripped it (Safari with list-style: none).',
      code: '<ul role="list"><li>One</li><li>Two</li></ul>'
    },
    'listitem': {
      why: 'An element with role="listitem" sits outside a list, so its grouping is lost.',
      fix: 'Wrap items in a <ul>/<ol> or an element with role="list".',
      code: '<ul><li>Item</li></ul>'
    },
    'meta-viewport': {
      why: 'The viewport tag blocks zoom, which stops low-vision users enlarging the page.',
      fix: 'Remove maximum-scale and user-scalable=no from the viewport meta tag.',
      code: '<meta name="viewport" content="width=device-width, initial-scale=1">'
    },
    'nested-interactive': {
      why: 'Interactive controls are nested inside one another, so focus and activation become unpredictable.',
      fix: 'Un-nest them: a button inside a link, or a link inside a button, becomes two separate controls side by side.',
      code: '<a href="/item">Item</a> <button>Add to cart</button>'
    },
    'object-alt': {
      why: 'An embedded object has no alternative content.',
      fix: 'Add text inside <object> that describes or replaces it, or replace the object with an accessible component.',
      code: '<object data="map.svg" type="image/svg+xml">Store map: entrance on High Street</object>'
    },
    'region': {
      why: 'Content sits outside any landmark, so screen reader users cannot jump between page areas.',
      fix: 'Wrap all content in <header>, <nav>, <main>, <aside> and <footer> landmarks.',
      code: '<main id="main">…</main>'
    },
    'select-name': {
      why: 'A select has no accessible name.',
      fix: 'Add a <label for> or aria-label that says what is being chosen ("Delivery country").',
      code: '<label for="country">Delivery country</label><select id="country">…</select>'
    },
    'tabindex': {
      why: 'A positive tabindex reorders focus away from the visual order, which disorients keyboard users.',
      fix: 'Use tabindex="0" to add an element to the natural order, or fix the DOM order instead of tabindex="1" and above.',
      code: '<div role="button" tabindex="0">Open</div>'
    },
    'target-size': {
      why: 'A click target is smaller than 24×24 CSS pixels (WCAG 2.2 AA), so it is hard to hit with a thumb or tremor.',
      fix: 'Grow the hit area with padding or min-width/min-height. Spacing counts: targets with a 24px circle of clear space pass.',
      code: '.icon-btn { min-width: 44px; min-height: 44px; }'
    },
    'td-headers-attr': {
      why: 'Table header cells are not associated correctly, so cell context is lost.',
      fix: 'Use scope="col"/"row" on <th>, and make sure every headers attribute id exists exactly once.',
      code: '<th scope="col">Price</th>'
    },
    'th-has-data-cells': {
      why: 'A header cell has no data cells, so the table structure is broken for assistive technology.',
      fix: 'Fix the table markup so each <th> has cells it describes, or mark layout tables role="presentation".',
      code: '<table><tr><th scope="col">Item</th></tr><tr><td>Deck</td></tr></table>'
    },
    'heading-order': {
      why: 'Heading levels skip (h2 then h4), so the document outline is confusing to navigate.',
      fix: 'Keep one h1 per page and step down one level at a time. Style with CSS instead of choosing a heading level for its size.',
      code: '<h2>Section</h2><h3>Subsection</h3>'
    },
    'landmark-one-main': {
      why: 'The page has no single main landmark, so "skip to content" navigation fails.',
      fix: 'Wrap the primary content in one <main> element per page.',
      code: '<main id="main">…</main>'
    },
    'landmark-unique': {
      why: 'Two landmarks of the same type share no distinguishing name.',
      fix: 'Label each one: aria-label="Primary" and aria-label="Footer" on two <nav> elements.',
      code: '<nav aria-label="Primary">…</nav><nav aria-label="Footer">…</nav>'
    },
    'page-has-heading-one': {
      why: 'The page has no h1, so its purpose is not announced as the top-level heading.',
      fix: 'Add one h1 that matches the page purpose. Do not use it for the logo unless the logo is the page title.',
      code: '<h1>Checkout</h1>'
    },
    'aria-dialog-name': {
      why: 'A dialog has no accessible name, so its purpose is not announced when it opens.',
      fix: 'Add aria-labelledby pointing at the dialog title, or aria-label.',
      code: '<div role="dialog" aria-labelledby="dlg-title">…</div>'
    },
    'aria-command-name': {
      why: 'A custom command control has no accessible name.',
      fix: 'Name it with aria-label or visible text.',
      code: '<div role="button" aria-label="Close" tabindex="0">×</div>'
    },
    'aria-input-field-name': {
      why: 'A custom input control has no accessible name.',
      fix: 'Add aria-label, or aria-labelledby pointing at visible text.',
      code: '<div role="combobox" aria-label="Country" tabindex="0"></div>'
    },
    'aria-toggle-field-name': {
      why: 'A custom checkbox/switch has no accessible name.',
      fix: 'Add aria-label or aria-labelledby, and keep aria-checked in sync.',
      code: '<div role="switch" aria-checked="true" aria-label="Email updates" tabindex="0"></div>'
    },
    'empty-heading': {
      why: 'A heading element is empty, so it adds a blank stop in the heading list.',
      fix: 'Put text in it, or remove it and style the adjacent element instead.',
      code: '<h2>Delivery options</h2>'
    },
    'link-in-text-block': {
      why: 'A link inside text is distinguished by colour alone, which colour-blind users cannot see.',
      fix: 'Add an underline or another non-colour cue to in-text links.',
      code: 'a { text-decoration: underline; }'
    },
    'scrollable-region-focusable': {
      why: 'A scrollable area cannot receive keyboard focus, so keyboard users cannot scroll it.',
      fix: 'Add tabindex="0" to the scroll container and a visible focus style, or remove the inner scroll.',
      code: '<div class="table-scroll" tabindex="0">…</div>'
    },
    'video-caption': {
      why: 'A video has no captions, so deaf and hard-of-hearing users lose the audio content.',
      fix: 'Add a <track kind="captions"> with an accurate VTT file. Auto-captions must be corrected before publishing.',
      code: '<track kind="captions" src="talk.en.vtt" srclang="en" label="English">'
    },
    'audio-caption': {
      why: 'Audio-only content has no transcript.',
      fix: 'Provide a transcript next to the player, linked before it.',
      code: '<a href="/ep12-transcript">Read the transcript</a>'
    },
    'no-autoplay-audio': {
      why: 'Audio plays automatically for more than three seconds without a control.',
      fix: 'Do not autoplay, or provide pause/stop and volume in the page.',
      code: '<audio controls src="intro.mp3"></audio>'
    },
    'definition-list': {
      why: 'Definition list markup is malformed, so term/definition pairing is lost.',
      fix: 'Use <dl> containing <dt> and <dd> only, in that order.',
      code: '<dl><dt>Deposit</dt><dd>One month</dd></dl>'
    },
    'dlitem': {
      why: 'A <dt>/<dd> sits outside a <dl>.',
      fix: 'Wrap the pair in <dl>.',
      code: '<dl><dt>Term</dt><dd>Definition</dd></dl>'
    }
  };

  // Fallback guidance for rules without an entry above.
  const GENERIC = {
    why: 'Automated testing found this pattern on the page. It is a known accessibility failure for assistive technology users.',
    fix: 'Open the rule documentation for the exact fix, then re-scan the page to confirm the finding is gone.',
    code: ''
  };

  function criterionFromTags(tags) {
    const out = [];
    (tags || []).forEach(function (t) {
      const m = /^wcag(\d)(\d)(\d+)$/.exec(t); // wcag1410 -> 1.4.10
      if (m) out.push(m[1] + '.' + m[2] + '.' + m[3]);
    });
    return out.sort();
  }

  function levelFromTags(tags) {
    const t = tags || [];
    if (t.indexOf('wcag2aaa') !== -1) return 'AAA';
    if (t.indexOf('wcag2aa') !== -1) return 'AA';
    if (t.indexOf('wcag2a') !== -1) return 'A';
    return 'Best practice';
  }

  function versionFromTags(tags) {
    const t = tags || [];
    if (t.indexOf('wcag22aa') !== -1) return '2.2';
    if (t.indexOf('wcag21aa') !== -1 || t.indexOf('wcag21a') !== -1) return '2.1';
    return '2.0';
  }

  function guidance(ruleId) {
    return FIX[ruleId] || GENERIC;
  }

  const API = { guidance: guidance, criterionFromTags: criterionFromTags, levelFromTags: levelFromTags, versionFromTags: versionFromTags, FIX: FIX };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.AccessProofRules = API;
})(typeof self !== 'undefined' ? self : this);
