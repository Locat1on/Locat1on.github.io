import { about, achievements, profile, research } from '@/data/content';
import type { GrainComposition } from '@/components/GrainMass';
import { matchesSecretPassphrase, CHRISTMAS_TARGET_PATH } from './secretPassphrases';

export type Tone = 'plain' | 'dim' | 'accent' | 'strong' | 'error';
export interface OutLine {
  text: string;
  tone?: Tone;
  href?: string;
}

export interface Ctx {
  stdin: string | null;
  history: string[];
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
  scatter: () => void;
  open: (url: string) => void;
}

export interface Result {
  lines: OutLine[];
  composition?: GrainComposition;
  clear?: boolean;
  redirect?: string;
}

interface Command {
  desc: string;
  usage?: string;
  run: (args: string[], ctx: Ctx) => Result;
}

const L = (text = '', tone?: Tone, href?: string): OutLine => ({ text, tone, href });
const blank = () => L('');
const linesToText = (lines: OutLine[]) => lines.map((l) => l.text).join('\n');
const textToLines = (text: string): OutLine[] => {
  const arr = text.split('\n');
  while (arr.length && arr[arr.length - 1] === '') arr.pop();
  return arr.map((t) => L(t));
};
const err = (msg: string): Result => ({ lines: [L(msg, 'error')] });

/* ---------- Documents ---------- */

interface Doc {
  composition: GrainComposition;
  build: () => OutLine[];
}

const section = (title: string, ...body: OutLine[]): OutLine[] => [L(`## ${title}`, 'accent'), ...body, blank()];

const docs: Record<string, Doc> = {
  bio: {
    composition: 'veil',
    build: () => [
      L(`${profile.name} · ${profile.nick}`, 'strong'),
      L(`${profile.school} · ${profile.college} · ${profile.major}`, 'accent'),
      blank(),
      L(about.paragraph),
      blank(),
      ...section('Skills', L(about.skills.join(', '))),
      ...section('Research interests', L(about.interests.join(', '))),
      ...section('Honors', ...about.awards.map((a) => L(`- ${a}`))),
    ],
  },
  research: {
    composition: 'dune',
    build: () =>
      research.flatMap((p) => [
        L(`${p.id}  ${p.title}`, 'strong'),
        L(`${p.period} · ${p.role} · ${p.status}`, 'dim'),
        L(p.description),
        L(`Keywords: ${p.keywords}`, 'accent'),
        blank(),
      ]),
  },
  achievements: {
    composition: 'plume',
    build: () =>
      achievements.flatMap((g) => [
        L(`## ${g.category}`, 'accent'),
        ...g.items.flatMap((it) => [L(`- ${it.title}`), ...(it.detail ? [L(`  ${it.detail}`, 'dim')] : [])]),
        blank(),
      ]),
  },
  contact: {
    composition: 'loop',
    build: () => [
      L("If you're interested in federated learning, large language models, agents, AI applications or cybersecurity, feel free to reach out."),
      blank(),
      L(`GitHub    ${profile.githubName}`, 'accent', profile.github),
      L(`Email     ${profile.email}`, 'accent', `mailto:${profile.email}`),
      L(`Location  ${profile.location}`, 'plain'),
      blank(),
    ],
  },
};

const aliases: Record<string, string> = { about: 'bio', projects: 'research', awards: 'achievements' };
export const docNames = Object.keys(docs);

function resolveDoc(arg: string): string | null {
  const name = arg.replace(/^(~\/|\.\/)/, '').replace(/\.md$/, '');
  const key = aliases[name] ?? name;
  return docs[key] ? key : null;
}

/* ---------- Parsing ---------- */

function tokenize(s: string): string[] {
  const out: string[] = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

function splitPipe(s: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let quote = '';
  for (const ch of s) {
    if (quote) {
      if (ch === quote) quote = '';
      cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '|') {
      parts.push(cur);
      cur = '';
    } else cur += ch;
  }
  parts.push(cur);
  return parts;
}

/** Read the given files, or stdin when none are given. */
function readInputs(files: string[], ctx: Ctx): { name: string | null; text: string }[] | string {
  if (!files.length) return [{ name: null, text: ctx.stdin ?? '' }];
  const res: { name: string | null; text: string }[] = [];
  for (const f of files) {
    const d = resolveDoc(f);
    if (!d) return `${f}: no such file`;
    res.push({ name: `${d}.md`, text: linesToText(docs[d].build()) });
  }
  return res;
}

function parseFlags(args: string[], withValue = '') {
  const flags = new Set<string>();
  const values: Record<string, string> = {};
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (/^-[a-zA-Z]+$/.test(a)) {
      for (const c of a.slice(1)) {
        flags.add(c);
        if (withValue.includes(c) && c === a.slice(-1)) values[c] = args[++i] ?? '';
      }
    } else rest.push(a);
  }
  return { flags, values, rest };
}

