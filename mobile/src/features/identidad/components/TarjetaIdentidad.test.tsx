import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { TarjetaIdentidad } from './TarjetaIdentidad';

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
}));

function textoCompleto(arbol: ReactTestRenderer): string {
  const partes: string[] = [];
  function recorrer(nodo: unknown) {
    if (typeof nodo === 'string' || typeof nodo === 'number') {
      partes.push(String(nodo));
      return;
    }
    if (Array.isArray(nodo)) {
      for (const hijo of nodo) recorrer(hijo);
      return;
    }
    if (nodo && typeof nodo === 'object' && 'children' in nodo) {
      recorrer((nodo as { children?: unknown }).children);
    }
  }
  recorrer(arbol.toJSON());
  return partes.join(' ');
}

describe('TarjetaIdentidad', () => {
  it('muestra el perfil académico completo sin botón de carnet digital', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <TarjetaIdentidad
          nombre="César García"
          rol="ESTUDIANTE"
          carrera="Ingeniería de Sistemas"
          cedula="30065516"
          semestre={12}
          promedio={17.4}
          estatus="ACTIVO"
        />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Estudiante Regular');
    expect(texto).toContain('CG');
    expect(texto).toContain('César García');
    expect(texto).toContain('Ingeniería de Sistemas');
    expect(texto).toContain('Cédula');
    expect(texto).toContain('V-30.065.516');
    expect(texto).toContain('Trimestre');
    expect(texto).toContain('XII');
    expect(texto).toContain('Promedio');
    expect(texto).toContain('17.4');
    expect(texto).not.toContain('Ver carnet digital');

    act(() => arbol.unmount());
  });

  it('muestra rol y correo en perfiles staff sin datos académicos', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <TarjetaIdentidad
          nombre="Flavio Rosales"
          rol="COMUNICADOR"
          correo="flavio.rosales@unimar.edu.ve"
        />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Comunicador');
    expect(texto).toContain('FR');
    expect(texto).toContain('Flavio Rosales');
    expect(texto).toContain('flavio.rosales@unimar.edu.ve');
    expect(texto).not.toContain('Cédula');
    expect(texto).not.toContain('Trimestre');
    expect(texto).not.toContain('Promedio');

    act(() => arbol.unmount());
  });

  it('oculta lo académico a un COMUNICADOR aunque el BFF entregue expediente', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <TarjetaIdentidad
          nombre="Flavio Rosales"
          rol="COMUNICADOR"
          carrera="Ingeniería de Sistemas"
          dependencia="Decanato de Ingeniería y Afines"
          cedula="17420667"
          semestre={12}
          promedio={15.2}
          estatus="ACTIVO"
        />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Comunicador');
    expect(texto).toContain('Decanato de Ingeniería y Afines');
    expect(texto).toContain('V-17.420.667');
    expect(texto).not.toContain('Estudiante Regular');
    expect(texto).not.toContain('Ingeniería de Sistemas');
    expect(texto).not.toContain('Trimestre');
    expect(texto).not.toContain('Promedio');

    act(() => arbol.unmount());
  });

  it('la ADMIN conserva rol y cédula, sin datos académicos ni aviso de error', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <TarjetaIdentidad
          nombre="Ana Administradora"
          rol="ADMIN"
          carrera="Ingeniería de Sistemas"
          dependencia="Dirección de Comunicación"
          cedula="20123456"
          semestre={12}
          promedio={15.2}
          estatus="ACTIVO"
          error
        />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Dirección');
    expect(texto).toContain('Dirección de Comunicación');
    expect(texto).toContain('V-20.123.456');
    expect(texto).not.toContain('Trimestre');
    expect(texto).not.toContain('Promedio');
    expect(texto).not.toContain('Ingeniería de Sistemas');
    expect(texto).not.toContain('No se pudo cargar el perfil académico');

    act(() => arbol.unmount());
  });

  it('muestra aviso cuando falla la carga del perfil académico', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <TarjetaIdentidad
          nombre="César García"
          rol="ESTUDIANTE"
          error
        />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Estudiante');
    expect(texto).toContain('No se pudo cargar el perfil académico');

    act(() => arbol.unmount());
  });
});
