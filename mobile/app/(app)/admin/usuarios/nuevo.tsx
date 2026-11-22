import { router } from 'expo-router';

import { FormularioUsuarioAdmin } from '@/pantallas/admin/FormularioUsuarioAdmin';

function volverALista() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/admin/usuarios' as never);
  }
}

export default function NuevoUsuarioAdminScreen() {
  return (
    <FormularioUsuarioAdmin
      modo={{ vista: 'crear' }}
      onCancelar={volverALista}
      onGuardado={({ usuario }) => {
        // Sin filtros: el usuario recién creado queda arriba (ORDER BY
        // created_at DESC) y el banner dice de quién se trata.
        router.replace({
          pathname: '/admin/usuarios',
          params: { creado: usuario.cedula },
        } as never);
      }}
    />
  );
}
