import type { Icon } from 'phosphor-react-native';
import {
  ArrowUUpLeftIcon,
  ArrowsLeftRightIcon,
  BookOpenIcon,
  CalendarBlankIcon,
  CalendarXIcon,
  CreditCardIcon,
  EnvelopeSimpleIcon,
  FileTextIcon,
  GraduationCapIcon,
  HandHeartIcon,
  LaptopIcon,
  PlusCircleIcon,
  ScalesIcon,
  WalletIcon,
} from 'phosphor-react-native';

import { colors } from '@/shared/ui';
import type { IconoServicio } from '../types';

const ICONOS: Record<IconoServicio, Icon> = {
  'cambio-carrera': ArrowsLeftRightIcon,
  reingreso: ArrowUUpLeftIcon,
  equivalencias: ScalesIcon,
  'retiro-trimestre': CalendarXIcon,
  'retiro-materia': BookOpenIcon,
  'extra-creditos': PlusCircleIcon,
  'pago-online': CreditCardIcon,
  'metodos-pago': WalletIcon,
  planillas: FileTextIcon,
  becas: GraduationCapIcon,
  comunitario: HandHeartIcon,
  correo: EnvelopeSimpleIcon,
  calendario: CalendarBlankIcon,
  aula: LaptopIcon,
};

export function IconoDeServicio({
  icono,
  size = 20,
  color = colors.brand.primary,
}: {
  icono: IconoServicio;
  size?: number;
  color?: string;
}) {
  const Icono = ICONOS[icono];
  return <Icono size={size} color={color} weight="duotone" />;
}
