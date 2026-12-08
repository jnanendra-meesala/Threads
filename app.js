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
 * Month names for the total card's month label.
 */
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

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
 * Remove the expense with the given id from the list and persist the
 * result (Requirements 3.2, 3.4). The list is not mutated.
 * @param {Array<object>} expenses the current list
 * @param {string} id the id of the expense to remove
 * @returns {{expenses: Array<object>, removed: boolean, saved: boolean}}
 */
function deleteExpense(expenses, id) {
  const list = Array.isArray(expenses) ? expenses : [];
  const target = String(id);
  const next = list.filter(function (expense) {
    return !(expense && expense.id != null && String(expense.id) === target);
  });
  const removed = next.length !== list.length;
  const saved = removed ? persistExpenses(next) : true;
  return { expenses: next, removed: removed, saved: saved };
}

/**
 * Format a number as a currency amount with a plain `$` symbol and two
 * decimals (Requirement 2.1).
 * @param {number} value
 * @returns {string}
 */
function formatAmount(value) {
  const amount = Number(value);
  const safe = Number.isFinite(amount) ? amount : 0;
  return '$' + safe.toFixed(2);
}

/**
 * Return the `YYYY-MM` month key of a date string, or null when the date
 * cannot be read.
 * @param {string} date
 * @returns {string|null}
 */
function monthKey(date) {
  if (typeof date !== 'string') {
    return null;
  }
  const match = /^(\d{4})-(\d{2})/.exec(date.trim());
  return match ? match[1] + '-' + match[2] : null;
}

/**
 * Return the `YYYY-MM` key of the current calendar month in the browser's
 * time zone.
 * @param {Date} [now]
 * @returns {string}
 */
function currentMonthKey(now) {
  const d = now instanceof Date ? now : new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return d.getFullYear() + '-' + month;
}

/**
 * Sum the amounts of the expenses whose date falls in the current calendar
 * month (Requirement 2.2). Expenses outside the month are left out.
 * @param {Array<object>} expenses
 * @param {Date} [now]
 * @returns {number}
 */
function sumThisMonth(expenses, now) {
  const key = currentMonthKey(now);
  return (Array.isArray(expenses) ? expenses : []).reduce(function (total, expense) {
    if (!expense || monthKey(expense.date) !== key) {
      return total;
    }
    const amount = Number(expense.amount);
    return Number.isFinite(amount) ? total + amount : total;
  }, 0);
}

/**
 * Sort a copy of the expenses by date descending, then by createdAt
 * descending, so the newest comes first and a later-added expense with the
 * same date sits above an earlier one (Requirements 2.3, 2.4).
 * @param {Array<object>} expenses
 * @returns {Array<object>}
 */
function sortExpenses(expenses) {
  return (Array.isArray(expenses) ? expenses.slice() : []).sort(function (a, b) {
    const dateA = a && a.date != null ? String(a.date) : '';
    const dateB = b && b.date != null ? String(b.date) : '';
    if (dateA !== dateB) {
      return dateA < dateB ? 1 : -1;
    }
    const createdA = Number(a && a.createdAt) || 0;
    const createdB = Number(b && b.createdAt) || 0;
    return createdB - createdA;
  });
}

/**
 * Render the total spent this month into the total card (Requirements 2.1,
 * 2.2, 2.7). With no expenses it shows `$0.00`.
 * @param {Array<object>} expenses
 * @param {Date} [now]
 */
function renderTotal(expenses, now) {
  if (typeof document === 'undefined') {
    return;
  }
  const el = document.getElementById('total-amount');
  if (el) {
    el.textContent = formatAmount(sumThisMonth(expenses, now));
  }
  const monthEl = document.getElementById('total-month');
  if (monthEl) {
    const d = now instanceof Date ? now : new Date();
    monthEl.textContent = MONTH_NAMES[d.getMonth()] + ' ' + d.getFullYear();
  }
}

