import { useEffect, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRightIcon } from 'phosphor-react-native';

import { aplanarPaginas } from '@/shared/lib/paginar';
import { useRefrescarQueries } from '@/shared/lib/useRefrescarQueries';
import { colors, layout, spacing } from '@/shared/ui';
import {
  EmptyState,
  HeaderTab,
  PressableScale,
  SectionHeader,
  ThemedText,
  ThemedView,
} from '@/shared/ui';
import { particionarMaterias } from '@/features/academico/helpers';
import { proximaClase } from '@/features/academico/proxima-clase';
import { clasesDeDia, resumenSemanaClases } from '@/features/academico/clases-de-dia';
import { ProximaClaseCard } from '@/features/academico/components/ProximaClaseCard';
import { AgendaDia } from '@/features/academico/components/AgendaDia';
import { AgendaLibreCard } from '@/features/academico/components/AgendaLibreCard';
import { SkeletonAgendaDia } from '@/features/academico/components/SkeletonAgendaDia';
import { SkeletonProximaClase } from '@/features/academico/components/SkeletonProximaClase';
import { useMaterias } from '@/features/academico/hooks/useMaterias';
import { claveDia, desdeClave, ventanaDias } from '@/features/calendario/calendario-calculo';
import { TarjetaProximoEvento } from '@/features/calendario/components/TarjetaProximoEvento';
import { useAgenda } from '@/features/calendario/hooks/useAgenda';
import { BannerAlertaUrgente } from '@/features/comunicaciones/components/BannerAlertaUrgente';
import { ModalAlertaUrgente } from '@/features/comunicaciones/components/ModalAlertaUrgente';
import { NoticiaCard } from '@/features/comunicaciones/components/NoticiaCard';
import { SkeletonNoticiasCarrusel } from '@/features/comunicaciones/components/SkeletonNoticiasCarrusel';
import { useAlertasActivas } from '@/features/comunicaciones/hooks/useAlertasActivas';
import { useComunicadosFeed } from '@/features/comunicaciones/hooks/useComunicadosFeed';
import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import type { Alerta } from '@/features/comunicaciones/types';
import { InicioEditorial } from '@/pantallas/inicio/InicioEditorial';

/**
 * Los perfiles editoriales no tienen vida académica en la app. Separar ambas
 * variantes en componentes evita montar useMaterias (y sus cálculos) para
 * staff cuando el rol activo cambia.
 */
export default function HomeScreen() {
  const permisos = usePermisos();
  return permisos.puedeCrearComunicado ? <InicioEditorial /> : <InicioEstudiante />;
}

