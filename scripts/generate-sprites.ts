import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const PROMPTS_PATH = path.join(ROOT, 'docs', 'sprite-generation', 'PROMPTS-SPRITES.md');
const GENERATED_ROOT = path.join(ROOT, 'generatedSprites');
const DEFAULT_MODEL = 'gemini-2.5-flash-image';
const FALLBACK_MODELS = [
  'gemini-2.5-flash-image',
  'gemini-3.1-flash-image-preview',
  'gemini-3-pro-image-preview',
  'nano-banana-pro-preview',
];

const PHASES_BY_ACTION: Record<string, string[]> = {
  walk: ['walk_loop_01', 'walk_loop_02', 'walk_loop_03', 'walk_loop_04', 'walk_loop_05', 'walk_loop_06'],
  skid: ['skid_enter', 'skid_hold', 'skid_exit'],
  climb: ['climb_enter', 'climb_loop_01', 'climb_loop_02', 'climb_exit'],
  attack: ['attack_windup', 'attack_strike_01', 'attack_strike_02', 'attack_recovery_01', 'attack_recovery_02'],
  crouch: ['crouch_enter', 'crouch_hold', 'crouch_exit'],
  crawl: ['crawl_start', 'crawl_loop_01', 'crawl_loop_02', 'crawl_stop'],
};

const DEFAULT_ACTIONS = Object.keys(PHASES_BY_ACTION);

interface CliOptions {
  actions: string[];
  model: string;
  overwrite: boolean;
  dryRun: boolean;
}

function normalizeModelName(model: string): string {
  return model.startsWith('models/') ? model.slice('models/'.length) : model;
}

interface PromptContext {
  characterIdentity: string;
  referenceInstruction: string;
  backgroundInstruction: string;
  negativePrompt: string;
  consistencySuffix: string;
  phases: Record<string, string>;
}

function parseArgs(argv: string[]): CliOptions {
  let actions = [...DEFAULT_ACTIONS];
  let model = DEFAULT_MODEL;
  let overwrite = false;
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--action' && argv[i + 1]) {
      actions = argv[++i].split(',').map((v) => v.trim()).filter(Boolean);
    } else if (arg.startsWith('--action=')) {
      actions = arg.split('=')[1].split(',').map((v) => v.trim()).filter(Boolean);
    } else if (arg === '--model' && argv[i + 1]) {
      model = argv[++i];
    } else if (arg.startsWith('--model=')) {
      model = arg.split('=')[1];
    } else if (arg === '--overwrite') {
      overwrite = true;
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--help') {
      printUsageAndExit(0);
    }
  }

  for (const action of actions) {
    if (!PHASES_BY_ACTION[action]) {
      throw new Error(`Unknown action "${action}". Valid actions: ${Object.keys(PHASES_BY_ACTION).join(', ')}`);
    }
  }

  return { actions, model, overwrite, dryRun };
}

