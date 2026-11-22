import { router } from 'expo-router';

import type { Rol } from '@/features/identidad/types';
import { RolesSeccion } from '@/pantallas/admin/RolesSeccion';

export default function RolesAdminScreen() {
  return (
    <RolesSeccion
      onVerUsuarios={(rol: Rol) =>
        router.push({ pathname: '/admin/usuarios', params: { rol } } as never)
      }
    />
  );
}
