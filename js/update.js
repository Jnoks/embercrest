/**
 * Calls `update` on all objects of a list.
 * @param {Object[]} objects - Objects with a method `update`.
 * @param {number} delta - Time since the last frame in seconds.
 */
export function updateObjects(objects, delta) {
  for (let i = 0; i < objects.length; i++) {
    objects[i].update(delta);
  }
}

/**
 * Updates objects and removes all that are done.
 * @param {Object[]} projectiles - Objects with `update` and the field `done`.
 * @param {number} delta - Time since the last frame in seconds.
 * @returns {Object[]} The objects that are not done yet.
 */
export function updateProjectiles(projectiles, delta) {
  updateObjects(projectiles, delta);
  return projectiles.filter((projectile) => !projectile.done);
}
