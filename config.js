/* Build-Einstellung. Web-App: Deutsch mit eigenen Daten.
   Der Android-Build (android-app/scripts/build-www.mjs) ersetzt diese Datei durch:
   window.APP = { lang: 'en', fresh: true, native: true };
   lang   = Sprache der Oberfläche (de | en)
   fresh  = leere App: keine Einträge, Plan ohne Stichtag-Änderungen, Woche 1 = Woche der ersten Nutzung
   native = läuft in der Android-App (kein Service Worker, Backup über Teilen-Dialog) */
window.APP = { lang: 'de', fresh: false, native: false };
