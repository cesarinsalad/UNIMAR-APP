import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { Usuario, UsuarioAdmin } from '@/features/identidad/types';
import { FormularioUsuarioAdmin, type ModoFormularioUsuario } from './FormularioUsuarioAdmin';

const mockDecanatos = [
  { id: 1, nombre: 'Estudios Generales' },
  { id: 5, nombre: 'Ingeniería y Afines' },
  { id: 6, nombre: 'Postgrado' },
];

const ACTOR_SYS: Usuario = {
  id: 'uuid-sys',
  cedula: '11223344',
  nombre: 'Sofía Sistema',
  rol: 'ADMIN_SISTEMA',
  decanato_id: null,
};

const OBJETIVO_OTRO: UsuarioAdmin = {
  id: 'uuid-otro',
  cedula: '30065516',
  nombre: 'César García',
  email: 'cgarcia.5516@unimar.edu.ve',
  rol: 'ESTUDIANTE',
  decanatoId: 5,
  decanatoNombre: 'Ingeniería y Afines',
  perfiles: [
    {
      id: 'perf-otro-est',
      rol: 'ESTUDIANTE',
      decanatoId: 5,
      decanatoNombre: 'Ingeniería y Afines',
      carreraId: 10,
      trimestre: 12,
      esEgresado: false,
      esPrincipal: true,
    },
  ],
  createdAt: '2026-11-21T12:00:00.000Z',
};

const OBJETIVO_PROPIO: UsuarioAdmin = {
  id: 'uuid-sys',
  cedula: '11223344',
  nombre: 'Sofía Sistema',
  email: 'sofia.sistema@unimar.edu.ve',
  rol: 'ADMIN_SISTEMA',
  decanatoId: null,
  decanatoNombre: null,
  perfiles: [
    {
      id: 'perf-sys',
      rol: 'ADMIN_SISTEMA',
      decanatoId: null,
      decanatoNombre: null,
      carreraId: null,
      trimestre: null,
      esEgresado: false,
      esPrincipal: true,
    },
  ],
  createdAt: '2026-11-21T12:00:00.000Z',
};

const mockCrearMutateAsync = jest.fn();
const mockActualizarMutateAsync = jest.fn();

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: () => null },
  useReducedMotion: () => true,
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

jest.mock('@/shared/ui/HojaInferior', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    HojaInferior: ({
      abierto,
      onCerrar,
      children,
    }: {
      abierto: boolean;
      onCerrar: () => void;
      children?: (hoja: { cerrar: () => void }) => React.ReactNode;
    }) =>
      abierto
        ? React.createElement(
            View,
            null,
            typeof children === 'function'
              ? children({ cerrar: onCerrar })
              : children,
          )
        : null,
  };
});

jest.mock('@/features/identidad/store/sesion.store', () => ({
  useSesionStore: (selector: (s: { usuario: Usuario | null }) => unknown) =>
    selector({ usuario: ACTOR_SYS }),
}));

jest.mock('@/features/identidad/hooks/useDecanatos', () => ({
  useDecanatos: () => ({ data: mockDecanatos }),
}));

jest.mock('@/features/identidad/hooks/useAdminUsuarios', () => ({
  useCrearUsuarioAdmin: () => ({ mutateAsync: mockCrearMutateAsync, isPending: false }),
  useActualizarUsuarioAdmin: () => ({
    mutateAsync: mockActualizarMutateAsync,
    isPending: false,
  }),
}));

function contieneTexto(arbol: ReactTestRenderer, texto: string): boolean {
  return (
    arbol.root.findAll(
      (nodo) => typeof nodo.type === 'string' && nodo.props.children === texto,
    ).length > 0
  );
}

function boton(arbol: ReactTestRenderer, etiqueta: string) {
  return arbol.root.findByProps({
    accessibilityRole: 'button',
    accessibilityLabel: etiqueta,
  });
}

function botones(arbol: ReactTestRenderer, etiqueta: string) {
  return arbol.root.findAllByProps(
    {
      accessibilityRole: 'button',
      accessibilityLabel: etiqueta,
    },
    { deep: false },
  );
}

function campo(arbol: ReactTestRenderer, label: string) {
  return arbol.root.find(
    (nodo) => nodo.props.label === label && typeof nodo.props.onChangeText === 'function',
  );
}

function montar(modo: ModoFormularioUsuario) {
  const onCancelar = jest.fn();
  const onGuardado = jest.fn();
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <FormularioUsuarioAdmin
        modo={modo}
        onCancelar={onCancelar}
        onGuardado={onGuardado}
      />,
    );
  });
  return { arbol, onCancelar, onGuardado };
}

