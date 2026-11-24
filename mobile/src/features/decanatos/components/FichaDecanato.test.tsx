
import { Linking } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { CATALOGO_DECANATOS, HORARIO_DECANATOS } from '../datos/decanatos';
import { buscarDecanato } from '../helpers';
import { FichaDecanato } from './FichaDecanato';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('@/shared/ui/useMovimientoReducido', () => ({
  useMovimientoReducido: () => true,
}));

const INGENIERIA = buscarDecanato(CATALOGO_DECANATOS, 'ingenieria-afines');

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

function enlacePorEtiqueta(arbol: ReactTestRenderer, etiqueta: string) {
  return arbol.root
    .findAllByProps({ accessibilityLabel: etiqueta })
    .find((nodo) => typeof nodo.props.onPress === 'function');
}

describe('FichaDecanato', () => {
  const openURL = jest.spyOn(Linking, 'openURL');

  afterEach(() => {
    openURL.mockReset();
  });

  it('muestra carreras, autoridades y contacto general', () => {
    if (!INGENIERIA) throw new Error('Falta el decanato de fixture');

    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<FichaDecanato decanato={INGENIERIA} />);
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Carreras');
    expect(texto).toContain('Ingeniería de Sistemas');
    expect(texto).toContain('Ingeniería Industrial');
    expect(texto).toContain('Flavio J. Rosales S.');
    expect(texto).toContain('flavio.rosales@unimar.edu.ve');
    expect(texto).toContain('Nelly Cumaraima');
    expect(texto).toContain('decanato.ingenieria@unimar.edu.ve');
    expect(texto).toContain('+58 412-2265836');
    expect(texto).toContain(HORARIO_DECANATOS.dias);
    for (const tramo of HORARIO_DECANATOS.tramos) {
      expect(texto).toContain(tramo.inicio);
      expect(texto).toContain(tramo.fin);
    }

    act(() => arbol.unmount());
  });

  it('abre el correo de la autoridad, el correo general y el teléfono', () => {
    if (!INGENIERIA) throw new Error('Falta el decanato de fixture');
    openURL.mockResolvedValue(undefined);

    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<FichaDecanato decanato={INGENIERIA} />);
    });

    const correoAutoridad = enlacePorEtiqueta(
      arbol,
      'Enviar correo a Flavio J. Rosales S.: flavio.rosales@unimar.edu.ve',
    );
    const correoGeneral = enlacePorEtiqueta(
      arbol,
      'Correo: decanato.ingenieria@unimar.edu.ve',
    );
    const telefono = enlacePorEtiqueta(arbol, 'Teléfono: +58 412-2265836');

    expect(correoAutoridad).toBeDefined();
    expect(correoGeneral).toBeDefined();
    expect(telefono).toBeDefined();

    act(() => {
      correoAutoridad!.props.onPress();
      correoGeneral!.props.onPress();
      telefono!.props.onPress();
    });

    expect(openURL).toHaveBeenCalledWith('mailto:flavio.rosales@unimar.edu.ve');
    expect(openURL).toHaveBeenCalledWith('mailto:decanato.ingenieria@unimar.edu.ve');
    expect(openURL).toHaveBeenCalledWith('tel:+584122265836');

    act(() => arbol.unmount());
  });
});
