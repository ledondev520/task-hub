// Reopen the decision page with the selection saved before an edit of the same report.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

test('キー: 同じレポートの末尾の項目を消しても、x で残った最後の項目をチェックできる', () => {
  const card = '1'
  const reported = '2026-11-03T00:00:00Z'
  const saved = { card, reported, at: 2, open: [], y: 0, sent: '0', text: '', start: 0, end: 0 }
  const box = { dataset: { sent: '0' }, value: '', setSelectionRange() {}, addEventListener() {} }
  const keys = { dataset: { keys: JSON.stringify([{ key: 'x', do: 'tick' }]) }, open: false, addEventListener() {} }
  const clicked: number[] = []
  const marked: boolean[] = []
  const items = [0, 1].map(i => ({
    closest: () => ({ classList: { toggle: (_: string, on: boolean) => { marked[i] = on } }, scrollIntoView() {} }),
    click: () => clicked.push(i),
  }))
  let press: (event: object) => void
  const document = {
    body: { dataset: { card, reported } }, hasFocus: () => true,
    getElementById: (id: string) => id === 'box' ? box : id === 'keys' ? keys : null,
    querySelector: () => null,
    querySelectorAll: (q: string) => q === 'input[data-item]' ? items : [],
    addEventListener(name: string, fn: typeof press) { if (name === 'keydown') press = fn },
  }
  runInNewContext(readFileSync(new URL('../media/decide.js', import.meta.url), 'utf8'), {
    document, window: { scrollTo() {}, addEventListener() {} }, clearTimeout,
    acquireVsCodeApi: () => ({ getState: () => saved, setState() {} }),
  })
  press!({ key: 'x', preventDefault() {} })
  assert.deepEqual(marked, [false, true])
  assert.deepEqual(clicked, [1])
})
