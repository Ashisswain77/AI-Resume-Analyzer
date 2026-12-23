import { FileText, LayoutTemplate, Layers, MessageSquareText } from 'lucide-react';

export const categories = [
  { key: 'toneAndStyle', label: 'Tone & style', Icon: MessageSquareText },
  { key: 'content', label: 'Content', Icon: FileText },
  { key: 'structure', label: 'Structure', Icon: LayoutTemplate },
  { key: 'skills', label: 'Skills', Icon: Layers },
] as const;

export type CategoryKey = (typeof categories)[number]['key'];
