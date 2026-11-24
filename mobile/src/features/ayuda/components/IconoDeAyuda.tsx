import type { Icon } from 'phosphor-react-native';
import {
  BookOpenTextIcon,
  MegaphoneIcon,
  NewspaperIcon,
  PencilSimpleLineIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  UserCircleGearIcon,
} from 'phosphor-react-native';

import { colors } from '@/shared/ui';

import type { IconoAyuda } from '../types';

const ICONOS: Record<IconoAyuda, Icon> = {
  cuenta: UserCircleGearIcon,
  'noticias-agenda': NewspaperIcon,
  'clases-pensum': BookOpenTextIcon,
  'tramites-cuotas': ReceiptIcon,
  publicar: PencilSimpleLineIcon,
  'avisos-decanato': MegaphoneIcon,
  direccion: ShieldCheckIcon,
};

export function IconoDeAyuda({
  icono,
  size = 22,
  color = colors.brand.primary,
}: {
  icono: IconoAyuda;
  size?: number;
  color?: string;
}) {
  const Icono = ICONOS[icono];
  return <Icono size={size} color={color} weight="duotone" />;
}
