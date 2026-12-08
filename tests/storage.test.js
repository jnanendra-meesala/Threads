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
  loadExpenses,
  saveExpenses,
  persistExpenses,
  STORAGE_KEY,
  STORAGE_ERROR_MESSAGE,
} = require('../app.js');

test('a missing key loads as an empty array', () => {
  global.localStorage.clear();
  assert.deepStrictEqual(loadExpenses(), []);
});

test('a saved array loads back', () => {
  global.localStorage.clear();
  const expenses = [
    { id: 'a', amount: 12.5, category: 'Food', date: '2026-12-08', createdAt: 1 },
    { id: 'b', amount: 3, category: 'Travel', date: '2026-12-07', createdAt: 2 },
  ];
  assert.strictEqual(saveExpenses(expenses), true);
  assert.deepStrictEqual(loadExpenses(), expenses);
});

test('the array is stored under the key expenses', () => {
  global.localStorage.clear();
  saveExpenses([{ id: 'x', amount: 1, category: 'Other', date: '2026-12-01', createdAt: 1 }]);
  const raw = global.localStorage.getItem(STORAGE_KEY);
  assert.strictEqual(STORAGE_KEY, 'expenses');
  assert.ok(Array.isArray(JSON.parse(raw)));
});

test('an unparseable value loads as an empty array', () => {
  global.localStorage.clear();
  global.localStorage.setItem(STORAGE_KEY, '{not valid json');
  assert.deepStrictEqual(loadExpenses(), []);
});

test('a storage write error returns false and does not throw', () => {
  const original = global.localStorage;
  global.localStorage = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
  try {
    assert.strictEqual(saveExpenses([{ id: 'a' }]), false);
  } finally {
    global.localStorage = original;
  }
});

test('a failed save shows the storage error message on the page', () => {
  const originalStorage = global.localStorage;
  const originalDocument = global.document;
  const messageEl = { textContent: '' };
  global.document = {
    getElementById(id) {
      return id === 'form-message' ? messageEl : null;
    },
  };
  global.localStorage = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
  try {
    assert.strictEqual(persistExpenses([{ id: 'a' }]), false);
    assert.strictEqual(messageEl.textContent, STORAGE_ERROR_MESSAGE);
    assert.strictEqual(STORAGE_ERROR_MESSAGE, 'Your browser could not save your expenses');
  } finally {
    global.localStorage = originalStorage;
    global.document = originalDocument;
  }
});

test('a storage read error loads as an empty array and does not throw', () => {
  const original = global.localStorage;
  global.localStorage = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {},
  };
  try {
    assert.deepStrictEqual(loadExpenses(), []);
  } finally {
    global.localStorage = original;
  }
});
