(function () {
  var DEST = '1 rue des Cigales, 17770 Ecoyeux';
  var form = document.getElementById('route-form');
  var input = document.getElementById('depart');
  var note = document.getElementById('route-note');
  var geo = document.getElementById('geoloc');
  if (!form) return;

  function mode() { return (form.querySelector('input[name=mode]:checked') || {}).value || 'driving'; }
  function open(origin) {
    var url = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(origin) +
      '&destination=' + encodeURIComponent(DEST) + '&travelmode=' + mode();
    window.open(url, '_blank', 'noopener');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim();
    if (!v) { note.textContent = 'Saisissez votre adresse de départ, ou utilisez votre position.'; input.focus(); return; }
    note.textContent = ''; open(v);
  });

  geo.addEventListener('click', function () {
    if (!navigator.geolocation) { note.textContent = "La localisation n'est pas disponible sur cet appareil."; return; }
    note.textContent = 'Recherche de votre position…';
    navigator.geolocation.getCurrentPosition(function (p) {
      note.textContent = ''; open(p.coords.latitude + ',' + p.coords.longitude);
    }, function () {
      note.textContent = "Position indisponible : saisissez simplement votre adresse.";
    }, { timeout: 10000 });
  });
})();
