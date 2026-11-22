import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  MinusCircleIcon,
  XCircleIcon,
} from 'phosphor-react-native';

import { CATALOGO_ROLES_INFO } from '@/features/identidad/admin-reglas';
import {
  CAPACIDADES_MATRIZ,
  ROLES_MATRIZ,
  type Cobertura,
} from '@/features/identidad/matriz-roles';
import { etiquetaRol, etiquetaRolCorta } from '@/features/identidad/etiquetas-rol';
import { useResumenRoles } from '@/features/identidad/hooks/useAdminUsuarios';
import type { Rol } from '@/features/identidad/types';
import {
  Card,
  EstadoCentrado,
  SeparadorFino,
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

type Vista = 'comparar' | 'porRol';

const ORDEN_ROLES: readonly Rol[] = ROLES_MATRIZ;

export function RolesSeccion({ onVerUsuarios }: RolesSeccionProps) {
  const insets = useSafeAreaInsets();
  const esDesktop = useEsDesktop();
  const resumen = useResumenRoles();
  const [vista, setVista] = useState<Vista>('comparar');

  const mapaTotales = useMemo(() => {
    const mapa = new Map<Rol, number>();
    for (const item of resumen.data?.porRol ?? []) {
      mapa.set(item.rol, item.total);
    }
    return mapa;
  }, [resumen.data]);

  const leyenda = useMemo(
    () =>
      CAPACIDADES_MATRIZ.flatMap((capacidad) =>
        Object.entries(capacidad.detallePorRol ?? {}).map(([rol, detalle]) => ({
          capacidad: capacidad.etiqueta,
          rol: rol as Rol,
          detalle,
        })),
      ),
    [],
  );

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
            Matriz de permisos
          </ThemedText>
          <ThemedText variant="bodySm" tone="secondary">
            Capacidades efectivas por rol, según el RBAC del BFF y las políticas RLS de la
            base. Solo lectura: los permisos se cambian en código, no desde la consola.
          </ThemedText>
          <ThemedText variant="caption" tone="secondary">
            ADMIN incluye lo de COMUNICADOR y ESTUDIANTE. ADMIN_SISTEMA es ortogonal: no
            hereda permisos editoriales.
          </ThemedText>
        </View>

        <View style={estilos.pestanas}>
          <Pestana
            etiqueta="Comparar"
            activa={vista === 'comparar'}
            onPress={() => setVista('comparar')}
          />
          <Pestana
            etiqueta="Por rol"
            activa={vista === 'porRol'}
            onPress={() => setVista('porRol')}
          />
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
        ) : vista === 'comparar' ? (
          esDesktop ? (
            <>
              <MatrizDesktop totales={mapaTotales} />
              {leyenda.length > 0 ? <Leyenda items={leyenda} /> : null}
            </>
          ) : (
            <MatrizMovil totales={mapaTotales} />
          )
        ) : (
          <GrillaRoles totales={mapaTotales} onVerUsuarios={onVerUsuarios} />
        )}
      </ScrollView>
    </ThemedView>
  );
}

function Pestana({
  etiqueta,
  activa,
  onPress,
}: {
  etiqueta: string;
  activa: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: activa }}
      onPress={onPress}
      style={[estilos.pestana, activa && estilos.pestanaActiva]}>
      <ThemedText
        variant="caption"
        weight={activa ? 'semibold' : 'medium'}
        style={activa ? estilos.pestanaTextoActivo : undefined}>
        {etiqueta}
      </ThemedText>
    </Pressable>
  );
}

