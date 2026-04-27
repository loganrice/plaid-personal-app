export type ExtractedDoc = {
  title: string;
  body: string;
  sourcePath: string;
};

const DOC_BLOCK_PATTERN = /\/\*\*([\s\S]*?)\*\//g;

export function extractDocsFromTestSource(source: string, sourcePath: string): ExtractedDoc[] {
  const docs: ExtractedDoc[] = [];

  for (const match of source.matchAll(DOC_BLOCK_PATTERN)) {
    const rawBlock = match[1] ?? '';
    const lines = rawBlock
      .split('\n')
      .map((line) => line.replace(/^\s*\* ?/, '').trimEnd());

    const titleLine = lines.find((line) => line.startsWith('@doc-title '));
    const docStart = lines.findIndex((line) => line === '@doc');

    if (!titleLine || docStart === -1) continue;

    const title = titleLine.replace('@doc-title ', '').trim();
    const body = lines
      .slice(docStart + 1)
      .join('\n')
      .trim();

    docs.push({ title, body, sourcePath });
  }

  return docs;
}

export function renderDocsMarkdown(docs: ExtractedDoc[]): string {
  return docs
    .map((doc) => `## ${doc.title}\n\n${doc.body}\n\n_Source: ${doc.sourcePath}_`)
    .join('\n\n');
}
