import { SelectorSegmentado } from '@/shared/ui/SelectorSegmentado';

export type SeccionClases = 'horario' | 'notas' | 'calculadora';

const OPCIONES: readonly { clave: SeccionClases; etiqueta: string }[] = [
  { clave: 'horario', etiqueta: 'Horario' },
  { clave: 'notas', etiqueta: 'Notas' },
  { clave: 'calculadora', etiqueta: 'Calculadora' },
];

export function seccionClasesDesdeParam(valor: string | undefined): SeccionClases {
  if (valor === 'notas' || valor === 'calculadora' || valor === 'horario') {
    return valor;
  }
  return 'horario';
}

export interface SelectorSeccionClasesProps {
  seccion: SeccionClases;
  onSelect: (seccion: SeccionClases) => void;
}

/**
 * Segmented control de la tab Clases. La pieza visual vive en
 * `shared/ui/SelectorSegmentado` para que la modalidad de los trámites use
 * exactamente la misma receta.
 */
export function SelectorSeccionClases({ seccion, onSelect }: SelectorSeccionClasesProps) {
  return (
    <SelectorSegmentado
      opciones={OPCIONES}
      valor={seccion}
      onChange={onSelect}
      accessibilityLabel="Sección de Clases"
    />
  );
}