function MatrizDesktop({ totales }: { totales: Map<Rol, number> }) {
  return (
    <ThemedView variant="card" style={estilos.tarjetaMatriz}>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View>
          <View style={estilos.filaCabecera}>
            <View style={estilos.colCapacidad}>
              <ThemedText variant="caption" tone="tertiary">
                Capacidad
              </ThemedText>
            </View>
            {ORDEN_ROLES.map((rol) => {
              const total = totales.get(rol) ?? 0;
              return (
                <View key={rol} style={estilos.colRol}>
                  <BadgeRol rol={rol} etiqueta={etiquetaRolCorta(rol)} />
                  <ThemedText variant="caption" tone="tertiary" style={estilos.tabular}>
                    {`${total} ${total === 1 ? 'cuenta' : 'cuentas'}`}
                  </ThemedText>
                </View>
              );
            })}
          </View>

          {CAPACIDADES_MATRIZ.map((capacidad, indice) => {
            const cambioGrupo =
              indice === 0 || CAPACIDADES_MATRIZ[indice - 1]?.grupo !== capacidad.grupo;
            return (
              <View key={capacidad.id}>
                {cambioGrupo ? (
                  <View style={estilos.filaGrupo}>
                    <ThemedText variant="caption" weight="semibold" tone="secondary">
                      {capacidad.grupo.toUpperCase()}
                    </ThemedText>
                  </View>
                ) : (
                  <SeparadorFino />
                )}
                <View style={estilos.filaCap}>
                  <View style={estilos.colCapacidad}>
                    <ThemedText variant="bodySm">{capacidad.etiqueta}</ThemedText>
                  </View>
                  {ORDEN_ROLES.map((rol) => (
                    <View key={rol} style={estilos.colRol}>
                      <MarcaCobertura
                        valor={capacidad.porRol[rol]}
                        detalle={capacidad.detallePorRol?.[rol]}
                      />
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function MarcaCobertura({ valor, detalle }: { valor: Cobertura; detalle?: string }) {
  const config =
    valor === 'si'
      ? { Icono: CheckCircleIcon, color: colors.status.success, etiqueta: 'Sí' }
      : valor === 'parcial'
        ? { Icono: MinusCircleIcon, color: colors.status.warning, etiqueta: 'Parcial' }
        : { Icono: XCircleIcon, color: colors.text.placeholder, etiqueta: 'No' };

  return (
    <View
      accessible
      accessibilityLabel={`${config.etiqueta}${detalle ? `: ${detalle}` : ''}`}
      style={estilos.marca}>
      <config.Icono size={18} color={config.color} weight="duotone" />
      <ThemedText variant="caption" tone="secondary">
        {config.etiqueta}
      </ThemedText>
    </View>
  );
}

function MatrizMovil({ totales }: { totales: Map<Rol, number> }) {
  return (
    <View style={estilos.columna}>
      {CAPACIDADES_MATRIZ.map((capacidad, indice) => {
        const cambioGrupo =
          indice === 0 || CAPACIDADES_MATRIZ[indice - 1]?.grupo !== capacidad.grupo;
        const conSi = ORDEN_ROLES.filter((rol) => capacidad.porRol[rol] === 'si');
        const parciales = ORDEN_ROLES.filter(
          (rol) => capacidad.porRol[rol] === 'parcial',
        );

        return (
          <View key={capacidad.id} style={estilos.columna}>
            {cambioGrupo ? (
              <ThemedText
                variant="caption"
                weight="semibold"
                tone="secondary"
                style={estilos.grupoMovil}>
                {capacidad.grupo.toUpperCase()}
              </ThemedText>
            ) : null}
            <ThemedView variant="card" style={estilos.capCard}>
              <ThemedText variant="bodySm" weight="semibold">
                {capacidad.etiqueta}
              </ThemedText>
              {conSi.length > 0 ? (
                <View style={estilos.badgesFila}>
                  {conSi.map((rol) => (
                    <BadgeRol key={rol} rol={rol} />
                  ))}
                </View>
              ) : null}
              {parciales.map((rol) => {
                const total = totales.get(rol) ?? 0;
                return (
                  <ThemedText key={rol} variant="caption" tone="secondary">
                    {`Parcial · ${etiquetaRol(rol)} (${total} ${
                      total === 1 ? 'cuenta' : 'cuentas'
                    }): ${capacidad.detallePorRol?.[rol] ?? 'con límites'}`}
                  </ThemedText>
                );
              })}
            </ThemedView>
          </View>
        );
      })}
    </View>
  );
}

function Leyenda({
  items,
}: {
  items: { capacidad: string; rol: Rol; detalle?: string }[];
}) {
  return (
    <View style={estilos.leyenda}>
      <ThemedText variant="caption" weight="semibold" tone="secondary">
        Notas de las coberturas parciales
      </ThemedText>
      {items.map((item) => (
        <ThemedText
          key={`${item.capacidad}-${item.rol}`}
          variant="caption"
          tone="secondary">
          {`${etiquetaRol(item.rol)} · ${item.detalle ?? 'con límites'}`}
        </ThemedText>
      ))}
    </View>
  );
}

function GrillaRoles({
  totales,
  onVerUsuarios,
}: {
  totales: Map<Rol, number>;
  onVerUsuarios: (rol: Rol) => void;
}) {
  return (
    <View style={estilos.grilla}>
      {CATALOGO_ROLES_INFO.map((info) => {
        const total = totales.get(info.rol) ?? 0;
        return (
          <Card key={info.rol} padding="lg" style={estilos.tarjeta}>
            <View style={estilos.tarjetaCabe}>
              <BadgeRol rol={info.rol} />
              <View style={estilos.pillConteo}>
                <ThemedText variant="caption" weight="semibold" style={estilos.conteoTexto}>
                  {`${total} ${total === 1 ? 'cuenta' : 'cuentas'}`}
                </ThemedText>
              </View>
            </View>

            <ThemedText variant="caption" tone="secondary">
              {`${info.grupo} · ${info.requiereDecanato ? 'Requiere decanato' : 'Sin decanato'}`}
            </ThemedText>

            <ThemedText variant="bodySm" style={estilos.descripcion}>
              {info.descripcion}
            </ThemedText>

            <View style={estilos.capacidades}>
              {info.capacidades.map((cap) => (
                <View key={cap} style={estilos.filaCapLista}>
                  <View style={estilos.punto} />
                  <ThemedText variant="caption" tone="secondary" style={estilos.textoCap}>
                    {cap}
                  </ThemedText>
                </View>
              ))}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Ver usuarios con rol ${etiquetaRol(info.rol)}`}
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
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
  },
  cabecera: {
    gap: spacing.xs,
    maxWidth: 720,
  },
  pestanas: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radius.pill,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  pestana: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    minHeight: 36,
    justifyContent: 'center',
  },
  pestanaActiva: {
    backgroundColor: colors.brand.surfaceBlue,
  },
  pestanaTextoActivo: {
    color: colors.brand.primary,
  },
  esqueleto: {
    gap: spacing.md,
  },

  tarjetaMatriz: {
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
  },
  filaCabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.md,
  },
  filaGrupo: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    backgroundColor: colors.bg.surface,
  },
  filaCap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    minHeight: 48,
  },
  colCapacidad: {
    width: 280,
    gap: 2,
  },
  colRol: {
    width: 118,
    alignItems: 'center',
    gap: spacing.xs,
  },
  marca: {
    alignItems: 'center',
    gap: 2,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  leyenda: {
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },

  columna: {
    gap: spacing.sm,
  },
  grupoMovil: {
    paddingTop: spacing.sm,
  },
  capCard: {
    borderWidth: 1,
    borderColor: colors.border.subtle,
    gap: spacing.sm,
  },
  badgesFila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },

  grilla: {
    gap: spacing.md,
  },
  tarjeta: {
    borderWidth: 1,
    borderColor: colors.border.subtle,
    gap: spacing.md,
  },
  tarjetaCabe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pillConteo: {
    backgroundColor: colors.bg.sunken,
    borderRadius: radius.pill,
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
  filaCapLista: {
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
