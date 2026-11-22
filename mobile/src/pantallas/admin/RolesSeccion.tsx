import { useMemo } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRightIcon } from 'phosphor-react-native';

import { CATALOGO_ROLES_INFO } from '@/features/identidad/admin-reglas';
import { useResumenRoles } from '@/features/identidad/hooks/useAdminUsuarios';
import type { Rol } from '@/features/identidad/types';
import {
  Card,
  EstadoCentrado,
  SkeletonCard,
  SkeletonGroup,
  TextoError,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  radius,
  spacing,
  useEsDesktop,
} from '@/shared/ui';
import { BadgeRol } from './BadgeRol';

export interface RolesSeccionProps {
  onVerUsuarios: (rol: Rol) => void;
}

export function RolesSeccion({ onVerUsuarios }: RolesSeccionProps) {
  const insets = useSafeAreaInsets();
  const esDesktop = useEsDesktop();
  const resumen = useResumenRoles();

  const mapaTotales = useMemo(() => {
    const mapa = new Map<Rol, number>();
    for (const item of resumen.data?.porRol ?? []) {
      mapa.set(item.rol, item.total);
    }
    return mapa;
  }, [resumen.data]);

  return (
    <ThemedView variant="base" style={estilos.raiz}>
      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={resumen.isRefetching}
            onRefresh={() => void resumen.refetch()}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }>
        <View style={estilos.cabecera}>
          <ThemedText variant="title" weight="semibold">
            Catálogo de roles
          </ThemedText>
          <ThemedText variant="bodySm" tone="secondary">
            Matriz de permisos del sistema (solo lectura). Los roles excepto Administrador del sistema
            pueden combinarse; las personas con perfiles mixtos se contabilizan en cada rol que poseen.
          </ThemedText>
        </View>

        {resumen.isPending ? (
          <SkeletonGroup label="Cargando resumen de roles" style={estilos.esqueleto}>
            {[0, 1, 2].map((idx) => (
              <SkeletonCard key={idx} largo={3} />
            ))}
          </SkeletonGroup>
        ) : resumen.isError ? (
          <EstadoCentrado gap>
            <TextoError>No pudimos cargar el resumen de roles.</TextoError>
            <ThemedButton
              title="Reintentar"
              variant="tonal"
              size="sm"
              onPress={() => void resumen.refetch()}
            />
          </EstadoCentrado>
        ) : (
          <View style={[estilos.grilla, esDesktop && estilos.grillaDesktop]}>
            {CATALOGO_ROLES_INFO.map((info) => {
              const total = mapaTotales.get(info.rol) ?? 0;
              return (
                <Card
                  key={info.rol}
                  padding="lg"
                  style={[estilos.tarjeta, esDesktop && estilos.tarjetaDesktop]}>
                  <View style={estilos.tarjetaCabe}>
                    <BadgeRol rol={info.rol} />
                    <View style={estilos.pillConteo}>
                      <ThemedText variant="caption" weight="semibold" style={estilos.conteoTexto}>
                        {`${total} ${total === 1 ? 'usuario' : 'usuarios'}`}
                      </ThemedText>
                    </View>
                  </View>

                  <ThemedText variant="caption" tone="secondary">
                    {`${info.grupo} · ${info.requiereDecanato ? 'Requiere decanato' : 'Alcance institucional'}`}
                  </ThemedText>

                  <ThemedText variant="bodySm" style={estilos.descripcion}>
                    {info.descripcion}
                  </ThemedText>

                  <View style={estilos.capacidades}>
                    {info.capacidades.map((cap) => (
                      <View key={cap} style={estilos.filaCap}>
                        <View style={estilos.punto} />
                        <ThemedText variant="caption" tone="secondary" style={estilos.textoCap}>
                          {cap}
                        </ThemedText>
                      </View>
                    ))}
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Ver usuarios con rol ${info.rol}`}
                    onPress={() => onVerUsuarios(info.rol)}
                    style={estilos.accionVer}>
                    <ThemedText variant="bodySm" weight="semibold" style={estilos.accionTexto}>
                      Ver usuarios
                    </ThemedText>
                    <ArrowRightIcon size={15} color={colors.brand.primary} weight="bold" />
                  </Pressable>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  cabecera: {
    gap: spacing.xs,
    maxWidth: 720,
  },
  esqueleto: {
    gap: spacing.md,
  },
  grilla: {
    gap: spacing.md,
  },
  grillaDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tarjeta: {
    borderWidth: 1,
    borderColor: colors.border.subtle,
    gap: spacing.md,
  },
  tarjetaDesktop: {
    flexBasis: '48%',
    flexGrow: 1,
    minWidth: 300,
  },
  tarjetaCabe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pillConteo: {
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  conteoTexto: {
    color: colors.text.primary,
    fontVariant: ['tabular-nums'],
  },
  descripcion: {
    color: colors.text.primary,
  },
  capacidades: {
    gap: spacing.xs,
  },
  filaCap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  punto: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.brand.primary,
    marginTop: 6,
  },
  textoCap: {
    flex: 1,
  },
  accionVer: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
  },
  accionTexto: {
    color: colors.brand.primary,
  },
});
