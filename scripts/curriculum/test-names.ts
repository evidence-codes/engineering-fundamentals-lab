export function extractTestNames(language: 'go' | 'rust' | 'typescript', source: string): string[] {
  if (language === 'go') return [...source.matchAll(/^func (Test\w+)\(t \*testing\.T\)/gm)].map(m => m[1]);
  if (language === 'rust') return [...source.matchAll(/#\[(?:tokio::)?test\]\s*(?:#\[[^\]]*\]\s*)*(?:async\s+)?fn (\w+)/g)].map(m => m[1]);
  return [...source.matchAll(/^\s*test\(\s*(['"`])((?:\\.|(?!\1).)+)\1/gm)].map(m => m[2].replace(/\\(.)/g, '$1'));
}
