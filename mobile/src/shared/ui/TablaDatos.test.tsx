import { StyleSheet, Text } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { Celda, TablaDatos, type ColumnaTabla } from './TablaDatos';

const COL_NOMBRE: ColumnaTabla = { titulo: 'Usuario', flex: 2 };
const COL_CEDULA: ColumnaTabla = { titulo: 'Cédula', width: 115 };

function renderizar(elemento: React.ReactElement): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(elemento);
  });
  return arbol;
}

function nodosHost(arbol: ReactTestRenderer, role: string) {
  // `findAllByProps` devuelve también el `View` compuesto de RN además del
  // host: solo interesan los host (type string).
  return arbol.root
    .findAllByProps({ role })
    .filter((nodo) => typeof nodo.type === 'string');
}

function estiloDe(arbol: ReactTestRenderer, role: string) {
  const [nodo] = nodosHost(arbol, role);
  return StyleSheet.flatten(nodo?.props.style);
}

describe('Celda', () => {
  // Regresión: un nombre largo se desbordaba sobre la columna vecina porque
  // el mínimo automático de flexbox (`min-content`) inflaba la columna.
  it('puede encogerse por debajo del min-content y recorta el desborde', () => {
    const arbol = renderizar(
      <Celda columna={COL_NOMBRE}>
        <Text>Estudiante Demo 1 · Ciencias Económicas y Sociales</Text>
      </Celda>,
    );

    const estilo = estiloDe(arbol, 'cell');
    expect(estilo.flex).toBe(2);
    expect(estilo.minWidth).toBe(0);
    expect(estilo.overflow).toBe('hidden');
  });

  it('el caller puede desactivar el recorte (anillo de foco, menús)', () => {
    const arbol = renderizar(
      <Celda columna={COL_NOMBRE} style={{ overflow: 'visible' }}>
        <Text>Editar</Text>
      </Celda>,
    );

    expect(estiloDe(arbol, 'cell').overflow).toBe('visible');
  });

  it('cabecera y fila comparten la misma geometría', () => {
    const arbol = renderizar(
      <TablaDatos
        columnas={[COL_NOMBRE, COL_CEDULA]}
        items={[{ id: '1' }]}
        keyExtractor={(item) => item.id}
        renderFila={() => (
          <>
            <Celda columna={COL_NOMBRE}>
              <Text>Nombre</Text>
            </Celda>
            <Celda columna={COL_CEDULA}>
              <Text>V-12345678</Text>
            </Celda>
          </>
        )}
      />,
    );

    const cabeceras = nodosHost(arbol, 'columnheader');
    const celdas = nodosHost(arbol, 'cell');

    expect(cabeceras).toHaveLength(2);
    expect(celdas).toHaveLength(2);
    // La celda contiene toda la geometría de la cabecera (y suma el recorte).
    expect(StyleSheet.flatten(celdas[0]?.props.style)).toMatchObject(
      StyleSheet.flatten(cabeceras[0]?.props.style),
    );
    expect(StyleSheet.flatten(celdas[1]?.props.style)).toMatchObject(
      StyleSheet.flatten(cabeceras[1]?.props.style),
    );
  });
});
