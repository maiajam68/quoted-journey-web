import type { ListId, Need, NeedId } from '../types';

export const NEEDS: Readonly<Record<NeedId, Need>> = {
  calm: { name: 'Calm', when: 'when it’s all a bit much' },
  courage: { name: 'Courage', when: 'before something hard' },
  kindness: { name: 'Kindness', when: 'for you or someone else' },
  perspective: { name: 'Perspective', when: 'to see it differently' },
  hope: { name: 'Hope', when: 'for what comes next' },
};

export const NEED_IDS = Object.keys(NEEDS) as NeedId[];

export const isListId = (value: unknown): value is ListId =>
  value === 'own' || NEED_IDS.includes(value as NeedId);
