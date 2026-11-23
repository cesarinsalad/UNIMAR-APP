import {
  debeRedirigirAcademicoAInicio,
  esRutaAcademica,
} from './accesoAcademico';

describe('acceso académico', () => {
  it('reconoce la raíz y las subrutas académicas', () => {
    expect(esRutaAcademica('/academico')).toBe(true);
    expect(esRutaAcademica('/academico?seccion=horario')).toBe(true);
    expect(esRutaAcademica('/academico/materias/123')).toBe(true);
    expect(esRutaAcademica('/academico/pensum')).toBe(true);
  });

  it('no confunde rutas ajenas ni prefijos parciales', () => {
    expect(esRutaAcademica('/')).toBe(false);
    expect(esRutaAcademica('/gestion')).toBe(false);
    expect(esRutaAcademica('/academico-otro')).toBe(false);
    expect(esRutaAcademica('/comunicados')).toBe(false);
  });

  it('solo redirige a staff editorial en nativo', () => {
    expect(debeRedirigirAcademicoAInicio('/academico/pensum', true, false)).toBe(true);
    expect(debeRedirigirAcademicoAInicio('/academico', true, false)).toBe(true);
    expect(debeRedirigirAcademicoAInicio('/academico', false, false)).toBe(false);
    expect(debeRedirigirAcademicoAInicio('/academico', true, true)).toBe(false);
    expect(debeRedirigirAcademicoAInicio('/gestion', true, false)).toBe(false);
  });
});
