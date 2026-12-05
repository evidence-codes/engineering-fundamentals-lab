import type { ReleaseState } from '@efl/shared';

/** Release states from docs/curriculum-architecture.md, shown honestly wherever a lesson appears. */
export const RELEASE_LABEL: Record<ReleaseState, string> = {
  outlined: 'Outlined',
  draft: 'Draft',
  'ide-connected': 'IDE connected',
  'runner-verified': 'Runner verified',
  reviewed: 'Reviewed',
  published: 'Published',
};

export const RELEASE_DESCRIPTION: Record<ReleaseState, string> = {
  outlined: 'Planned in the roadmap; the lesson has not been written yet.',
  draft: 'Written, but its exercises are not yet all connected to the IDE.',
  'ide-connected': 'Written and connected to IDE exercises, but not every exercise has been verified against the sandbox runner.',
  'runner-verified': 'Every exercise has been verified in the real sandbox: the reference solution passes and the starter fails. Not yet reviewed by a person.',
  reviewed: 'Reviewed for accuracy by a person, but exercise verification is out of date.',
  published: 'Reviewed for accuracy and every exercise is runner-verified.',
};

export default function ReleaseBadge({ state }: { state: ReleaseState }) {
  const tone = state === 'published' ? 'ok' : state === 'outlined' ? 'muted-badge' : state === 'runner-verified' ? 'info' : 'warn';
  return <span className={`badge release ${tone}`} title={RELEASE_DESCRIPTION[state]}>{RELEASE_LABEL[state]}</span>;
}
