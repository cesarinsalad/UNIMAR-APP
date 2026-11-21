import type { StyleProp, ViewStyle } from 'react-native';

import { Badge } from '@/shared/ui/Badge';

import type { TipoComunicado } from '../types';

/**
 * Distintivo aditivo al estado y la categoría. El comunicado normal no
 * necesita etiqueta: "Aviso de decanato" sí cambia alcance, flujo y vigencia.
 */
export function EtiquetaTipoComunicado({
  tipo,
  style,
}: {
  tipo: TipoComunicado;
  style?: StyleProp<ViewStyle>;
}) {
  if (tipo !== 'AVISO_DECANATO') return null;
  return <Badge label="Aviso de decanato" style={style} />;
}
