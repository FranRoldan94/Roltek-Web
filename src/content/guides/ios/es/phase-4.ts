import type { GuideSection } from "@/types/guide";

export const phase4: GuideSection = {
  id: "phase-4",
  phase: 4,
  label: "Fase 4",
  short: "Hacia senior",
  title: "Hacia senior",
  intro: "El código deja de ser lo único: decides con información incompleta, reduces riesgos y ayudas a que el equipo trabaje mejor.",
  requires: "Haber mantenido una app con usuarios y haber trabajado con otras personas.",
  ready: "Diseñas una funcionalidad completa, defiendes sus costes y la despliegas con un plan de vuelta atrás.",
  lessons: [
    {
      id: "diseno-sistemas",
      title: "Diseño de sistemas móviles",
      summary: "Diseñas una funcionalidad completa: datos, red, caché, estados, fallos y despliegue. Es una prueba habitual en entrevistas senior.",
      origin: [
        "A partir de cierto nivel, el problema ya no es cómo programar una pantalla, sino qué piezas hacen falta y cómo se hablan. En las entrevistas senior se pregunta de forma abierta («diseña un chat») para ver cómo piensas, no para que aciertes una solución.",
        "En móvil hay condiciones que un servidor no tiene: la red se corta, la batería se acaba, el sistema te cierra y las versiones antiguas siguen instaladas durante años. Un **requisito** es lo que debe cumplirse. Una **renuncia** (trade-off) es lo que pierdes al elegir una opción. Explicar las renuncias es la parte que más se valora.",
      ],
      goal: "Convertir un encargo vago en requisitos, componentes, fallos previstos y renuncias explícitas.",
      bridge: "Conoces el lado del servidor. En móvil añades red poco fiable, batería, versiones antiguas y procesos que el sistema cierra.",
      steps: [
        "Aclara requisitos y qué queda fuera.",
        "Dibuja los componentes y el flujo de datos.",
        "Define API, paginación y modelo local.",
        "Profundiza en lo más difícil: aquí se demuestra el nivel.",
        "Cierra con fallos, métricas y alternativas.",
      ],
      example: "Una plantilla para no dejar ningún tema fuera. Recorre las filas en orden: las primeras aclaran el problema y las últimas demuestran que has pensado en publicarlo y mantenerlo.",
      diagram: String.raw`Plantilla para practicar

Requisitos    Qué hace, para quién, qué no hace
Escala        Elementos por persona, tamaño, frecuencia
Interfaz      Estados: carga, vacío, error, sin conexión
Datos         Fuente de verdad, caché, caducidad, migración
Red           Contrato, cursor, reintentos, idempotencia
Seguridad     Secretos, datos personales, registros
Calidad       Tests, accesibilidad, presupuesto de rendimiento
Despliegue    Flag, porcentaje, métricas, vuelta atrás
Renuncias     Qué he sacrificado y cuándo lo revisaría`,
      mistake: "Empezar a dibujar sin preguntar. Se evalúa si resuelves el problema correcto.",
      exercise: "Diseña una app de chat entre dos personas, con historial y envío sin conexión, y grábate explicándola.",
      quiz: {
        question: "Paginar por cursor en vez de por número de página evita:",
        options: ["Usar JSON", "Repetir o saltar elementos cuando entran nuevos", "Tener caché"],
        answer: 1,
        why: "El cursor señala una posición estable en los datos.",
      },
      deep: [
        {
          title: "Qué se evalúa",
          blocks: [
            "No hay una respuesta correcta. Se observa cómo conviertes algo vago en un plan: qué preguntas, qué priorizas, si ves los riesgos y si explicas lo que sacrificas. Un diseño sencillo y bien defendido gana a uno sofisticado que no sabes justificar.",
          ],
        },
        {
          title: "Las preguntas que cambian el diseño",
          blocks: [
            {
              terms: [
                [
                  "¿Quién y cuánto?",
                  "Cien elementos por persona o cien mil: cambia el almacenamiento.",
                ],
                ["¿Sin conexión?", "Leer, crear o editar: cada nivel cuesta mucho más."],
                ["¿En tiempo real?", "Segundos, minutos o al abrir: socket, sondeo o recarga."],
                ["¿Qué versiones de iOS?", "Decide si puedes usar SwiftUI moderno o SwiftData."],
                ["¿Qué datos?", "Si son sensibles, cambian el cifrado, los registros y la caché."],
                ["¿Qué queda fuera?", "Dilo en voz alta y apúntalo."],
              ],
            },
          ],
        },
        {
          title: "Un esquema que sirve casi siempre",
          blocks: [
            {
              diagram: String.raw`Pantallas ──► Modelos de vista ──► Repositorio
                                    │        │
                              Base local   API / socket
                                    ▲        │
                                    └── Motor de sincronización

La interfaz lee de la base local.
La red escribe en la base local.`,
            },
            "Dibújalo primero y adáptalo. Si la app no necesita funcionar sin red, quita el motor y di por qué. Simplificar a propósito es una buena señal.",
          ],
        },
        {
          title: "Paginar bien",
          blocks: [
            {
              terms: [
                [
                  "Por página",
                  "`?page=3`. Fácil, pero si entra algo nuevo se repiten o se saltan elementos.",
                ],
                ["Por cursor", "`?after=abc`. Estable. Es lo habitual en listas que cambian."],
              ],
            },
            "En la app, pide la página siguiente antes de llegar al final, evita peticiones repetidas y elimina duplicados por id.",
          ],
        },
        {
          title: "Elegir tiempo real",
          blocks: [
            {
              terms: [
                ["Sondeo", "Preguntar cada cierto tiempo. Simple; gasta batería."],
                [
                  "WebSocket",
                  "Conexión abierta en los dos sentidos. Chat. Hay que reconectar y recuperar lo perdido.",
                ],
                ["SSE", "Solo del servidor a la app. Más sencillo que un socket."],
                ["Push", "Con la app cerrada. Sin garantía de entrega."],
              ],
            },
            "Combinación típica: socket con la app abierta, push con la app cerrada y, al volver, pedir lo que falte desde el último mensaje conocido.",
          ],
        },
        {
          title: "Cómo llevar la conversación",
          blocks: [
            "Piensa en voz alta. Propón y pregunta: «Empezaría por aquí, ¿te interesa más otra parte?». Si te cuestionan algo, no te defiendas: explora la alternativa. Reserva el final para fallos, métricas y lo que dejarías para una segunda versión.",
          ],
        },
      ],
      solution: [
        "Una solución resumida para el chat:",
        {
          terms: [
            [
              "Alcance",
              "Uno a uno, texto, historial, sin conexión. Fuera: grupos, llamadas y cifrado de extremo a extremo.",
            ],
            [
              "Modelo",
              "`Message(id, conversationID, text, sentAt, serverSequence?, status)`. El id lo crea el móvil.",
            ],
            [
              "Envío",
              "Se guarda como «enviando», se muestra al momento y sale por la cola de pendientes.",
            ],
            ["Recepción", "WebSocket. Al reconectar: «dame lo posterior a la secuencia 1042»."],
            [
              "Orden",
              "Por la secuencia del servidor, no por el reloj del móvil. Los no enviados, al final.",
            ],
            ["Duplicados", "Se descartan por id."],
            [
              "Lista",
              "Se cargan los últimos 50 y se piden anteriores por cursor. Sin saltos al insertar arriba.",
            ],
            ["Fallos", "Reintento con espera, estado «no enviado» y botón para repetir."],
            ["Métricas", "Porcentaje entregado, tiempo hasta entregar y sesiones sin cierres."],
            ["Renuncia", "El historial antiguo no se busca sin red: ahorra espacio y complejidad."],
          ],
        },
        "Al escuchar tu grabación, comprueba tres cosas: si preguntaste antes de dibujar, si dijiste algún coste y si explicaste qué ocurre cuando se cae la red a mitad de un envío.",
      ],
    },
    {
      id: "modular-escala",
      title: "Modularizar a gran escala",
      summary: "Con varios equipos, los módulos por funcionalidad permiten trabajar, probar y compilar por separado. Lo difícil es evitar que se conozcan entre sí.",
      origin: [
        "Con tres personas, una app en un solo bloque funciona. Con treinta, todas tocan los mismos archivos, compilar tarda minutos y nadie sabe quién responde de cada parte.",
        "**Modularizar** es partir la app en piezas con una frontera clara, cada una con su equipo. Lo difícil no es cortar, sino decidir quién puede usar a quién. Un **grafo de dependencias** es ese dibujo: flechas de cada módulo a los que necesita. Si las flechas forman un círculo, no compila. La **interfaz** del módulo es lo poco que enseña a los demás.",
      ],
      goal: "Romper un ciclo entre dos funcionalidades con un módulo de interfaz.",
      bridge: "Los mismos principios de microservicios o módulos de Gradle, sin el coste de la red.",
      steps: [
        "Dibuja el grafo de dependencias actual.",
        "Separa por funcionalidad, no por tipo de archivo.",
        "Publica interfaces pequeñas.",
        "Une todo en la app, que es quien conoce las implementaciones.",
        "Mide la compilación antes y después.",
      ],
      example: "Un mapa de módulos: cada flecha significa «importa a». Las dos funcionalidades no se conocen; ambas dependen de una interfaz pequeña, y así se pueden compilar y cambiar por separado.",
      diagram: String.raw`App  (une todo)
 ├── ExpensesFeature ──► ExpensesInterface
 ├── ProfileFeature  ──► ExpensesInterface
 ├── DesignSystem
 └── Networking ───────► Core

Reglas
- Una Feature nunca importa otra Feature: usa su Interface
- Core no importa a nadie
- Cada módulo tiene un equipo responsable
- Una app de ejemplo por Feature para trabajar rápido`,
      mistake: "Partir en cincuenta módulos sin medir. Demasiados módulos también ralentizan la compilación y el arranque si son dinámicos.",
      exercise: "Dibuja el grafo de una app que conozcas y marca los ciclos.",
      quiz: {
        question: "ProfileFeature necesita abrir un gasto. ¿Qué importa?",
        options: ["ExpensesInterface", "ExpensesFeature", "Networking"],
        answer: 0,
        why: "Depende del contrato, y la app aporta la implementación.",
      },
      deep: [
        {
          title: "Qué duele cuando la app crece",
          blocks: [
            {
              list: [
                "Un cambio pequeño recompila todo.",
                "Dos equipos se bloquean en los mismos archivos.",
                "Nadie sabe quién es responsable de algo.",
                "Tocar los pagos rompe el perfil.",
              ],
            },
            "Modularizar ataca esos problemas concretos. Si no los tienes, espera.",
          ],
        },
        {
          title: "El módulo de interfaz",
          blocks: [
            "El truco central es separar el contrato de la implementación. Los demás dependen del contrato, que es pequeño y cambia poco:",
            {
              code: String.raw`// ExpensesInterface: muy pequeño
public protocol ExpensesRouting {
    @MainActor func expenseDetail(id: UUID) -> AnyView
}

// ProfileFeature: solo conoce la interfaz
import ExpensesInterface
struct RecentView: View {
    let expenses: any ExpensesRouting
    let lastID: UUID
    var body: some View {
        NavigationLink("Último gasto") { expenses.expenseDetail(id: lastID) }
    }
}

// La app: une las dos partes
struct ExpensesRouter: ExpensesRouting {
    func expenseDetail(id: UUID) -> AnyView { AnyView(ExpenseDetail(id: id)) }
}`,
            },
            "Aquí `AnyView` es razonable: oculta el tipo en la frontera y se usa una vez por pantalla. Además, si cambia el interior de `ExpensesFeature`, `ProfileFeature` no se recompila.",
          ],
        },
        {
          title: "Por funcionalidad, no por capa",
          blocks: [
            {
              terms: [
                [
                  "Por capa",
                  "`Views`, `ViewModels`, `Services`. Cada cambio toca todos los módulos.",
                ],
                ["Por funcionalidad", "`Expenses`, `Profile`. Un cambio suele tocar uno."],
              ],
            },
            "Es la misma razón para dividir microservicios por dominio y no por capa técnica.",
          ],
        },
        {
          title: "Qué va en el centro",
          blocks: [
            "Los módulos que todos usan son los más peligrosos: cada cambio afecta a todos. Mantén `Core` y `DesignSystem` pequeños, estables y con un responsable. Si dudas si algo es común, déjalo en su funcionalidad. Duplicar veinte líneas sale más barato que una dependencia equivocada.",
          ],
        },
        {
          title: "Estático o dinámico",
          blocks: [
            {
              terms: [
                ["Estático", "El código se integra en la app. Arranque más rápido."],
                [
                  "Dinámico",
                  "Librería separada, cargada al iniciar. Útil para compartir con extensiones.",
                ],
              ],
            },
            "Los paquetes locales suelen integrarse de forma estática. Muchos frameworks dinámicos pueden alargar el arranque: mídelo.",
          ],
        },
        {
          title: "Herramientas",
          blocks: [
            "SPM llega muy lejos. Con decenas de módulos y personas, Tuist genera los proyectos y evita conflictos en el `.xcodeproj`, y Bazel comparte compilaciones entre máquinas. Cada una añade mantenimiento: necesita a alguien que se haga cargo.",
          ],
        },
      ],
      solution: [
        "Un grafo con un problema habitual:",
        {
          diagram: String.raw`ExpensesFeature ──► ProfileFeature     (muestra el nombre de la persona)
ProfileFeature  ──► ExpensesFeature    (muestra el último gasto)
        ▲__________________│   ciclo: SPM no lo compila

Solución
ExpensesFeature ──► ProfileInterface
ProfileFeature  ──► ExpensesInterface
App             ──► todo`,
        },
        "Si todo vive en un solo target, el ciclo existe igual, pero nadie te avisa. Para descubrirlo, elige una carpeta y busca qué tipos usa de las demás. Señales de alarma: flechas en los dos sentidos, un módulo al que apuntan todos y que cambia cada semana, y una funcionalidad que importa cinco.",
      ],
    },
    {
      id: "compilacion",
      title: "Compilación y presupuestos",
      summary: "El tiempo de espera del equipo y el rendimiento de la app se degradan poco a poco. Un presupuesto fija un límite y avisa al superarlo.",
      origin: [
        "Si compilar tarda cinco minutos y lo haces treinta veces al día, pierdes un par de horas, y la concentración con ellas. Lo mismo pasa con el tamaño de la app o con su arranque: empeoran un poco cada semana y nadie lo nota hasta que es grave.",
        "Una compilación **limpia** parte de cero; una **incremental** solo rehace lo que cambió, y es la que vives a diario. Un **presupuesto** es un límite acordado de antemano («arranca en menos de un segundo») que se mide de forma automática. Si un cambio lo supera, se habla antes de aceptarlo, no meses después.",
      ],
      goal: "Medir qué ralentiza la compilación y fijar un límite que el equipo respete.",
      bridge: "Es el presupuesto de tamaño de bundle de la web, aplicado a arranque, memoria y compilación.",
      steps: [
        "Mide compilación limpia e incremental.",
        "Mira el informe Build With Timing Summary.",
        "Fija un límite para arranque y tamaño.",
        "Compruébalo en CI.",
        "Asigna un responsable a cada límite.",
      ],
      example: "Cuatro límites con lo que ocurre al superarlos. Las cifras son un ejemplo. Lo que hace útil la tabla es la última columna y la línea final, que fija cómo se mide.",
      diagram: String.raw`Presupuesto de ejemplo (ajústalo con tus mediciones)

Métrica                    Límite      Si se supera
Arranque en frío, p90      1,5 s       Se revisa antes de publicar
Tamaño de descarga         60 MB       Aviso en el pull request
Compilación incremental    20 s        Tarea en el siguiente ciclo
Tests del pull request     10 min      Se reparte o se recorta

Medido en: dispositivo de referencia, Release, 10 repeticiones`,
      mistake: "Usar la media. Oculta a quien peor lo pasa: mira percentiles, como p90 o p99.",
      exercise: "Mide diez arranques en frío de tu app y calcula mediana y p90.",
      quiz: {
        question: "p90 de 1,5 s significa:",
        options: ["La media es 1,5 s", "El 90 % de los casos tarda 1,5 s o menos", "El 90 % tarda más"],
        answer: 1,
        why: "El 10 % restante tarda más, y conviene saber quiénes son.",
      },
      deep: [
        {
          title: "El coste invisible",
          blocks: [
            "Haz la cuenta con tu equipo: 10 personas, 40 compilaciones al día y 30 segundos de más son más de 3 horas diarias. Además, a partir de cierto tiempo la gente cambia de ventana y pierde el hilo. Con números así es fácil justificar una mejora.",
          ],
        },
        {
          title: "Limpia e incremental",
          blocks: [
            {
              terms: [
                ["Limpia", "Desde cero. Importa en CI y al cambiar de rama."],
                ["Incremental", "Tras tocar un archivo. Es la que se sufre todo el día."],
              ],
            },
            "Mejorar una no mejora siempre la otra. Dividir en módulos ayuda sobre todo a la incremental.",
          ],
        },
        {
          title: "Encontrar lo lento",
          blocks: [
            {
              code: String.raw`# Ajuste Other Swift Flags, solo para investigar
-Xfrontend -warn-long-expression-type-checking=200
-Xfrontend -warn-long-function-bodies=200`,
            },
            "Xcode avisará de lo que tarde más de 200 ms en comprobar tipos. Suele ser una expresión larga con literales y operadores mezclados. Dividirla o anotar un tipo lo arregla:",
            {
              code: String.raw`// Lento: el compilador prueba muchas combinaciones
let total = items.map { $0.price * 1.21 + 2 }.reduce(0) { $0 + $1 / 100 }

// Rápido: se le dice el tipo
let prices: [Double] = items.map { item in item.price * 1.21 + 2 }
let total: Double = prices.reduce(0) { sum, price in sum + price / 100 }`,
            },
          ],
        },
        {
          title: "Presupuestos que se cumplen",
          blocks: [
            {
              list: [
                "**Medible** de forma automática.",
                "**Con margen** sobre el valor actual, para no fallar por ruido.",
                "**Con consecuencia** acordada: avisar, bloquear o abrir una tarea.",
                "**Con responsable.**",
              ],
            },
            "Un límite que se ignora la primera vez deja de existir. Mejor dos que se respeten que diez en un documento.",
          ],
        },
        {
          title: "Percentiles, con un ejemplo",
          blocks: [
            "Diez arranques en segundos: 0,8 · 0,8 · 0,9 · 0,9 · 0,9 · 1,0 · 1,0 · 1,1 · 1,4 · 4,2. La media es 1,3 y no describe a nadie. La mediana es 0,95: lo normal. El p90 es 1,4. Y ese 4,2 es una persona real que quizá desinstale la app.",
            "Con pocos datos, los percentiles altos varían mucho. Para p99 necesitas cientos o miles de mediciones de producción.",
          ],
        },
        {
          title: "Tamaño de la app",
          blocks: [
            "Pesan las imágenes sin comprimir, los idiomas y las librerías. En App Store Connect puedes ver el tamaño real por dispositivo. Importa más donde los datos son caros o el almacenamiento escaso.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`func percentile(_ values: [Double], _ p: Double) -> Double? {
    guard !values.isEmpty, (0...100).contains(p) else { return nil }
    let sorted = values.sorted()
    let rank = Int((p / 100 * Double(sorted.count)).rounded(.up))
    return sorted[max(rank, 1) - 1]
}

let launches = [0.9, 1.0, 0.8, 4.2, 0.9, 1.1, 0.8, 1.4, 0.9, 1.0]
percentile(launches, 50)   // 0.9
percentile(launches, 90)   // 1.4`,
        },
        "Este método elige siempre un valor real de la lista, y por eso da 0,9 donde la mediana interpolada daba 0,95. Ambos son válidos: usa siempre el mismo para poder comparar. Entre arranques, cierra la app del todo; si la abres enseguida, medirás arranques templados, más rápidos.",
      ],
    },
    {
      id: "despliegue",
      title: "Flags y despliegue gradual",
      summary: "Una versión móvil no se puede retirar de los teléfonos que ya la tienen. Por eso se publica poco a poco y se pueden apagar funciones desde el servidor. Pruébalo en el simulador de esta lección.",
      origin: [
        "En la web, si publicas un error, vuelves a la versión anterior en minutos. En iOS no: la versión nueva pasa por la revisión de Apple, cada persona actualiza cuando quiere y no puedes quitarle la que ya tiene instalada.",
        "De ahí salen dos precauciones. La **publicación por fases** entrega la versión a un porcentaje cada día, para que un fallo afecte a pocos. Un **feature flag** es un interruptor que está en tu servidor: el código viaja apagado dentro de la app y lo enciendes o lo apagas sin publicar nada. La primera frena el reparto; el segundo detiene el daño.",
      ],
      goal: "Activar una función por porcentajes y apagarla sin publicar otra versión.",
      bridge: "En la web vuelves atrás en minutos. Aquí dependes de una versión nueva y de que se instale.",
      steps: [
        "Pon lo arriesgado detrás de un flag.",
        "Define un valor seguro si no hay red.",
        "Activa el lanzamiento por fases en App Store Connect.",
        "Vigila las métricas antes de seguir.",
        "Elimina el flag cuando ya no haga falta.",
      ],
      example: "Un flag que llega del servidor. Si falta o la respuesta es antigua, vale `false`, que es la opción segura. La última línea elige la implementación en un solo punto de la app.",
      code: String.raw`struct FeatureFlags: Codable, Sendable {
    var newSync = false          // valor seguro por defecto

    private enum CodingKeys: String, CodingKey { case newSync }

    init() {}
    init(from decoder: any Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        newSync = try values.decodeIfPresent(Bool.self, forKey: .newSync) ?? false
    }
}

let engine: any SyncEngine = flags.newSync ? NewSyncEngine() : LegacySyncEngine()`,
      mistake: "Creer que pausar el lanzamiento arregla a quien ya actualizó. Solo frena las actualizaciones automáticas nuevas: necesitas el flag o una corrección.",
      exercise: "Escribe el plan de vuelta atrás de tu próxima funcionalidad.",
      quiz: {
        question: "El lanzamiento por fases de la App Store dura, sin pausas:",
        options: ["1 día", "7 días", "30 días"],
        answer: 1,
        why: "Sube de 1 % a 100 % de quienes tienen actualizaciones automáticas. Cualquiera puede actualizar a mano antes.",
      },
      deep: [
        {
          title: "Publicar no es activar",
          blocks: [
            "Son dos decisiones distintas. **Publicar** pone el código en los teléfonos. **Activar** hace que la función se use. Separarlas te permite subir código a medio terminar sin que nadie lo vea y apagarlo sin pasar por revisión.",
          ],
        },
        {
          title: "Dos controles que se complementan",
          blocks: [
            {
              terms: [
                [
                  "Lanzamiento por fases",
                  "Controla la **versión**. Lo gestiona Apple: 1, 2, 5, 10, 20, 50 y 100 % en siete días.",
                ],
                [
                  "Feature flag",
                  "Controla la **función**. Lo gestionas tú, por persona, país o versión.",
                ],
              ],
            },
            "El lanzamiento por fases puede pausarse hasta 30 días en total. Pausar no retira la versión, y cualquiera puede actualizar a mano mientras tanto.",
          ],
        },
        {
          title: "Repartir de forma estable",
          blocks: [
            "Si decides al azar en cada arranque, la función aparecerá y desaparecerá. Calcula un número fijo por persona:",
            {
              code: String.raw`import CryptoKit

func isEnabled(flag: String, userID: String, percentage: Int) -> Bool {
    let digest = SHA256.hash(data: Data("\(flag):\(userID)".utf8))
    let bucket = digest.prefix(4).reduce(UInt32(0)) { $0 << 8 | UInt32($1) } % 100
    return bucket < UInt32(percentage)
}`,
            },
            "Incluir el nombre del flag evita que siempre sean las mismas personas quienes estrenan todo. No uses `hashValue` de Swift: cambia en cada ejecución. Mejor aún, haz el cálculo en el servidor.",
          ],
        },
        {
          title: "Cuando no hay respuesta",
          blocks: [
            {
              list: [
                "Usa el último valor conocido, guardado en local.",
                "Si nunca hubo uno, el valor seguro escrito en el código.",
                "No bloquees el arranque esperando los flags.",
                "No cambies una función a mitad de una sesión: aplícalo en el siguiente arranque, salvo que sea un apagado de emergencia.",
              ],
            },
          ],
        },
        {
          title: "La deuda de los flags",
          blocks: [
            "Diez flags activos son 1.024 combinaciones, y no has probado casi ninguna. Dale a cada uno responsable y fecha de retirada, y crea la tarea de borrado el mismo día que el flag.",
          ],
        },
        {
          title: "El último recurso",
          blocks: [
            "Una actualización obligatoria bloquea versiones antiguas. Molesta mucho y deja fuera a quien no puede actualizar iOS. Ten preparado el mecanismo antes de necesitarlo, porque las versiones ya publicadas sin él no podrán obedecer.",
          ],
        },
      ],
      solution: [
        "Un plan de una página para la sincronización nueva:",
        {
          terms: [
            [
              "Flag",
              "`newSync`, apagado por defecto. Responsable: tú. Retirada prevista: 6 semanas después del 100 %.",
            ],
            ["Fases", "Equipo → 1 % → 10 % → 50 % → 100 %, con al menos dos días entre fases."],
            ["Señales", "Errores de sincronización, gastos duplicados y sesiones sin cierres."],
            ["Umbral", "Parar si los errores superan el 1 % o aparece un solo gasto perdido."],
            [
              "Vuelta atrás",
              "Apagar el flag. El motor antiguo debe poder leer lo que escribió el nuevo.",
            ],
            ["Prueba", "Activar, crear datos, desactivar y comprobar que siguen ahí."],
            ["Aviso", "Mensaje preparado para soporte."],
          ],
        },
        "La quinta línea es la que casi nadie piensa: si el formato de los datos cambia, apagar el flag no basta para volver atrás. Escribe de forma compatible con los dos durante la transición.",
      ],
    },
    {
      id: "metricas",
      title: "Métricas que ayudan a decidir",
      summary: "Unas pocas medidas dicen si la app funciona y si la función sirve. Cada una debe tener umbral y responsable.",
      origin: [
        "«La gente se queja de que va lenta» no dice cuánta gente, ni cuánto, ni si el último cambio lo arregló. Sin un número, cada persona del equipo defiende su impresión.",
        "Una **métrica** es ese número, medido siempre igual. La media engaña: si nueve personas esperan un segundo y una espera treinta, la media dice cuatro y no describe a nadie. Por eso se usan **percentiles**: el p95 es el tiempo que no supera el 95 % de las veces. Una buena métrica va unida a una decisión: si baja de aquí, hacemos esto.",
      ],
      goal: "Definir una métrica con su umbral y con la decisión que se tomará si se supera.",
      bridge: "Son los SLI y SLO del backend, medidos en teléfonos que no controlas.",
      steps: [
        "Empieza por la pregunta, no por el evento.",
        "Mide sesiones sin fallos y bloqueos.",
        "Mide si se completa la tarea principal.",
        "Separa por versión de app y de iOS.",
        "Recoge lo mínimo y respeta la privacidad.",
      ],
      example: "Un receptor de los informes que prepara iOS. Los primeros traen métricas de uso y los segundos, diagnósticos de fallos y bloqueos. Ambos se envían a tu servidor para analizarlos.",
      code: String.raw`import MetricKit

final class MetricsReceiver: NSObject, MXMetricManagerSubscriber {
    func start() { MXMetricManager.shared.add(self) }

    func didReceive(_ payloads: [MXMetricPayload]) {
        for payload in payloads { upload(payload.jsonRepresentation()) }
    }
    func didReceive(_ payloads: [MXDiagnosticPayload]) {
        for payload in payloads { upload(payload.jsonRepresentation()) }
    }
    private func upload(_ data: Data) { /* envío a tu servidor */ }
}`,
      mistake: "Celebrar que sube el número de toques. Puede que la gente pulse más porque no encuentra lo que busca.",
      exercise: "Define para tu app una métrica de salud, una de uso y su umbral.",
      quiz: {
        question: "¿Qué métrica lleva mejor a una acción?",
        options: ["Descargas totales", "Gastos guardados sin error, por versión", "Toques en pantalla"],
        answer: 1,
        why: "Si cae en una versión, sabes dónde mirar.",
      },
      deep: [
        {
          title: "Empezar por la decisión",
          blocks: [
            "Antes de medir algo, completa esta frase: «Si este número baja de X, haremos Y». Si no sabes terminarla, no lo midas todavía. Un panel con cuarenta gráficos que nadie mira no informa a nadie.",
          ],
        },
        {
          title: "Tres familias",
          blocks: [
            {
              terms: [
                ["Salud", "¿Funciona? Sesiones sin cierres, bloqueos, errores de red, arranque."],
                ["Uso", "¿Sirve? Tareas completadas, personas que vuelven."],
                ["Negocio", "¿Compensa? Suscripciones, bajas, coste de soporte."],
              ],
            },
            "Combina siempre una que quieras subir con otra que no deba empeorar. Puedes aumentar las altas quitando la confirmación, y a la vez disparar los errores.",
          ],
        },
        {
          title: "Leer un porcentaje con cuidado",
          blocks: [
            "«99,5 % de sesiones sin cierres» suena bien. Con 200.000 sesiones diarias son 1.000 cierres al día. Mira también a cuántas personas distintas afecta y si se concentra en un modelo o versión.",
            {
              diagram: String.raw`Versión   Sesiones   Sin cierres
2.3       180.000    99,8 %
2.4        20.000    97,0 %   ◄── aquí
Total     200.000    99,5 %   (la media lo esconde)`,
            },
          ],
        },
        {
          title: "Un registro de eventos sano",
          blocks: [
            {
              code: String.raw`enum AnalyticsEvent {
    case expenseSaved(source: Source, offline: Bool)
    case syncFailed(code: Int)

    enum Source: String { case manual, receipt }

    var name: String {
        switch self {
        case .expenseSaved: "expense_saved"
        case .syncFailed: "sync_failed"
        }
    }
}

protocol Analytics: Sendable {
    func track(_ event: AnalyticsEvent)
}`,
            },
            "Con un enum no hay nombres mal escritos ni propiedades inventadas, y en los tests puedes comprobar qué se envía. No envíes títulos de gastos ni textos libres: suelen contener datos personales.",
          ],
        },
        {
          title: "Lo que da Apple",
          blocks: [
            "MetricKit entrega informes agregados de rendimiento y diagnósticos de cierres y bloqueos. Xcode Organizer muestra algo similar sin escribir código, solo de quienes aceptan compartir datos. Para embudos y uso necesitas tu propia solución.",
          ],
        },
        {
          title: "Privacidad",
          blocks: [
            {
              list: [
                "Recoge lo mínimo y define cuánto se guarda.",
                "Si sigues a las personas entre apps o webs de otras empresas, necesitas el permiso de App Tracking Transparency.",
                "En la Unión Europea, parte de la analítica requiere consentimiento: confírmalo con quien lleve lo legal.",
                "Refleja lo que recoges en las etiquetas de la App Store.",
              ],
            },
          ],
        },
      ],
      solution: [
        {
          terms: [
            ["Salud", "Gastos guardados sin error ÷ intentos de guardar, por versión."],
            [
              "Umbral",
              "Por debajo del 99 % durante una hora con al menos 200 intentos: se avisa a quien esté de guardia.",
            ],
            ["Uso", "Personas que apuntan un gasto al menos 3 días por semana."],
            [
              "Umbral de uso",
              "Si baja más de un 10 % entre versiones, se revisa el cambio antes de seguir desplegando.",
            ],
          ],
        },
        "El mínimo de intentos evita alarmas absurdas: con 5 intentos, un solo fallo ya es un 80 %. Y la métrica de uso no es «personas que abren la app», porque abrirla sin apuntar nada no indica que les sirva.",
      ],
    },
    {
      id: "incidencias",
      title: "Gestionar incidencias",
      summary: "Primero se reduce el daño y después se busca la causa. Al final se escribe qué pasó y qué cambiará, sin buscar culpables.",
      origin: [
        "Tarde o temprano, algo se rompe para mucha gente a la vez. En ese momento hay nervios, varias personas tocando cosas y nadie que sepa qué se ha probado ya. Tener un método acordado de antes evita empeorarlo.",
        "Una **incidencia** es un problema grave en marcha. **Mitigar** es parar el daño, aunque no sepas la causa: apagar una función, por ejemplo. **Corregir** viene después, con calma. El **postmortem** es el documento que se escribe al terminar: qué pasó y qué cambia para que no se repita, sin buscar culpables.",
      ],
      goal: "Reducir el daño antes de buscar la causa y escribir un análisis con acciones comprobables.",
      bridge: "Las bases son las de cualquier sistema en producción. En móvil prepara antes las palancas, porque no hay vuelta atrás inmediata.",
      steps: [
        "Confirma a quién afecta y desde cuándo.",
        "Mitiga: flag, pausa o cambio en el servidor.",
        "Informa a intervalos fijos.",
        "Corrige con un test que lo reproduzca.",
        "Escribe el análisis en pocos días.",
      ],
      example: "El esquema de un análisis posterior a una incidencia. Las primeras filas cuentan qué pasó; las útiles son las dos últimas: qué limitó el daño y qué va a cambiar, con responsable.",
      diagram: String.raw`Análisis de incidencia

Resumen       Qué pasó, en dos frases
Impacto       Personas, duración, datos afectados
Cronología    Inicio, detección, mitigación, solución
Causa         Qué lo permitió (técnica y proceso)
Qué ayudó     Lo que limitó el daño
Acciones      Tarea, responsable y fecha

Regla: describe decisiones con la información que había
en ese momento. Nunca nombres culpables.`,
      mistake: "Buscar la causa mientras el fallo sigue afectando a más gente. Mitiga primero.",
      exercise: "Escribe el análisis de un fallo real que hayas vivido en web o backend.",
      quiz: {
        question: "Un fallo cierra la app al abrir una función con flag. Lo primero:",
        options: ["Depurar en local", "Escribir el análisis", "Apagar el flag"],
        answer: 2,
        why: "Reduce el daño en minutos y te da tiempo para investigar.",
      },
      deep: [
        {
          title: "Las tres primeras preguntas",
          blocks: [
            {
              list: [
                "¿A quién afecta y cuánto? Todos, una versión, un país.",
                "¿Va a peor?",
                "¿Hay riesgo para los datos o el dinero?",
              ],
            },
            "Con eso decides la gravedad. No hace falta conocer la causa para empezar a actuar.",
          ],
        },
        {
          title: "Las palancas de una app",
          blocks: [
            {
              terms: [
                ["Apagar el flag", "Minutos. La mejor, si la preparaste."],
                ["Cambiar el servidor", "Minutos. Devolver algo que la versión rota entienda."],
                ["Pausar las fases", "Minutos. Evita que llegue a más gente."],
                [
                  "Publicar corrección",
                  "De horas a días. Existe la revisión urgente, para casos graves.",
                ],
                [
                  "Volver a la versión anterior",
                  "No existe como tal: hay que publicar una nueva con el código antiguo.",
                ],
              ],
            },
            "La segunda se olvida con frecuencia. Conocer el backend, o tener cerca a quien lo lleva, es una ventaja real en estas situaciones.",
          ],
        },
        {
          title: "Repartir papeles",
          blocks: [
            {
              terms: [
                ["Coordina", "Decide y mantiene el orden. No programa."],
                ["Investiga", "Busca la causa y prueba soluciones."],
                ["Comunica", "Informa a soporte y a la empresa."],
              ],
            },
            "En equipos pequeños, una persona hace varios, pero conviene decir en alto quién coordina. Apunta cada acción con su hora: te servirá para el análisis.",
          ],
        },
        {
          title: "Comunicar bien",
          blocks: [
            {
              diagram: String.raw`14:20  Los gastos nuevos no se guardan en la versión 2.4.
       Afecta a cerca del 10 % de las personas activas.
       No se pierden datos ya guardados.
       Hemos pausado el despliegue y estamos apagando la función.
       Próxima actualización a las 14:50, haya novedades o no.`,
            },
            "Qué pasa, a quién, qué se hace y cuándo volverás a escribir. Sin hipótesis presentadas como hechos.",
          ],
        },
        {
          title: "Buscar la causa sin culpables",
          blocks: [
            "«Alguien se equivocó» nunca es la causa final. Pregunta por qué fue posible y por qué no se detectó antes. Las personas se equivocan siempre; el sistema debe contar con ello.",
            {
              diagram: String.raw`¿Por qué se cerraba la app?      Un campo llegó vacío
¿Por qué llegó vacío?            El backend lo hizo opcional
¿Por qué la app no lo toleraba?  Nadie sabía del cambio
¿Por qué nadie lo sabía?         No hay aviso de cambios en la API
Acción                           Test de contrato en el CI del backend`,
            },
          ],
        },
        {
          title: "Acciones que se hacen",
          blocks: [
            "Tres acciones con responsable y fecha valen más que quince intenciones. «Tener más cuidado» no es una acción. Un test, una alarma o un límite automático sí.",
          ],
        },
      ],
      solution: [
        "Un ejemplo completo. Datos inventados:",
        {
          diagram: String.raw`Resumen     El 12 de marzo, el 8 % de las personas no pudo iniciar
            sesión durante 50 minutos.
Impacto     Unas 1.900 personas. Sin pérdida de datos.

Cronología
10:05       Se despliega el backend 3.8
10:18       Soporte recibe los primeros mensajes
10:31       Se confirma: falla en la app 2.1 y anteriores
10:55       Se vuelve al backend 3.7. Recuperado

Causa       Se renombró un campo que usaban versiones antiguas.
            Los tests solo cubrían la última versión de la app.
Ayudó       Poder revertir el backend en minutos.
Faltó       Una alarma: lo detectó soporte, no nosotros.

Acciones
1. Tests de contrato con JSON de las 3 últimas versiones  (Ana, 20 mar)
2. Alarma si el login baja del 95 %                       (Luis, 18 mar)
3. Guía para retirar campos de la API                     (tú, 27 mar)`,
        },
        "Al escribir el tuyo, comprueba que nadie queda señalado como culpable, que la causa explica por qué el fallo fue **posible** y que alguna acción habría evitado el problema o acortado su duración.",
      ],
    },
    {
      id: "revision",
      title: "Revisar código",
      summary: "Revisar sirve para reducir riesgos y compartir conocimiento, no para imponer gustos. Lo mecánico lo hace una herramienta.",
      origin: [
        "Quien escribe un código ve lo que quería hacer, no siempre lo que hizo. Otra persona lo lee sin esa idea previa y encuentra lo que falta. De paso, dos personas conocen ese código en lugar de una.",
        "La revisión se hace sobre un **pull request**: la propuesta de cambio, con su explicación, antes de unirla al resto. El fallo habitual es quedarse en los nombres y los espacios, que puede revisar una herramienta, y no preguntar lo importante: ¿resuelve el problema?, ¿qué pasa si falla la red? Un comentario **bloqueante** impide unir el cambio; el resto son sugerencias, y conviene decir cuál es cuál.",
      ],
      goal: "Separar en una revisión lo que bloquea de lo que es preferencia, y proponer una salida.",
      bridge: "Lo mismo que en tus proyectos actuales, con preguntas nuevas: memoria, hilo principal, sin conexión y accesibilidad.",
      steps: [
        "Lee primero el objetivo del cambio.",
        "Mira diseño y comportamiento antes que estilo.",
        "Distingue lo que bloquea de lo opcional.",
        "Explica el porqué y propón una salida.",
        "Responde pronto: esperar también cuesta.",
      ],
      example: "Preguntas que buscan fallos que el compilador no ve. El comentario del final es un modelo: dice si bloquea, explica el efecto para la persona y propone una salida.",
      diagram: String.raw`Preguntas para un cambio en iOS

- ¿Qué pasa sin red, con sesión caducada o al cancelar?
- ¿Quién es dueño de este estado? ¿Hay copias?
- ¿Puede retenerse self más de la cuenta?
- ¿Hay trabajo pesado en el actor principal?
- ¿Funciona con VoiceOver y texto grande?
- ¿Rompe versiones antiguas o datos guardados?
- ¿Qué test fallaría si esto se estropea?

Comentario útil:
«Bloquea: si la vista desaparece durante la carga, esto muestra
un error. ¿Tratamos aparte la cancelación, como en ExpensesModel?»`,
      mistake: "Dejar treinta comentarios de estilo y pasar por alto una pérdida de datos.",
      exercise: "Revisa un pull request abierto de un proyecto público y escribe solo tres comentarios importantes.",
      quiz: {
        question: "¿Qué debería bloquear la fusión?",
        options: ["Un nombre mejorable", "Una línea larga", "Una posible pérdida de datos"],
        answer: 2,
        why: "El resto puede ser una sugerencia o una regla automática.",
      },
      deep: [
        {
          title: "El orden de una buena revisión",
          blocks: [
            {
              list: [
                "Lee la descripción. ¿Qué problema resuelve?",
                "Mira el conjunto: ¿es el enfoque adecuado?",
                "Sigue el recorrido principal.",
                "Busca los casos límite.",
                "Lee los tests: ¿fallarían si se rompe?",
                "Por último, nombres y detalles.",
              ],
            },
            "Si el enfoque no convence, dilo antes de comentar cuarenta líneas que quizá desaparezcan. Y mejor en una conversación.",
          ],
        },
        {
          title: "Etiquetar la importancia",
          blocks: [
            {
              terms: [
                ["Bloquea", "Fallo, riesgo para los datos o seguridad. Hay que resolverlo."],
                ["Sugerencia", "Mejoraría. Decide quien lo escribe."],
                ["Pregunta", "No lo entiendo. Quizá falte un comentario en el código."],
                ["Bien", "Algo que merece la pena destacar."],
              ],
            },
            "Sin etiquetas, todo parece obligatorio y la conversación se alarga sin necesidad.",
          ],
        },
        {
          title: "Escribir comentarios que ayudan",
          blocks: [
            {
              terms: [
                ["Poco útil", "«Esto está mal.»"],
                [
                  "Mejor",
                  "«Si la petición se cancela, entra en el `catch` y muestra un error al volver atrás. ¿Separamos `CancellationError`?»",
                ],
              ],
            },
            "Describe la consecuencia y propón una salida. Habla del código, no de la persona. Pregunta de verdad: a veces hay un motivo que no ves.",
          ],
        },
        {
          title: "Un ejemplo para entrenar el ojo",
          blocks: [
            {
              code: String.raw`struct ProfileView: View {
    @State var user: User
    @State private var image: UIImage?

    var body: some View {
        VStack {
            if let image { Image(uiImage: image) }
            Text(user.name).font(.system(size: 17))
        }
        .onAppear {
            Task {
                let data = try! Data(contentsOf: user.avatarURL)
                image = UIImage(data: data)
            }
        }
    }
}`,
            },
            {
              list: [
                "**Bloquea:** `try!` cierra la app sin conexión.",
                "**Bloquea:** `Data(contentsOf:)` con una URL remota bloquea el hilo; aquí, previsiblemente el principal.",
                "**Bloquea:** `@State var user` copia el valor inicial y no sigue los cambios del padre. Debe ser `let`.",
                "**Sugerencia:** `.task` en vez de `onAppear` con `Task`, para que se cancele.",
                "**Sugerencia:** la imagen se descomprime a tamaño completo.",
                "**Sugerencia:** el tamaño fijo no respeta el ajuste de texto, y falta tratar la imagen en VoiceOver.",
              ],
            },
          ],
        },
        {
          title: "Facilitar que te revisen",
          blocks: [
            {
              list: [
                "Cambios pequeños: por debajo de unas 300 líneas se revisan mucho mejor.",
                "Una descripción con el porqué, capturas y cómo probarlo.",
                "Revisa tú primero el diff completo.",
                "Responde a cada comentario, aunque sea «hecho».",
                "Si discrepas, explica tu motivo. Tras dos idas y vueltas, hablad.",
              ],
            },
          ],
        },
        {
          title: "Lo que debe hacer una máquina",
          blocks: [
            "Formato, orden de los `import` y reglas de estilo van a SwiftFormat o SwiftLint. Si el equipo discute lo mismo dos veces, conviértelo en regla automática. Las revisiones con IA también ayudan a encontrar descuidos, pero la decisión y la responsabilidad siguen siendo del equipo.",
          ],
        },
      ],
      solution: [
        "Para elegir solo tres comentarios, hazte estas preguntas en orden:",
        {
          list: [
            "¿Puede perder datos, cerrarse o filtrar información?",
            "¿Falla en un caso realista: sin red, lista vacía, dos toques seguidos?",
            "¿Será difícil de cambiar después: una API pública, un formato guardado?",
          ],
        },
        "Si nada encaja, quizá el cambio está bien. Aprobar con un «he comprobado el caso sin conexión y funciona» también aporta. Antes de publicar comentarios en un proyecto ajeno, lee su guía de contribución y las conversaciones anteriores; para practicar, basta con escribirlos en privado y compararlos después con lo que dijeron otras personas.",
      ],
    },
    {
      id: "decisiones",
      title: "Decisiones por escrito",
      summary: "Un documento corto recoge el contexto, las opciones y el coste de una decisión. Permite discutir antes de programar y entenderlo un año después.",
      origin: [
        "Un año después, alguien pregunta por qué se eligió esa base de datos. Quien lo decidió ya no está, y el equipo discute todo de nuevo o mantiene algo que nadie entiende.",
        "Un **ADR** (registro de decisión de arquitectura) es una página que guarda eso: qué problema había, qué opciones se miraron, cuál se eligió y qué se perdía con ella. Se escribe cuando se decide y no se edita después: si cambias de idea, escribes otro que lo sustituye. Un **RFC** es parecido, pero anterior: una propuesta para que el equipo opine.",
      ],
      goal: "Escribir un registro breve que explique qué se descartó y cuándo habría que revisarlo.",
      bridge: "Los ADR funcionan igual en backend. En móvil, indica también versiones mínimas y plan de despliegue.",
      steps: [
        "Describe el problema sin nombrar la solución.",
        "Compara al menos dos opciones, y no hacer nada.",
        "Di qué sacrificas.",
        "Pide objeciones a quien le afecta.",
        "Fija qué dato haría cambiar la decisión.",
      ],
      example: "Un registro de decisión completo en ocho líneas. Fíjate en que incluye lo que juega en contra y, en la última, el dato concreto que obligaría a replantearla.",
      diagram: String.raw`ADR 007: guardar gastos en local con SwiftData

Estado          Aceptada
Contexto        El 30 % de las sesiones empieza sin red (ejemplo)
Opciones        SwiftData, Core Data, SQLite con una librería
Decisión        SwiftData, detrás del protocolo ExpenseStore
A favor         Menos código, encaja con SwiftUI
En contra       Menos control en migraciones complejas
Riesgo          Migración fallida: copia previa y prueba con datos reales
Revisar si      Una consulta habitual pasa de 100 ms`,
      mistake: "Escribir el documento cuando ya está programado. Entonces no pides opinión, la justificas.",
      exercise: "Escribe un ADR para una decisión que ya tomaste en tu app.",
      quiz: {
        question: "¿Qué parte hace más útil un ADR?",
        options: ["Su longitud", "Las alternativas y el coste aceptado", "El logotipo"],
        answer: 1,
        why: "Es lo que nadie recuerda meses después.",
      },
      deep: [
        {
          title: "ADR o RFC",
          blocks: [
            {
              terms: [
                ["RFC", "Antes de decidir. Una propuesta para recibir objeciones."],
                ["ADR", "Después. Un registro breve de lo decidido y su motivo."],
              ],
            },
            "No todo merece un documento. Úsalo si la decisión es cara de deshacer, afecta a otros equipos o ya se ha discutido más de una vez.",
          ],
        },
        {
          title: "Puertas de ida y de ida y vuelta",
          blocks: [
            {
              terms: [
                ["Reversible", "Una librería de iconos, el nombre de un módulo. Decide rápido."],
                [
                  "Difícil de revertir",
                  "El formato guardado en miles de móviles, una API pública, la versión mínima de iOS. Tómate tiempo.",
                ],
              ],
            },
            "Muchos equipos lo hacen al revés: debaten una semana sobre nombres y eligen la base de datos en un pasillo.",
          ],
        },
        {
          title: "Comparar de forma honesta",
          blocks: [
            "Fija los criterios **antes** de puntuar. Si los eliges después, siempre ganará tu favorita. Incluye la opción de no hacer nada: a veces es la correcta.",
            {
              diagram: String.raw`Criterio               SwiftData       Core Data       SQLite + librería
Encaje con SwiftUI     Muy bueno       Aceptable       Aceptable
Control de consultas   Limitado        Bueno           Total
Experiencia equipo     Baja            Media           Baja
Versión mínima         iOS 17          Cualquiera      Cualquiera
Dependencia externa    No              No              Sí`,
            },
            "Son valoraciones de ejemplo: deben salir de tu equipo y de una prueba, no de un artículo.",
          ],
        },
        {
          title: "Escribir para que discrepen",
          blocks: [
            "Un buen documento se puede atacar. Pon arriba lo que propones, di qué parte te genera dudas y pregunta algo concreto: «¿Alguien ha migrado datos con SwiftData en producción?». «¿Qué os parece?» suele obtener silencio.",
          ],
        },
        {
          title: "Cerrar la decisión",
          blocks: [
            {
              list: [
                "Pon una fecha límite para comentar.",
                "Nombra a quien decide si no hay acuerdo.",
                "Anota las objeciones importantes, también las descartadas.",
                "Comunica el resultado.",
              ],
            },
            "No busques unanimidad: basta con que nadie vea un daño grave. Después, el equipo la apoya aunque no fuera la preferida de todos.",
          ],
        },
        {
          title: "Mantenerlos vivos",
          blocks: [
            "Guárdalos en el repositorio, numerados. Cuando algo cambie, no edites el antiguo: escribe otro y marca el anterior como sustituido. Así se conserva la historia de cómo se pensaba.",
          ],
        },
      ],
      solution: [
        {
          diagram: String.raw`ADR 003: la app exige iOS 18 o posterior

Estado        Aceptada, 10 de enero
Contexto      Proyecto nuevo, una persona, sin usuarios todavía.
              Se quiere usar @Observable y SwiftData.
Opciones      iOS 16: más alcance, sin esas API
              iOS 17: las incluye, con SwiftData más inmaduro
              iOS 18: menos casos especiales que mantener
Decisión      iOS 18
A favor       Menos código y menos pruebas por versión
En contra     Quien tenga un iPhone que no actualice queda fuera
Descartado    iOS 16: obligaría a usar ObservableObject
Revisar si    Más del 10 % de los intentos de instalación
              vienen de versiones anteriores`,
        },
        "Es un ejemplo: adapta los motivos a lo que pensaste tú. Si al escribir el tuyo descubres que no recuerdas por qué lo elegiste, el ejercicio ya ha funcionado. Escríbelo con la información de hoy, sin fingir que lo sabías entonces.",
      ],
    },
    {
      id: "ambiguedad",
      title: "Llevar trabajo ambiguo",
      summary: "Te dan un problema, no una tarea. Tu labor es aclararlo, dividirlo en entregas útiles y avisar pronto de los riesgos.",
      origin: [
        "Al empezar, las tareas llegan masticadas: «añade este botón». Con más responsabilidad llegan así: «la gente abandona el registro, míralo». Nadie sabe la solución, y a veces ni el problema.",
        "Eso es trabajo **ambiguo**, y convertirlo en algo concreto es buena parte del trabajo senior. Se empieza separando lo que se **sabe** de lo que se **supone**, y comprobando primero la suposición que más daño haría si fuera falsa. Un **spike** es una prueba corta, con límite, para responder a una sola pregunta. Su resultado es la respuesta, no el código.",
      ],
      goal: "Dividir un proyecto en entregas útiles por sí mismas y atacar primero la duda más arriesgada.",
      bridge: "No depende de la tecnología: puedes practicarlo ya en tu trabajo actual.",
      steps: [
        "Escribe qué problema resuelve y cómo se medirá.",
        "Lista lo que no sabes.",
        "Resuelve primero la duda más arriesgada con una prueba corta.",
        "Divide en entregas que aporten algo por sí solas.",
        "Estima con rangos e informa cuando cambien.",
      ],
      example: "Cómo una frase vaga se convierte en trabajo. Primero preguntas, después una prueba corta sobre lo más arriesgado y, por último, tres entregas que ya sirven por separado.",
      diagram: String.raw`Petición: «La app tiene que funcionar sin conexión»

Preguntas     ¿Leer o también editar? ¿Cuánto tiempo sin red?
Riesgo mayor  Conflictos entre dispositivos
Prueba corta  2 días: fusionar cambios de dos iPhone

Entregas
1. Ver los últimos gastos sin red
2. Crear gastos sin red
3. Editar y resolver conflictos

Estimación    4-7 semanas; se ajusta tras la prueba corta`,
      mistake: "Dar una fecha exacta el primer día. Da un rango, di de qué depende y cuándo lo concretarás.",
      exercise: "Divide una funcionalidad de tu trabajo en tres entregas que se puedan publicar por separado.",
      quiz: {
        question: "¿Por dónde empiezas?",
        options: ["Por la duda que podría tumbar el plan", "Por lo más fácil", "Por los iconos"],
        answer: 0,
        why: "Mejor descubrirlo en dos días que en dos meses.",
      },
      deep: [
        {
          title: "Del encargo al problema",
          blocks: [
            "«Queremos notificaciones» es una solución. Pregunta qué debería cambiar: ¿que la gente vuelva?, ¿que no olvide apuntar gastos? Quizá un widget lo resuelva mejor. No es discutir por discutir: es evitar construir muy bien lo que no hacía falta.",
            {
              list: [
                "¿Quién lo sufre hoy y cómo lo sabemos?",
                "¿Qué ocurre si no hacemos nada?",
                "¿Cómo sabremos que ha funcionado?",
                "¿Hay una fecha real o una deseada?",
              ],
            },
          ],
        },
        {
          title: "Separar lo que no sabes",
          blocks: [
            {
              terms: [
                ["Puedo averiguarlo", "Leer código, mirar datos, preguntar. Hazlo ya."],
                ["Hay que probarlo", "Una prueba corta con límite de tiempo."],
                ["Alguien debe decidir", "Prepara opciones y una recomendación."],
                ["Nadie lo sabe aún", "Diseña para poder cambiar de idea."],
              ],
            },
          ],
        },
        {
          title: "Pruebas cortas con final",
          blocks: [
            "Una prueba técnica responde a **una** pregunta en un tiempo fijado: «¿Podemos fusionar cambios de dos iPhone sin perder datos? Dos días». Al terminar tienes una respuesta y código que se tira. Si no lo tiras, se convierte en producción sin tests.",
          ],
        },
        {
          title: "Cortar en vertical",
          blocks: [
            {
              terms: [
                [
                  "En horizontal",
                  "Primero la base de datos, luego la API, luego la pantalla. Nada útil hasta el final.",
                ],
                [
                  "En vertical",
                  "Una función mínima que atraviesa todas las capas. Útil desde la primera entrega.",
                ],
              ],
            },
            "Cortar en vertical descubre pronto los problemas de integración y permite parar en cualquier momento con algo que sirve.",
          ],
        },
        {
          title: "Estimar con honestidad",
          blocks: [
            "Da un rango y di qué lo ensancha: «Entre 3 y 6 semanas. La diferencia depende de cómo resolvamos los conflictos; lo sabré el jueves». Cuenta también lo que se olvida: revisión, accesibilidad, casos de error, despliegue y reuniones.",
            "Si te piden una fecha firme, ofrece ajustar el alcance: «Para el día 15 puedo tener la lectura sin conexión; la edición, más tarde».",
          ],
        },
        {
          title: "Avisar pronto",
          blocks: [
            "Un retraso comunicado con tres semanas permite reorganizar. El mismo retraso comunicado la víspera es una crisis. Un informe breve basta: qué se ha terminado, qué viene, qué me preocupa y qué necesito.",
          ],
        },
      ],
      solution: [
        "Ejemplo con «adjuntar la foto del recibo»:",
        {
          terms: [
            [
              "Entrega 1",
              "Elegir una foto y verla en el gasto, solo en el dispositivo. Ya sirve para consultar recibos.",
            ],
            ["Entrega 2", "Subirla al servidor en segundo plano y verla en otros dispositivos."],
            ["Entrega 3", "Leer el importe automáticamente y proponerlo."],
          ],
        },
        {
          terms: [
            [
              "Duda más arriesgada",
              "¿Acierta la lectura con recibos reales arrugados? Prueba de un día con 30 fotos **antes** de prometer la tercera.",
            ],
            ["Se deja fuera", "PDF y varios recibos por gasto."],
            ["Cómo se mide", "Porcentaje de gastos con recibo a los 30 días."],
          ],
        },
        "Comprueba tu división así: si el proyecto se cancelara tras cada entrega, ¿lo publicado seguiría teniendo sentido? Si la primera es «crear las tablas», está cortada en horizontal.",
      ],
    },
    {
      id: "mentoria",
      title: "Mentoría e influencia",
      summary: "Un senior multiplica el trabajo de otros: enseña, desbloquea y mejora la forma de trabajar, sin necesidad de ser jefe.",
      origin: [
        "Una persona, por buena que sea, escribe una cantidad limitada de código. Si ayuda a que cinco compañeros decidan mejor, su efecto se multiplica. Por eso los puestos senior no se miden solo por lo que programas.",
        "La **mentoría** es ayudar a alguien a crecer. Se nota la diferencia entre resolverle el problema y hacerle las preguntas que le llevan a resolverlo. La **influencia** es conseguir que un equipo cambie algo sin tener autoridad para ordenarlo: con ejemplos, datos y escuchando antes las objeciones.",
      ],
      goal: "Ayudar a alguien a resolver un problema con preguntas, sin quitarle el teclado.",
      bridge: "Si vienes de React o Spring, esa experiencia ya ayuda a un equipo de iOS a entenderse con web y backend.",
      steps: [
        "Pregunta qué han intentado antes de responder.",
        "Programad juntos y deja el teclado a la otra persona.",
        "Delega un problema con contexto, no una lista de pasos.",
        "Reconoce el trabajo ajeno en público.",
        "Convierte una duda repetida en guía o herramienta.",
      ],
      example: "Un guion de cuatro temas para acompañar a otra persona. Casi todo son preguntas suyas, no respuestas tuyas, y el siguiente paso lo elige ella.",
      diagram: String.raw`Guion de una conversación

Avances     ¿Qué ha ido bien desde la última vez?
Bloqueos    ¿Dónde te has atascado? ¿Qué has probado?
Tema        Uno concreto: código, diseño o carrera
Acuerdo     Un siguiente paso, elegido por la otra persona

Señal de que funciona: cada vez necesita menos tu ayuda
para el mismo tipo de problema.`,
      mistake: "Resolverlo tú porque es más rápido. Ahorras tiempo una vez y la misma pregunta vuelve.",
      exercise: "Explica un concepto del módulo 4 a otra persona y anota qué no supiste aclarar.",
      quiz: {
        question: "¿Qué respuesta enseña más?",
        options: [
          "Preguntar qué espera que ocurra y mirar juntos la diferencia",
          "Pasar el código resuelto",
          "Decir que lea la documentación",
        ],
        answer: 0,
        why: "Le enseña a encontrar la siguiente respuesta por su cuenta.",
      },
      deep: [
        {
          title: "Tres papeles distintos",
          blocks: [
            {
              terms: [
                ["Mentor", "Comparte experiencia: «yo lo hice así, y me pasó esto»."],
                ["Coach", "Hace preguntas para que encuentre su respuesta."],
                ["Patrocinador", "Le abre puertas: la propone para un proyecto o una charla."],
              ],
            },
            "El tercero es el que más cambia carreras y el que menos se practica.",
          ],
        },
        {
          title: "Ajustar la ayuda",
          blocks: [
            {
              terms: [
                ["Nunca lo ha hecho", "Enséñalo: hazlo tú explicando."],
                ["Lo ha visto", "Hacedlo juntos, con el teclado en sus manos."],
                ["Lo hace con dudas", "Que lo haga; revisa después."],
                ["Lo domina", "Delega el problema entero y aparta las manos."],
              ],
            },
            "El nivel es **por tarea**, no por persona. Alguien experto en backend puede ser principiante en SwiftUI.",
          ],
        },
        {
          title: "Preguntas que desbloquean",
          blocks: [
            {
              list: [
                "¿Qué esperabas que pasara y qué ha pasado?",
                "¿Qué es lo último que funcionaba?",
                "¿Qué has descartado ya?",
                "¿Cuál sería la prueba más pequeña?",
                "Si tuvieras que apostar, ¿qué dirías que es?",
              ],
            },
            "Espera la respuesta. Diez segundos de silencio parecen eternos, pero suelen ser cuando la otra persona está pensando.",
          ],
        },
        {
          title: "Dar una opinión difícil",
          blocks: [
            "Sitúa el hecho, describe el efecto y pregunta. En privado y pronto: «En la revisión de ayer contestaste “obvio” a Marta. Después no volvió a preguntar. ¿Cómo lo viste tú?». Sin etiquetas como «eres brusco», que solo invitan a defenderse.",
            "El reconocimiento funciona igual de concreto: «Tu test del caso sin conexión evitó un fallo» vale más que «buen trabajo».",
          ],
        },
        {
          title: "Influir sin mandar",
          blocks: [
            {
              list: [
                "Haz primero lo que propones, en pequeño, y enseña el resultado.",
                "Habla antes a solas con quien más se verá afectado.",
                "Reconoce de quién fue la idea.",
                "Elige pocas batallas.",
                "Cumple lo que dices: es de donde sale la confianza.",
              ],
            },
          ],
        },
        {
          title: "Multiplicar tu tiempo",
          blocks: [
            "Una respuesta en un chat ayuda a una persona. La misma respuesta en una guía, un test o una plantilla ayuda a todas las que vengan. La tercera vez que contestes lo mismo, conviértelo en algo permanente.",
            "Y pide mentoría tú también. Un senior no es quien ya no tiene dudas, sino quien sabe resolverlas y no le importa mostrarlas.",
          ],
        },
      ],
      solution: [
        "Un guion para explicar los retain cycles:",
        {
          list: [
            "**Pregunta:** «¿Qué crees que pasa con un objeto cuando cierras la pantalla?». Así sabes de dónde partes.",
            "**Imagen:** dos personas agarradas de la mano que esperan a que la otra suelte.",
            "**Prueba:** el simulador del módulo 4, prediciendo antes de pulsar.",
            "**Código:** que la otra persona provoque el ciclo, vea que `deinit` no se ejecuta y lo arregle.",
            "**Comprobación:** «Explícamelo como si yo no lo supiera».",
          ],
        },
        "Las dudas que no supiste contestar son tu lista de estudio. Si te atascaste en «¿por qué `Task` a veces no crea un ciclo?», vuelve a Capturas en closures. Enseñar es el examen más fiable de si has entendido algo.",
      ],
    },
  ],
  project: [
    "Escribe el diseño técnico de una funcionalidad real",
    "Defiéndelo ante otras personas y recoge objeciones",
    "Publica con despliegue gradual y un plan de vuelta atrás",
    "Define dos métricas y su umbral de alarma",
    "Redacta un análisis de incidencia sin culpables",
    "Acompaña a alguien hasta que entregue sin tu ayuda",
    "Mejora un proceso que le ahorre tiempo al equipo",
  ],
  interview: [
    {
      question: "Diseña el feed de una red social para iOS.",
      answer: "Aclaro alcance, usuarios, modo sin conexión y versiones. Propongo API con paginación por cursor, base local como fuente de verdad, caché de imágenes y estados de error. Después hablo de rendimiento, métricas, despliegue y lo que dejo fuera.",
    },
    {
      question: "Una versión nueva aumenta los cierres. ¿Qué haces?",
      answer: "Primero limito el daño: pauso el despliegue y apago la funcionalidad con su flag. Aviso, busco la causa, publico una corrección y escribo un análisis con acciones concretas.",
    },
    {
      question: "¿Cuándo no modularizarías?",
      answer: "Con un equipo pequeño, compilaciones rápidas y fronteras aún cambiantes. El coste de configurar y mantener módulos superaría el beneficio.",
    },
    {
      question: "No estás de acuerdo con la decisión del equipo.",
      answer: "Explico el riesgo con datos y una alternativa, y pregunto qué no estoy viendo. Si se decide otra cosa, la apoyo, queda por escrito y acordamos cuándo revisarla.",
    },
    {
      question: "¿Cómo sabes que eres senior?",
      answer: "Puedo llevar un problema ambiguo hasta producción, explicar qué sacrifico, anticipar fallos y conseguir que otros trabajen mejor. No depende solo de la antigüedad ni de saber más API.",
    },
  ],
};
