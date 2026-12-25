/* Übersetzungen. Schlüssel = deutscher Text, {0} {1} = Platzhalter.
   T('Woche {0}', 3) → "Woche 3" (de) bzw. "Week 3" (en). Fehlt ein Eintrag, bleibt der deutsche Text. */
(function () {
  const A = window.APP || (window.APP = { lang: 'de', fresh: false, native: false });
  const EN = {
    // Übungen
    'Brustpresse': 'Chest Press', 'Schräge Brustpresse': 'Incline Chest Press', 'Schulterdrücken': 'Shoulder Press',
    'Seitheben': 'Lateral Raises', 'Trizepsdrücken': 'Triceps Press', 'Trizepsdrücken über Kopf': 'Overhead Triceps Extension',
    'Latziehen': 'Lat Pulldown', 'Rudern': 'Seated Row', 'Butterfly reverse': 'Reverse Fly',
    'Rückenstrecker': 'Back Extension', 'Bizepscurls': 'Biceps Curls', 'Hammercurls': 'Hammer Curls',
    'Beinpresse': 'Leg Press', 'Beinstrecker': 'Leg Extension', 'Beinbeuger': 'Leg Curl',
    'Wadenheben': 'Calf Raises', 'Crunches': 'Crunches', 'Butterfly': 'Pec Fly',
    'Dips': 'Dips', 'Scottcurls': 'Preacher Curls', 'Beinheben hängend': 'Hanging Leg Raises',
    // Trainingstage
    'Push': 'Push', 'Pull': 'Pull', 'Beine': 'Legs', 'Oberkörper': 'Upper Body',
    'Brust + Arme': 'Chest + Arms', 'Schultern + Bauch': 'Shoulders + Abs', 'Rücken + Schultern': 'Back + Shoulders',
    // Hinweise und Varianten
    'Nur Zusatzgewicht eintragen, nicht dein Körpergewicht.': 'Enter added weight only, not your body weight.',
    'Maschine: Gewicht pro Seite.': 'Machine: weight per side.',
    'Maschine': 'Machine', 'Hantel': 'Dumbbell', 'Maschine 1': 'Machine 1', 'Maschine 2': 'Machine 2', 'Körpergewicht': 'Bodyweight',
    // Muskeln
    'Brust': 'Chest', 'Schulter vorn': 'Front delts', 'Schulter seitlich': 'Side delts', 'Schulter hinten': 'Rear delts',
    'Bizeps': 'Biceps', 'Trizeps': 'Triceps', 'Unterarm': 'Forearms', 'Bauch': 'Abs',
    'Latissimus': 'Lats', 'oberer Rücken': 'Upper back', 'unterer Rücken': 'Lower back',
    'Po': 'Glutes', 'Oberschenkel vorn': 'Quads', 'Oberschenkel hinten': 'Hamstrings', 'Waden': 'Calves',
    'Trainierte Muskeln': 'Muscles worked', 'keine Angabe': 'not specified',
    // Vorschlag
    'Erster Versuch': 'First attempt', 'Ziel {0}–{1} Wdh., sauber ohne Schwung': 'Target {0}–{1} reps, clean, no swinging',
    'Startgewicht finden': 'Find your starting weight', 'Ziel {0}–{1} Wdh., 1–2 im Tank': 'Target {0}–{1} reps, 1–2 in reserve',
    'Schwerer machen': 'Make it harder', '{0} Wdh. geschafft: Zusatzgewicht oder langsamer': '{0} reps done: add weight or go slower',
    '{0} Wdh.': '{0} reps', '1 Wdh. mehr (bis {0})': '1 more rep (up to {0})',
    'Gewicht erhöhen': 'Increase weight', '{0} Wdh. mit {1} kg geschafft': '{0} reps with {1} kg done',
    'Gleiches Gewicht, 1 Wdh. mehr (bis {0})': 'Same weight, 1 more rep (up to {0})',
    ' Uhr': '', 'Keine gültige Backup-Datei': 'Not a valid backup file',
    // Navigation
    'Training': 'Workout', 'Fortschritt': 'Progress', 'Körper': 'Body', 'Plan': 'Plan', 'Bereiche': 'Sections',
    'Mo': 'Mon', 'Di': 'Tue', 'Mi': 'Wed', 'Do': 'Thu', 'Fr': 'Fri', 'Sa': 'Sat', 'So': 'Sun',
    'W': 'W', 'T': 'D', 'und': 'and',
    // Training
    'Woche {0}': 'Week {0}', 'Tag {0}': 'Day {0}', 'Vorherige Woche': 'Previous week', 'Nächste Woche': 'Next week',
    'diese Woche': 'this week', 'Trainingstag': 'Workout day', 'erledigt': 'done',
    'Bitte Wiederholungen eintragen': 'Please enter reps', 'Bitte Gewicht und Wiederholungen eintragen': 'Please enter weight and reps',
    'Gespeichert ({0}): ': 'Saved ({0}): ', 'Eintrag gelöscht': 'Entry deleted', 'Variante': 'Variant',
    'Grund': 'Compound', 'Klein': 'Isolation', 'Gemeinsamer Verlauf mit Tag {0}': 'Shared history with day {0}',
    'Letztes Mal': 'Last time', 'noch kein Eintrag mit {0}': 'no entry with {0} yet', 'Anpeilen': 'Aim for',
    'Zusatz (kg)': 'Added (kg)', 'Gewicht (kg)': 'Weight (kg)', 'neu': 'new', 'Wdh.': 'Reps',
    'Ändern': 'Update', 'Sichern': 'Save', 'Löschen': 'Delete', 'Heute schon mit {0}: ': 'Already done today with {0}: ',
    // Fortschritt
    'Stand {0}': 'As of {0}', 'Dein': 'Your', 'Kraft zur Vorwoche': 'Strength vs. last time',
    'Ø geschätztes Maximalgewicht, letzte zwei Einträge je Übung': 'Avg. estimated 1-rep max, last two entries per exercise',
    'Trainings': 'Workouts', 'seit {0}': 'since {0}', 'Steigern': 'Ready to progress', 'Übungen bereit für mehr Gewicht': 'exercises ready for more weight',
    'Verlauf': 'History', 'Übung wählen': 'Choose exercise', 'Wiederholungen pro Woche (bester Satz)': 'Reps per week (best set)',
    'geschätztes Maximalgewicht für 1 Wdh. (kg), bester Satz der Woche': 'estimated 1-rep max (kg), best set of the week',
    'aus Tag {0}': 'from day {0}', 'Bester Satz': 'Best set', 'Max.': 'Max', 'Noch keine Einträge': 'No entries yet',
    'Alle Übungen': 'All exercises', 'Veränderung zum vorherigen Eintrag': 'Change from previous entry', 'noch leer': 'empty', 'nicht mehr im Plan': 'no longer in plan',
    'kg max.': 'kg max', '{0} Übung': '{0} exercise', '{0} Übungen': '{0} exercises', 'kein Training': 'no workout',
    'Trainingskalender': 'Workout calendar', '{0} Trainings · diese Woche {1}': '{0} workouts · this week {1}', '{0} Training · diese Woche {1}': '{0} workout · this week {1}',
    'Trainingskalender: {0} Trainingstage': 'Workout calendar: {0} workout days',
    'Weniger': 'Less', 'Mehr': 'More', 'Farbe = Übungen an dem Tag': 'Color = exercises that day',
    // Körper
    'Ziel: +0,25–0,5 kg pro Woche': 'Goal: +0.25–0.5 kg per week', 'Wöchentlicher Check-in': 'Weekly check-in',
    'Kör': 'Bo', 'per': 'dy', 'Aktuell': 'Current', 'morgens nüchtern': 'morning, before eating', 'Pro Woche': 'Per week',
    'kg im Schnitt seit Start (Ziel 0,25–0,5)': 'kg on average since start (goal 0.25–0.5)', 'kg im Schnitt seit Start': 'kg on average since start',
    'alle 2 Wochen messen': 'measure every 2 weeks', 'Gewicht': 'Weight',
    'Grüner Bereich = Zielkorridor für sauberen Aufbau': 'Green area = target range for lean gains',
    'Gerade über dem Ziel. Am Anfang ist das oft Wasser durch Kreatin und mehr Essen. Entscheidend ist der Trend über 2–3 Wochen.':
      'Slightly above target. Early on this is often water from creatine and eating more. The 2–3 week trend is what counts.',
    'Eintragen': 'Log', 'Bauch (cm)': 'Waist (cm)', 'fällig': 'due', 'messen': 'measure', 'optional': 'optional',
    'Foto gemacht': 'Photo taken', 'Fotowoche': 'photo week', 'Bauchumfang': 'Waist',
    'Gewicht jede Woche morgens nüchtern · Bauch auf Höhe Bauchnabel · Foto alle 4 Wochen, gleiches Licht und gleiche Pose.':
      'Weigh yourself weekly in the morning before eating · waist at belly-button height · photo every 4 weeks, same light and pose.',
    'Körperwerte gespeichert': 'Body stats saved', 'Foto abgehakt': 'Photo checked', 'Foto zurückgesetzt': 'Photo unchecked',
    // Plan & Daten
    '5 Tage pro Woche': '5 days per week', 'Wochenrhythmus': 'Weekly rhythm', 'Neu ab Woche {0}': 'New from week {0}', 'statt {0}': 'instead of {0}',
    'Steigerung': 'Progression',
    '2–3 Sätze, 1–2 Wdh. im Tank. Grundübungen 6–10 Wdh., kleine 8–12. Wenn die Obergrenze in den ersten 2 Sätzen sauber klappt, zeigt die App „Gewicht erhöhen“. Wie viel, entscheidest du. Immer dieselbe Maschine nutzen.':
      '2–3 sets, 1–2 reps in reserve. Compound lifts 6–10 reps, isolation 8–12. When you hit the top of the range cleanly in the first 2 sets, the app shows “Increase weight”. How much is up to you. Always use the same machine.',
    'Deine Daten': 'Your data', 'Gespeichert auf diesem Gerät': 'Stored on this device', 'zuletzt geändert': 'last changed',
    'Backup speichern': 'Save backup', 'Backup laden': 'Load backup', 'Alle Daten löschen': 'Delete all data',
    'Nochmal tippen zum Bestätigen. Alle Einträge auf diesem Gerät werden gelöscht.': 'Tap again to confirm. All entries on this device will be deleted.',
    'Backup gespeichert': 'Backup saved', 'Backup fehlgeschlagen': 'Backup failed', 'Backup geladen': 'Backup loaded',
    'Datei konnte nicht gelesen werden': 'Could not read the file', 'Ja, alles löschen': 'Yes, delete everything',
    'Alle Daten gelöscht': 'All data deleted', 'Hinweis ausblenden': 'Hide hint',
    'Als App installieren: unten auf <b>Teilen</b> tippen, dann <b>Zum Home-Bildschirm</b>.': 'Install as app: tap <b>Share</b> below, then <b>Add to Home Screen</b>.'
  };
  const dict = A.lang === 'en' ? EN : null;
  const missing = new Set();
  window.LOCALE = A.lang === 'en' ? 'en-GB' : 'de-DE';
  window.T = (s, ...a) => {
    let r = s;
    if (dict) { if (s in dict) r = dict[s]; else if (!missing.has(s)) { missing.add(s); console.warn('i18n fehlt:', s); } }
    return a.length ? r.replace(/\{(\d)\}/g, (_, i) => a[i]) : r;
  };
  document.documentElement.lang = A.lang;
})();