function InicioEstudiante() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { refrescando, refrescar } = useRefrescarQueries();
  const materias = useMaterias();
  const feed = useComunicadosFeed();
  const alertasActivas = useAlertasActivas();

  const [ahora, setAhora] = useState(() => new Date());
  const [alertaAbierta, setAlertaAbierta] = useState<Alerta | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setAhora(new Date());
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  const claveHoy = claveDia(ahora);
  const hoyIso = ahora.getDay() === 0 ? 7 : ahora.getDay();

  const ventanaSemana = useMemo(() => ventanaDias(desdeClave(claveHoy), 7), [claveHoy]);
  const agenda = useAgenda(ventanaSemana, 'agregados');

  const actuales = useMemo(
    () => particionarMaterias(materias.data ?? []).actuales,
    [materias.data],
  );

  const clase = useMemo(() => proximaClase(actuales, ahora), [actuales, ahora]);
  const clases = useMemo(() => clasesDeDia(actuales, ahora), [actuales, ahora]);
  const resumenSemana = useMemo(
    () => resumenSemanaClases(actuales, ahora),
    [actuales, ahora],
  );

  const { eventosHoy, proximosEventos } = useMemo(() => {
    const todos = agenda.data ? aplanarPaginas(agenda.data.pages) : [];
    const ordenados = [...todos].sort(
      (a, b) => new Date(a.inicioAt).getTime() - new Date(b.inicioAt).getTime(),
    );
    const hoyLista: typeof ordenados = [];
    const futurosLista: typeof ordenados = [];
    for (const evento of ordenados) {
      const claveEv = claveDia(new Date(evento.inicioAt));
      if (claveEv === claveHoy) {
        hoyLista.push(evento);
      } else if (claveEv > claveHoy) {
        futurosLista.push(evento);
      }
    }
    return {
      eventosHoy: hoyLista,
      proximosEventos: futurosLista.slice(0, 2),
    };
  }, [agenda.data, claveHoy]);

  const noticias = useMemo(
    () => (feed.data ? aplanarPaginas(feed.data.pages).slice(0, 5) : []),
    [feed.data],
  );

  const errorMaterias = materias.isError && !materias.data;
  const mensajeClase = errorMaterias
    ? 'No se pudo cargar tu horario'
    : 'Sin clases próximas';

  function irAHorario() {
    router.navigate({
      pathname: '/academico',
      params: { seccion: 'horario' },
    });
  }

  return (
    <ThemedView variant="base" style={estilos.pantalla}>
      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          {
            paddingTop: spacing.lg,
            paddingBottom: insets.bottom + layout.bottomTabInset + spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={() => {
              setAhora(new Date());
              void refrescar([
                ['academico', 'materias'],
                ['eventos', 'agenda'],
                ['comunicados'],
                ['alertas', 'activas'],
              ]);
            }}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }>
        {/* ── Encabezado ── */}
        <HeaderTab titulo="Inicio" />

        {/* ── Alertas urgentes vigentes (por encima de próxima clase) ── */}
        <BannerAlertaUrgente
          alertas={alertasActivas.data ?? []}
          onPresionar={setAlertaAbierta}
        />

        {/* ── Próxima clase (tarjeta estrella) ── */}
        {materias.isPending ? (
          <SkeletonProximaClase />
        ) : (
          <ProximaClaseCard
            clase={clase}
            ahora={ahora}
            mensajeVacio={mensajeClase}
            descripcionVacio={
              errorMaterias ? 'Revisa tu conexión e intenta de nuevo.' : undefined
            }
            esError={errorMaterias}
            accionVacio={
              errorMaterias
                ? { etiqueta: 'Reintentar', onPress: () => void materias.refetch() }
                : clase === null
                  ? { etiqueta: 'Ir a Agenda', onPress: () => router.navigate('/calendario') }
                  : undefined
            }
          />
        )}

        {/* ── Agenda de hoy: clases + eventos del día + estado libre inteligente ── */}
        <View style={estilos.seccion}>
          <SectionHeader
            title="Tu agenda de hoy"
            action={
              <EnlaceSeccion
                etiqueta="Ver horario"
                descripcion="Ir a tus materias y horario"
                onPress={irAHorario}
              />
            }
          />
          {materias.isPending ? (
            <SkeletonAgendaDia />
          ) : (
            <>
              {clases.length > 0 ? (
                <AgendaDia clases={clases} />
              ) : (
                <AgendaLibreCard
                  resumen={resumenSemana}
                  hoyIso={hoyIso}
                  esError={errorMaterias}
                  onVerHorario={irAHorario}
                  onReintentar={() => void materias.refetch()}
                />
              )}
              {eventosHoy.length > 0 ? (
                <View style={estilos.listaEventos}>
                  {eventosHoy.map((evento) => (
                    <TarjetaProximoEvento
                      key={evento.id}
                      evento={{ ...evento, compacta: true }}
                    />
                  ))}
                </View>
              ) : null}
            </>
          )}
        </View>

        {/* ── Próximos eventos de la semana (solo cuando existen) ── */}
        {proximosEventos.length > 0 ? (
          <View style={estilos.seccion}>
            <SectionHeader
              title="Próximos eventos"
              action={
                <EnlaceSeccion
                  etiqueta="Ver agenda"
                  descripcion="Ir a tu agenda completa"
                  onPress={() => router.navigate('/calendario')}
                />
              }
            />
            <View style={estilos.listaEventos}>
              {proximosEventos.map((evento) => (
                <TarjetaProximoEvento key={evento.id} evento={evento} />
              ))}
            </View>
          </View>
        ) : null}

        {/* ── Tus noticias ── */}
        <View style={estilos.seccion}>
          <SectionHeader
            title="Tus noticias"
            action={
              <EnlaceSeccion
                etiqueta="Ver más"
                descripcion="Ver todas las noticias"
                onPress={() => router.navigate('/comunicados')}
              />
            }
          />
          {feed.isPending ? (
            <SkeletonNoticiasCarrusel />
          ) : noticias.length === 0 ? (
            <EmptyState
              title="Sin noticias por ahora"
              message="Cuando tu decanato publique comunicados, aparecerán aquí."
            />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[estilos.noticias, { paddingRight: spacing.lg }]}>
              {noticias.map((comunicado) => (
                <NoticiaCard key={comunicado.id} comunicado={comunicado} />
              ))}
            </ScrollView>
          )}
        </View>
      </ScrollView>
      <ModalAlertaUrgente
        alerta={alertaAbierta}
        soloLectura
        onCerrar={() => setAlertaAbierta(null)}
      />
    </ThemedView>
  );
}

/** Enlace de acción de sección: texto azul + flecha Phosphor (adiós "→" tipográfica). */
function EnlaceSeccion({
  etiqueta,
  descripcion,
  onPress,
}: {
  etiqueta: string;
  descripcion: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={descripcion}
      hitSlop={12}
      onPress={onPress}>
      <View style={estilos.enlaceFila}>
        <ThemedText variant="bodySm" weight="semibold" style={estilos.enlace}>
          {etiqueta}
        </ThemedText>
        <ArrowRightIcon size={14} color={colors.brand.primary} weight="bold" />
      </View>
    </PressableScale>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.bg.canvas },
  scroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  seccion: { gap: spacing.md },
  listaEventos: { gap: spacing.sm },
  noticias: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  enlace: { color: colors.brand.primary },
  enlaceFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
