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
  formatAmount,
  sumThisMonth,
  sortExpenses,
  renderTotal,
  renderList,
  renderAll,
  loadExpenses,
  saveExpenses,
} = require('../app.js');

/**
 * Build a minimal fake element that records its text and children, so the
 * render functions can be exercised without a browser.
 */
function createElement(tagName) {
  return {
    tagName: String(tagName).toUpperCase(),
    className: '',
    textContent: '',
    hidden: false,
    children: [],
    attributes: {},
    setAttribute(name, value) {
      this.attributes[name] = String(value);
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
  };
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

test('formatAmount shows a currency symbol and two decimals', () => {
  assert.strictEqual(formatAmount(0), '$0.00');
  assert.strictEqual(formatAmount(12.5), '$12.50');
  assert.strictEqual(formatAmount(3), '$3.00');
  assert.strictEqual(formatAmount(1234.567), '$1234.57');
});

test('the total sums only the expenses in the current calendar month', () => {
  const expenses = [
    expense('a', 10, 'Food', '2026-12-01', 1),
    expense('b', 5.25, 'Travel', '2026-12-31', 2),
    expense('c', 99, 'Bills', '2026-11-30', 3),
    expense('d', 50, 'Other', '2027-01-01', 4),
  ];
  assert.strictEqual(sumThisMonth(expenses, NOW), 15.25);
});

test('the total is 0.00 with no expenses', () => {
  assert.strictEqual(sumThisMonth([], NOW), 0);
  const elements = installDocument();
  renderTotal([], NOW);
  assert.strictEqual(elements['total-amount'].textContent, '$0.00');
});

test('renderTotal shows the month total with two decimals', () => {
  const elements = installDocument();
  renderTotal(
    [
      expense('a', 10, 'Food', '2026-12-01', 1),
      expense('b', 2.5, 'Travel', '2026-12-02', 2),
      expense('c', 40, 'Bills', '2026-11-02', 3),
    ],
    NOW
  );
  assert.strictEqual(elements['total-amount'].textContent, '$12.50');
});

test('sortExpenses orders by date descending, then createdAt descending', () => {
  const expenses = [
    expense('old', 1, 'Food', '2026-12-01', 100),
    expense('new', 2, 'Food', '2026-12-05', 100),
    expense('same-later', 3, 'Food', '2026-12-05', 200),
    expense('same-earlier', 4, 'Food', '2026-12-05', 50),
  ];
  const sorted = sortExpenses(expenses);
  assert.deepStrictEqual(
    sorted.map(function (e) {
      return e.id;
    }),
    ['same-later', 'new', 'same-earlier', 'old']
  );
});

test('sortExpenses does not mutate the input array', () => {
  const expenses = [
    expense('a', 1, 'Food', '2026-12-01', 1),
    expense('b', 2, 'Food', '2026-12-02', 2),
  ];
  const before = expenses.map(function (e) {
    return e.id;
  });
  sortExpenses(expenses);
  assert.deepStrictEqual(
    expenses.map(function (e) {
      return e.id;
    }),
    before
  );
});

test('renderList shows each expense with its amount, category and date, newest first', () => {
  const elements = installDocument();
  renderList([
    expense('a', 10, 'Food', '2026-12-01', 100),
    expense('b', 2.5, 'Travel', '2026-12-05', 200),
  ]);

  const list = elements['expense-list'];
  assert.strictEqual(list.children.length, 2);

  const first = list.children[0];
  assert.strictEqual(first.attributes['data-id'], 'b');
  const firstDetails = first.children[0];
  assert.strictEqual(firstDetails.children[0].textContent, 'Travel');
  assert.strictEqual(firstDetails.children[1].textContent, '2026-12-05');
  assert.strictEqual(first.children[1].textContent, '$2.50');

  const second = list.children[1];
  assert.strictEqual(second.attributes['data-id'], 'a');
  const secondDetails = second.children[0];
  assert.strictEqual(secondDetails.children[0].textContent, 'Food');
  assert.strictEqual(secondDetails.children[1].textContent, '2026-12-01');
  assert.strictEqual(second.children[1].textContent, '$10.00');

  assert.strictEqual(elements['empty-state'].hidden, true);
});

test('renderList shows "No expenses yet" with no expenses', () => {
  const elements = installDocument();
  renderList([]);
  assert.strictEqual(elements['expense-list'].children.length, 0);
  assert.strictEqual(elements['empty-state'].hidden, false);
  assert.strictEqual(elements['empty-state'].textContent, 'No expenses yet');
});

test('the page loads saved expenses from localStorage and renders them', () => {
  const elements = installDocument();
  global.localStorage.clear();
  saveExpenses([
    expense('a', 10, 'Food', '2026-12-01', 100),
    expense('b', 2.5, 'Travel', '2026-12-05', 200),
  ]);

  renderAll(loadExpenses());

  assert.strictEqual(elements['expense-list'].children.length, 2);
  assert.strictEqual(elements['expense-list'].children[0].attributes['data-id'], 'b');
  assert.strictEqual(elements['empty-state'].hidden, true);
});

test('renderAll updates the total and the list together', () => {
  const elements = installDocument();
  renderAll(
    [
      expense('a', 10, 'Food', '2026-12-01', 100),
      expense('b', 2.5, 'Travel', '2026-12-05', 200),
    ],
    NOW
  );
  assert.strictEqual(elements['expense-list'].children.length, 2);
  assert.strictEqual(elements['empty-state'].hidden, true);
});
