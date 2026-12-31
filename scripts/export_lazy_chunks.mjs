import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import * as techMod from '../standards/src/data/tech_interview_data.js';
import * as hrMod from '../standards/src/data/hr_screening_data.js';
import * as bossMod from '../standards/src/data/boss_tasks.js';
import * as currMod from '../standards/src/data/curriculum_core.js';
import { BRYTHON_PRELUDE } from '../standards/src/data/brython_prelude.js';
import { buildIdeVerificationScript } from '../standards/src/data/ide_verifier_prelude.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function resolveOutDirArg(argv) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out-dir' && argv[i + 1]) {
      return path.resolve(argv[i + 1]);
    }
    if (argv[i].startsWith('--out-dir=')) {
      return path.resolve(argv[i].slice('--out-dir='.length));
    }
  }
  return path.join(rootDir, 'data', 'content', 'chunks');
}

function writeFileAtomicIfChanged(target, rawBytes) {
  if (fs.existsSync(target)) {
    const prev = fs.readFileSync(target);
    if (prev.equals(rawBytes)) return false;
  }
  const tmpTarget = path.join(
    path.dirname(target),
    `.${path.basename(target)}.${process.pid}.tmp`
  );
  try {
    fs.writeFileSync(tmpTarget, rawBytes);
    fs.renameSync(tmpTarget, target);
  } catch (err) {
    try {
      if (fs.existsSync(tmpTarget)) fs.unlinkSync(tmpTarget);
    } catch (_cleanupErr) {
      // ignore cleanup error
    }
    throw err;
  }
  return true;
}

const outDir = resolveOutDirArg(process.argv.slice(2));
fs.mkdirSync(outDir, { recursive: true });

const U_MARKER = '__PBA_IDE_USER_JSON_MARKER__';
const T_MARKER = '__PBA_IDE_TEST_JSON_MARKER__';

const verifierTemplate = buildIdeVerificationScript(U_MARKER, T_MARKER);
if (!verifierTemplate.includes(U_MARKER) || !verifierTemplate.includes(T_MARKER)) {
  throw new Error('ide_verifier_prelude.js must embed both uJsonLit and tJsonLit placeholders');
}

const chunks = {
  tech_interview: {
    TECH_INTERVIEW_STORE_KEY: techMod.TECH_INTERVIEW_STORE_KEY,
    TECH_INTERVIEW_STAGES: techMod.TECH_INTERVIEW_STAGES,
    TECH_INTERVIEW_CARDS: techMod.TECH_INTERVIEW_CARDS,
    TECH_STAGE_TASK_IDS: techMod.TECH_STAGE_TASK_IDS,
    TECH_STAGE_TASK_TITLES: techMod.TECH_STAGE_TASK_TITLES,
    TECH_STAGE_TASK_TOPICS: techMod.TECH_STAGE_TASK_TOPICS,
    TECH_STAGE_LESSON_PLAN: techMod.TECH_STAGE_LESSON_PLAN,
  },
  hr_screening: {
    HR_NOTES: hrMod.HR_NOTES,
    HR_PRACTICE_TASKS: hrMod.HR_PRACTICE_TASKS,
    HR_GENERAL_QUESTIONS: hrMod.HR_GENERAL_QUESTIONS,
    HR_PITCH_TEMPLATE: hrMod.HR_PITCH_TEMPLATE,
    HR_PITCH_TEMPLATE_MALE: hrMod.HR_PITCH_TEMPLATE_MALE,
    HR_KEYWORD_CARDS: hrMod.HR_KEYWORD_CARDS,
    HR_UNCOMFORTABLE_QUESTIONS: hrMod.HR_UNCOMFORTABLE_QUESTIONS,
    HR_QUESTIONS_TO_COMPANY: hrMod.HR_QUESTIONS_TO_COMPANY,
    HR_SCREENING_PATH: hrMod.HR_SCREENING_PATH,
  },
  boss_tasks: {
    MODULE_BOSS_TASKS: bossMod.MODULE_BOSS_TASKS,
    STAR_SCENARIOS: bossMod.STAR_SCENARIOS,
    MOCK_CURATED_TASK_IDS: bossMod.MOCK_CURATED_TASK_IDS,
  },
  curriculum: {
    CORE_QUESTIONS: currMod.CORE_QUESTIONS,
    ADVANCED_QUESTIONS: currMod.ADVANCED_QUESTIONS,
    LESSONS: currMod.LESSONS,
  },
  py_runtime: {
    BRYTHON_PRELUDE,
    IDE_VERIFIER_TEMPLATE: verifierTemplate,
    U_MARKER,
    T_MARKER,
  },
};

const expectedFiles = new Set();
const chunksMeta = {};
for (const [chunkId, payload] of Object.entries(chunks)) {
  const file = `${chunkId}.json`;
  expectedFiles.add(file);
  const target = path.join(outDir, file);
  const rawBytes = Buffer.from(JSON.stringify(payload), 'utf-8');
  writeFileAtomicIfChanged(target, rawBytes);
  const sha256 = crypto.createHash('sha256').update(rawBytes).digest('hex').slice(0, 10);
  chunksMeta[chunkId] = { file, sha256, bytes: rawBytes.length };
}

for (const entry of fs.readdirSync(outDir)) {
  if (entry.endsWith('.json') && !expectedFiles.has(entry)) {
    fs.unlinkSync(path.join(outDir, entry));
  }
}

const curriculumMeta = {
  STAGES: currMod.STAGES,
  NODES: currMod.NODES,
  LESSON_ORDER: currMod.LESSON_ORDER,
};

process.stdout.write(JSON.stringify({ chunksMeta, curriculumMeta }));
