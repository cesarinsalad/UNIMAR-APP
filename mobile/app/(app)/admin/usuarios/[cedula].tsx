import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { UsersThreeIcon } from 'phosphor-react-native';

import { useAdminUsuarios, useResumenRoles } from '@/features/identidad/hooks/useAdminUsuarios';
import { aplanarPaginas } from '@/shared/lib/paginar';
import { FormularioUsuarioAdmin } from '@/pantallas/admin/FormularioUsuarioAdmin';
import {
  EmptyState,
  EstadoCentrado,
  SkeletonCard,
  SkeletonGroup,
  TextoError,
  ThemedButton,
  ThemedView,
  colors,
  spacing,
} from '@/shared/ui';

function volverALista() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/admin/usuarios' as never);
  }
}

/**
 * Edición por CÉDULA (no UUID): es el identificador institucional estable,
 * el mismo que se comparte y se busca. El listado ya resuelve `q=<cédula>`,
 * así que la ruta funciona también con F5 o enlace directo sin endpoint
 * adicional.
 */
export default function EditarUsuarioAdminScreen() {
  const { cedula } = useLocalSearchParams<{ cedula: string }>();
  const cedulaBuscada = String(cedula ?? '');

  const query = useAdminUsuarios({ q: cedulaBuscada, limite: 100 });
  const resumen = useResumenRoles();
  const totalAdminSistema = resumen.data?.porRol.find(
    (r) => r.rol === 'ADMIN_SISTEMA',
  )?.total;

  const usuario = useMemo(() => {
    const lista = aplanarPaginas(query.data?.pages);
    const buscada = cedulaBuscada.toUpperCase();
    return lista.find((u) => u.cedula.toUpperCase() === buscada);
  }, [query.data?.pages, cedulaBuscada]);

  if (query.isPending) {
    return (
      <ThemedView variant="base" style={estilos.raiz}>
        <View style={estilos.contenido}>
          <SkeletonGroup label="Cargando usuario" style={estilos.esqueleto}>
            {[0, 1, 2].map((idx) => (
              <SkeletonCard key={idx} largo={2} />
            ))}
          </SkeletonGroup>
        </View>
      </ThemedView>
    );
  }

  if (query.isError) {
    return (
      <ThemedView variant="base" style={estilos.raiz}>
        <View style={estilos.contenido}>
          <EstadoCentrado gap>
            <TextoError>No pudimos cargar esta identidad.</TextoError>
            <ThemedButton
              title="Reintentar"
              variant="tonal"
              size="sm"
              onPress={() => void query.refetch()}
            />
            <ThemedButton
              title="Volver a usuarios"
              variant="ghost"
              size="sm"
              onPress={volverALista}
            />
          </EstadoCentrado>
        </View>
      </ThemedView>
    );
  }

  if (!usuario) {
    return (
      <ThemedView variant="base" style={estilos.raiz}>
        <View style={estilos.contenido}>
          <EmptyState
            icon={<UsersThreeIcon size={36} color={colors.brand.primary} weight="duotone" />}
            title="Usuario no encontrado"
            message={`No existe una cuenta con la cédula ${cedulaBuscada}.`}
            action={
              <ThemedButton
                title="Volver a usuarios"
                variant="tonal"
                size="sm"
                onPress={volverALista}
              />
            }
          />
        </View>
      </ThemedView>
    );
  }

  return (
    <FormularioUsuarioAdmin
      modo={{ vista: 'editar', usuario }}
      totalAdminSistema={totalAdminSistema}
      onCancelar={volverALista}
      onGuardado={(resultado) => {
        router.replace({
          pathname: '/admin/usuarios',
          params: { editado: resultado.usuario.cedula },
        } as never);
      }}
    />
  );
}

const estilos = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  contenido: {
    padding: spacing.lg,
  },
  esqueleto: {
    gap: spacing.sm,
  },
});
