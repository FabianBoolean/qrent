/** Deutsche Meldungen für Kamerafehler, zugeordnet über den `name` des Fehlers. */
const CAMERA_ERROR_MESSAGES = {
  NotAllowedError:
    'Der Kamerazugriff wurde verweigert. Bitte in den Browsereinstellungen erlauben.',
  NotFoundError: 'Es wurde keine Kamera gefunden.',
  NotReadableError: 'Die Kamera wird gerade von einem anderen Programm verwendet.',
  OverconstrainedError: 'Keine passende Kamera gefunden.',
  NotSupportedError: 'Die Kamera ist nur über HTTPS oder localhost verfügbar.',
  InsecureContextError: 'Die Kamera ist nur über HTTPS oder localhost verfügbar.',
  StreamApiNotSupportedError: 'Dieser Browser unterstützt keinen Kamerazugriff.',
}

/**
 * Übersetzt einen Kamerafehler in eine verständliche deutsche Meldung.
 * @param {unknown} error Fehler aus dem Kamerastart.
 * @returns {string} Meldung für die Anzeige.
 */
export function cameraErrorMessage(error) {
  return (
    CAMERA_ERROR_MESSAGES[error?.name] ??
    'Die Kamera konnte nicht gestartet werden. Die Nummer kann auch eingegeben werden.'
  )
}

/**
 * Erstellt einen Filter gegen Doppeltreffer: Die Kamera erkennt denselben Code mehrmals pro
 * Sekunde. Derselbe Wert wird erst nach Ablauf der Sperrzeit wieder durchgelassen.
 * @param {object} [options]
 * @param {number} [options.windowMs=2000] Sperrzeit in Millisekunden.
 * @param {() => number} [options.now=Date.now] Zeitquelle, in Tests austauschbar.
 * @returns {(value: string) => boolean} true, wenn der Wert gemeldet werden soll.
 */
export function createDuplicateFilter({ windowMs = 2000, now = Date.now } = {}) {
  let lastValue = null
  let lastTime = 0

  return (value) => {
    const time = now()
    if (value === lastValue && time - lastTime < windowMs) return false
    lastValue = value
    lastTime = time
    return true
  }
}
