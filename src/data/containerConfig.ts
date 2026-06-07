import { ContainerConfig, ContainerType } from '../types';

export const CONTAINER_CONFIGS: ContainerConfig[] = [
  {
    type: 'wood',
    label: '木罐',
    capacity: 10,
    jarColor: '#C8A97E',
    jarSecondaryColor: '#A0785A',
    unlockRequirement: null,
  },
  {
    type: 'stone',
    label: '石罐',
    capacity: 20,
    jarColor: '#9E9E9E',
    jarSecondaryColor: '#757575',
    unlockRequirement: { fromContainer: 'wood', count: 10 },
  },
  {
    type: 'copper',
    label: '铜罐',
    capacity: 35,
    jarColor: '#B87333',
    jarSecondaryColor: '#8B5A2B',
    unlockRequirement: { fromContainer: 'stone', count: 20 },
  },
  {
    type: 'iron',
    label: '铁罐',
    capacity: 50,
    jarColor: '#607D8B',
    jarSecondaryColor: '#37474F',
    unlockRequirement: { fromContainer: 'copper', count: 35 },
  },
  {
    type: 'crystal',
    label: '水晶罐',
    capacity: 70,
    jarColor: '#F8BBD9',
    jarSecondaryColor: '#F48FB1',
    unlockRequirement: { fromContainer: 'iron', count: 50 },
  },
  {
    type: 'glass',
    label: '玻璃罐',
    capacity: 100,
    jarColor: '#B3E5FC',
    jarSecondaryColor: '#81D4FA',
    unlockRequirement: { fromContainer: 'crystal', count: 70 },
  },
  {
    type: 'stardust',
    label: '星尘罐',
    capacity: 150,
    jarColor: '#4A148C',
    jarSecondaryColor: '#6A1B9A',
    unlockRequirement: { fromContainer: 'glass', count: 100 },
  },
];

export const CONTAINER_MAP: Record<ContainerType, ContainerConfig> = Object.fromEntries(
  CONTAINER_CONFIGS.map(c => [c.type, c])
) as Record<ContainerType, ContainerConfig>;

export function getNextContainer(current: ContainerType): ContainerConfig | null {
  const idx = CONTAINER_CONFIGS.findIndex(c => c.type === current);
  return idx >= 0 && idx < CONTAINER_CONFIGS.length - 1 ? CONTAINER_CONFIGS[idx + 1] : null;
}
