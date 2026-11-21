import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { EtiquetaTipoComunicado } from './EtiquetaTipoComunicado';

function contieneTexto(arbol: ReactTestRenderer, texto: string): boolean {
  return (
    arbol.root.findAll(
      (nodo) => typeof nodo.type === 'string' && nodo.props.children === texto,
    ).length > 0
  );
}

describe('EtiquetaTipoComunicado', () => {
  it('marca claramente un aviso de decanato', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<EtiquetaTipoComunicado tipo="AVISO_DECANATO" />);
    });

    expect(contieneTexto(arbol, 'Aviso de decanato')).toBe(true);
    act(() => arbol.unmount());
  });

  it('no añade ruido visual a un comunicado normal', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<EtiquetaTipoComunicado tipo="COMUNICADO" />);
    });

    expect(arbol.toJSON()).toBeNull();
    act(() => arbol.unmount());
  });
});