/* ---------- Commands ---------- */

const commands: Record<string, Command> = {
  help: {
    desc: 'show all commands',
    run: () => {
      const names = Object.keys(commands).filter((n) => !aliases[n]);
      return {
        lines: [
          L('Available commands', 'accent'),
          ...names.map((n) => L(`  ${n.padEnd(14)}${commands[n].usage ? commands[n].usage + '  ' : ''}${commands[n].desc}`)),
          blank(),
          L('Pipes work, e.g.: cat research | grep federated | wc -l', 'dim'),
          L('Tab to complete · ↑↓ history · Ctrl+L clear · Ctrl+C cancel input', 'dim'),
        ],
      };
    },
  },
  ls: { desc: 'list files', run: () => ({ lines: [L(docNames.map((n) => `${n}.md`).join('  '), 'accent')] }) },
  tree: {
    desc: 'show files as a tree',
    run: () => ({
      lines: [L('.'), ...docNames.map((n, i) => L(`${i === docNames.length - 1 ? '└──' : '├──'} ${n}.md`))],
    }),
  },
  cat: {
    desc: 'print file contents',
    usage: '<file>',
    run: (args, ctx) => {
      const files = args.filter((a) => !a.startsWith('-'));
      if (!files.length) return ctx.stdin !== null ? { lines: textToLines(ctx.stdin) } : err('cat: missing file name');
      const inputs = readInputs(files, ctx);
      if (typeof inputs === 'string') return err(`cat: ${inputs}`);
      return { lines: inputs.flatMap((i) => textToLines(i.text)) };
    },
  },
  head: {
    desc: 'print the first N lines',
    usage: '[-n N] [file]',
    run: (args, ctx) => {
      const { values, rest } = parseFlags(args, 'n');
      const n = Number(values.n ?? 10);
      const inputs = readInputs(rest, ctx);
      if (typeof inputs === 'string') return err(`head: ${inputs}`);
      return { lines: inputs.flatMap((i) => textToLines(i.text).slice(0, n)) };
    },
  },
  tail: {
    desc: 'print the last N lines',
    usage: '[-n N] [file]',
    run: (args, ctx) => {
      const { values, rest } = parseFlags(args, 'n');
      const n = Number(values.n ?? 10);
      const inputs = readInputs(rest, ctx);
      if (typeof inputs === 'string') return err(`tail: ${inputs}`);
      return { lines: inputs.flatMap((i) => textToLines(i.text).slice(-n)) };
    },
  },
  grep: {
    desc: 'filter lines by literal match',
    usage: '[-inv] pattern [file]',
    run: (args, ctx) => {
      const { flags, rest } = parseFlags(args);
      const pattern = rest.shift();
      if (!pattern) return err('grep: missing pattern');
      const inputs = readInputs(rest, ctx);
      if (typeof inputs === 'string') return err(`grep: ${inputs}`);
      const needle = flags.has('i') ? pattern.toLowerCase() : pattern;
      const lines: OutLine[] = [];
      for (const inp of inputs) {
        textToLines(inp.text).forEach((l, idx) => {
          const hay = flags.has('i') ? l.text.toLowerCase() : l.text;
          if (hay.includes(needle) !== flags.has('v')) {
            const prefix = `${inputs.length > 1 && inp.name ? inp.name + ':' : ''}${flags.has('n') ? idx + 1 + ':' : ''}`;
            lines.push(L(prefix + l.text));
          }
        });
      }
      return { lines };
    },
  },
  wc: {
    desc: 'count lines, words, characters',
    usage: '[-lwc] [file]',
    run: (args, ctx) => {
      const { flags, rest } = parseFlags(args);
      const inputs = readInputs(rest, ctx);
      if (typeof inputs === 'string') return err(`wc: ${inputs}`);
      const all = !flags.has('l') && !flags.has('w') && !flags.has('c');
      return {
        lines: inputs.map((i) => {
          const lines = i.text === '' ? 0 : i.text.split('\n').length;
          const words = i.text.split(/\s+/).filter(Boolean).length;
          const chars = [...i.text].length;
          const cols = [(all || flags.has('l')) && lines, (all || flags.has('w')) && words, (all || flags.has('c')) && chars].filter((x) => x !== false);
          return L(`${cols.join(' ')}${i.name ? ' ' + i.name : ''}`);
        }),
      };
    },
  },
  echo: { desc: 'print arguments', run: (args) => ({ lines: [L(args.join(' '))] }) },
  whoami: { desc: 'who am I', run: () => ({ lines: [L(profile.nick)] }) },
  pwd: { desc: 'print working directory', run: () => ({ lines: [L('/home/locat1on')] }) },
  history: {
    desc: 'command history',
    run: (_a, ctx) => ({ lines: ctx.history.map((h, i) => L(`${String(i + 1).padStart(4)}  ${h}`)) }),
  },
  neofetch: {
    desc: 'site and session info',
    run: (_a, ctx) => ({
      lines: [
        L('locat1on@hnu', 'accent'),
        L('------------'),
        L(`School   ${profile.school}`),
        L(`College  ${profile.college}`),
        L(`Major    ${profile.major}`),
        L(`Focus    ${profile.interests.slice(0, 4).join(' / ')}`),
        L(`Theme    ${ctx.theme}`),
        L('Stack    React 19 · Vite · Tailwind'),
      ],
    }),
  },
  theme: {
    desc: 'switch theme',
    usage: '[dark|light]',
    run: (args, ctx) => {
      const want = args[0];
      if (want && want !== 'dark' && want !== 'light' && want !== 'toggle') return err('theme: argument must be dark, light or toggle');
      const next = want === 'dark' || want === 'light' ? want : ctx.theme === 'dark' ? 'light' : 'dark';
      ctx.setTheme(next);
      return { lines: [L(`Theme set to ${next}`, 'dim')] };
    },
  },
  scatter: {
    desc: 'scatter the background grain',
    run: (_a, ctx) => {
      ctx.scatter();
      return { lines: [L('…', 'dim')] };
    },
  },
  open: {
    desc: 'open a link',
    usage: '<github|email>',
    run: (args, ctx) => {
      const t = args[0];
      if (t === 'github') ctx.open(profile.github);
      else if (t === 'email') ctx.open(`mailto:${profile.email}`);
      else return err('open: choose github or email');
      return { lines: [L(`Opened ${t}`, 'dim')] };
    },
  },
  clear: { desc: 'clear the screen', run: () => ({ lines: [], clear: true }) },
};

