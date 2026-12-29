export const sample = {
  topic: 'Why did you survey only first-year students?',
  targetSeconds: 180,
  cues: [
    ['Research question', 'First-year experience'],
    [
      'Demographics — First-year student sample group',
      'Method — Online survey & short follow-up',
      'Sample limitations — Scope & generalizability',
    ],
    ['Key findings', 'Next steps — Include other year groups'],
  ],
}

export function previewSession() {
  const start = performance.now()
  return {
    preview: true,
    elapsed: () => 102 + Math.floor((performance.now() - start) / 1000),
    read: () => Math.random() / 9,
    finish: () => Promise.resolve(),
  }
}
