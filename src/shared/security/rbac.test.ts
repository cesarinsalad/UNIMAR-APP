import { describe, expect, it } from 'vitest';
import { hasRole, roleRank } from './rbac';

describe('rbac', () => {
  describe('hasRole', () => {
    it('admite el mismo rol', () => {
      expect(hasRole('ESTUDIANTE', 'ESTUDIANTE')).toBe(true);
      expect(hasRole('PROFESOR', 'PROFESOR')).toBe(true);
      expect(hasRole('PERSONAL', 'PERSONAL')).toBe(true);
      expect(hasRole('ADMIN_SISTEMA', 'ADMIN_SISTEMA')).toBe(true);
    });

    it('respeta la jerarquía editorial ascendente', () => {
      expect(hasRole('COMUNICADOR', 'ESTUDIANTE')).toBe(true);
      expect(hasRole('ADMIN', 'COMUNICADOR')).toBe(true);
      expect(hasRole('ADMIN', 'ESTUDIANTE')).toBe(true);
    });

    it('los roles lectores nuevos no escalan a editorial', () => {
      expect(hasRole('PROFESOR', 'COMUNICADOR')).toBe(false);
      expect(hasRole('PERSONAL', 'COMUNICADOR')).toBe(false);
      expect(hasRole('PROFESOR', 'ADMIN')).toBe(false);
      expect(hasRole('PERSONAL', 'ADMIN')).toBe(false);
    });

    it('ADMIN_SISTEMA no hereda permisos editoriales', () => {
      expect(hasRole('ADMIN_SISTEMA', 'ADMIN')).toBe(false);
      expect(hasRole('ADMIN_SISTEMA', 'COMUNICADOR')).toBe(false);
      expect(hasRole('ADMIN_SISTEMA', 'ESTUDIANTE')).toBe(false);
      expect(hasRole('ADMIN', 'ADMIN_SISTEMA')).toBe(false);
    });

    it('rechaza jerarquía descendente', () => {
      expect(hasRole('ESTUDIANTE', 'COMUNICADOR')).toBe(false);
      expect(hasRole('ESTUDIANTE', 'ADMIN')).toBe(false);
      expect(hasRole('COMUNICADOR', 'ADMIN')).toBe(false);
    });

    it('rechaza roles desconocidos', () => {
      expect(hasRole('NO_EXISTE', 'ESTUDIANTE')).toBe(false);
      expect(roleRank('NO_EXISTE')).toBe(-1);
    });

    it('roleRank es editorial: ADMIN_SISTEMA queda fuera del rango', () => {
      expect(roleRank('ADMIN')).toBe(2);
      expect(roleRank('COMUNICADOR')).toBe(1);
      expect(roleRank('PROFESOR')).toBe(0);
      expect(roleRank('PERSONAL')).toBe(0);
      expect(roleRank('ADMIN_SISTEMA')).toBe(-1);
    });
  });
});