describe('FormularioUsuarioAdmin', () => {
  beforeEach(() => {
    mockCrearMutateAsync.mockReset();
    mockActualizarMutateAsync.mockReset();
  });

  it('permite combinar roles con su decanato y mantiene ADMIN_SISTEMA exclusivo', () => {
    const { arbol } = montar({ vista: 'crear' });

    // Inicialmente ESTUDIANTE está activo y requiere decanato.
    expect(botones(arbol, 'Selecciona un decanato')).toHaveLength(1);

    // Agregar Comunicador suma un segundo selector de decanato.
    act(() => {
      boton(arbol, 'Rol Comunicador').props.onPress();
    });
    expect(botones(arbol, 'Selecciona un decanato')).toHaveLength(2);
    expect(boton(arbol, 'Marcar Comunicador como principal')).toBeDefined();

    // Seleccionar ADMIN_SISTEMA reemplaza los demás roles por ser exclusivo.
    act(() => {
      boton(arbol, 'Rol Administrador del sistema').props.onPress();
    });
    expect(botones(arbol, 'Selecciona un decanato')).toHaveLength(0);
    expect(contieneTexto(arbol, 'Este rol no pertenece a un decanato específico.')).toBe(true);

    act(() => arbol.unmount());
  });

  it('deshabilita el cambio de rol al editar el propio usuario (anti-autodegradación)', () => {
    const { arbol } = montar({ vista: 'editar', usuario: OBJETIVO_PROPIO });

    expect(boton(arbol, 'Rol Dirección').props.disabled).toBe(true);
    expect(boton(arbol, 'Rol Administrador del sistema').props.disabled).toBe(true);
    expect(
      contieneTexto(arbol, 'No puedes cambiar tu propio rol de administrador del sistema.'),
    ).toBe(true);

    act(() => arbol.unmount());
  });

  it('envía creación multi-perfil con payload snake_case cuando los campos son válidos', async () => {
    const creado: UsuarioAdmin = {
      id: 'uuid-nuevo',
      cedula: 'V-19000111',
      nombre: 'Laura Gómez',
      email: 'laura@unimar.edu.ve',
      rol: 'COMUNICADOR',
      decanatoId: 5,
      decanatoNombre: 'Ingeniería y Afines',
      perfiles: [
        {
          id: 'p-com',
          rol: 'COMUNICADOR',
          decanatoId: 5,
          decanatoNombre: 'Ingeniería y Afines',
          carreraId: null,
          trimestre: null,
          esEgresado: false,
          esPrincipal: true,
        },
        {
          id: 'p-est',
          rol: 'ESTUDIANTE',
          decanatoId: 6,
          decanatoNombre: 'Postgrado',
          carreraId: null,
          trimestre: null,
          esEgresado: false,
          esPrincipal: false,
        },
      ],
      createdAt: '2026-11-21T12:00:00.000Z',
    };
    mockCrearMutateAsync.mockResolvedValueOnce(creado);

    const { arbol, onGuardado } = montar({ vista: 'crear' });

    act(() => {
      campo(arbol, 'Cédula').props.onChangeText('V-19000111');
      campo(arbol, 'Nombre completo').props.onChangeText('Laura Gómez');
      campo(arbol, 'Correo institucional (opcional)').props.onChangeText(
        'laura@unimar.edu.ve',
      );
      boton(arbol, 'Rol Comunicador').props.onPress();
    });

    // Seleccionar decanato 6 para ESTUDIANTE (primer select) y decanato 5 para COMUNICADOR (segundo select).
    act(() => {
      botones(arbol, 'Selecciona un decanato')[0]!.props.onPress();
    });
    act(() => {
      boton(arbol, 'Postgrado').props.onPress();
    });

    act(() => {
      boton(arbol, 'Selecciona un decanato').props.onPress();
    });
    act(() => {
      boton(arbol, 'Ingeniería y Afines').props.onPress();
    });

    act(() => {
      boton(arbol, 'Marcar Comunicador como principal').props.onPress();
    });

    await act(async () => {
      await boton(arbol, 'Crear usuario').props.onPress();
    });

    expect(mockCrearMutateAsync).toHaveBeenCalledWith({
      cedula: 'V-19000111',
      nombre: 'Laura Gómez',
      email: 'laura@unimar.edu.ve',
      perfiles: [
        { rol: 'ESTUDIANTE', decanato_id: 6, es_principal: false },
        { rol: 'COMUNICADOR', decanato_id: 5, es_principal: true },
      ],
    });
    expect(onGuardado).toHaveBeenCalledWith({
      usuario: creado,
      accion: 'creado',
      cambioPermisos: false,
    });

    act(() => arbol.unmount());
  });

  it('envía edición con payload snake_case y marca cambioPermisos al modificar perfiles', async () => {
    const actualizado: UsuarioAdmin = {
      ...OBJETIVO_OTRO,
      perfiles: [
        ...OBJETIVO_OTRO.perfiles,
        {
          id: 'p-pers',
          rol: 'PERSONAL',
          decanatoId: null,
          decanatoNombre: null,
          carreraId: null,
          trimestre: null,
          esEgresado: false,
          esPrincipal: false,
        },
      ],
    };
    mockActualizarMutateAsync.mockResolvedValueOnce(actualizado);

    const { arbol, onGuardado } = montar({ vista: 'editar', usuario: OBJETIVO_OTRO });

    act(() => {
      boton(arbol, 'Rol Personal').props.onPress();
    });

    await act(async () => {
      await boton(arbol, 'Guardar cambios').props.onPress();
    });

    expect(mockActualizarMutateAsync).toHaveBeenCalledWith({
      id: OBJETIVO_OTRO.id,
      body: {
        nombre: OBJETIVO_OTRO.nombre,
        email: OBJETIVO_OTRO.email,
        perfiles: [
          { rol: 'ESTUDIANTE', decanato_id: 5, es_principal: true },
          { rol: 'PERSONAL', decanato_id: null, es_principal: false },
        ],
      },
    });
    expect(onGuardado).toHaveBeenCalledWith({
      usuario: actualizado,
      accion: 'actualizado',
      cambioPermisos: true,
    });

    act(() => arbol.unmount());
  });
});
