import {
  applyFormConfiguration,
  readConfiguration,
  validateConfiguration,
} from './configuration.js';
import { calculate } from './calculate/index.js';
import { buildActualFormulas, buildLogicFormulas } from './formulas.js';
import { NEW_TWO_STAR_MODES } from './constants.js';
import { loadSettings } from './settings.js';

const settings = loadSettings();
const form = document.getElementById('config-form');
const outputs = {
  mirror: document.getElementById('mirror-lunacy-cost'),
  gacha: document.getElementById('gacha-lunacy-cost'),
  ratio: document.getElementById('cost-ratio'),
  newTwoStars: document.getElementById('new-two-star-count'),
  duplicateShards: document.getElementById('duplicate-shards'),
  exchanges: document.getElementById('directed-exchanges'),
  exchangeCost: document.getElementById('directed-exchange-cost'),
};
const DIGITS = { exchanges: 4 };
const placeholder = outputs.ratio.value;
const formulaPanels = {
  logic: document.getElementById('formula-logic-body'),
  actual: document.getElementById('formula-actual-body'),
};
const formulaPlaceholder = formulaPanels.actual.textContent;
const newTwoStarRow = outputs.newTwoStars.parentElement;
const newTwoStarModeSelect = form.elements.newTwoStarMode;

// 新二星折算为碎片时，新二星数不单独展示
function updateNewTwoStarRow() {
  newTwoStarRow.hidden = NEW_TWO_STAR_MODES[newTwoStarModeSelect.value].convertToShards;
}

const format = (value, digits = 2) =>
  Number.isFinite(value) ? value.toFixed(digits) : '无法计算';

function renderResult(result) {
  for (const key of Object.keys(outputs)) {
    outputs[key].value = format(result[key], DIGITS[key]);
  }
}

function renderFormulas(container, sections) {
  const elements = sections.flatMap(({ title, lines }) => {
    const heading = document.createElement('h3');
    heading.textContent = title;
    const paragraphs = lines.map(({ text }) => {
      const paragraph = document.createElement('p');
      paragraph.className = 'formula';
      paragraph.textContent = text;
      return paragraph;
    });
    return [heading, ...paragraphs];
  });
  container.replaceChildren(...elements);
}

function resetResult() {
  for (const output of Object.values(outputs)) {
    output.value = placeholder;
  }
  formulaPanels.actual.textContent = formulaPlaceholder;
}

function clearCustomValidity() {
  for (const element of form.elements) {
    element.setCustomValidity('');
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const configuration = readConfiguration(form);
  const errors = validateConfiguration(configuration, settings);
  if (errors.length > 0) {
    for (const { key, message } of errors) {
      form.elements[key].setCustomValidity(message);
    }
    form.reportValidity();
    return;
  }
  renderResult(calculate(configuration, settings));
  renderFormulas(formulaPanels.actual, buildActualFormulas(configuration, settings));
});

form.addEventListener('input', (event) => {
  event.target.setCustomValidity('');
});

form.addEventListener('change', (event) => {
  if (event.target === newTwoStarModeSelect) updateNewTwoStarRow();
});

form.addEventListener('reset', () => {
  clearCustomValidity();
  resetResult();
  setTimeout(updateNewTwoStarRow);
});

applyFormConfiguration(form, settings);
updateNewTwoStarRow();
renderFormulas(formulaPanels.logic, buildLogicFormulas());
