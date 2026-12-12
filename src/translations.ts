const languages = ['de', 'en'] as const
export type language = typeof languages[number]

export function getBrowserLanguage(): language {
  for (const lang of languages) {
    if (navigator.language.startsWith(lang)) return lang
  }
  return 'en'
}

export const displayNames: Record<language, string> = {
  de: 'Deutsch',
  en: 'English',
}

export const ui: Record<string, Record<language, string>> = {
  tagline:        { en: 'Learn the 1,000 words for HSK 3',                                                    de: 'Lerne die 1.000 Wörter für HSK 3' },
  intro:          { en: 'Each round asks {w} words and {c} characters to write. For a word, pick the right meaning from 4 options; once you have got it right three times in a row, you pick its pinyin first. A character you write stroke by stroke where it is missing from a word. What you miss comes back in the next round, what you know after longer and longer breaks.',
                    de: 'Jede Runde fragt {w} Wörter und {c} Zeichen zum Schreiben ab. Bei einem Wort wählst du die richtige Bedeutung aus 4 Optionen; hast du es dreimal in Folge gewusst, wählst du zuerst sein Pinyin. Ein Zeichen schreibst du Strich für Strich dort, wo es in einem Wort fehlt. Was du nicht weißt, kommt in der nächsten Runde wieder, was du weißt, nach immer längeren Pausen.' },
  due:            { en: 'Due today',                                                                          de: 'Heute fällig' },
  unseen:         { en: 'New',                                                                                de: 'Neu' },
  learning:       { en: 'Learning',                                                                           de: 'In Übung' },
  known:          { en: 'Known',                                                                              de: 'Sicher' },
  streakDay:      { en: 'day in a row',                                                                       de: 'Tag in Folge' },
  streakDays:     { en: 'days in a row',                                                                      de: 'Tage in Folge' },
  streakDone:     { en: 'Done for today. See you tomorrow!',                                                  de: 'Für heute geschafft. Bis morgen!' },
  streakKeep:     { en: 'Finish a round today to keep your streak.',                                          de: 'Schließe heute eine Runde ab, damit deine Serie hält.' },
  streakStart:    { en: 'Finish a round every day to build a streak.',                                        de: 'Schließe jeden Tag eine Runde ab, um eine Serie aufzubauen.' },
  streakBest:     { en: 'Best: {n}',                                                                          de: 'Rekord: {n}' },
  reminderTurnOn:  { en: 'Turn on daily reminder',                                                            de: 'Tägliche Erinnerung einschalten' },
  reminderIntro:   { en: 'A notification around 10 pm if you have not finished a round that day.',              de: 'Eine Benachrichtigung gegen 22 Uhr, wenn du an dem Tag noch keine Runde abgeschlossen hast.' },
  reminderIsOn:    { en: 'Daily reminder is on',                                                              de: 'Tägliche Erinnerung ist an' },
  reminderSetup:   { en: 'Code for GitHub',                                                                   de: 'Code für GitHub' },
  reminderSecret:  { en: 'Save this code on GitHub as the repository secret PUSH_REMINDER. It stays private there, and the daily workflow sends the reminder with it. Keep it to yourself: it lets anyone send notifications to this phone.',
                     de: 'Speichere diesen Code auf GitHub als Repository-Secret PUSH_REMINDER. Dort bleibt er privat, und der tägliche Workflow schickt damit die Erinnerung. Gib ihn nicht weiter: Mit ihm kann jeder Benachrichtigungen an dieses Handy schicken.' },
  reminderAddSecret: { en: 'Add the secret on GitHub',                                                        de: 'Secret auf GitHub anlegen' },
  reminderCopy:    { en: 'Copy code',                                                                         de: 'Code kopieren' },
  reminderCopied:  { en: 'Copied',                                                                            de: 'Kopiert' },
  reminderTurnOff: { en: 'Turn off',                                                                          de: 'Ausschalten' },
  reminderOffConfirm: { en: 'Turn off the reminder? Then also delete the secret PUSH_REMINDER on GitHub, or the daily workflow fails.',
                        de: 'Erinnerung ausschalten? Lösche dann auch das Secret PUSH_REMINDER auf GitHub, sonst schlägt der tägliche Workflow fehl.' },
  reminderDenied:  { en: 'Notifications are blocked for this site. Allow them in the site settings of the browser and try again.',
                     de: 'Benachrichtigungen sind für diese Seite blockiert. Erlaube sie in den Website-Einstellungen des Browsers und versuche es noch einmal.' },
  reminderFailed:  { en: 'Could not turn on the reminder: {e}',                                               de: 'Die Erinnerung ließ sich nicht einschalten: {e}' },
  reminderKeep:    { en: '🔥 {n}: Finish a round before midnight to keep your streak.',                       de: '🔥 {n}: Schließe vor Mitternacht eine Runde ab, damit deine Serie hält.' },
  reminderStart:   { en: 'No round yet today. Finish one to start a new streak.',                             de: 'Heute noch keine Runde. Schließe eine ab, um eine neue Serie zu beginnen.' },
  reminderTest:    { en: 'Test: the reminder works. Today\'s round is done already, so normally it would stay quiet.',
                     de: 'Test: Die Erinnerung funktioniert. Die Runde für heute ist schon geschafft, normalerweise käme also nichts.' },
  startBtn:       { en: 'Start Round',                                                                        de: 'Runde starten' },
  questionPinyin: { en: 'How is this word pronounced?',                                                       de: 'Wie spricht man dieses Wort aus?' },
  question:       { en: 'What does this word mean?',                                                          de: 'Was bedeutet dieses Wort?' },
  complete:       { en: 'Round Complete!',                                                                    de: 'Runde abgeschlossen!' },
  mistakes:       { en: 'Words to review',                                                                    de: 'Wörter zum Wiederholen' },
  playAgain:      { en: 'Next Round',                                                                         de: 'Nächste Runde' },
  wordsTitle:     { en: 'Words',                                                                              de: 'Wörter' },
  writingTitle:   { en: 'Characters to write',                                                                de: 'Zeichen zum Schreiben' },
  writingPrompt:  { en: 'Write the missing character',                                                        de: 'Schreib das fehlende Zeichen' },
  writingDemo:    { en: 'New character: watch the stroke order',                                              de: 'Neues Zeichen: Sieh dir die Strichfolge an' },
  writingRight:   { en: 'Right!',                                                                             de: 'Richtig!' },
  writingHint:    { en: 'Needed a hint, so it comes back soon',                                               de: 'Mit Hinweis, es kommt bald wieder' },
  writingError:   { en: 'Could not load the strokes. Check your internet connection and reload the page.',    de: 'Die Striche konnten nicht geladen werden. Prüfe die Internetverbindung und lade die Seite neu.' },
  writingReview:  { en: 'Characters to review',                                                               de: 'Zeichen zum Wiederholen' },
  back:           { en: 'Back',                                                                               de: 'Zurück' },
  reset:          { en: 'Reset progress',                                                                     de: 'Fortschritt zurücksetzen' },
  resetConfirm:   { en: 'Delete all learning progress and the streak? This cannot be undone.',                de: 'Den gesamten Lernfortschritt und die Serie löschen? Das lässt sich nicht rückgängig machen.' },
  viewOnGithub:   { en: 'View on GitHub',                                                                     de: 'Auf GitHub ansehen' },
  madeBy:         { en: 'Made by',                                                                            de: 'Erstellt von' },
}
