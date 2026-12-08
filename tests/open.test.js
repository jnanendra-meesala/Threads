'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

/**
 * Read the page's markup once. These checks are about what the page holds
 * when it is opened at `/`, so they read `index.html` as the browser would
 * receive it (Requirements 5.1, 5.2, 5.3).
 */
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

/**
 * Return the opening tag of the element with the given id, or null.
 * @param {string} id
 * @returns {string|null}
 */
function tagWithId(id) {
  const pattern = new RegExp('<[a-zA-Z][^>]*\\bid="' + id + '"[^>]*>');
  const match = pattern.exec(html);
  return match ? match[0] : null;
}

test('the page holds the total at the top', () => {
  assert.ok(tagWithId('total-amount'), 'the page has a #total-amount element');
  assert.ok(tagWithId('total-month'), 'the page has a #total-month element');
});

test('the page holds the add form with amount, category and date fields and a Save button', () => {
  assert.ok(tagWithId('expense-form'), 'the page has the add form');
  assert.ok(tagWithId('amount'), 'the form has an amount field');
  assert.ok(tagWithId('category'), 'the form has a category field');
  assert.ok(tagWithId('date'), 'the form has a date field');
  assert.ok(tagWithId('save-button'), 'the form has a Save button');
  assert.match(html, /<button[^>]*type="submit"[^>]*>\s*Save\s*<\/button>/);
});

test('the page holds the expense list', () => {
  assert.ok(tagWithId('expense-list'), 'the page has the expense list');
});

test('the total, the form and the list are in that order', () => {
  const total = html.indexOf('id="total-amount"');
  const form = html.indexOf('id="expense-form"');
  const list = html.indexOf('id="expense-list"');
  assert.ok(total !== -1 && form !== -1 && list !== -1, 'all three are present');
  assert.ok(total < form, 'the total comes before the form');
  assert.ok(form < list, 'the form comes before the list');
});

test('every field has a label', () => {
  ['amount', 'category', 'date'].forEach(function (id) {
    const label = new RegExp('<label[^>]*\\bfor="' + id + '"[^>]*>').exec(html);
    assert.ok(label, 'the ' + id + ' field has a <label for="' + id + '">');
  });
});

test('the page has no sign-in element', () => {
  assert.doesNotMatch(html, /type="password"/i);
  assert.doesNotMatch(html, /\b(sign[\s-]?in|log[\s-]?in|login)\b/i);
});

test('the page loads app.js so it renders on open', () => {
  assert.match(html, /<script[^>]*src="app\.js"[^>]*><\/script>/);
});

test('the form saves with Enter and the list is keyboard operable', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  /* Enter in a field submits the form, which the page handles on submit. */
  assert.match(app, /addEventListener\(\s*'submit'/);
  /* Delete buttons are real buttons, so Enter and Space activate them. */
  assert.match(app, /createElement\(\s*'button'\s*\)/);
  assert.match(app, /\.className\s*=\s*'btn btn--delete'/);
});
