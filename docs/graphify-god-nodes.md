# Nodos centrales del backend (god nodes): `UnitOfWork`, `DbTx` y `Claims`

> **Instantánea del grafo al 2026-08-31.** Fuente: grafo de conocimiento
> generado con `/graphify` sobre el repositorio (756 nodos, 2291 aristas y 37
> comunidades).
>
> Este documento analiza los tres nodos con mayor centralidad de intermediación
> (*betweenness centrality*) que el grafo identifica como puentes
> arquitectónicos, y relaciona su posición con la arquitectura del proyecto
> (Clean Architecture + DSBC + RBAC/ABAC).
>
> Las cifras, relaciones y conclusiones corresponden a esa fecha; no
> constituyen una medición actualizada del repositorio.

## Resumen ejecutivo

Los tres nodos más conectados del grafo son abstracciones del *shared kernel*
compartidas por los módulos del sistema:

| Nodo | Ubicación | Vecinos directos | Comunidades distintas alcanzadas |
| --- | --- | --- | --- |
| `UnitOfWork` | `src/shared/kernel/unitOfWork.ts` | 58 | 20 |
| `Claims` | `src/shared/security/jwt.ts` | 80 | 18 |
| `DbTx` | `src/shared/kernel/db.ts` | 74 | 16 |

Ninguno pertenece a un módulo de negocio: forman parte de la infraestructura
transversal sobre la que se apoyan los cinco módulos (Identidad, Comunicaciones,
Notificaciones, Calendario y Académico). Su alta conectividad es coherente con
las decisiones arquitectónicas del proyecto y no implica, por sí sola, deuda
técnica.

---

## Pregunta 1: ¿por qué `UnitOfWork` conecta 20 de las 37 comunidades?

**Respuesta corta:** porque la disciplina del proyecto exige que las
operaciones que acceden a la base de datos pasen por él. De este modo,
proporciona a RLS el contexto de identidad necesario para aplicar ABAC.

### Qué es `UnitOfWork`

`UnitOfWork` (patrón «unidad de trabajo») es la clase que abre una transacción
de PostgreSQL en cada request e **inyecta la identidad del usuario** en ella:

```text
run(claims?, fn)  →  BEGIN  →  set_config('request.jwt.claims', claims)  →  fn(tx)  →  COMMIT/ROLLBACK
```

- `runAs(claims, fn)`: transacción **con** claims del usuario autenticado.
- `run(fn)`: transacción **sin** claims (modo sistema: login, jobs y fan-out).

### Por qué conecta tantas comunidades

La disciplina de seguridad del BFF establece que «ningún repositorio consulta
fuera de una transacción proporcionada por UnitOfWork». Cada caso de uso de los
cinco módulos recibe un `UnitOfWork` en su constructor y lo usa para envolver
su trabajo. Como cada módulo tiene **casos de uso, repositorios, rutas HTTP y
tests**, estas dependencias explican sus 58 vecinos repartidos en 20
comunidades.

La comunidad `Composition Root` (el `server.ts` que ensambla todo) también lo
utiliza porque es el único lugar donde se instancia una sola vez y se inyecta en
los cinco módulos.

### Qué significa arquitectónicamente

`UnitOfWork` es el **eje del modelo de seguridad híbrido RBAC + ABAC**:

- RBAC (roles) se decide en el servidor con los claims.
- ABAC (RLS en la base) se alimenta de los claims que `UnitOfWork` inyecta
  mediante `set_config`. Sin esa inyección, las políticas RLS niegan todo
  (fail-closed).

Que el grafo lo muestre como el mayor puente es coherente con que el «modo
sistema frente a modo usuario» sea una preocupación transversal centralizada.
En una migración a otra base de datos, esta centralización podría acotar buena
parte de los cambios de infraestructura y reducir las modificaciones necesarias
en los módulos.

---

## Pregunta 2: ¿por qué `DbTx` conecta 16 comunidades?

**Respuesta corta:** porque es el *contrato* que los repositorios reciben para
ejecutar sus consultas, y está diseñado para que el dominio **no dependa
directamente del driver de PostgreSQL**.

### Qué es `DbTx`

```ts
export type DbTx = PoolClient; // alias del cliente de pg
```

Es un alias de `PoolClient` de `pg`, utilizado como **contrato del shared
kernel**. Los puertos de dominio (`IComunicadoRepository`, `IEventoRepository`,
`INotificacionRepository`, `IUsuarioRepository`, entre otros) declaran sus
métodos con `tx: DbTx`, no con el tipo concreto del driver.

### Por qué conecta tantas comunidades

Todos los repositorios de infraestructura (Postgres) reciben una `DbTx` en cada
método y la usan para `tx.query(...)`. Los fan-outs (`FanOutComunicado...`,
`FanOutEventoOficialCreado`, `FanOutNotaPublicada`), los jobs
(`RecordatoriosJob`) y los casos de uso de escritura también la pasan de forma
explícita.

