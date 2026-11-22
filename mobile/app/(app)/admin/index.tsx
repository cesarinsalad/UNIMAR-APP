import { Redirect } from 'expo-router';

/**
 * La consola abre en Usuarios. El shell (sidebar/segmento + Stack) vive en
 * `admin/_layout.tsx`, de modo que cada sección y el formulario son rutas
 * reales y no estado interno.
 */
export default function AdminIndexScreen() {
  return <Redirect href={'/admin/usuarios' as never} />;
}
