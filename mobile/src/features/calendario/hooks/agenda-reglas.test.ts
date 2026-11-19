import { esDeMiDecanato, estaEnAgenda } from './agenda-reglas';

const base = {
  tipo: 'OFICIAL' as const,
  decanatoIds: [5],
  participo: false,
};

describe('agenda-reglas', () => {
  describe('esDeMiDecanato', () => {
    it('OFICIAL con audiencia que incluye mi decanato → true', () => {
      expect(esDeMiDecanato(base, 5)).toBe(true);
    });

    it('OFICIAL con audiencia de otro decanato → false', () => {
      expect(esDeMiDecanato(base, 3)).toBe(false);
    });

    it('OFICIAL global (sin audiencia) → false', () => {
      expect(esDeMiDecanato({ ...base, decanatoIds: [] }, 5)).toBe(false);
    });

    it('PERSONAL → false', () => {
      expect(esDeMiDecanato({ ...base, tipo: 'PERSONAL' }, 5)).toBe(false);
    });

    it('usuario sin decanato → false', () => {
      expect(esDeMiDecanato(base, null)).toBe(false);
    });

    it('audiencia con varios decanatos → true si incluye el mío', () => {
      expect(esDeMiDecanato({ ...base, decanatoIds: [3, 5] }, 5)).toBe(true);
    });
  });

  describe('estaEnAgenda', () => {
    it('evento de mi decanato → true aunque no haya participado', () => {
      expect(estaEnAgenda(base, 5)).toBe(true);
    });

    it('evento de otro decanato sin participar → false', () => {
      expect(estaEnAgenda(base, 3)).toBe(false);
    });

    it('OFICIAL global agregado explícitamente → true', () => {
      expect(
        estaEnAgenda({ ...base, decanatoIds: [], participo: true }, 5),
      ).toBe(true);
    });

    it('OFICIAL global sin agregar → false', () => {
      expect(estaEnAgenda({ ...base, decanatoIds: [] }, 5)).toBe(false);
    });

    it('decanato coincide o participó → true (idempotente)', () => {
      expect(estaEnAgenda({ ...base, participo: true }, 5)).toBe(true);
    });

    it('PERSONAL/INSTITUCIONAL/FERIADO siempre están en la agenda visible', () => {
      expect(estaEnAgenda({ ...base, tipo: 'PERSONAL' }, null)).toBe(true);
      expect(estaEnAgenda({ ...base, tipo: 'INSTITUCIONAL', decanatoIds: [] }, null)).toBe(true);
      expect(estaEnAgenda({ ...base, tipo: 'FERIADO', decanatoIds: [] }, null)).toBe(true);
    });
  });
});
