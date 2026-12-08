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
  CATEGORIES,
  VALIDATION_MESSAGES,
  loadExpenses,
  validateExpense,
  handleSave,
} = require('../app.js');

/**
 * Build a fake form whose fields hold the given values, with a reset()
 * that clears them, so handleSave can be exercised without a browser.
 * @param {{amount?: string, category?: string, date?: string}} values
 */
function createForm(values) {
  const fields = {
    '#amount': { value: values.amount != null ? values.amount : '' },
    '#category': { value: values.category != null ? values.category : '' },
    '#date': { value: values.date != null ? values.date : '' },
  };
  return {
    fields,
    querySelector(selector) {
      return fields[selector] || null;
    },
    reset() {
      Object.keys(fields).forEach(function (key) {
        fields[key].value = '';
      });
    },
  };
}

/**
 * Install a document stub whose #form-message element records its text.
 */
function installDocument() {
  const messageEl = { textContent: '' };
  global.document = {
    getElementById(id) {
      return id === 'form-message' ? messageEl : null;
    },
  };
  return messageEl;
}

test('the category selector offers exactly Food, Travel, Bills and Other', () => {
  assert.deepStrictEqual(CATEGORIES, ['Food', 'Travel', 'Bills', 'Other']);
});

test('an empty amount fails with "Enter an amount"', () => {
  assert.strictEqual(
    validateExpense({ amount: '', category: 'Food', date: '2026-12-08' }),
    'Enter an amount'
  );
  assert.strictEqual(VALIDATION_MESSAGES.amountEmpty, 'Enter an amount');
});

test('an amount that is not a number greater than zero fails', () => {
  assert.strictEqual(
    validateExpense({ amount: '0', category: 'Food', date: '2026-12-08' }),
    'Enter an amount greater than zero'
  );
  assert.strictEqual(
    validateExpense({ amount: '-5', category: 'Food', date: '2026-12-08' }),
    'Enter an amount greater than zero'
  );
  assert.strictEqual(
    validateExpense({ amount: 'abc', category: 'Food', date: '2026-12-08' }),
    'Enter an amount greater than zero'
  );
  assert.strictEqual(VALIDATION_MESSAGES.amountNotPositive, 'Enter an amount greater than zero');
});

test('an empty date fails with "Pick a date"', () => {
  assert.strictEqual(
    validateExpense({ amount: '12.5', category: 'Food', date: '' }),
    'Pick a date'
  );
  assert.strictEqual(VALIDATION_MESSAGES.dateEmpty, 'Pick a date');
});

test('no category fails with "Pick a category"', () => {
  assert.strictEqual(
    validateExpense({ amount: '12.5', category: '', date: '2026-12-08' }),
    'Pick a category'
  );
  assert.strictEqual(VALIDATION_MESSAGES.categoryEmpty, 'Pick a category');
});

test('the first failure in the design order is reported', () => {
  assert.strictEqual(
    validateExpense({ amount: '', category: '', date: '' }),
    'Enter an amount'
  );
  assert.strictEqual(
    validateExpense({ amount: '0', category: '', date: '' }),
    'Enter an amount greater than zero'
  );
  assert.strictEqual(
    validateExpense({ amount: '5', category: '', date: '' }),
    'Pick a date'
  );
});

test('valid values pass validation', () => {
  assert.strictEqual(
    validateExpense({ amount: '12.5', category: 'Food', date: '2026-12-08' }),
    null
  );
});

test('an invalid save shows the message and adds nothing', () => {
  const originalDocument = global.document;
  const messageEl = installDocument();
  global.localStorage.clear();
  try {
    const form = createForm({ amount: '', category: 'Food', date: '2026-12-08' });
    const result = handleSave(form);
    assert.strictEqual(result, null);
    assert.strictEqual(messageEl.textContent, 'Enter an amount');
    assert.deepStrictEqual(loadExpenses(), []);
  } finally {
    global.document = originalDocument;
  }
});

test('a valid save adds the expense, stores it and clears the form', () => {
  const originalDocument = global.document;
  const messageEl = installDocument();
  global.localStorage.clear();
  try {
    const form = createForm({ amount: '12.5', category: 'Food', date: '2026-12-08' });
    const expense = handleSave(form);

    assert.ok(expense, 'an expense is returned');
    assert.strictEqual(typeof expense.id, 'string');
    assert.ok(expense.id.length > 0);
    assert.strictEqual(typeof expense.createdAt, 'number');
    assert.strictEqual(expense.amount, 12.5);
    assert.strictEqual(expense.category, 'Food');
    assert.strictEqual(expense.date, '2026-12-08');

    const saved = loadExpenses();
    assert.strictEqual(saved.length, 1);
    assert.deepStrictEqual(saved[0], expense);

    assert.strictEqual(form.fields['#amount'].value, '');
    assert.strictEqual(form.fields['#category'].value, '');
    assert.strictEqual(form.fields['#date'].value, '');
    assert.strictEqual(messageEl.textContent, '');
  } finally {
    global.document = originalDocument;
  }
});

test('two saved expenses get unique ids', () => {
  const originalDocument = global.document;
  installDocument();
  global.localStorage.clear();
  try {
    const first = handleSave(createForm({ amount: '1', category: 'Food', date: '2026-12-08' }));
    const second = handleSave(createForm({ amount: '2', category: 'Travel', date: '2026-12-09' }));
    assert.notStrictEqual(first.id, second.id);
    assert.strictEqual(loadExpenses().length, 2);
  } finally {
    global.document = originalDocument;
  }
});
