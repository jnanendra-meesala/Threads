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
 * Wire the add form so a failed save shows the storage error message.
 * The form's own validation and add logic belong to a later task; this
 * only makes the storage failure visible on the page.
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
    const expenses = loadExpenses();
    persistExpenses(expenses);
  });
}

/* Expose the storage module for the browser and for Node tests. */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    STORAGE_KEY,
    STORAGE_ERROR_MESSAGE,
    loadExpenses,
    saveExpenses,
    persistExpenses,
    showFormMessage,
  };
}

if (typeof window !== 'undefined') {
  window.ExpenseStorage = {
    STORAGE_KEY,
    STORAGE_ERROR_MESSAGE,
    loadExpenses,
    saveExpenses,
    persistExpenses,
    showFormMessage,
  };
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
  } else {
    initPage();
  }
}