// Every document is also a command: `bio` renders the page, `cat bio` reads the raw text.
const DOC_DESC: Record<string, string> = {
  bio: 'about me',
  research: 'research & practice',
  achievements: 'achievements & honors',
  contact: 'contact information',
};
for (const name of docNames) {
  commands[name] = {
    desc: DOC_DESC[name] ?? '',
    run: () => ({ lines: docs[name].build(), composition: docs[name].composition }),
  };
}

export const commandNames = [...Object.keys(commands), ...Object.keys(aliases)];

export function execute(line: string, base: Omit<Ctx, 'stdin'>): Result {
  if (matchesSecretPassphrase(line)) {
    return {
      lines: [L('passphrase accepted — opening a quiet page…', 'dim')],
      redirect: CHRISTMAS_TARGET_PATH,
    };
  }
  let stdin: string | null = null;
  let result: Result = { lines: [] };
  for (const stage of splitPipe(line)) {
    const argv = tokenize(stage);
    if (!argv.length) continue;
    const name = aliases[argv[0]] ?? argv[0];
    const cmd = commands[name];
    if (!cmd) return err(`sh: ${argv[0]}: command not found. Type help to see available commands`);
    result = cmd.run(argv.slice(1), { ...base, stdin });
    if (result.clear) return result;
    stdin = linesToText(result.lines);
  }
  return result;
}

/* ---------- Startup ---------- */

export const tipLines = (): OutLine[] => [
  L('Tips for getting started:', 'dim'),
  L('1. Run bio, research, achievements or contact'),
  L('2. Run help to list every command'),
  L('3. Press Tab to complete, ↑/↓ for history', 'dim'),
];

export function hashCommand(): string | null {
  const raw = decodeURIComponent(window.location.hash.replace(/^#/, '')).trim();
  return raw && resolveDoc(raw.split(/\s+/)[0]) ? raw : null;
}

export function hashComposition(): GrainComposition {
  const raw = hashCommand();
  const d = raw ? resolveDoc(raw.split(/\s+/)[0]) : null;
  return d ? docs[d].composition : 'sweep';
}

export function isDocCommand(line: string): string | null {
  const first = tokenize(line)[0];
  return first ? resolveDoc(first) : null;
}
