import { runAll, summarize } from '../js/testRunner.js';

const sections = runAll();

for (const section of sections) {
  for (const check of section.checks.filter(({ pass }) => !pass)) {
    console.error(`✗ ${section.title} | ${check.name}: 期望 ${check.expected}，实际 ${check.actual}`);
  }
}

const { sectionTotal, sectionFailed, checkTotal, checkFailed } = summarize(sections);
console.log(`${sectionTotal} 组 ${checkTotal} 项检查，失败 ${checkFailed} 项（${sectionFailed} 组）`);

// 非零退出码会让 GitHub Actions 显示红叉
process.exitCode = checkFailed ? 1 : 0;
