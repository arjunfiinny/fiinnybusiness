/**
 * FIINNY AI Advisor — Knowledge Base Ingestion Script
 *
 * Reads all .md files from ai-advisor/knowledge-base/, chunks them by section,
 * embeds them with Vertex AI text-embedding-004 (free tier), and uploads the
 * resulting vector index to Firebase Storage so the Cloud Function can query it.
 *
 * Usage (from the functions/ directory):
 *   STORAGE_BUCKET=karanarjun-pvt-ltd.firebasestorage.app npx tsx scripts/indexKnowledgeBase.ts
 *
 * Requirements:
 *   - `gcloud auth application-default login` already run (ADC)
 *   - STORAGE_BUCKET env var (e.g. karanarjun-pvt-ltd.firebasestorage.app)
 *     If omitted, the script writes output locally and prints upload instructions.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';
import { execSync } from 'child_process';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';

// ─── Config ──────────────────────────────────────────────────────────────────

const STORAGE_BUCKET = process.env.STORAGE_BUCKET || '';
const GCP_PROJECT = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || 'karanarjun-pvt-ltd';
const EMBED_MODEL = 'text-embedding-004';
const EMBED_DIMENSIONS = 768;
const MAX_TOKENS_PER_CHUNK = 600;   // ~460 words
const CHUNK_OVERLAP_LINES = 3;      // lines carried over from previous chunk at boundaries
const EMBED_BATCH_SIZE = 50;        // chunks per OpenAI API call
const INDEX_PATH = 'ai-kb/index.json';
const META_PATH = 'ai-kb/index-meta.json';

// Path to knowledge base, relative to project root (parent of functions/)
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const KB_DIR = path.join(PROJECT_ROOT, 'ai-advisor', 'knowledge-base');
const LOCAL_OUTPUT_DIR = path.join(PROJECT_ROOT, 'ai-kb-output');

// ─── Types ───────────────────────────────────────────────────────────────────

interface DocMeta {
  title: string;
  module: string;
  page?: string;
  document_type: string;
  route: string | null;
  roles: string[];
  keywords: string[];
  source_files?: string[];
  version?: number;
}

interface VectorChunk {
  id: string;
  text: string;
  embedding: number[];
  metadata: {
    title: string;
    module: string;
    document_type: string;
    route: string | null;
    roles: string[];
    keywords: string[];
    source_file: string;
    chunk_index: number;
    total_chunks_in_doc: number;
  };
}

interface IndexFile {
  version: string;
  generated_at: string;
  total_chunks: number;
  chunks: VectorChunk[];
}

interface IndexMeta {
  version: string;
  generated_at: string;
  total_chunks: number;
  total_docs: number;
}

// ─── YAML frontmatter parser (no external deps) ───────────────────────────────

function parseFrontmatter(raw: string): { meta: Partial<DocMeta>; body: string } {
  if (!raw.startsWith('---\n')) return { meta: {}, body: raw };
  const end = raw.indexOf('\n---\n', 4);
  if (end === -1) return { meta: {}, body: raw };

  const yamlText = raw.slice(4, end);
  const body = raw.slice(end + 5);
  const meta: Record<string, unknown> = {};

  let currentKey = '';
  let inArray = false;
  const arrayValues: string[] = [];

  for (const line of yamlText.split('\n')) {
    if (line.startsWith('  - ')) {
      if (inArray) arrayValues.push(line.slice(4).trim());
    } else if (line.includes(':')) {
      if (inArray && currentKey) {
        meta[currentKey] = [...arrayValues];
        arrayValues.length = 0;
        inArray = false;
      }
      const colonIdx = line.indexOf(':');
      const key = line.slice(0, colonIdx).trim();
      const value = line.slice(colonIdx + 1).trim();
      currentKey = key;
      if (value === '') {
        inArray = true;
      } else {
        meta[key] = value === 'null' ? null : value;
        inArray = false;
      }
    }
  }
  if (inArray && currentKey) meta[currentKey] = [...arrayValues];

  return { meta: meta as Partial<DocMeta>, body };
}

// ─── Tokeniser (approximate token count) ─────────────────────────────────────

function approxTokenCount(text: string): number {
  // OpenAI tokeniser averages ~1.3 tokens per word for English
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.ceil(words * 1.3);
}

// ─── Chunker ─────────────────────────────────────────────────────────────────

function chunkDocument(body: string): string[] {
  const lines = body.split('\n');
  const rawChunks: string[] = [];

  let buffer: string[] = [];
  let overlapCarry: string[] = [];

  for (const line of lines) {
    if (line.startsWith('## ') && buffer.length > 0) {
      // Flush current buffer as a chunk
      const text = buffer.join('\n').trim();
      if (text) rawChunks.push(text);
      // Carry last N non-empty lines for overlap
      overlapCarry = buffer
        .filter(l => l.trim())
        .slice(-CHUNK_OVERLAP_LINES);
      buffer = [...overlapCarry, line];
    } else {
      buffer.push(line);
    }

    // Split oversized buffers at paragraph boundaries
    if (approxTokenCount(buffer.join('\n')) > MAX_TOKENS_PER_CHUNK) {
      const paraBreak = findLastParagraphBreak(buffer);
      if (paraBreak > 0) {
        const text = buffer.slice(0, paraBreak).join('\n').trim();
        if (text) rawChunks.push(text);
        overlapCarry = buffer
          .slice(0, paraBreak)
          .filter(l => l.trim())
          .slice(-CHUNK_OVERLAP_LINES);
        buffer = [...overlapCarry, ...buffer.slice(paraBreak)];
      }
    }
  }

  const remaining = buffer.join('\n').trim();
  if (remaining) rawChunks.push(remaining);

  return rawChunks.filter(c => approxTokenCount(c) > 10);
}

function findLastParagraphBreak(lines: string[]): number {
  for (let i = lines.length - 1; i > 0; i--) {
    if (lines[i].trim() === '' && lines[i - 1].trim() !== '') return i;
  }
  return Math.floor(lines.length / 2);
}

// ─── File walker ─────────────────────────────────────────────────────────────

function walkDir(dir: string): string[] {
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkDir(full));
    } else if (entry.name.endsWith('.md') && entry.name !== 'README.md') {
      files.push(full);
    }
  }
  return files;
}

// ─── Vertex AI embedding call ────────────────────────────────────────────────

function getADCToken(): string {
  return execSync('gcloud auth application-default print-access-token').toString().trim();
}

function embedBatch(texts: string[], accessToken: string): Promise<number[][]> {
  return new Promise((resolve, reject) => {
    const instances = texts.map(content => ({ content, task_type: 'RETRIEVAL_DOCUMENT' }));
    const body = JSON.stringify({ instances });
    const options = {
      hostname: 'us-central1-aiplatform.googleapis.com',
      path: `/v1/projects/${GCP_PROJECT}/locations/us-central1/publishers/google/models/${EMBED_MODEL}:predict`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Length': Buffer.byteLength(body),
      },
    };
    const req = https.request(options, res => {
      let data = '';
      res.on('data', chunk => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) {
            reject(new Error(`Vertex AI error: ${parsed.error.message}`));
            return;
          }
          const embeddings: number[][] = parsed.predictions.map(
            (p: { embeddings: { values: number[] } }) => p.embeddings.values,
          );
          resolve(embeddings);
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ─── Firebase Storage upload ──────────────────────────────────────────────────

async function tryUpload(indexJson: string, metaJson: string): Promise<boolean> {
  if (!STORAGE_BUCKET) return false;
  try {
    if (!getApps().length) initializeApp();
    const bucket = getStorage().bucket(STORAGE_BUCKET);

    console.log(`  Uploading index to gs://${STORAGE_BUCKET}/${INDEX_PATH} …`);
    await bucket.file(INDEX_PATH).save(Buffer.from(indexJson, 'utf8'), {
      metadata: { contentType: 'application/json' },
    });

    console.log(`  Uploading meta to gs://${STORAGE_BUCKET}/${META_PATH} …`);
    await bucket.file(META_PATH).save(Buffer.from(metaJson, 'utf8'), {
      metadata: { contentType: 'application/json' },
    });

    return true;
  } catch (err) {
    console.warn('  Firebase Storage upload failed:', (err as Error).message);
    return false;
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  let accessToken: string;
  try {
    accessToken = getADCToken();
  } catch {
    console.error('Error: could not get ADC token. Run: gcloud auth application-default login');
    process.exit(1);
  }

  console.log(`\n🔍 Scanning knowledge base at: ${KB_DIR}\n`);

  const mdFiles = walkDir(KB_DIR);
  console.log(`Found ${mdFiles.length} markdown files.\n`);

  // Parse and chunk all documents
  const allChunks: Array<{ text: string; meta: Partial<DocMeta>; sourceFile: string }> = [];

  for (const filePath of mdFiles) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const { meta, body } = parseFrontmatter(raw);

    if (!meta.title) {
      console.log(`  Skipping (no frontmatter): ${path.relative(PROJECT_ROOT, filePath)}`);
      continue;
    }

    const chunks = chunkDocument(body);
    const relPath = path.relative(PROJECT_ROOT, filePath);
    console.log(`  ${meta.title} → ${chunks.length} chunk(s)  [${relPath}]`);

    for (const chunkText of chunks) {
      allChunks.push({ text: chunkText, meta, sourceFile: relPath });
    }
  }

  console.log(`\n📦 Total chunks to embed: ${allChunks.length}`);
  const estimatedCost = ((allChunks.reduce((s, c) => s + approxTokenCount(c.text), 0) / 1_000_000) * 0.02).toFixed(4);
  console.log(`💰 Estimated OpenAI cost: ~$${estimatedCost}\n`);

  // Embed in batches
  const vectorChunks: VectorChunk[] = [];
  const docChunkCounts: Record<string, number> = {};
  for (const c of allChunks) {
    const key = c.sourceFile;
    docChunkCounts[key] = (docChunkCounts[key] ?? 0) + 1;
  }

  for (let i = 0; i < allChunks.length; i += EMBED_BATCH_SIZE) {
    const batch = allChunks.slice(i, i + EMBED_BATCH_SIZE);
    const pct = Math.round(((i + batch.length) / allChunks.length) * 100);
    process.stdout.write(`  Embedding batch ${Math.ceil(i / EMBED_BATCH_SIZE) + 1} / ${Math.ceil(allChunks.length / EMBED_BATCH_SIZE)} (${pct}%) …`);

    const embeddings = await embedBatch(batch.map(c => c.text), accessToken);
    console.log(' done');

    batch.forEach((c, batchIdx) => {
      const globalIdx = i + batchIdx;
      const docKey = c.sourceFile;
      const chunkIndexInDoc = allChunks
        .slice(0, globalIdx)
        .filter(x => x.sourceFile === docKey).length;

      vectorChunks.push({
        id: `${docKey.replace(/[^a-z0-9]/gi, '-')}-chunk-${chunkIndexInDoc}`,
        text: c.text,
        embedding: embeddings[batchIdx],
        metadata: {
          title: c.meta.title ?? 'Untitled',
          module: c.meta.module ?? 'General',
          document_type: c.meta.document_type ?? 'page_guide',
          route: c.meta.route ?? null,
          roles: Array.isArray(c.meta.roles) ? c.meta.roles : [],
          keywords: Array.isArray(c.meta.keywords) ? c.meta.keywords : [],
          source_file: docKey,
          chunk_index: chunkIndexInDoc,
          total_chunks_in_doc: docChunkCounts[docKey] ?? 1,
        },
      });
    });

    // Small delay between batches to stay within rate limits
    if (i + EMBED_BATCH_SIZE < allChunks.length) {
      await new Promise(r => setTimeout(r, 200));
    }
  }

  // Build output files
  const version = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  const generatedAt = new Date().toISOString();

  const indexFile: IndexFile = {
    version,
    generated_at: generatedAt,
    total_chunks: vectorChunks.length,
    chunks: vectorChunks,
  };

  const metaFile: IndexMeta = {
    version,
    generated_at: generatedAt,
    total_chunks: vectorChunks.length,
    total_docs: mdFiles.length,
  };

  const indexJson = JSON.stringify(indexFile);
  const metaJson = JSON.stringify(metaFile, null, 2);

  // Always write locally first
  if (!fs.existsSync(LOCAL_OUTPUT_DIR)) fs.mkdirSync(LOCAL_OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(LOCAL_OUTPUT_DIR, 'index.json'), indexJson, 'utf8');
  fs.writeFileSync(path.join(LOCAL_OUTPUT_DIR, 'index-meta.json'), metaJson, 'utf8');
  console.log(`\n✅ Written locally:`);
  console.log(`   ${path.join(LOCAL_OUTPUT_DIR, 'index.json')}  (${(Buffer.byteLength(indexJson) / 1024).toFixed(0)} KB)`);
  console.log(`   ${path.join(LOCAL_OUTPUT_DIR, 'index-meta.json')}`);

  // Try Firebase Storage upload
  console.log('\n☁️  Uploading to Firebase Storage …');
  const uploaded = await tryUpload(indexJson, metaJson);

  if (uploaded) {
    console.log(`\n✅ Upload complete. Version: ${version}`);
    console.log(`   gs://${STORAGE_BUCKET}/${INDEX_PATH}`);
    console.log(`   gs://${STORAGE_BUCKET}/${META_PATH}`);
  } else {
    console.log('\n⚠️  Could not upload automatically. Upload manually with:');
    console.log(`   gsutil cp ai-kb-output/index.json gs://${STORAGE_BUCKET || '<BUCKET>'}/${INDEX_PATH}`);
    console.log(`   gsutil cp ai-kb-output/index-meta.json gs://${STORAGE_BUCKET || '<BUCKET>'}/${META_PATH}`);
    console.log('\n   Or set STORAGE_BUCKET env var and ensure ADC is configured:');
    console.log('   gcloud auth application-default login');
  }

  console.log(`\n📊 Summary:`);
  console.log(`   Documents processed: ${mdFiles.length}`);
  console.log(`   Total chunks:        ${vectorChunks.length}`);
  console.log(`   Embedding model:     ${EMBED_MODEL} (${EMBED_DIMENSIONS}d)`);
  console.log(`   Index version:       ${version}\n`);
}

main().catch(err => {
  console.error('\n❌ Fatal error:', err);
  process.exit(1);
});
