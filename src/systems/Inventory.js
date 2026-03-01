/**
 * Inventory – 4-slot item store.
 *
 * Each slot is null (empty) or { type: string }.
 * Items are added on pickup and removed when eaten.
 */
export class Inventory {
  constructor() {
    /** @type {Array<{type: string}|null>} */
    this.slots = [null, null, null, null];
  }

  /**
   * Add an item to the first empty slot.
   * @param {string} type
   * @returns {boolean} true if added, false if inventory is full
   */
  add(type) {
    const empty = this.slots.indexOf(null);
    if (empty === -1) return false;
    this.slots[empty] = { type };
    return true;
  }

  /**
   * Remove and return the item at slotIndex (0-based).
   * @param {number} slotIndex
   * @returns {{type: string}|null}
   */
  take(slotIndex) {
    const item = this.slots[slotIndex];
    this.slots[slotIndex] = null;
    return item;
  }

  get isFull() { return this.slots.every(s => s !== null); }
}
