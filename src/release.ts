// Mirror the Conventional Commit headers, footers and default bump rules in relwolf's src/commits.ts.
const header = /^(\w+)(?:\(([^)\n]*)\))?(!)?:[ \t]+(\S.*)$/;
const breakingFooter = /^BREAKING[ -]CHANGE(?:\([^)\n]*\))?:[ \t]*\S/m;

export function parseCommit(message: string) {
  const [subject, ...lines] = message.replace(/\r\n/g, '\n').trim().split('\n');
  const match = header.exec(subject);
  if (!match) return null;

  const [, type, scope, bang, description] = match;
  const body = lines.join('\n').trim();
  return {
    subject,
    type: type.toLowerCase(),
    scope,
    description: description.trim(),
    body,
    breaking: !!bang || breakingFooter.test(body),
  };
}

export type Commit = NonNullable<ReturnType<typeof parseCommit>>;

// Each pending MR is calculated from the last published tag, never from the previous preview.
export function preview(base: string, commits: Commit[]) {
  const [major, minor, patch] = base.split('.').map(Number);
  if (commits.some(commit => commit.breaking)) {
    return {version: `${major + 1}.0.0`, reason: 'A breaking change takes priority and bumps the major version.'};
  }
  if (commits.some(commit => commit.type === 'feat')) {
    return {
      version: `${major}.${minor + 1}.0`,
      reason: 'A feature bumps the minor version, even when there are fixes too.',
    };
  }
  if (commits.some(commit => commit.type === 'fix')) {
    return {version: `${major}.${minor}.${patch + 1}`, reason: 'One or more fixes bump the patch version once.'};
  }
  return null;
}

const groups = new Map([
  ['feat', 'Features'],
  ['fix', 'Bug fixes'],
  ['perf', 'Performance'],
  ['docs', 'Documentation'],
  ['refactor', 'Refactoring'],
  ['test', 'Tests'],
  ['build', 'Build'],
  ['ci', 'Continuous integration'],
  ['style', 'Style'],
  ['chore', 'Maintenance'],
]);

export function changelog(commits: Commit[]) {
  const sections = new Map<string, Commit[]>();
  for (const commit of commits) {
    const title = commit.breaking ? 'Breaking changes' : (groups.get(commit.type) ?? 'Other changes');
    if (!sections.has(title)) sections.set(title, []);
    sections.get(title)!.push(commit);
  }
  const order = ['Breaking changes', ...groups.values(), 'Other changes'];
  return [...sections].sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
}