function printUsageAndExit(exitCode: number): never {
  console.log(
    [
      'Usage: tsx scripts/generate-sprites.ts [options]',
      '',
      'Options:',
      '  --action walk,skid,climb,attack,crouch,crawl   Comma-separated action list',
      `  --model ${DEFAULT_MODEL}                        Gemini model name`,
      '  --overwrite                                     Regenerate existing output files',
      '  --dry-run                                       Print prompts and skip API calls',
      '  --help                                          Show this help',
      '',
      'Environment:',
      '  GEMINI_API_KEY   Required unless --dry-run is used',
    ].join('\n')
  );
  process.exit(exitCode);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getSectionByPrefix(markdown: string, headingPrefix: string): string {
  const lines = markdown.split(/\r?\n/);
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('## ') && lines[i].slice(3).startsWith(headingPrefix)) {
      start = i + 1;
      break;
    }
  }
  if (start === -1) {
    throw new Error(`Missing section starting with "## ${headingPrefix}" in ${PROMPTS_PATH}`);
  }
  let end = lines.length;
  for (let i = start; i < lines.length; i++) {
    if (lines[i].startsWith('## ')) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

function getFirstTextCodeBlock(section: string, label: string): string {
  const blockMatch = section.match(/```text\r?\n([\s\S]*?)\r?\n```/m);
  if (!blockMatch) {
    throw new Error(`Missing text code block in section "${label}"`);
  }
  return blockMatch[1].trim();
}

async function loadPromptContext(): Promise<PromptContext> {
  const markdown = await fs.readFile(PROMPTS_PATH, 'utf8');
  const phases: Record<string, string> = {};
  const phaseRegex = /^###\s+([a-z0-9_]+)\n```text\n([\s\S]*?)\n```/gm;
  let match: RegExpExecArray | null;
  while ((match = phaseRegex.exec(markdown)) !== null) {
    phases[match[1]] = match[2].trim();
  }

  return {
    characterIdentity: getFirstTextCodeBlock(getSectionByPrefix(markdown, 'Character Identity'), 'Character Identity'),
    referenceInstruction: getFirstTextCodeBlock(getSectionByPrefix(markdown, 'Reference Instruction'), 'Reference Instruction'),
    backgroundInstruction: getFirstTextCodeBlock(getSectionByPrefix(markdown, 'Background'), 'Background'),
    negativePrompt: getFirstTextCodeBlock(getSectionByPrefix(markdown, 'Negative Prompt'), 'Negative Prompt'),
    consistencySuffix: getFirstTextCodeBlock(getSectionByPrefix(markdown, 'Global Consistency Suffix'), 'Global Consistency Suffix'),
    phases,
  };
}

function buildPrompt(context: PromptContext, phaseId: string): string {
  const phasePrompt = context.phases[phaseId];
  if (!phasePrompt) {
    throw new Error(`No prompt block found for phase "${phaseId}" in ${PROMPTS_PATH}`);
  }
  return [
    context.referenceInstruction,
    context.characterIdentity,
    phasePrompt,
    context.backgroundInstruction,
    context.consistencySuffix,
    'Output exactly one single character frame image, not a spritesheet, no multiple poses.',
  ].join('\n\n');
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function getReferenceCandidates(): string[] {
  return [
    path.join(ROOT, 'fatmanSprites', 'idle', 'Fatman_idle 2', '3_01', 'Fatman_idle 2', '3_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'run', 'Fatman_Run 2', '5_01', 'Fatman_Run 2', '5_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'jump', 'Fatman_Jump 3', '5_01', 'Fatman_Jump 3', '5_0001.png'),
  ];
}

async function buildReferenceSheet(): Promise<Buffer> {
  const candidates = getReferenceCandidates();
  const existing: string[] = [];
  for (const candidate of candidates) {
    if (await fileExists(candidate)) {
      existing.push(candidate);
    }
  }
  if (existing.length === 0) {
    throw new Error('No reference images found in fatmanSprites');
  }

  const tiles = await Promise.all(
    existing.map(async (filePath) =>
      sharp(filePath)
        .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer()
    )
  );

  const width = tiles.length * 512;
  return sharp({
    create: {
      width,
      height: 512,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(tiles.map((input, index) => ({ input, left: index * 512, top: 0 })))
    .png()
    .toBuffer();
}

function extToMime(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  return 'image/png';
}

async function callGeminiImage(
  apiKey: string,
  model: string,
  prompt: string,
  negativePrompt: string,
  referenceSheet: Buffer
): Promise<Buffer> {
  const normalizedModel = normalizeModelName(model);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(normalizedModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `${prompt}\n\nNegative prompt constraints:\n${negativePrompt}`,
          },
          {
            inline_data: {
              mime_type: 'image/png',
              data: referenceSheet.toString('base64'),
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['IMAGE', 'TEXT'],
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${text}`);
  }

  const json = await response.json() as any;
  const parts = json?.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find((part: any) => part?.inlineData?.data || part?.inline_data?.data);
  if (!imagePart) {
    const textPart = parts.find((part: any) => typeof part?.text === 'string');
    throw new Error(`No image returned by Gemini. Text response: ${textPart?.text ?? 'none'}`);
  }

  const data = imagePart.inlineData?.data ?? imagePart.inline_data?.data;
  return Buffer.from(data, 'base64');
}

async function saveOutput(action: string, phaseId: string, imageBuffer: Buffer, overwrite: boolean): Promise<boolean> {
  const actionDir = path.join(GENERATED_ROOT, action);
  await fs.mkdir(actionDir, { recursive: true });
  const outputPath = path.join(actionDir, `${phaseId}.png`);
  if (!overwrite && await fileExists(outputPath)) {
    console.log(`  SKIP existing: ${path.relative(ROOT, outputPath)}`);
    return false;
  }
  await fs.writeFile(outputPath, imageBuffer);
  console.log(`  saved: ${path.relative(ROOT, outputPath)}`);
  return true;
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const context = await loadPromptContext();
  const referenceSheet = await buildReferenceSheet();
  const apiKey = process.env.GEMINI_API_KEY ?? '';

  if (!opts.dryRun && !apiKey) {
    throw new Error('GEMINI_API_KEY is required (or run with --dry-run)');
  }

  const requestedModel = normalizeModelName(opts.model);
  console.log(`Generating actions: ${opts.actions.join(', ')}`);
  console.log(`Model: ${requestedModel}`);
  console.log(`Mode: ${opts.dryRun ? 'dry-run' : 'live generation'}\n`);

  let generatedCount = 0;
  for (const action of opts.actions) {
    const phases = PHASES_BY_ACTION[action];
    console.log(`Action: ${action}`);
    for (const phaseId of phases) {
      const prompt = buildPrompt(context, phaseId);
      if (opts.dryRun) {
        console.log(`\n--- ${phaseId} ---\n${prompt}\n`);
        continue;
      }
      let image: Buffer | null = null;
      const modelsToTry = [requestedModel, ...FALLBACK_MODELS.filter((m) => m !== requestedModel)];
      let lastError: unknown = null;
      for (const modelName of modelsToTry) {
        try {
          image = await callGeminiImage(apiKey, modelName, prompt, context.negativePrompt, referenceSheet);
          break;
        } catch (error) {
          lastError = error;
          const message = String(error);
          const isRetryableModelIssue =
            message.includes('404') ||
            message.includes('RESOURCE_EXHAUSTED') ||
            message.includes('429');
          if (!isRetryableModelIssue) {
            throw error;
          }
          console.warn(`  model unavailable or quota limited: ${modelName}`);
        }
      }
      if (!image) {
        throw lastError instanceof Error ? lastError : new Error(String(lastError));
      }
      const written = await saveOutput(action, phaseId, image, opts.overwrite);
      if (written) {
        generatedCount += 1;
      }
    }
    console.log('');
  }

  if (!opts.dryRun) {
    console.log(`Done. Generated ${generatedCount} frame(s).`);
    console.log('Next: run `npm run build:sprites` to pack generated frames.');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
