import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import {
  CameraIcon,
  ImagesSquareIcon,
  LockSimpleIcon,
  MegaphoneIcon,
} from 'phosphor-react-native';

import { Card } from '@/shared/ui/Card';
import { Select } from '@/shared/ui/Select';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { ThemedButton } from '@/shared/ui/ThemedButton';
import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, layout, radius, spacing } from '@/shared/ui/theme';
import type { Rol } from '@/features/identidad/types';

import { SeccionAdjuntosPaso, type ArchivoAdjuntoCola } from './SeccionAdjuntosPaso';
import { SelectorAudiencia } from './SelectorAudiencia';
import { SelectorCarreras, type CarreraAudiencia } from './SelectorCarreras';
import { SelectorPensums, type PensumAudiencia } from './SelectorPensums';
import { SelectorTrimestres } from './SelectorTrimestres';
import { fuenteImagen, type ArchivoAdjunto } from '../api/adjuntos.api';
import { CATEGORIAS_COMUNICADO, type CategoriaComunicado } from '../categorias';
import type { Adjunto, TipoComunicado, TrimestreSegmentacion } from '../types';

interface Decanato {
  id: number;
  nombre: string;
}

interface Props {
  portadaUri: string | null;
  onElegirPortada: (desdeCamara: boolean) => void;
  onQuitarPortada: () => void;
  errorPortada?: string | null;
  /** true mientras se firma la URL de una portada ya guardada (edición). */
  cargandoPortada?: boolean;

  tipo: TipoComunicado;
  onCambiarTipo: (tipo: TipoComunicado) => void;
  tipoBloqueado: boolean;
  errorTipo?: string | null;

  seleccion: number[] | null;
  seleccionEfectiva: number[] | null;
  rol: Rol;
  decanatoUsuario: number | null;
  decanatos: readonly Decanato[];
  onCambiarAudiencia: (seleccion: number[]) => void;
  errorAudiencia?: string | null;

  /** Nivel 2 (opcional): carreras dentro de los decanatos activos. */
  carreras?: readonly CarreraAudiencia[];
  carreraIds?: readonly number[];
  onCambiarCarreras?: (seleccion: number[]) => void;

  /** Filtro opcional por pensum (plan de estudios). */
  pensums?: readonly PensumAudiencia[];
  pensumIds?: readonly number[];
  onCambiarPensums?: (seleccion: number[]) => void;

  /** Nivel 3 (opcional): trimestres 1-12 y egresados. */
  trimestres?: readonly TrimestreSegmentacion[];
  onCambiarTrimestres?: (seleccion: TrimestreSegmentacion[]) => void;

  /** Categoría editorial del comunicado (obligatoria al guardar). */
  categoria: CategoriaComunicado | null;
  onCambiarCategoria: (categoria: CategoriaComunicado | null) => void;
  errorCategoria?: string | null;

  adjuntosExistentes: readonly Adjunto[];
  adjuntosNuevos: readonly ArchivoAdjuntoCola[];
  adjuntosPorEliminar: readonly Adjunto[];
  cargandoAdjuntos?: boolean;
  portadaPath?: string | null;
  onAgregarAdjuntos: (archivos: ArchivoAdjunto[]) => void;
  onQuitarAdjuntoNuevo: (clave: string) => void;
  onMarcarAdjuntoExistente: (adjunto: Adjunto) => void;
  onDesmarcarAdjuntoExistente: (id: string) => void;
  errorAdjuntos?: string | null;

  editable: boolean;
}

/**
 * Paso de configuración: portada, audiencia y adjuntos fuera del lienzo
 * de escritura. La piel es tarjetas blancas sobre el lienzo gris cálido
 * (STYLE.md §4): la portada vacía respira en brand/surface-blue con borde
 * punteado, en lugar de un bloque gris plano.
 */
