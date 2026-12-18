import { runAll, summarize } from './testRunner.js';

const summary = document.getElementById('test-summary');
const results = document.getElementById('test-results');
const rerunButton = document.getElementById('rerun');

const format = (value) =>
  typeof value === 'number' && Number.isFinite(value) ? String(Number(value.toPrecision(10))) : String(value);

function createElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function createRow(cells, className) {
  const row = createElement('tr', undefined, className);
  row.append(...cells.map((text) => createElement('td', text)));
  return row;
}

function renderSection({ title, note, checks, pass }) {
  const table = createElement('table');
  const head = createElement('tr');
  head.append(...['项目', '期望', '实际', '结果'].map((text) => createElement('th', text)));
  table.append(
    head,
    ...checks.map(({ name, expected, actual, pass: checkPass }) =>
      createRow([name, format(expected), format(actual), checkPass ? '✓' : '✗'], checkPass ? '' : 'fail')
    )
  );

  const body = createElement('div');
  if (note) body.append(createElement('p', note, 'test-note'));
  body.append(table);

  const details = createElement('details', undefined, pass ? 'test-case' : 'test-case fail');
  details.open = !pass;
  details.append(createElement('summary', `${pass ? '✓' : '✗'} ${title}`), body);
  return details;
}

function run() {
  const sections = runAll();
  const { sectionTotal, sectionFailed, checkTotal, checkFailed } = summarize(sections);
  summary.textContent = sectionFailed
    ? `有 ${sectionFailed} 组未通过（共 ${sectionTotal} 组；${checkFailed}/${checkTotal} 项检查失败）`
    : `全部通过：${sectionTotal} 组，${checkTotal} 项检查`;
  summary.className = sectionFailed ? 'fail' : '';
  results.replaceChildren(...sections.map(renderSection));
}

rerunButton.addEventListener('click', run);
run();
