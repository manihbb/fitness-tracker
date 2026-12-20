/* Build-Einstellung. Web-App: Deutsch mit eigenen Daten.
   Der Android-Build (android-app/scripts/build-www.mjs) ersetzt diese Datei durch:
   window.APP = { lang: 'en', fresh: true, native: true };
   lang   = Sprache der Oberfläche (de | en)
   fresh  = (nicht mehr genutzt) neue Nutzer starten immer leer; eigene Daten erkennt core.js am Startdatum
   native = läuft in der Android-App (kein Service Worker, Backup über Teilen-Dialog) */
window.APP = { lang: 'de', fresh: false, native: false };
