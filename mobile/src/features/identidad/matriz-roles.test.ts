import {
  CAPACIDADES_MATRIZ,
  ROLES_MATRIZ,
  capacidadPrincipalDeRol,
} from './matriz-roles';
import { ROLES, type Rol } from './types';

describe('matriz de capacidades', () => {
  it('cubre los 6 roles sin duplicados', () => {
    expect(ROLES_MATRIZ).toHaveLength(ROLES.length);
    expect(new Set(ROLES_MATRIZ).size).toBe(ROLES.length);
    for (const rol of ROLES) {
      expect(ROLES_MATRIZ).toContain(rol);
    }
  });

  it('tiene ids únicos y cada capacidad la posee al menos un rol', () => {
    const ids = CAPACIDADES_MATRIZ.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const capacidad of CAPACIDADES_MATRIZ) {
      const poseedores = ROLES.filter((rol) => capacidad.porRol[rol] !== 'no');
      expect(poseedores.length).toBeGreaterThan(0);
    }
  });

  it('respeta la herencia editorial salvo los avisos de decanato', () => {
    // ADMIN hereda COMUNICADOR/ESTUDIANTE, pero los avisos de decanato son
    // una excepción de producto: pertenecen al decanato emisor.
    for (const capacidad of CAPACIDADES_MATRIZ) {
      if (capacidad.porRol.COMUNICADOR === 'si' && capacidad.id !== 'avisos-decanato') {
        expect(capacidad.porRol.ADMIN).not.toBe('no');
      }
    }
    expect(
      CAPACIDADES_MATRIZ.find((c) => c.id === 'avisos-decanato')?.porRol.ADMIN,
    ).toBe('no');
  });

  it('aísla ADMIN_SISTEMA en las capacidades de sistema', () => {
    const suyas = CAPACIDADES_MATRIZ.filter(
      (c) => c.porRol.ADMIN_SISTEMA !== 'no',
    );
    expect(suyas.length).toBeGreaterThan(0);
    expect(suyas.every((c) => c.grupo === 'Sistema')).toBe(true);
    expect(
      CAPACIDADES_MATRIZ.find((c) => c.id === 'aprobar-comunicados')?.porRol
        .ADMIN_SISTEMA,
    ).toBe('no');
  });

  it('describe cada rol con una capacidad reconocible', () => {
    const esperado: Record<Rol, string> = {
      ESTUDIANTE: 'academico',
      PROFESOR: 'leer-feed',
      PERSONAL: 'leer-feed',
      COMUNICADOR: 'redactar-comunicados',
      ADMIN: 'aprobar-comunicados',
      ADMIN_SISTEMA: 'identidades',
    };
    for (const rol of ROLES) {
      const capacidad = CAPACIDADES_MATRIZ.find((c) => c.id === esperado[rol]);
      expect(capacidadPrincipalDeRol(rol)).toBe(capacidad?.etiqueta);
    }
  });
});
