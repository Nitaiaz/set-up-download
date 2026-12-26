// נטען לפני האפליקציה. קובץ נפרד ולא קוד בתוך הדף, כדי שמדיניות האבטחה תוכל לאסור קוד כזה.
(function () {
  // GitHub Pages לא מאפשר כותרת שאוסרת הצגה בתוך אתר אחר (חטיפת לחיצות), ולכן בודקים כאן
  if (window.top !== window.self) {
    document.documentElement.style.display = 'none';
    try {
      window.top.location = window.self.location;
    } catch (e) {}
    throw new Error('framed');
  }
  var base = new URL('.', document.currentScript.src);
  if ('serviceWorker' in navigator)
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(new URL('sw.js', base), { updateViaCache: 'none' }).catch(function () {});
    });
  // בקשה לא למחוק את האחסון כשנגמר מקום. התשובה תלויה בדפדפן.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
})();