export function PasoDetallesComunicado({
  portadaUri,
  onElegirPortada,
  onQuitarPortada,
  errorPortada,
  cargandoPortada = false,
  tipo,
  onCambiarTipo,
  tipoBloqueado,
  errorTipo,
  seleccion,
  seleccionEfectiva,
  rol,
  decanatoUsuario,
  decanatos,
  onCambiarAudiencia,
  errorAudiencia,
  carreras = [],
  carreraIds = [],
  onCambiarCarreras,
  pensums = [],
  pensumIds = [],
  onCambiarPensums,
  trimestres = [],
  onCambiarTrimestres,
  categoria,
  onCambiarCategoria,
  errorCategoria,
  adjuntosExistentes,
  adjuntosNuevos,
  adjuntosPorEliminar,
  cargandoAdjuntos = false,
  portadaPath,
  onAgregarAdjuntos,
  onQuitarAdjuntoNuevo,
  onMarcarAdjuntoExistente,
  onDesmarcarAdjuntoExistente,
  errorAdjuntos,
  editable,
}: Props) {
  const decanatoUsuarioNombre =
    decanatos.find((decanato) => decanato.id === decanatoUsuario)?.nombre ?? null;

  const decanatosActivos =
    rol === 'COMUNICADOR'
      ? decanatoUsuario !== null
        ? [decanatoUsuario]
        : []
      : (seleccionEfectiva ?? []);
  const nivel1Valido =
    rol === 'COMUNICADOR'
      ? decanatoUsuario !== null
      : rol === 'ADMIN'
        ? seleccionEfectiva !== null
        : false;
  const carrerasDisponibles =
    decanatosActivos.length > 0
      ? carreras.filter((c) => decanatosActivos.includes(c.decanatoId))
      : [];
  const mostrarCarreras = nivel1Valido && carrerasDisponibles.length > 0;
  const pensumsDelAlcance = pensums.filter((pensum) => {
    const carrera = carreras.find((c) => c.id === pensum.carreraId);
    return carrera ? decanatosActivos.includes(carrera.decanatoId) : false;
  });
  const pensumsDisponibles =
    carreraIds.length > 0
      ? pensumsDelAlcance.filter((pensum) => carreraIds.includes(pensum.carreraId))
      : pensumsDelAlcance;
  const mostrarPensums = nivel1Valido && pensumsDisponibles.length > 0;
  const mostrarTrimestres = nivel1Valido;

  return (
    <ScrollView
      style={estilos.scroll}
      contentContainerStyle={estilos.contenido}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>

      <Card padding="md" style={estilos.tarjeta}>
        <View style={estilos.cabeceraTarjeta}>
          <ThemedText variant="subtitle" weight="semibold">
            Portada
          </ThemedText>
          <ThemedText variant="caption" tone="secondary">
            Opcional · recorte 3:2
          </ThemedText>
        </View>

        {portadaUri ? (
          <View style={estilos.bloquePortada}>
            <Image source={fuenteImagen(portadaUri)} style={estilos.portada} resizeMode="cover" />
            <View style={estilos.accionesPortada}>
              <ThemedButton
                title="Cambiar"
                variant="tonal"
                size="sm"
                disabled={!editable}
                onPress={() => onElegirPortada(false)}
              />
              {Platform.OS !== 'web' ? (
                <ThemedButton
                  title="Cámara"
                  variant="tonal"
                  size="sm"
                  disabled={!editable}
                  icon={<CameraIcon size={18} color={colors.brand.primary} />}
                  onPress={() => onElegirPortada(true)}
                />
              ) : null}
              <ThemedButton
                title="Quitar"
                variant="ghost"
                size="sm"
                disabled={!editable}
                onPress={onQuitarPortada}
              />
            </View>
          </View>
        ) : cargandoPortada ? (
          <SkeletonGroup label="Cargando portada del comunicado">
            <Skeleton testID="portada-skeleton" style={estilos.portada} />
          </SkeletonGroup>
        ) : (
          <View style={estilos.slotVacio}>
            <View style={estilos.slotIcono}>
              <ImagesSquareIcon size={26} color={colors.brand.primary} weight="duotone" />
            </View>
            <ThemedText variant="body" weight="semibold">
              Añadir una portada
            </ThemedText>
            <ThemedText variant="caption" tone="secondary" style={estilos.centrado}>
              Ayuda a que el comunicado destaque en el feed.
            </ThemedText>
            <View style={estilos.accionesPortada}>
              <ThemedButton
                title="Elegir imagen"
                size="sm"
                disabled={!editable}
                onPress={() => onElegirPortada(false)}
              />
              {Platform.OS !== 'web' ? (
                <ThemedButton
                  title="Cámara"
                  variant="ghost"
                  size="sm"
                  disabled={!editable}
                  icon={<CameraIcon size={18} color={colors.brand.primary} />}
                  onPress={() => onElegirPortada(true)}
                />
              ) : null}
            </View>
          </View>
        )}
        {errorPortada ? (
          <ThemedText variant="caption" style={estilos.error}>
            {errorPortada}
          </ThemedText>
        ) : null}
      </Card>

      {rol === 'COMUNICADOR' ? (
        <Card padding="md" style={estilos.tarjeta}>
          <View style={estilos.cabeceraTarjeta}>
            <ThemedText variant="subtitle" weight="semibold">
              Tipo de publicación
            </ThemedText>
            <ThemedText variant="caption" tone="secondary">
              Alcance y proceso editorial
            </ThemedText>
          </View>

          <View style={estilos.filaTipo}>
            <View style={estilos.iconoTipo}>
              <MegaphoneIcon size={20} color={colors.brand.primary} weight="duotone" />
            </View>
            <View style={estilos.textosTipo}>
              <ThemedText variant="bodySm" weight="semibold">
                Aviso de decanato
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                {tipo === 'AVISO_DECANATO'
                  ? 'Solo estudiantes de tu decanato · publicación directa · 14 días.'
                  : 'Actívalo para comunicarte solo con tu decanato, sin revisión.'}
              </ThemedText>
            </View>
            <Switch
              value={tipo === 'AVISO_DECANATO'}
              onValueChange={(activo) =>
                onCambiarTipo(activo ? 'AVISO_DECANATO' : 'COMUNICADO')
              }
              disabled={tipoBloqueado}
              trackColor={{ false: colors.border.strong, true: colors.brand.primary }}
              thumbColor={colors.bg.surface}
              accessibilityLabel="Publicar como aviso de decanato"
              accessibilityHint="Los avisos solo los lee el estudiantado del decanato emisor y caducan a los 14 días."
            />
          </View>
          {errorTipo ? (
            <ThemedText variant="caption" style={estilos.error}>
              {errorTipo}
            </ThemedText>
          ) : null}
        </Card>
      ) : null}

      <Card padding="md" style={estilos.tarjeta}>
        <View style={estilos.cabeceraTarjeta}>
          <ThemedText variant="subtitle" weight="semibold">
            Audiencia
          </ThemedText>
          <ThemedText variant="caption" tone="secondary">
            {tipo === 'AVISO_DECANATO' ? 'Quién podrá leerlo' : 'A quién se notifica'}
          </ThemedText>
        </View>

        {rol === 'COMUNICADOR' ? (
          <View style={estilos.avisoFila}>
            <View style={estilos.avisoIcono}>
              <LockSimpleIcon size={20} color={colors.brand.primary} weight="duotone" />
            </View>
            <View style={estilos.avisoTextos}>
              <ThemedText variant="bodySm" weight="semibold">
                {tipo === 'AVISO_DECANATO' ? 'Solo tu decanato' : 'Tu decanato'}
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                {tipo === 'AVISO_DECANATO'
                  ? decanatoUsuarioNombre
                    ? `Solo los estudiantes de ${decanatoUsuarioNombre} podrán leerlo.`
                    : 'Solo los estudiantes de tu decanato podrán leerlo.'
                  : decanatoUsuarioNombre
                    ? `Se notificará y destacará en ${decanatoUsuarioNombre}; podrá leerlo toda la universidad.`
                    : 'Se notificará a tu decanato; podrá leerlo toda la universidad.'}
              </ThemedText>
            </View>
          </View>
        ) : rol === 'ADMIN' ? (
          <SelectorAudiencia
            seleccionEfectiva={seleccionEfectiva}
            decanatos={decanatos}
            onChange={onCambiarAudiencia}
            disabled={!editable}
            descripcion="Elige a qué decanatos se notificará. El comunicado podrá leerlo toda la universidad."
          />
        ) : (
          <ThemedText variant="body" tone="secondary">
            Tu cuenta no tiene permiso para publicar comunicados.
          </ThemedText>
        )}

        {rol === 'COMUNICADOR' && decanatoUsuario === null ? (
          <ThemedText variant="caption" style={estilos.error}>
            Tu cuenta no tiene decanato asignado; no puedes crear comunicados.
          </ThemedText>
        ) : null}
        {errorAudiencia ? (
          <ThemedText variant="caption" style={estilos.error}>
            {errorAudiencia}
          </ThemedText>
        ) : null}
        {rol === 'ADMIN' && seleccion === null && !errorAudiencia ? (
          <ThemedText variant="caption" tone="secondary">
            Elige una audiencia para continuar.
          </ThemedText>
        ) : null}

        {mostrarCarreras ? (
          <View style={estilos.subcampo}>
            <ThemedText variant="bodySm" weight="semibold">
              Carreras (opcional)
            </ThemedText>
            <SelectorCarreras
              seleccionadas={carreraIds}
              carrerasDisponibles={carrerasDisponibles}
              decanatos={decanatos}
              onChange={onCambiarCarreras ?? (() => undefined)}
              disabled={!editable}
              descripcion={
                tipo === 'AVISO_DECANATO'
                  ? 'Opcional · limita la lectura del aviso a carreras específicas.'
                  : 'Opcional · elige carreras específicas o deja todas las del decanato.'
              }
            />
          </View>
        ) : null}

        {mostrarPensums ? (
          <View style={estilos.subcampo}>
            <ThemedText variant="bodySm" weight="semibold">
              Pensum (opcional)
            </ThemedText>
            <SelectorPensums
              seleccionados={pensumIds}
              pensumsDisponibles={pensumsDisponibles}
              carreras={carreras}
              onChange={onCambiarPensums ?? (() => undefined)}
              disabled={!editable}
              descripcion={
                tipo === 'AVISO_DECANATO'
                  ? 'Opcional · limita la lectura del aviso a un plan de estudios.'
                  : 'Opcional · filtra a quién se notifica por plan de estudios.'
              }
            />
          </View>
        ) : null}

        {mostrarTrimestres ? (
          <View style={estilos.subcampo}>
            <ThemedText variant="bodySm" weight="semibold">
              Trimestre (opcional)
            </ThemedText>
            <SelectorTrimestres
              seleccionados={trimestres}
              onChange={onCambiarTrimestres ?? (() => undefined)}
              disabled={!editable}
              descripcion={
                tipo === 'AVISO_DECANATO'
                  ? 'Opcional · limita la lectura del aviso a trimestres o egresados.'
                  : 'Opcional · filtra por trimestre cursado o por egresados.'
              }
            />
          </View>
        ) : null}
      </Card>

      <Card padding="md" style={estilos.tarjeta}>
        <View style={estilos.cabeceraTarjeta}>
          <ThemedText variant="subtitle" weight="semibold">
            Categoría
          </ThemedText>
          <ThemedText variant="caption" tone="secondary">
            Cómo se clasifica en el feed
          </ThemedText>
        </View>
        <Select<CategoriaComunicado | null>
          valor={categoria}
          opciones={[...CATEGORIAS_COMUNICADO]}
          onChange={onCambiarCategoria}
          placeholder="Elige una categoría"
          valorPlaceholder={null}
          titulo="Categoría del comunicado"
          disabled={!editable}
        />
        {errorCategoria ? (
          <ThemedText variant="caption" style={estilos.error}>
            {errorCategoria}
          </ThemedText>
        ) : null}
      </Card>

      <SeccionAdjuntosPaso
        existentes={adjuntosExistentes}
        cargandoExistentes={cargandoAdjuntos}
        portadaPath={portadaPath}
        nuevos={adjuntosNuevos}
        porEliminar={adjuntosPorEliminar}
        editable={editable}
        error={errorAdjuntos}
        onAgregar={onAgregarAdjuntos}
        onQuitarNuevo={onQuitarAdjuntoNuevo}
        onMarcarExistente={onMarcarAdjuntoExistente}
        onDesmarcarExistente={onDesmarcarAdjuntoExistente}
      />
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg.canvas },
  contenido: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  tarjeta: {
    gap: spacing.md,
  },
  cabeceraTarjeta: {
    gap: 2,
  },
  bloquePortada: {
    gap: spacing.sm,
  },
  portada: {
    width: '100%',
    aspectRatio: 3 / 2,
    borderRadius: radius.card,
    backgroundColor: colors.brand.surfaceBlue,
  },
  accionesPortada: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  slotVacio: {
    minHeight: 220,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#B9CDE6',
    backgroundColor: colors.brand.surfaceBlue,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  slotIcono: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.bg.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  centrado: {
    textAlign: 'center',
  },
  filaTipo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.input,
    backgroundColor: colors.brand.surfaceBlue,
  },
  iconoTipo: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.bg.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textosTipo: {
    flex: 1,
    gap: 2,
  },
  avisoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.input,
    backgroundColor: colors.brand.surfaceBlue,
  },
  avisoIcono: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.bg.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avisoTextos: {
    flex: 1,
    gap: 2,
  },
  subcampo: {
    gap: spacing.xs,
  },
  error: {
    color: colors.status.danger,
  },
});
