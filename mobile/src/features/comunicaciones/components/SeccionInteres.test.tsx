import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { useInteresComunicado } from '../hooks/useInteresComunicado';
import { SeccionInteres } from './SeccionInteres';

jest.mock('../hooks/useInteresComunicado', () => ({
  useInteresComunicado: jest.fn(),
}));

const mockHook = useInteresComunicado as jest.MockedFunction<typeof useInteresComunicado>;

function preparar(overrides: { rechaza?: boolean } = {}) {
  const marcar = jest.fn(async () => {
    if (overrides.rechaza) throw new Error('sin red');
  });
  const retirar = jest.fn(async () => {
    if (overrides.rechaza) throw new Error('sin red');
  });
  mockHook.mockReturnValue({
    marcar: { isPending: false, mutateAsync: marcar },
    retirar: { isPending: false, mutateAsync: retirar },
  } as unknown as ReturnType<typeof useInteresComunicado>);
  return { marcar, retirar };
}

async function montar(marcado: boolean): Promise<ReactTestRenderer> {
  let arbol!: ReactTestRenderer;
  await act(async () => {
    arbol = create(<SeccionInteres comunicadoId="com-1" marcado={marcado} />);
  });
  return arbol;
}

function texto(arbol: ReactTestRenderer): string {
  return JSON.stringify(arbol.toJSON());
}

describe('SeccionInteres', () => {
  it('sin confirmación muestra la pregunta y el botón primario afirmativo', async () => {
    preparar();
    const arbol = await montar(false);
    const json = texto(arbol);

    expect(json).toContain('¿Te resultó relevante este artículo?');
    expect(
      arbol.root.findByProps({ accessibilityLabel: 'Sí, me resultó relevante' }),
    ).toBeTruthy();
    expect(json).not.toContain('Cancelar');
  });

  it('confirmar llama a la mutación de marcar', async () => {
    const { marcar } = preparar();
    const arbol = await montar(false);
    const boton = arbol.root.findByProps({
      accessibilityLabel: 'Sí, me resultó relevante',
    });

    await act(async () => {
      boton.props.onPress();
    });

    expect(marcar).toHaveBeenCalledTimes(1);
  });

  it('con confirmación muestra el agradecimiento y permite retirarla', async () => {
    const { retirar } = preparar();
    const arbol = await montar(true);
    const json = texto(arbol);

    expect(json).toContain('Gracias por confirmar.');
    expect(json).toContain('Cancelar');

    const boton = arbol.root.findByProps({ accessibilityLabel: 'Cancelar mi confirmación' });
    await act(async () => {
      boton.props.onPress();
    });

    expect(retirar).toHaveBeenCalledTimes(1);
  });

  it('si el BFF falla muestra un error inline sin romper la sección', async () => {
    preparar({ rechaza: true });
    const arbol = await montar(false);
    const boton = arbol.root.findByProps({
      accessibilityLabel: 'Sí, me resultó relevante',
    });

    await act(async () => {
      boton.props.onPress();
    });

    expect(texto(arbol)).toContain('No se pudo guardar tu confirmación');
  });
});
