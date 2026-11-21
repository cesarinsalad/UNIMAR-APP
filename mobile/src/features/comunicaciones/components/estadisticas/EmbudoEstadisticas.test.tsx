import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { EmbudoEstadisticas } from './EmbudoEstadisticas';

function montar(datos: {
  lecturas: number;
  interesados: number;
  audiencia: number;
}): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<EmbudoEstadisticas {...datos} animar={false} />);
  });
  return arbol;
}

function texto(arbol: ReactTestRenderer): string {
  return JSON.stringify(arbol.toJSON());
}

describe('EmbudoEstadisticas', () => {
  it('muestra las tres etapas con sus valores y porcentajes', () => {
    const json = texto(montar({ lecturas: 30, interesados: 12, audiencia: 60 }));

    expect(json).toContain('Notificados');
    expect(json).toContain('Abrieron');
    expect(json).toContain('Confirmaron');
    expect(json).toContain('60');
    expect(json).toContain('30');
    expect(json).toContain('12');
    expect(json).toContain('100,0%');
    expect(json).toContain('50,0%');
    expect(json).toContain('20,0%');
  });

  it('sin audiencia no divide por cero', () => {
    const json = texto(montar({ lecturas: 0, interesados: 0, audiencia: 0 }));

    expect(json).toContain('—');
    expect(json).not.toContain('100,0%');
  });
});
