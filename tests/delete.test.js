'use strict';

const test = require('node:test');
const assert = require('node:assert');

/**
 * A small in-memory localStorage stub, installed as the global `localStorage`
 * before app.js is loaded so its storage module reads and writes it.
 */
function createStorageStub() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

global.localStorage = createStorageStub();

const {
  STORAGE_KEY,
  loadExpenses,
  saveExpenses,
  deleteExpense,
  handleDelete,
  renderList,
  renderTotal,
  renderAll,
} = require('../app.js');

/**
 * Build a minimal fake element that records its text and children, so the
 * render functions can be exercised without a browser.
 */
function createElement(tagName) {
  const el = {
    tagName: String(tagName).toUpperCase(),
    className: '',
    _text: '',
    hidden: false,
    children: [],
    attributes: {},
    get textContent() {
      return this._text;
    },
    set textContent(value) {
      /* As in the DOM, setting textContent replaces the element's children. */
      this._text = String(value);
      this.children = [];
    },
    setAttribute(name, value) {
      this.attributes[name] = String(value);
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name)
        ? this.attributes[name]
        : null;
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
  };
  return el;
}

/**
 * Install a document stub with the elements the render functions look up.
 * Returns the elements so a test can read what was rendered.
 */
function installDocument() {
  const elements = {
    'total-amount': createElement('p'),
    'total-month': createElement('p'),
    'expense-list': createElement('ul'),
    'empty-state': createElement('p'),
  };
  global.document = {
    getElementById(id) {
      return elements[id] || null;
    },
    createElement(tagName) {
      return createElement(tagName);
    },
  };
  return elements;
}

/**
 * A fixed "now" inside December 2026 so the month total is deterministic.
 */
const NOW = new Date(2026, 11, 15, 12, 0, 0);

/**
 * Build an expense record.
 */
function expense(id, amount, category, date, createdAt) {
  return { id, amount, category, date, createdAt };
}

/**
 * Read the ids stored in localStorage under the expenses key.
 */
function storedIds() {
  const raw = global.localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return [];
  }
  return JSON.parse(raw).map(function (e) {
    return e.id;
  });
}

test('renderList shows a Delete button on each expense (3.1)', () => {
  const elements = installDocument();
  renderList([
    expense('a', 10, 'Food', '2026-12-01', 100),
    expense('b', 2.5, 'Travel', '2026-12-05', 200),
  ]);

  const list = elements['expense-list'];
  assert.strictEqual(list.children.length, 2);
  list.children.forEach(function (row) {
    const button = row.children[row.children.length - 1];
    assert.strictEqual(button.tagName, 'BUTTON');
    assert.strictEqual(button.textContent, 'Delete');
    assert.strictEqual(button.attributes['data-id'], row.attributes['data-id']);
  });
});

test('deleteExpense removes the expense by id from the list (3.2)', () => {
  const expenses = [
    expense('a', 10, 'Food', '2026-12-01', 100),
    expense('b', 2.5, 'Travel', '2026-12-05', 200),
    expense('c', 7, 'Bills', '2026-12-06', 300),
  ];
  const result = deleteExpense(expenses, 'b');

  assert.strictEqual(result.removed, true);
  assert.deepStrictEqual(
    result.expenses.map(function (e) {
      return e.id;
    }),
    ['a', 'c']
  );
  /* The input list is not mutated. */
  assert.strictEqual(expenses.length, 3);
});

test('deleteExpense removes the expense from localStorage (3.4)', () => {
  global.localStorage.clear();
  saveExpenses([
    expense('a', 10, 'Food', '2026-12-01', 100),
    expense('b', 2.5, 'Travel', '2026-12-05', 200),
  ]);

  const result = deleteExpense(loadExpenses(), 'a');
  assert.strictEqual(result.saved, true);

  /* The stored list no longer holds the deleted expense, so a reload does
     not bring it back. */
  assert.deepStrictEqual(storedIds(), ['b']);
  assert.deepStrictEqual(
    loadExpenses().map(function (e) {
      return e.id;
    }),
    ['b']
  );
});

test('handleDelete re-renders the total without the deleted expense (3.3)', () => {
  const elements = installDocument();
  global.localStorage.clear();
  saveExpenses([
    expense('a', 10, 'Food', '2026-12-01', 100),
    expense('b', 2.5, 'Travel', '2026-12-05', 200),
  ]);
  renderAll(loadExpenses(), NOW);
  assert.strictEqual(elements['total-amount'].textContent, '$12.50');

  handleDelete('a');

  /* 10.00 was removed, leaving 2.50 in the total. */
  assert.strictEqual(elements['total-amount'].textContent, '$2.50');
  assert.strictEqual(elements['expense-list'].children.length, 1);
  assert.strictEqual(elements['expense-list'].children[0].attributes['data-id'], 'b');
});

test('handleDelete leaves the list and total alone for an unknown id', () => {
  const elements = installDocument();
  global.localStorage.clear();
  saveExpenses([expense('a', 10, 'Food', '2026-12-01', 100)]);
  renderAll(loadExpenses(), NOW);

  const result = handleDelete('missing');

  assert.strictEqual(result, null);
  assert.strictEqual(elements['total-amount'].textContent, '$10.00');
  assert.strictEqual(elements['expense-list'].children.length, 1);
  assert.deepStrictEqual(storedIds(), ['a']);
});

test('deleting the last expense shows the empty state and a 0.00 total', () => {
  const elements = installDocument();
  global.localStorage.clear();
  saveExpenses([expense('a', 10, 'Food', '2026-12-01', 100)]);
  renderAll(loadExpenses(), NOW);

  handleDelete('a');

  assert.strictEqual(elements['total-amount'].textContent, '$0.00');
  assert.strictEqual(elements['expense-list'].children.length, 0);
  assert.strictEqual(elements['empty-state'].hidden, false);
  assert.strictEqual(elements['empty-state'].textContent, 'No expenses yet');
  assert.deepStrictEqual(storedIds(), []);
});
