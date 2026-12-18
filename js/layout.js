import { VERSION } from './version.js';

async function include(element) {
  const url = element.dataset.include;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    element.innerHTML = await response.text();
  } catch (error) {
    console.error(`加载 ${url} 失败：`, error);
  }
}

document.querySelectorAll('[data-include]').forEach(include);
document.querySelectorAll('[data-version]').forEach((element) => {
  element.textContent = `版本号：${VERSION}`;
});
