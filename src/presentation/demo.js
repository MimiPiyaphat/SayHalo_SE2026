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

export function previewSession(targetSeconds = 180) {
  const start = performance.now()
  return {
    preview: true,
    elapsed: () => Math.floor(targetSeconds * 102 / 180) + Math.floor((performance.now() - start) / 1000),
    read: () => Math.random() / 9,
    finish: () => Promise.resolve(),
  }
}
