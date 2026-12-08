'use strict';

/**
 * Storage module.
 *
 * Every expense is kept in the browser's localStorage under the key
 * `expenses`, as a JSON array. Every read and write is wrapped so that a
 * storage error (blocked, full, unavailable) never breaks the page.
 */

const STORAGE_KEY = 'expenses';
const STORAGE_ERROR_MESSAGE = 'Your browser could not save your expenses';

/**
 * The four categories the selector offers, in order (Requirement 1.2).
 */
const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];

/**
 * The validation messages, in the order the design checks them.
 */
const VALIDATION_MESSAGES = {
  amountEmpty: 'Enter an amount',
  amountNotPositive: 'Enter an amount greater than zero',
  dateEmpty: 'Pick a date',
  categoryEmpty: 'Pick a category',
};

/**
 * Return the localStorage object, or null when it cannot be reached.
 * @returns {Storage|null}
 */
function getStorage() {
  try {
    if (typeof localStorage === 'undefined' || localStorage === null) {
      return null;
    }
    return localStorage;
  } catch (error) {
    return null;
  }
}

/**
 * Read the saved expenses from localStorage.
 * A missing key, an unreadable storage or a value that is not valid JSON
 * all return an empty array, so the page still opens.
 * @returns {Array<object>}
 */
function loadExpenses() {
  const storage = getStorage();
  if (!storage) {
    return [];
  }

  let raw;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch (error) {
    return [];
  }

  if (raw === null || raw === undefined) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

/**
 * Write the expenses to localStorage as JSON.
 * @param {Array<object>} expenses
 * @returns {boolean} true when the write succeeded, false otherwise.
 */
function saveExpenses(expenses) {
  const storage = getStorage();
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Show a message in the form's live region.
 * @param {string} message
 */
function showFormMessage(message) {
  if (typeof document === 'undefined') {
    return;
  }
  const el = document.getElementById('form-message');
  if (el) {
    el.textContent = message;
  }
}

/**
 * Save the expenses and, when the write fails, show the storage error
 * message in the page so the person knows their expenses were not kept
 * (Requirement 4.3). The page stays usable either way.
 * @param {Array<object>} expenses
 * @returns {boolean} true when the write succeeded, false otherwise.
 */
function persistExpenses(expenses) {
  const saved = saveExpenses(expenses);
  if (!saved) {
    showFormMessage(STORAGE_ERROR_MESSAGE);
  }
  return saved;
}

/**
 * Validate the form values in the design's order and return the first
 * failure message, or null when all three values are valid.
 * @param {{amount: string, category: string, date: string}} values
 * @returns {string|null}
 */
function validateExpense(values) {
  const amountText = values && values.amount != null ? String(values.amount).trim() : '';
  if (amountText === '') {
    return VALIDATION_MESSAGES.amountEmpty;
  }
  const amount = Number(amountText);
  if (!Number.isFinite(amount) || amount <= 0) {
    return VALIDATION_MESSAGES.amountNotPositive;
  }
  const dateText = values && values.date != null ? String(values.date).trim() : '';
  if (dateText === '') {
    return VALIDATION_MESSAGES.dateEmpty;
  }
  const category = values && values.category != null ? String(values.category).trim() : '';
  if (category === '') {
    return VALIDATION_MESSAGES.categoryEmpty;
  }
  return null;
}

/**
 * Make a unique id for a new expense.
 * @returns {string}
 */
function createId() {
  return 'exp-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

/**
 * Build an expense record from validated form values.
 * @param {{amount: string, category: string, date: string}} values
 * @returns {{id: string, amount: number, category: string, date: string, createdAt: number}}
 */
function createExpense(values) {
  return {
    id: createId(),
    amount: Number(String(values.amount).trim()),
    category: String(values.category).trim(),
    date: String(values.date).trim(),
    createdAt: Date.now(),
  };
}

/**
 * Add an expense to the saved list and persist it.
 * @param {Array<object>} expenses the current list
 * @param {{amount: string, category: string, date: string}} values validated form values
 * @returns {{expenses: Array<object>, expense: object, saved: boolean}}
 */
function addExpense(expenses, values) {
  const expense = createExpense(values);
  const next = (Array.isArray(expenses) ? expenses.slice() : []).concat(expense);
  const saved = persistExpenses(next);
  return { expenses: next, expense: expense, saved: saved };
}

/**
 * Re-render the total and the list after a change. The rendering itself
 * belongs to a later task; when those functions exist they are called.
 * @param {Array<object>} expenses
 */
function renderAll(expenses) {
  if (typeof renderTotal === 'function') {
    renderTotal(expenses);
  }
  if (typeof renderList === 'function') {
    renderList(expenses);
  }
}

/**
 * Read the form's field values.
 * @param {HTMLFormElement} form
 * @returns {{amount: string, category: string, date: string}}
 */
function readFormValues(form) {
  const amountEl = form.querySelector('#amount');
  const categoryEl = form.querySelector('#category');
  const dateEl = form.querySelector('#date');
  return {
    amount: amountEl ? amountEl.value : '',
    category: categoryEl ? categoryEl.value : '',
    date: dateEl ? dateEl.value : '',
  };
}

/**
 * Clear the form's fields after a successful save.
 * @param {HTMLFormElement} form
 */
function clearForm(form) {
  if (typeof form.reset === 'function') {
    form.reset();
  } else {
    ['#amount', '#category', '#date'].forEach(function (selector) {
      const el = form.querySelector(selector);
      if (el) {
        el.value = '';
      }
    });
  }
}

/**
 * Handle a Save click: validate in order, show the first failure and add
 * nothing, or add the expense, save it, re-render and clear the form.
 * @param {HTMLFormElement} form
 * @returns {object|null} the added expense, or null when validation failed.
 */
function handleSave(form) {
  const values = readFormValues(form);
  const error = validateExpense(values);
  if (error) {
    showFormMessage(error);
    return null;
  }

  const result = addExpense(loadExpenses(), values);
  if (result.saved) {
    showFormMessage('');
    renderAll(result.expenses);
    clearForm(form);
  }
  return result.expense;
}

/**
 * Wire the add form to the Save handler.
 */
function initPage() {
  if (typeof document === 'undefined') {
    return;
  }
  const form = document.getElementById('expense-form');
  if (!form) {
    return;
  }
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    handleSave(form);
  });
}

/* Expose the storage module for the browser and for Node tests. */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    STORAGE_KEY,
    STORAGE_ERROR_MESSAGE,
    CATEGORIES,
    VALIDATION_MESSAGES,
    loadExpenses,
    saveExpenses,
    persistExpenses,
    showFormMessage,
    validateExpense,
    createExpense,
    addExpense,
    handleSave,
  };
}

if (typeof window !== 'undefined') {
  window.ExpenseStorage = {
    STORAGE_KEY,
    STORAGE_ERROR_MESSAGE,
    CATEGORIES,
    VALIDATION_MESSAGES,
    loadExpenses,
    saveExpenses,
    persistExpenses,
    showFormMessage,
    validateExpense,
    createExpense,
    addExpense,
    handleSave,
  };
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
  } else {
    initPage();
  }
}
