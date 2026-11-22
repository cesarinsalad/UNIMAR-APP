import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { Skeleton } from './Skeleton';
import { SkeletonFila } from './SkeletonFila';
import { SkeletonGroup } from './SkeletonGroup';
import { SkeletonLista } from './SkeletonLista';
import { SkeletonTexto } from './SkeletonTexto';

function montar(nodo: React.ReactElement): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(nodo);
  });
  return arbol;
}

function regiones(arbol: ReactTestRenderer, label: string) {
  return arbol.root.findAll(
    (nodo) =>
      typeof nodo.type === 'string' &&
      nodo.props.accessibilityLabel === label,
  );
}

describe('Skeleton', () => {
  it('anuncia la región una sola vez con su label', () => {
    const arbol = montar(
      <SkeletonGroup label="Cargando pruebas">
        <Skeleton />
        <SkeletonTexto lineas={3} />
      </SkeletonGroup>,
    );

    const regiones = arbol.root.findAll(
      (nodo) =>
        typeof nodo.type === 'string' &&
        nodo.props.accessibilityRole === 'progressbar' &&
        nodo.props.accessibilityLabel === 'Cargando pruebas',
    );

    expect(regiones).toHaveLength(1);
    expect(regiones[0]?.props.accessibilityState).toEqual({ busy: true });
  });

  it('SkeletonTexto pinta una línea por cada línea pedida', () => {
    const arbol = montar(<SkeletonTexto lineas={4} />);
    expect(arbol.root.findAllByType(Skeleton)).toHaveLength(4);
  });

  it('Skeleton acepta un color propio sobre fondos de marca', () => {
    const arbol = montar(<Skeleton color="rgba(255,255,255,0.35)" />);
    const bloque = arbol.root.findAllByType(Skeleton)[0];
    expect(bloque?.props.color).toBe('rgba(255,255,255,0.35)');
  });

  it('SkeletonLista repite la silueta de fila N veces', () => {
    const arbol = montar(
      <SkeletonLista filas={3} tipo="fila" label="Cargando lista" />,
    );
    expect(arbol.root.findAllByType(SkeletonFila)).toHaveLength(3);
  });

  it('SkeletonLista en modo tarjeta conserva la región anunciada', () => {
    const arbol = montar(
      <SkeletonLista filas={2} tipo="tarjeta" label="Cargando tarjetas" />,
    );
    expect(regiones(arbol, 'Cargando tarjetas')).toHaveLength(1);
  });
});
