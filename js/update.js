/**
 * Ruft `update` bei allen Objekten einer Liste auf.
 * @param {Object[]} objects - Objekte mit einer Methode `update`.
 * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
 */
export function updateObjects(objects, delta) {
  for (let i = 0; i < objects.length; i++) {
    objects[i].update(delta);
  }
}

/**
 * Aktualisiert Objekte und entfernt alle, die fertig sind.
 * @param {Object[]} projectiles - Objekte mit `update` und dem Feld `done`.
 * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
 * @returns {Object[]} Die Objekte, die noch nicht fertig sind.
 */
export function updateProjectiles(projectiles, delta) {
  updateObjects(projectiles, delta);
  return projectiles.filter((projectile) => !projectile.done);
}
