// 更新時のみローカルで使用。door/index.html の営業時間（臨時休業・更新日を含む）を
// 編集した後、node works/demos/aoi-to/sync.mjs で window にも静的に反映する。
import { readFile, writeFile } from 'node:fs/promises';

const source = new URL('door/index.html', import.meta.url);
const target = new URL('window/index.html', import.meta.url);
const [door, windowPage] = await Promise.all([source, target].map(file => readFile(file, 'utf8')));
const section = /<section class="hours"[^>]*>[\s\S]*?<\/section>/g;
const hours = door.match(section);
if (hours?.length !== 1 || windowPage.match(section)?.length !== 1) {
  throw new Error('営業時間の範囲を特定できません。各ページの section.hours を確認してください。');
}
const result = windowPage.replace(section, () => hours[0]);
if (result !== windowPage) await writeFile(target, result);

