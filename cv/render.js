/* CV — rendu à partir des mêmes fichiers Markdown que le site.
 *
 * Règles de contenu :
 *   - une expérience n'entre dans le CV que si son frontmatter porte `cv: true` ;
 *   - seuls ses `cv_points` sont repris (la prose reste sur le site) ;
 *   - les projets personnels sont réduits à leurs noms, `cv: false` en écarte un ;
 *   - l'ordre est celui de content/manifest.json, comme sur le site.
 *
 * Le script ajuste ensuite l'échelle typographique jusqu'à ce que le CV tienne
 * sur une page, puis expose son verdict sur <html> :
 *   data-cv-ready="1"  data-cv-fit="ok|overflow"  data-cv-scale="0.94"
 * C'est ce que le générateur PDF (tools/make-cv.mjs) attend avant d'imprimer.
 */
(function () {
  'use strict';

  var L = {
    fr: {
      xp: 'Expérience Professionnelle',
      projects: 'Projets Personnels',
      skills: 'Compétences Techniques',
      edu: 'Formation et Certifications',
      docTitle: 'CV',
      fitOk: 'Tient sur une page',
      fitOverflow: 'DÉBORDE SUR UNE 2e PAGE — retirez une expérience ou raccourcissez des points',
      scale: 'échelle',
      error: 'Erreur de chargement du contenu :'
    },
    en: {
      xp: 'Professional Experience',
      projects: 'Personal Projects',
      skills: 'Technical Skills',
      edu: 'Education and Certifications',
      docTitle: 'Resume',
      fitOk: 'Fits on one page',
      fitOverflow: 'OVERFLOWS ONTO A 2nd PAGE — remove an experience or shorten some points',
      scale: 'scale',
      error: 'Content load error:'
    }
  };

  var MIN_SCALE = 0.85;   /* en dessous, le CV devient pénible à lire */
  var SCALE_STEP = 0.02;

  var $ = function (id) { return document.getElementById(id); };
  var esc = window.PortfolioShared.escapeHtml;

  /* Une URL affichée comme on l'écrit sur un CV : sans protocole ni slash final. */
  function pretty(url) {
    return String(url).replace(/^https?:\/\//, '').replace(/\/+$/, '');
  }

  function join(parts) {
    return parts.filter(Boolean).join('<span class="sep">·</span>');
  }

  /* Icônes inline des liens de contact — dessinées sur currentColor pour
     suivre la couleur d'accent, vectorielles donc nettes à l'impression. */
  var ICONS = {
    linkedin: '<svg class="ci" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/></svg>',
    mail: '<svg class="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="1.5"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>',
    globe: '<svg class="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.6 9.2h16.8M3.6 14.8h16.8"/></svg>',
    phone: '<svg class="ci" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>'
  };

  function render(data, lang) {
    var T = L[lang] || L.fr;
    var p = (data.profile && data.profile.meta) || {};

    document.title = T.docTitle + (p.name ? ' — ' + p.name : '');
    $('cv-job').textContent = p.title || '';
    $('cv-name').textContent = p.name || '';
    /* Ligne de contact : LinkedIn | email | portfolio (| téléphone) — icône
       et soulignement pour que chaque élément se lise comme un lien. */
    $('cv-contact').innerHTML = join([
      p.linkedin ? '<a href="' + esc(p.linkedin) + '">' + ICONS.linkedin + esc(p.name || pretty(p.linkedin)) + '</a>' : '',
      p.email ? '<a href="mailto:' + esc(p.email) + '">' + ICONS.mail + esc(p.email) + '</a>' : '',
      p.portfolio ? '<a href="' + esc(p.portfolio) + '">' + ICONS.globe + 'Portfolio</a>' : '',
      p.phone ? '<a href="tel:' + esc(String(p.phone).replace(/\s+/g, '')) + '">' + ICONS.phone + esc(p.phone) + '</a>' : ''
    ]);

    /* --- Expériences retenues (`cv: true`), réduites à leurs points ---
       Un point préfixé « ! » est un point fort : rendu en bleu, comme
       les \cvitem{\color{myBlue}…} des .tex. */
    var kept = (data.experiences || []).filter(function (xp) { return (xp.meta || {}).cv === true; });
    $('cv-xp-title').textContent = T.xp;
    $('cv-xp').innerHTML = kept.map(function (xp) {
      var m = xp.meta || {};
      var points = m.cv_points || [];
      var out = '<article class="xp">';
      out += '<div class="xp-head"><p class="xp-role">' + esc(m.title || '') + '</p>' +
        (m.period ? '<span class="xp-when">' + esc(m.period) + '</span>' : '') + '</div>';
      if (m.org || m.location) {
        out += '<div class="xp-sub"><span class="xp-org">' + esc(m.org || '') + '</span>' +
          (m.location ? '<span class="xp-where">' + esc(m.location) + '</span>' : '') + '</div>';
      }
      /* Description courte débrayable (`cv_show_description: false`) et
         points débrayables un par un : une puce préfixée « // » reste dans
         le fichier mais n'entre pas dans le CV. */
      var showDesc = m.short_description && m.cv_show_description !== false;
      var shownPoints = points.filter(function (pt) { return !/^\/\/\s*/.test(pt); });
      if (showDesc) {
        out += '<p class="xp-desc">' + esc(m.short_description) + '</p>';
      }
      if (shownPoints.length) {
        out += '<ul>' + shownPoints.map(function (pt) {
          var strong = /^!\s+/.test(pt);
          return '<li' + (strong ? ' class="accent"' : '') + '>' +
            esc(pt.replace(/^!\s+/, '')) + '</li>';
        }).join('') + '</ul>';
      } else if (!showDesc && m.summary) {
        /* ni points ni description (« Autres expériences ») → le résumé seul */
        out += '<p class="xp-summary">' + esc(m.summary) + '</p>';
      }
      return out + '</article>';
    }).join('');
    $('block-xp').hidden = !kept.length;

    /* --- Projets personnels : une ligne descriptive par projet, comme les .tex --- */
    var projects = (data.projects || []).filter(function (pr) { return (pr.meta || {}).cv !== false; });
    $('cv-proj-title').textContent = T.projects;
    $('cv-proj').innerHTML = projects.map(function (pr) {
      var m = pr.meta || {};
      return '<li>' + esc(m.summary || m.title || '') + '</li>';
    }).join('');
    $('block-proj').hidden = !projects.length;

    /* --- Compétences : par catégories (« Catégorie | a, b, c »).
       `cv_skill_groups` est dédié au CV — le site a son propre `site_skill_groups` ;
       repli sur l'ancienne clé `skill_groups` si un contenu ne l'a pas renommée. --- */
    $('cv-skills-title').textContent = T.skills;
    var groups = p.cv_skill_groups || p.skill_groups || [];
    $('cv-skills').innerHTML = groups.map(function (g) {
      var sep = g.indexOf('|');
      var cat = sep !== -1 ? g.slice(0, sep).trim() : '';
      var items = sep !== -1 ? g.slice(sep + 1).trim() : g.trim();
      return '<p class="skill-line">' + (cat ? '<strong>' + esc(cat) + '</strong> : ' : '') +
        esc(items) + '</p>';
    }).join('');
    $('block-skills').hidden = !groups.length;

    /* --- Formation / certifications : « année | libellé » dans education.md --- */
    var edu = (data.education && data.education.meta && data.education.meta.entries) || [];
    $('cv-edu-title').textContent = T.edu;
    $('cv-edu').innerHTML = edu.map(function (e) {
      var sep = e.indexOf('|');
      var year = sep !== -1 ? e.slice(0, sep).trim() : '';
      var label = sep !== -1 ? e.slice(sep + 1).trim() : e.trim();
      return '<p class="edu-row"><span class="edu-year">' + esc(year) + '</span>' + esc(label) + '</p>';
    }).join('');
    $('block-edu').hidden = !edu.length;
  }

  /* --- Ajustement à une page ------------------------------------------- */

  /* Hauteur disponible en pixels, mesurée depuis la vraie unité mm du navigateur. */
  function pageHeightPx() {
    var probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--page-h)';
    document.body.appendChild(probe);
    var h = probe.getBoundingClientRect().height;
    probe.remove();
    return h;
  }

  function fitToPage() {
    var sheet = $('sheet');
    var available = pageHeightPx();
    var scale = 1;
    sheet.style.setProperty('--cv-scale', scale);
    /* La feuille a un min-height d'une page : on mesure le contenu, pas le cadre. */
    var content = function () {
      var last = sheet.lastElementChild;
      return last ? last.getBoundingClientRect().bottom - sheet.getBoundingClientRect().top : 0;
    };
    while (content() > available && scale > MIN_SCALE + 0.001) {
      scale = Math.round((scale - SCALE_STEP) * 100) / 100;
      sheet.style.setProperty('--cv-scale', scale);
    }
    return { scale: scale, fits: content() <= available };
  }

  function announce(state, lang) {
    var T = L[lang] || L.fr;
    var bar = $('screen-bar');
    var msg = state.fits ? T.fitOk : T.fitOverflow;
    $('fit-msg').textContent = msg + ' — ' + T.scale + ' ' + Math.round(state.scale * 100) + ' %';
    bar.classList.toggle('overflow', !state.fits);
    var root = document.documentElement;
    root.setAttribute('data-cv-fit', state.fits ? 'ok' : 'overflow');
    root.setAttribute('data-cv-scale', String(state.scale));
    root.setAttribute('data-cv-ready', '1');
    $('sheet').setAttribute('aria-busy', 'false');
  }

  var lang = window.PortfolioShared.getLang();
  document.documentElement.lang = lang;

  window.PortfolioShared.loadPortfolio('../', lang).then(function (data) {
    render(data, lang);
    /* Les polices changent la hauteur du texte : mesurer avant leur chargement
       donnerait une échelle fausse. */
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return ready.then(function () {
      announce(fitToPage(), lang);
    });
  }).catch(function (e) {
    document.body.innerHTML = '<p style="font-family:monospace;padding:2rem">' +
      (L[lang] || L.fr).error + ' ' + esc(e.message) + '</p>';
    document.documentElement.setAttribute('data-cv-ready', 'error');
  });
})();