/**
 * Render the expense list, newest first, each row showing its amount,
 * category and date (Requirements 2.3, 2.4, 2.5). With no expenses it shows
 * "No expenses yet" (Requirement 2.7).
 * @param {Array<object>} expenses
 */
function renderList(expenses) {
  if (typeof document === 'undefined') {
    return;
  }
  const list = document.getElementById('expense-list');
  const emptyState = document.getElementById('empty-state');
  const sorted = sortExpenses(expenses);

  if (list) {
    list.textContent = '';
    sorted.forEach(function (expense) {
      const row = document.createElement('li');
      row.className = 'expense-row';
      if (expense && expense.id != null) {
        row.setAttribute('data-id', String(expense.id));
      }

      const details = document.createElement('div');
      details.className = 'expense-row__details';

      const category = document.createElement('span');
      category.className = 'expense-row__category';
      category.textContent = expense && expense.category != null ? String(expense.category) : '';

      const date = document.createElement('span');
      date.className = 'expense-row__date';
      date.textContent = expense && expense.date != null ? String(expense.date) : '';

      const amount = document.createElement('span');
      amount.className = 'expense-row__amount';
      amount.textContent = formatAmount(expense ? expense.amount : 0);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn btn--delete';
      remove.textContent = 'Delete';
      if (expense && expense.id != null) {
        remove.setAttribute('data-id', String(expense.id));
      }
      remove.setAttribute(
        'aria-label',
        'Delete ' + (expense && expense.category != null ? String(expense.category) : 'expense')
      );

      details.appendChild(category);
      details.appendChild(date);
      row.appendChild(details);
      row.appendChild(amount);
      row.appendChild(remove);
      list.appendChild(row);
    });
  }

  if (emptyState) {
    if (sorted.length === 0) {
      emptyState.textContent = 'No expenses yet';
    }
    emptyState.hidden = sorted.length > 0;
  }
}

/**
 * Re-render the total and the list after a change (Requirement 2.6).
 * @param {Array<object>} expenses
 */
function renderAll(expenses) {
  renderTotal(expenses);
  renderList(expenses);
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
 * Handle a Delete click: remove the expense by id, save the list and
 * re-render the total and the list so the deleted expense is left out of
 * both (Requirements 3.2, 3.3, 3.4).
 * @param {string} id
 * @returns {object|null} the delete result, or null when nothing matched.
 */
function handleDelete(id) {
  const result = deleteExpense(loadExpenses(), id);
  if (result.removed) {
    renderAll(result.expenses);
  }
  return result.removed ? result : null;
}

/**
 * Wire the add form to the Save handler and the list to the Delete buttons.
 */
function initPage() {
  if (typeof document === 'undefined') {
    return;
  }

  /* Load the saved expenses and render the total and the list on open
     (Requirements 2.3, 2.7, 4.2). */
  renderAll(loadExpenses());

  /* One delegated listener on the list handles every row's Delete button,
     including rows rendered later (Requirement 3.1). */
  const list = document.getElementById('expense-list');
  if (list && typeof list.addEventListener === 'function') {
    list.addEventListener('click', function (event) {
      const target = event && event.target;
      if (!target || typeof target.closest !== 'function') {
        return;
      }
      const button = target.closest('.btn--delete');
      if (!button || !list.contains(button)) {
        return;
      }
      const id = button.getAttribute('data-id');
      if (id != null) {
        handleDelete(id);
      }
    });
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
    deleteExpense,
    handleSave,
    handleDelete,
    formatAmount,
    monthKey,
    currentMonthKey,
    sumThisMonth,
    sortExpenses,
    renderTotal,
    renderList,
    renderAll,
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
    deleteExpense,
    handleSave,
    handleDelete,
    formatAmount,
    monthKey,
    currentMonthKey,
    sumThisMonth,
    sortExpenses,
    renderTotal,
    renderList,
    renderAll,
  };
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
  } else {
    initPage();
  }
}
