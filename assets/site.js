// Wiki FruitBorne : menu telephone, onglets de la boite d'infos, recherche instantanee (index charge en .js : marche aussi en local).
(function () {
  var bouton = document.querySelector('.bouton-menu');
  var nav = document.querySelector('.nav');
  var fr = document.documentElement.lang === 'fr';
  if (bouton && nav) {
    function menu(ouvert) {
      nav.classList.toggle('ouverte', ouvert);
      bouton.setAttribute('aria-expanded', String(ouvert));
    }
    menu(false);
    bouton.addEventListener('click', function () { menu(!nav.classList.contains('ouverte')); });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('ouverte') && !nav.contains(e.target) && e.target !== bouton) menu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('ouverte')) { menu(false); bouton.focus(); }
    });
  }

  var copier = document.querySelector('.code-ile');
  var aideNiveau = document.querySelector('.conseil-niveau');
  if (aideNiveau) {
    var saisie = aideNiveau.querySelector('input');
    var reponse = aideNiveau.querySelector('output');
    var missions = aideNiveau.nextElementSibling.querySelectorAll('tbody tr');
    aideNiveau.hidden = false;
    saisie.addEventListener('input', function () {
      var mission;
      missions.forEach(function (ligne) {
        ligne.classList.remove('recommandee');
        if (parseInt(ligne.cells[0].textContent, 10) <= saisie.valueAsNumber) mission = ligne;
      });
      reponse.replaceChildren();
      if (!saisie.value) return;
      if (!mission || !saisie.validity.valid) {
        reponse.textContent = (fr ? 'Choisis un niveau entre 1 et ' : 'Choose a level between 1 and ') + saisie.max;
        return;
      }
      mission.classList.add('recommandee');
      reponse.append(mission.cells[2].querySelector('a').cloneNode(true), ' · ', mission.cells[1].firstChild.cloneNode(true));
    });
  }
  if (copier) {
    var etiquette = copier.querySelector('span');
    var initial = etiquette.textContent;
    var retour;
    etiquette.setAttribute('aria-live', 'polite');
    copier.addEventListener('click', async function () {
      var code = copier.querySelector('strong');
      try {
        await navigator.clipboard.writeText(code.textContent);
        etiquette.textContent = copier.dataset.copie;
      } catch (_) {
        var selection = window.getSelection();
        selection.selectAllChildren(code);
        etiquette.textContent = fr ? 'Code sélectionné' : 'Code selected';
      }
      clearTimeout(retour);
      retour = setTimeout(function () { etiquette.textContent = initial; }, 2500);
    });
  }

  var horloge = document.querySelector('.horloge');
  if (horloge) {
    function heurePolaire() {
      var d = horloge.dataset;
      var maintenant = Math.floor(Date.now() / 1000);
      var s = maintenant % 3600;
      horloge.hidden = false;
      if (maintenant >= Number(d.fin)) {
        horloge.textContent = fr ? 'L’événement est terminé.' : 'The event has ended.';
        return;
      }
      var libelle, reste;
      if (maintenant < Number(d.debut)) {
        horloge.textContent = fr ? 'L’événement n’a pas encore commencé.' : 'The event has not started yet.';
      } else {
        if (s < Number(d.duree)) {
          libelle = fr ? 'Heure polaire en cours · fin dans ' : 'Polar Hour is live · ends in ';
          reste = d.duree - s;
        } else if (s < Number(d.petite)) {
          libelle = fr ? 'Prochaine averse dans ' : 'Next candy shower in ';
          reste = d.petite - s;
        } else if (s < Number(d.finPetite)) {
          libelle = fr ? 'Averse en cours · fin dans ' : 'Candy shower is live · ends in ';
          reste = d.finPetite - s;
        } else {
          reste = 3600 - s;
          libelle = maintenant + reste >= Number(d.fin)
            ? (fr ? 'Fin de l’événement dans ' : 'Event ends in ')
            : (fr ? 'Prochaine Heure polaire dans ' : 'Next Polar Hour in ');
        }
        horloge.textContent = libelle + Math.floor(reste / 60) + ' min ' + String(reste % 60).padStart(2, '0') + ' s';
      }
      setTimeout(heurePolaire, 1000);
    }
    heurePolaire();
  }

  // Ne pas faire concurrence aux liens des vignettes ni aux onglets des icônes.
  document.querySelectorAll('.techniques-fruit table').forEach(function (table) {
    var enTetes = table.querySelectorAll('th');
    table.querySelectorAll('tbody td').forEach(function (caseTableau) {
      caseTableau.dataset.titre = enTetes[caseTableau.cellIndex].textContent;
    });
  });
  var photos = document.querySelectorAll('.galerie img, .action-fruit img, .infobox img.couvrir, .escale img');
  if (photos.length && window.HTMLDialogElement) {
    var photo = document.createElement('dialog');
    photo.className = 'photo';
    photo.innerHTML = '<button type="button" aria-label="' + (fr ? 'Fermer' : 'Close') + '">×</button><img alt=""><p></p>';
    document.body.appendChild(photo);
    photo.addEventListener('click', function (e) {
      if (e.target === photo || e.target.closest('button')) photo.close();
    });
    photos.forEach(function (im) {
      im.tabIndex = 0;
      im.classList.add('zoomable');
      im.setAttribute('role', 'button');
      im.setAttribute('aria-label', (fr ? 'Agrandir · ' : 'Enlarge · ') + im.alt);
      im.addEventListener('click', function () {
        photo.querySelector('img').src = im.src;
        photo.querySelector('img').alt = im.alt;
        photo.querySelector('p').textContent = im.alt;
        photo.setAttribute('aria-label', im.alt);
        photo.showModal();
      });
      im.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); im.click(); }
      });
    });
  }

  document.querySelectorAll('.infobox .onglets').forEach(function (barre) {
    var boutons = barre.querySelectorAll('button');
    boutons.forEach(function (b) {
      b.addEventListener('click', function () {
        boutons.forEach(function (x) { x.classList.toggle('actif', x === b); });
        barre.parentNode.querySelectorAll('.panneau').forEach(function (p) { p.hidden = p.getAttribute('data-onglet') !== b.getAttribute('data-onglet'); });
      });
    });
  });

  var champ = document.getElementById('recherche');
  var espaceEtroit = window.matchMedia('(max-width: 550px)');
  var libelleComplet = champ.placeholder;
  function adapterRecherche() {
    champ.placeholder = espaceEtroit.matches ? (fr ? 'Rechercher…' : 'Search…') : libelleComplet;
  }
  adapterRecherche();
  espaceEtroit.addEventListener('change', adapterRecherche);
  var boite = document.getElementById('resultats');
  var index = window.INDEX_RECHERCHE || [];
  var racine = document.documentElement.getAttribute('data-racine') || '';
  if (!champ || !boite) return;

  function normaliser(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  index.forEach(function (e) { e._n = normaliser(e.t + ' ' + (e.m || '')); e._t = normaliser(e.t); });
  var actif = -1;

  function afficher() {
    var q = normaliser(champ.value.trim());
    boite.innerHTML = '';
    actif = -1;
    if (!q) { boite.classList.remove('ouvert'); return; }
    var mots = q.split(/\s+/);
    var trouves = index.filter(function (e) { return mots.every(function (m) { return e._n.indexOf(m) >= 0; }); });
    trouves.sort(function (a, b) {
      var pa = a._t.indexOf(q) === 0 ? 0 : (a._t.indexOf(q) > 0 ? 1 : 2);
      var pb = b._t.indexOf(q) === 0 ? 0 : (b._t.indexOf(q) > 0 ? 1 : 2);
      return pa - pb || a.t.localeCompare(b.t);
    });
    trouves.slice(0, 12).forEach(function (e) {
      var a = document.createElement('a');
      a.href = racine + e.u;
      if (e.i) { var im = document.createElement('img'); im.src = racine + e.i; im.alt = ''; im.loading = 'lazy'; a.appendChild(im); }
      var d = document.createElement('div');
      d.textContent = e.t;
      if (e.c) { var s = document.createElement('small'); s.textContent = e.c; d.appendChild(s); }
      a.appendChild(d);
      boite.appendChild(a);
    });
    if (!trouves.length) { var v = document.createElement('div'); v.className = 'vide'; v.textContent = champ.getAttribute('data-vide'); boite.appendChild(v); }
    boite.classList.add('ouvert');
  }
  champ.addEventListener('input', afficher);
  champ.addEventListener('focus', afficher);
  champ.addEventListener('keydown', function (e) {
    var liens = boite.querySelectorAll('a');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      actif = Math.max(0, Math.min(liens.length - 1, actif + (e.key === 'ArrowDown' ? 1 : -1)));
      liens.forEach(function (l, i) { l.classList.toggle('actif', i === actif); });
      if (liens[actif]) liens[actif].scrollIntoView({block: 'nearest'});
    } else if (e.key === 'Enter') {
      var cible = liens[actif >= 0 ? actif : 0];
      if (cible) window.location.href = cible.href;
    } else if (e.key === 'Escape') { boite.classList.remove('ouvert'); champ.blur(); }
  });
  document.addEventListener('click', function (e) { if (!boite.contains(e.target) && e.target !== champ) boite.classList.remove('ouvert'); });
})();
