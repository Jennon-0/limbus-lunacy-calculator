import {
  SETTINGS_SCHEMA,
  loadSettings,
  saveSettings,
  validateSettings,
} from './settings.js';

const form = document.getElementById('settings-form');
const fields = document.getElementById('settings-fields');
const message = document.getElementById('settings-message');

function createRow({ key, label, defaultValue, integer, min, minExclusive, note }, currentValue) {
  const row = document.createElement('div');
  row.className = 'setting';

  const paragraph = document.createElement('p');
  const labelElement = document.createElement('label');
  labelElement.htmlFor = `setting-${key}`;
  labelElement.textContent = `${label}：`;
  const input = document.createElement('input');
  input.id = `setting-${key}`;
  input.name = key;
  input.type = 'number';
  input.required = true;
  input.step = integer ? '1' : 'any';
  input.inputMode = integer ? 'numeric' : 'decimal';
  if (!minExclusive) input.min = min;
  input.defaultValue = String(defaultValue);
  input.value = String(currentValue);
  paragraph.append(labelElement, input);
  row.append(paragraph);

  if (note) {
    const noteElement = document.createElement('small');
    noteElement.textContent = note;
    row.append(noteElement);
  }
  return row;
}

function readValues() {
  return Object.fromEntries(
    SETTINGS_SCHEMA.map(({ key }) => [key, form.elements[key].valueAsNumber])
  );
}

const current = loadSettings();
fields.append(...SETTINGS_SCHEMA.map((field) => createRow(field, current[field.key])));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = readValues();
  const errors = validateSettings(values);
  if (errors.length > 0) {
    for (const { key, message: text } of errors) {
      form.elements[key].setCustomValidity(text);
    }
    form.reportValidity();
    return;
  }
  try {
    saveSettings(values);
    message.textContent = '已保存，回到主页后生效。';
  } catch (error) {
    console.error(error);
    message.textContent = '保存失败：浏览器不允许使用本地存储。';
  }
});

form.addEventListener('input', (event) => {
  event.target.setCustomValidity('');
  message.textContent = '';
});

form.addEventListener('reset', () => {
  for (const element of form.elements) element.setCustomValidity('');
  message.textContent = '已填入默认值，点“保存”后生效。';
});
