import { useLocalSearchParams, useRouter } from 'expo-router';

import { ROLES, type Rol } from '@/features/identidad/types';
import {
  UsuariosSeccion,
  type AvisoUsuarios,
} from '@/pantallas/admin/UsuariosSeccion';

function rolDeParam(valor: string | undefined): Rol | '' {
  return valor && (ROLES as readonly string[]).includes(valor) ? (valor as Rol) : '';
}

function decanatoDeParam(valor: string | undefined): number | null {
  if (!valor) return null;
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

/**
 * Listado de identidades. Los filtros viven en la URL (`?rol=`, `?decanato=`)
 * para que F5, Back y los enlaces compartidos se comporten como web; la
 * búsqueda de texto se queda local (se escribe, no se comparte).
 */
export default function UsuariosAdminScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    rol?: string;
    decanato?: string;
    creado?: string;
    editado?: string;
  }>();

  const rolFiltro = rolDeParam(params.rol);
  const decanatoFiltro = decanatoDeParam(params.decanato);
  const aviso: AvisoUsuarios | null = params.creado
    ? { tipo: 'creado', cedula: String(params.creado) }
    : params.editado
      ? { tipo: 'actualizado', cedula: String(params.editado) }
      : null;

  function cambiarFiltros(siguiente: {
    rol?: Rol | '';
    decanato?: number | null;
  }) {
    const rol = siguiente.rol === undefined ? rolFiltro : siguiente.rol;
    const decanato =
      siguiente.decanato === undefined ? decanatoFiltro : siguiente.decanato;
    router.setParams({
      rol: rol === '' ? undefined : rol,
      decanato: decanato === null ? undefined : String(decanato),
      // Cambiar el filtro invalida el aviso de la operación anterior.
      creado: undefined,
      editado: undefined,
    });
  }

  return (
    <UsuariosSeccion
      rolFiltro={rolFiltro}
      onRolFiltro={(rol) => cambiarFiltros({ rol })}
      decanatoFiltro={decanatoFiltro}
      onDecanatoFiltro={(decanato) => cambiarFiltros({ decanato })}
      aviso={aviso}
      onDescartarAviso={() =>
        router.setParams({ creado: undefined, editado: undefined })
      }
      onLimpiarFiltros={() =>
        router.setParams({
          rol: undefined,
          decanato: undefined,
          creado: undefined,
          editado: undefined,
        })
      }
      onNuevo={() => router.push('/admin/usuarios/nuevo' as never)}
      onEditar={(usuario) =>
        router.push(`/admin/usuarios/${encodeURIComponent(usuario.cedula)}` as never)
      }
    />
  );
}
