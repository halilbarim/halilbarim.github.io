// halilbarim.com · tek görev: açılıştaki Halo oturumunu sırayla oynatmak, onay düğmesini çalıştırmak, menüyü güncel tutmak.
// Dile bağlı metin yok; cümleler HTML'deki data-* alanlarından gelir.
(function () {
  var azHareket = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bekle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  // --- üst çubuk: kaydırınca zemin gelir
  var ust = document.querySelector('.ust');
  var kaydi = function () { ust.classList.toggle('kaydi', window.scrollY > 12); };
  kaydi();
  window.addEventListener('scroll', kaydi, { passive: true });

  // --- menüde bulunduğun bölüm
  var baglar = [].slice.call(document.querySelectorAll('.menu a[href^="#"]'));
  if ('IntersectionObserver' in window && baglar.length) {
    var gozcu = new IntersectionObserver(function (kayitlar) {
      kayitlar.forEach(function (k) {
        if (!k.isIntersecting) return;
        baglar.forEach(function (a) {
          a.setAttribute('aria-current', a.getAttribute('href') === '#' + k.target.id ? 'true' : 'false');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    baglar.forEach(function (a) {
      var hedef = document.querySelector(a.getAttribute('href'));
      if (hedef) gozcu.observe(hedef);
    });
  }

  // --- konsol
  var konsol = document.getElementById('konsol');
  if (!konsol) return;
  var adimlar = [].slice.call(konsol.querySelectorAll('.adim'));

  async function yaz(el) {
    var metin = el.textContent;
    el.textContent = '';
    el.classList.add('yaziyor');
    for (var i = 1; i <= metin.length; i++) {
      el.textContent = metin.slice(0, i);
      await bekle(34 + Math.random() * 40);
    }
    el.classList.remove('yaziyor');
  }

  async function oynat() {
    if (azHareket) { adimlar.forEach(function (a) { a.classList.add('gorunur'); }); return; }
    await bekle(500);
    for (var i = 0; i < adimlar.length; i++) {
      var a = adimlar[i];
      var yazilacak = a.hasAttribute('data-yaz') ? a.querySelector('.k-metin') : null;
      var metin = yazilacak ? yazilacak.textContent : '';
      if (yazilacak) yazilacak.textContent = '';
      a.classList.add('gorunur');
      if (yazilacak) { yazilacak.textContent = metin; await yaz(yazilacak); await bekle(450); }
      else { await bekle(1100); }
    }
  }
  oynat();

  // --- onay: Halo'nun gerçekte yaptığı şey. Kritik iş, ziyaretçi onaylamadan olmaz.
  var sonuc = document.getElementById('sonuc');
  var soyle = function (metin) {
    sonuc.querySelector('.k-metin').textContent = metin;
    sonuc.hidden = false;
  };
  var onayla = document.getElementById('onayla');
  var vazgec = document.getElementById('vazgec');
  if (onayla) onayla.addEventListener('click', function () { soyle(konsol.dataset.onay); });
  if (vazgec) vazgec.addEventListener('click', function () { soyle(konsol.dataset.vazgec); });
})();
