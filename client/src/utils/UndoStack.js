export default class UndoStack {
  #items = [];

  push(item) {
    this.#items.push(item);
    return this.#items.length;
  }

  pop() {
    return this.#items.pop();
  }

  peek() {
    return this.#items.at(-1);
  }

  clear() {
    this.#items.length = 0;
  }

  get size() {
    return this.#items.length;
  }

  get isEmpty() {
    return this.#items.length === 0;
  }
}
