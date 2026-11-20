import type { DbTx } from './db';

/**
 * Puerto del shared kernel para resolver estudiantes suscritos al
 * recordatorio mensual de cuotas sin acoplar Notificaciones con Identidad.
 */
export interface ISuscriptoresRecordatorioCuotas {
  listarEstudiantesConRecordatorioCuotas(tx: DbTx): Promise<string[]>;
}
