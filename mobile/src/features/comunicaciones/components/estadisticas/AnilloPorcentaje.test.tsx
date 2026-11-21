import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { AnilloPorcentaje } from './AnilloPorcentaje';

function montar(porcentaje: number | null): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <AnilloPorcentaje
        titulo="Recepción"
        porcentaje={porcentaje}
        detalle="Abrieron 30 de 60"
        color="#0D4D98"
        colorSecundario="#3F6FAF"
        tamano={108}
        animar={false}
      />,
    );
  });
  return arbol;
}

function texto(arbol: ReactTestRenderer): string {
  return JSON.stringify(arbol.toJSON());
}

describe('AnilloPorcentaje', () => {
  it('muestra el porcentaje final y el detalle sin animación', () => {
    const json = texto(montar(50));

    expect(json).toContain('50,0%');
    expect(json).toContain('Recepción');
    expect(json).toContain('Abrieron 30 de 60');
  });

  it('sin denominador muestra raya y no inventa un arco', () => {
    const json = texto(montar(null));

    expect(json).toContain('—');
    expect(json).toContain('Abrieron 30 de 60');
  });

  it('expone una etiqueta accesible con el valor final', () => {
    const arbol = montar(66.666);
    const nodo = arbol.root.findByProps({
      accessibilityLabel: 'Recepción: 66,7%. Abrieron 30 de 60',
    });
    expect(nodo).toBeTruthy();
  });
});