Las 16 comunidades alcanzadas son las que contienen repositorios o escrituras:
Comunicados (CRUD, adjuntos y ciclo de vida), Calendario (repositorio de eventos
y job), Notificaciones (bandeja y fan-outs), Identidad (upsert de usuarios),
Académico (publicar nota) y el EventBus.

### Qué significa arquitectónicamente

`DbTx` contribuye a materializar la **regla de dependencia** de Clean
Architecture: el dominio no importa `pg`, sino un tipo del shared kernel. Esto
ayuda a mantener el dominio aislado del driver y permite:

- Probar casos de uso con `fakeTx` (un objeto vacío cast a `DbTx`), como
  ilustran los `*.test.ts`.
- Facilitar el cambio de driver (pg → otro cliente) con un impacto reducido en
  los puertos de dominio.

---

## Pregunta 3: ¿por qué `Claims` conecta 18 comunidades?

**Respuesta corta:** porque representa la **identidad del usuario que atraviesa
el sistema**, del JWT a la base de datos, pasando por cada caso de uso.

### Qué es `Claims`

```ts
export interface Claims {
  sub: string;            // UUID interno del usuario
  role: string;           // rol (ESTUDIANTE | COMUNICADOR | ADMIN)
  decanato_id: number | null;
  nombre: string;
}
```

Es la forma tipada de lo que viaja dentro del JWT propio del BFF y de lo que se
inyecta como `request.jwt.claims` en la base de datos.

### Por qué conecta tantas comunidades

Cada caso de uso recibe `claims: Claims` como primer argumento y lo usa para:

1. **Autorizar** (RBAC): `claims.role` decide si puede crear, editar o eliminar.
2. **Identificar al dueño**: `claims.sub` se compara con `autor_id` y con los
   distintos `usuario_id` de dispositivos y notificaciones, entre otros.
3. **Aplicar el alcance del decanato**: `claims.decanato_id` alimenta las
   políticas RLS de audiencias (comunicados y eventos) y las reglas que impiden
   el alcance global para los `COMUNICADOR`.
4. **Resolver la cédula**: en Académico, `claims.sub` → cédula mediante el
   puerto compartido `ICedulaResolver`.

Las 18 comunidades incluyen los cinco módulos de negocio, las capas HTTP (que
extraen claims del request), los middlewares de autenticación y los tests de
RLS (que simulan claims con `set_config`).

### Qué significa arquitectónicamente

`Claims` es el puente entre las **dos barreras de seguridad**:

```text
JWT (RBAC en BFF)  →  claims  →  set_config  →  RLS (ABAC en Postgres)
```

Un `Claims` bien formado reúne la información que el sistema necesita para saber
*quién* es el usuario y *qué* puede hacer en cada contexto. Por eso su tipo vive
en el shared kernel (`shared/security/jwt.ts`) y no en un módulo: lo comparten
todos los módulos.

---

## Conexión entre los tres: un mismo ciclo

Los tres god nodes forman un **ciclo de datos de una sola dirección** que se
repite en cada request:

```text
1. JWT se verifica  →  Claims (identity tipada)
2. Claims se pasa a UnitOfWork.runAs(claims, fn)   →  transacción + set_config
3. Dentro, el caso de uso pide un DbTx a los repositorios
4. Los repos hacen tx.query() bajo la transacción con claims
5. RLS en Postgres lee request.jwt.claims y decide fila por fila
```

- `Claims` = *quién*.
- `UnitOfWork` = *en qué contexto seguro* (transacción con identidad).
- `DbTx` = *cómo* se habla con la base sin acoplar el dominio.

Ninguno contiene lógica de negocio: son **infraestructura transversal**, aislada
en el shared kernel. Su alta centralidad es coherente con una arquitectura que
integra la seguridad como una preocupación estructural.

---

## Implicaciones prácticas para el desarrollo futuro

1. **No duplicar estos contratos.** Si un nuevo módulo necesita DB, debe recibir
   `UnitOfWork` y usar `DbTx` en sus puertos; nunca debe abrir su propio pool ni
   hacer `tx.query` fuera de un `runAs`/`run`.
2. **`Claims` es inmutable por request.** La capa HTTP lo extrae una vez; los
   casos de uso no deben construirlo ni mutarlo.
3. **El grafo detectó 0 ciclos de imports.** En esta instantánea, el resultado es
   coherente con la regla de dependencias acíclicas: los módulos dependen del
   shared kernel, nunca entre sí.
4. **Deuda conocida:** 178 aristas «dangling» del AST apuntan a dependencias
   externas (express, pg, zod) que no son nodos del corpus. Este patrón es
   esperable en un grafo de código TypeScript y no indica corrupción por sí
   mismo.

---

## Cómo consultar estos nodos en el grafo

```bash
# Ver el grafo interactivo en el navegador
open graphify-out/graph.html

# Trazar desde UnitOfWork (BFS amplio)
graphify query "Why does UnitOfWork connect the modules?" --budget 1500

# Camino entre dos conceptos
graphify path "UnitOfWork" "Claims"
```
