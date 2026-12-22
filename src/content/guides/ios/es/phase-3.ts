import type { GuideSection } from "@/types/guide";

export const phase3: GuideSection = {
  id: "phase-3",
  phase: 3,
  label: "Fase 3",
  short: "Medio sólido",
  title: "Medio sólido",
  intro: "Los problemas de una app con usuarios reales: medir el rendimiento, resistir la falta de conexión y mejorar código que escribieron otras personas.",
  requires: "Una app publicada o trabajo diario en un proyecto iOS.",
  ready: "Mejoras un problema de rendimiento con medidas de antes y después, y sincronizas cambios sin duplicar ni perder datos.",
  lessons: [
    {
      id: "instruments",
      title: "Medir con Instruments",
      summary: "Instruments graba lo que hace la app: CPU, memoria, bloqueos y arranque. Se optimiza lo que se ha medido, no lo que se sospecha.",
      origin: [
        "Cuando una app va lenta, casi todo el mundo optimiza lo que le parece sospechoso, y casi siempre se equivoca de sitio. El tiempo se va donde nadie miraba.",
        "**Instruments** es la herramienta de Apple que observa la app mientras funciona y apunta en qué gasta tiempo, memoria o batería. Se parece a la pestaña Performance del navegador. Cada tipo de medición es una **plantilla**; `Time Profiler`, la más usada, pregunta muchas veces por segundo qué función se está ejecutando. **Perfilar** es eso: medir antes de tocar nada.",
      ],
      goal: "Elegir la herramienta según el síntoma y demostrar una mejora con dos medidas comparables.",
      bridge: "Es la pestaña Performance de Chrome, o JFR y VisualVM en Java.",
      steps: [
        "Usa un iPhone real y Product, Profile, que compila en Release.",
        "Escribe qué quieres medir.",
        "Graba con Time Profiler.",
        "Busca tu código en el hilo principal.",
        "Cambia una cosa y repite la medición.",
      ],
      example: "Marca el principio y el final de una operación para verla con nombre en la línea de tiempo de Instruments. `defer` asegura que el intervalo se cierra aunque la decodificación falle.",
      code: String.raw`import OSLog

let signposter = OSSignposter(subsystem: "com.ejemplo.gastos", category: "carga")

func parse(_ data: Data) throws -> [ExpenseDTO] {
    let state = signposter.beginInterval("Decodificar")
    defer { signposter.endInterval("Decodificar", state) }
    return try JSONDecoder().decode([ExpenseDTO].self, from: data)
}
// El intervalo aparece con su nombre en Instruments.`,
      mistake: "Medir en el simulador. Usa la potencia de tu Mac y los resultados no representan a un iPhone.",
      exercise: "Carga 5.000 gastos y encuentra la función que más tiempo ocupa.",
      quiz: {
        question: "¿Dónde mides el rendimiento?",
        options: ["Simulador en Debug", "iPhone real en Release", "Previsualización"],
        answer: 1,
        why: "Debug desactiva optimizaciones y el simulador es otro equipo.",
      },
      deep: [
        {
          title: "El método importa más que la herramienta",
          blocks: [
            {
              list: [
                "Describe el problema con números: «la lista tarda 2 s en aparecer con 5.000 gastos».",
                "Mide tres veces y apunta el resultado.",
                "Formula una hipótesis.",
                "Cambia **una** cosa.",
                "Mide otra vez, en las mismas condiciones.",
              ],
            },
            "Sin la medición inicial no puedes demostrar que has mejorado nada. Y si cambias tres cosas a la vez, no sabrás cuál sirvió.",
          ],
        },
        {
          title: "Qué plantilla elegir",
          blocks: [
            {
              terms: [
                ["Time Profiler", "¿En qué gasta la CPU? Tu punto de partida habitual."],
                ["Animation Hitches", "¿Por qué hay tirones al desplazarse?"],
                ["SwiftUI", "¿Qué vistas se actualizan y cuánto tardan?"],
                ["Allocations", "¿Qué ocupa memoria y crece?"],
                ["Leaks", "¿Hay ciclos inalcanzables?"],
                ["App Launch", "¿Qué ocurre durante el arranque?"],
                ["Network", "¿Qué peticiones salen y cuánto tardan?"],
              ],
            },
          ],
        },
        {
          title: "Leer Time Profiler sin perderse",
          blocks: [
            {
              list: [
                "Selecciona solo el tramo lento de la línea de tiempo.",
                "Filtra por el hilo principal.",
                "Activa Hide System Libraries para ver tu código.",
                "Activa Invert Call Tree para ver primero lo que más consume.",
                "Haz doble clic en una función para ver las líneas.",
              ],
            },
            "La herramienta toma muestras cada milisegundo aproximadamente. «300 ms en `sort`» significa que apareció en unas 300 muestras. Una función con poco tiempo propio puede ser la culpable si llama muchas veces a otra cara: mira también quién llama.",
          ],
        },
        {
          title: "Cuando la CPU está tranquila y aun así va lento",
          blocks: [
            "La app puede estar **esperando**: red, disco o un bloqueo. Time Profiler no muestra nada porque nadie trabaja. Ahí ayudan los intervalos con `OSSignposter`, que ponen nombre a tus operaciones y enseñan cuánto duran de principio a fin.",
          ],
        },
        {
          title: "El arranque",
          blocks: [
            "Se mide desde que se toca el icono hasta que aparece contenido útil. Se alarga por trabajo hecho al iniciar: abrir bases de datos, inicializar librerías, leer archivos. Pregunta por cada cosa: ¿la necesita la primera pantalla? Si no, hazla después.",
            {
              code: String.raw`// Un test de rendimiento que vigila el arranque
func testLaunch() {
    measure(metrics: [XCTApplicationLaunchMetric()]) {
        XCUIApplication().launch()
    }
}`,
            },
          ],
        },
      ],
      solution: [
        "Genera los datos y provoca un problema conocido, para aprender a reconocerlo:",
        {
          code: String.raw`let items = (0..<5_000).map { index in
    Expense(id: UUID(), title: "Gasto \(index)", amount: Decimal(index),
            category: .food, date: .now.addingTimeInterval(Double(-index) * 3600))
}

// Lento a propósito: crea un formateador por fila
func slowText(_ expense: Expense) -> String {
    let formatter = DateFormatter()
    formatter.dateStyle = .medium
    return formatter.string(from: expense.date)
}`,
        },
        "Si llamas a `slowText` para las 5.000 filas en el modelo, Time Profiler señalará la creación de `DateFormatter`. Al usar `expense.date.formatted(date: .abbreviated, time: .omitted)`, que reutiliza la configuración, el tiempo debería bajar. Apunta ambos resultados: los números de tu iPhone son los que valen.",
      ],
    },
    {
      id: "rendimiento-ui",
      title: "Fluidez en SwiftUI",
      summary: "A 60 Hz hay unos 16,7 ms por fotograma, y a 120 Hz unos 8,3 ms. Si el hilo principal tarda más, se nota un tirón.",
      origin: [
        "Una animación es una serie de imágenes fijas. A 60 por segundo, cada una tiene unos 16 milisegundos para prepararse; en pantallas de 120, unos 8. Si tardas más, se repite la anterior y se nota un tirón.",
        "Cada imagen es un **fotograma** (frame), y ese tirón se llama **hitch**. En SwiftUI suele venir de dos sitios: hacer trabajo pesado dentro de `body`, que se ejecuta muchas veces, o provocar que se ejecute cuando nada visible ha cambiado. Es la misma historia que los renders innecesarios de React.",
      ],
      goal: "Distinguir un `body` lento de uno que se repite, y arreglar el que tengas.",
      bridge: "Se parece a evitar renders de más en React, pero sin `useMemo`: aquí ayuda dividir vistas y leer solo lo necesario.",
      steps: [
        "Saca los cálculos pesados de `body`.",
        "Divide vistas grandes para acotar qué depende de qué.",
        "Usa `List` o `LazyVStack` con muchos elementos.",
        "Mantén estables los identificadores.",
        "Usa `Self._printChanges()` para saber qué provocó la actualización.",
      ],
      example: "La lista recibe filas ya ordenadas y con el texto preparado, para que `body` sea barato. `_printChanges` escribe en la consola qué dato provocó la actualización; solo se usa al depurar.",
      code: String.raw`struct ExpensesList: View {
    let rows: [ExpenseRowData]   // ya ordenado y formateado

    var body: some View {
        #if DEBUG
        let _ = Self._printChanges()   // solo para depurar
        #endif
        List(rows) { row in
            RowView(row: row)
        }
    }
}`,
      mistake: "Ordenar o crear formateadores dentro de `body`. Con mil filas, ese coste se repite en cada actualización.",
      exercise: "Provoca un tirón ordenando 20.000 elementos en `body` y corrígelo.",
      quiz: {
        question: "¿De cuánto tiempo dispones por fotograma a 120 Hz?",
        options: ["Unos 8,3 ms", "Unos 16,7 ms", "100 ms"],
        answer: 0,
        why: "1.000 ms entre 120 son unos 8,3 ms, y no todos son para tu código.",
      },
      deep: [
        {
          title: "El presupuesto de un fotograma",
          blocks: [
            "La pantalla se refresca 60 o 120 veces por segundo. En cada refresco hay que calcular el estado, el layout y dibujar. Si no llegas a tiempo, se repite el fotograma anterior y se nota un salto. No hace falta que la app sea rápida siempre: basta con que el hilo principal no se retrase nunca mucho.",
          ],
        },
        {
          title: "Dos causas, dos soluciones",
          blocks: [
            {
              terms: [
                ["Un body lento", "Hace demasiado trabajo cada vez. Saca el cálculo fuera."],
                ["Un body que se repite", "Se llama más de lo necesario. Reduce de qué depende."],
              ],
            },
            "Son problemas distintos, y arreglar el que no es no cambia nada. El instrumento de SwiftUI te dice cuál tienes.",
          ],
        },
        {
          title: "Reducir dependencias",
          blocks: [
            "Una vista se actualiza cuando cambia algo que ha leído o un valor que recibe. Pasar un modelo grande a cada fila hace que todas dependan de él. Pasa solo lo necesario:",
            {
              code: String.raw`// Cada fila lee selectedID: al cambiar, se recalculan todas
ForEach(model.items) { item in
    BadRow(item: item, model: model)      // dentro: model.selectedID == item.id
}

// Cada fila recibe un Bool: solo cambian dos
ForEach(model.items) { item in
    GoodRow(item: item, isSelected: model.selectedID == item.id)
}`,
            },
            "El contenedor se recalcula, pero SwiftUI ve que las demás filas reciben los mismos valores y no ejecuta su `body`.",
          ],
        },
        {
          title: "Preparar los datos antes",
          blocks: [
            "Convierte el modelo en algo listo para pintar una sola vez, al cambiar los datos, y no en cada actualización:",
            {
              code: String.raw`struct ExpenseRowData: Identifiable, Equatable, Sendable {
    let id: UUID
    let title: String
    let amount: String
    let date: String
}

extension ExpenseRowData {
    init(_ expense: Expense) {
        id = expense.id
        title = expense.title
        amount = expense.amount.formatted(.currency(code: "EUR"))
        date = expense.date.formatted(date: .abbreviated, time: .omitted)
    }
}`,
            },
            "Recuerda volver a crear los textos si la persona cambia el idioma o la región.",
          ],
        },
        {
          title: "Detalles que pesan",
          blocks: [
            {
              list: [
                "`AnyView` oculta el tipo y dificulta comparar. Usa `@ViewBuilder` o `Group`.",
                "`.id(UUID())` recrea la vista en cada actualización.",
                "Sombras y desenfoques grandes en muchas filas cuestan.",
                "`GeometryReader` en cada fila multiplica el layout. Prueba `containerRelativeFrame` u `onGeometryChange`.",
              ],
            },
            "No apliques esta lista por precaución. Úsala cuando la medición apunte ahí.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// Antes: ordena 20.000 elementos en cada actualización
struct SlowList: View {
    let items: [Expense]
    @State private var query = ""
    var body: some View {
        List(items.sorted { $0.amount > $1.amount }) { Text($0.title) }
            .searchable(text: $query)      // cada letra vuelve a ordenar
    }
}

// Después: ordena una vez, fuera del actor principal
@concurrent
nonisolated func sortedByAmount(_ items: [Expense]) async -> [Expense] {
    items.sorted { $0.amount > $1.amount }
}

struct FastList: View {
    let items: [Expense]
    @State private var sorted: [Expense] = []
    @State private var query = ""
    var body: some View {
        List(sorted) { Text($0.title) }
            .searchable(text: $query)
            .task(id: items) { sorted = await sortedByAmount(items) }
    }
}`,
        },
        "Aquí sí se guarda un dato derivado, y a conciencia: es una caché que se renueva cuando cambia `items`. `@concurrent` requiere Swift 6.2 o posterior. Comparar 20.000 elementos en `.task(id:)` también cuesta; en una app real, usa un número de versión o hazlo en el modelo.",
      ],
    },
    {
      id: "imagenes",
      title: "Memoria e imágenes",
      summary: "Una imagen ocupa en memoria según sus píxeles, no según el tamaño del archivo. Una de 4000 × 3000 ronda los 48 MB descomprimida.",
      origin: [
        "Una foto que pesa 3 MB en disco puede ocupar 48 MB en memoria. El archivo está comprimido, pero para dibujarlo hay que guardar el color de cada píxel: ancho × alto × 4 bytes. Da igual que se vea del tamaño de un sello.",
        "**Decodificar** es ese paso de archivo a píxeles. **Reducir** (downsampling) es decodificar directamente al tamaño en que se verá, sin pasar por el grande. Una **caché** guarda las ya preparadas para no repetir el trabajo. Si la app gasta demasiada memoria, iOS la cierra sin mostrar ningún error.",
      ],
      goal: "Calcular cuánta memoria ocupa una imagen y reducirla al tamaño en que se muestra.",
      bridge: "En web lo resolvías con `srcset`. Aquí reduces tú antes de mostrar.",
      steps: [
        "Pide al servidor el tamaño adecuado.",
        "Reduce la imagen fuera del hilo principal.",
        "Guarda en caché la versión reducida.",
        "Usa `NSCache`, que puede vaciarse con poca memoria.",
        "Comprueba el pico con Allocations.",
      ],
      example: "Reduce una imagen al tamaño en que se va a mostrar. Calcula una escala que conserva la proporción y nunca amplía, y pide la miniatura fuera del hilo principal.",
      code: String.raw`func thumbnail(from data: Data, side: CGFloat) async -> UIImage? {
    guard let image = UIImage(data: data) else { return nil }
    let scale = min(side / image.size.width, side / image.size.height, 1)
    let size = CGSize(width: image.size.width * scale,
                      height: image.size.height * scale)
    return await image.byPreparingThumbnail(ofSize: size)
}`,
      mistake: "Mirar solo el peso del JPEG. Un archivo de 2 MB puede necesitar 48 MB para mostrarse.",
      exercise: "Muestra 100 fotos y reduce el pico de memoria a menos de la mitad.",
      quiz: {
        question: "¿Qué determina la memoria de una imagen mostrada?",
        options: ["Los MB del archivo", "Sus píxeles y bytes por píxel", "Su nombre"],
        answer: 1,
        why: "4000 × 3000 × 4 bytes son 48 millones de bytes.",
      },
      deep: [
        {
          title: "Por qué el archivo engaña",
          blocks: [
            "Un JPEG está comprimido. Para dibujarlo hay que convertirlo en píxeles, y cada uno ocupa normalmente 4 bytes. La cuenta es simple: ancho × alto × 4.",
            {
              terms: [
                ["4000 × 3000", "48 MB, aunque el archivo pese 2 MB."],
                ["400 × 300", "0,48 MB: cien veces menos."],
                [
                  "100 fotos grandes",
                  "4,8 GB si se mantuvieran todas. El sistema cerraría la app.",
                ],
              ],
            },
            "Mostrarla en un cuadro pequeño con `.resizable()` no ahorra memoria: primero se descomprime entera.",
          ],
        },
        {
          title: "Reducir sin descomprimir todo",
          blocks: [
            "La función del resumen es cómoda. `ImageIO` da más control y puede crear la miniatura directamente desde el archivo, sin cargar la imagen completa como `UIImage`:",
            {
              code: String.raw`import ImageIO
import UIKit

func downsample(_ url: URL, maxPixels: CGFloat) -> UIImage? {
    let sourceOptions = [kCGImageSourceShouldCache: false] as CFDictionary
    guard let source = CGImageSourceCreateWithURL(url as CFURL, sourceOptions) else {
        return nil
    }
    let options = [
        kCGImageSourceCreateThumbnailFromImageAlways: true,
        kCGImageSourceShouldCacheImmediately: true,
        kCGImageSourceCreateThumbnailWithTransform: true,
        kCGImageSourceThumbnailMaxPixelSize: maxPixels
    ] as [CFString: Any] as CFDictionary

    guard let image = CGImageSourceCreateThumbnailAtIndex(source, 0, options) else {
        return nil
    }
    return UIImage(cgImage: image)
}`,
            },
            "`WithTransform` respeta la orientación de la cámara. Sin ella, algunas fotos salen giradas.",
          ],
        },
        {
          title: "Puntos y píxeles",
          blocks: [
            "Un cuadro de 100 puntos en una pantalla @3x necesita 300 píxeles. Pide menos y se verá borrosa; pide más y gastas memoria. Multiplica por `displayScale`, disponible en el entorno de SwiftUI.",
          ],
        },
        {
          title: "Dos cachés distintas",
          blocks: [
            {
              terms: [
                [
                  "En disco",
                  "El archivo descargado. Evita repetir la descarga. `URLCache` lo hace si el servidor envía cabeceras correctas.",
                ],
                [
                  "En memoria",
                  "La miniatura lista. Evita descomprimir otra vez. `NSCache` con un límite.",
                ],
              ],
            },
            {
              code: String.raw`let cache = NSCache<NSURL, UIImage>()
cache.totalCostLimit = 50 * 1024 * 1024      // unos 50 MB

func store(_ image: UIImage, for url: URL) {
    let pixels = image.size.width * image.scale * image.size.height * image.scale
    cache.setObject(image, forKey: url as NSURL, cost: Int(pixels * 4))
}`,
            },
            "El límite es orientativo, no exacto. `NSCache` puede vaciarse si falta memoria, así que trata siempre el caso de que no esté.",
          ],
        },
        {
          title: "¿AsyncImage basta?",
          blocks: [
            "`AsyncImage` sirve para pocas imágenes. No ofrece control sobre el tamaño descomprimido ni sobre la caché. En listas largas, muchos equipos usan Nuke o Kingfisher. Es una dependencia razonable, y ahora sabes qué te resuelve.",
          ],
        },
      ],
      solution: [
        "Mide con Allocations o con el panel de memoria de Xcode, siguiendo este orden:",
        {
          terms: [
            [
              "Punto de partida",
              "100 fotos originales en un `LazyVGrid`, con desplazamiento hasta el final. Apunta el pico.",
            ],
            [
              "Paso 1",
              "Miniaturas del tamaño de la celda por `displayScale`. Suele ser la gran mejora.",
            ],
            ["Paso 2", "`NSCache` con límite. Más fluido al volver atrás, sin crecer sin fin."],
            ["Paso 3", "Cancelar la carga de las celdas que salen de pantalla."],
          ],
        },
        "Calcula antes lo que esperas: 100 miniaturas de 300 × 300 píxeles son 36 MB. Si mides mucho más, algo sigue reteniendo las originales. Comparar cálculo y medición es justo lo que hace un senior.",
      ],
    },
    {
      id: "offline",
      title: "Funcionar sin conexión",
      summary: "La base de datos local es la fuente de verdad de la interfaz. La red solo la sincroniza por detrás.",
      origin: [
        "Un teléfono pierde la conexión en el metro, en un ascensor o en un avión. Si cada acción espera al servidor, la app deja de servir justo entonces.",
        "La alternativa es darle la vuelta: la app lee y escribe siempre en una base de datos del propio teléfono, y otra pieza habla con el servidor cuando puede. A eso se le llama **local-first**. Los cambios sin enviar se apuntan en una cola de **pendientes** (outbox, bandeja de salida), como los correos que escribes sin cobertura.",
      ],
      goal: "Crear datos sin conexión y enviarlos después, sin duplicados aunque la app se cierre.",
      bridge: "Va más allá de la caché de React Query: también se escribe en local primero.",
      steps: [
        "Lee siempre de la base local.",
        "Al editar, guarda en local al momento.",
        "Guarda en la misma operación un cambio pendiente.",
        "Envía los pendientes cuando haya red.",
        "Muestra si algo está pendiente o ha fallado.",
      ],
      example: "Un cambio pendiente guarda qué se hizo y con qué datos. Lo importante está en `write`: el gasto y su cambio pendiente se escriben juntos, para que nunca exista uno sin el otro.",
      code: String.raw`struct PendingChange: Codable, Identifiable, Sendable {
    enum Kind: String, Codable { case create, update, delete }
    let id: UUID              // también clave de idempotencia
    let expenseID: UUID
    let kind: Kind
    let payload: Data
    var attempts = 0
}

func save(_ expense: Expense) async throws {
    let change = PendingChange(
        id: UUID(), expenseID: expense.id, kind: .update,
        payload: try JSONEncoder().encode(expense))
    try await database.write(expense, enqueue: change)  // una transacción
    await syncEngine.wake()
}`,
      mistake: "Comprobar si hay red antes de cada petición. La conexión puede caer un instante después: intenta y trata el fallo.",
      exercise: "Crea tres gastos en modo avión, cierra la app, recupera la red y comprueba que llegan.",
      quiz: {
        question: "¿Por qué guardar dato y pendiente en una transacción?",
        options: [
          "Es más corto",
          "Para que no quede uno sin el otro si la app se cierra",
          "Lo pide SwiftUI",
        ],
        answer: 1,
        why: "Es el patrón outbox que quizá ya conozcas del backend.",
      },
      deep: [
        {
          title: "Tres niveles, elige uno",
          blocks: [
            {
              terms: [
                [
                  "Caché de lectura",
                  "Se ve lo último descargado. Sencillo y suficiente para muchas apps.",
                ],
                ["Escritura en cola", "Además, se puede crear sin red. Aparecen los pendientes."],
                [
                  "Offline primero",
                  "Todo ocurre en local y se sincroniza. Aparecen los conflictos.",
                ],
              ],
            },
            "Cada nivel cuesta bastante más que el anterior. Antes de programar, pregunta qué necesita hacer la gente sin conexión.",
          ],
        },
        {
          title: "El recorrido de un cambio",
          blocks: [
            {
              list: [
                "La persona guarda un gasto.",
                "En **una** transacción se escriben el gasto y un cambio pendiente.",
                "La lista, que lee de la base local, se actualiza al momento.",
                "El motor de sincronización envía los pendientes en orden.",
                "El servidor confirma: se borra el pendiente y se guarda la versión nueva.",
              ],
            },
            "La interfaz no espera a la red en ningún paso. Es el patrón outbox que usarías con Kafka para no perder eventos.",
          ],
        },
        {
          title: "El motor de sincronización",
          blocks: [
            {
              code: String.raw`actor SyncEngine {
    private let queue: any PendingChangeQueue
    private let api: any ChangeSender
    private var isRunning = false

    init(queue: any PendingChangeQueue, api: any ChangeSender) {
        self.queue = queue
        self.api = api
    }

    func syncPending() async {
        guard !isRunning else { return }
        isRunning = true
        defer { isRunning = false }

        while let change = await queue.next() {
            do {
                try await api.send(change)
                await queue.remove(change.id)
            } catch let error as SyncError where error.isPermanent {
                await queue.markFailed(change.id)    // no bloquear al resto
            } catch {
                return                                // sin red: ya se reintentará
            }
        }
    }
}`,
            },
            "La distinción entre fallo permanente y temporal es esencial. Sin ella, un gasto inválido bloquea la cola para siempre. Supón que `next()` no devuelve los que ya están marcados como fallidos.",
          ],
        },
        {
          title: "Cuándo sincronizar",
          blocks: [
            {
              list: [
                "Al abrir la app o volver a ella.",
                "Después de guardar un cambio.",
                "Al recuperar la red, con `NWPathMonitor`.",
                "En segundo plano, si el sistema lo permite.",
              ],
            },
            "`NWPathMonitor` es una pista para reintentar, no una garantía: puede haber wifi sin internet.",
          ],
        },
        {
          title: "Identificadores creados en el móvil",
          blocks: [
            "Si el id lo pone el servidor, un gasto sin conexión no tiene id y no puedes editarlo ni relacionarlo. Genera un `UUID` en el dispositivo y haz que el servidor lo acepte.",
          ],
        },
        {
          title: "Borrar también es un cambio",
          blocks: [
            "Si borras la fila en local, el servidor nunca se entera y el gasto reaparece. Marca `deletedAt`, sincroniza y elimina después. El servidor necesita lo mismo para avisar a tus otros dispositivos.",
          ],
        },
        {
          title: "Lo que ve la persona",
          blocks: [
            "Un icono discreto en lo pendiente, y un aviso claro si algo ha fallado y requiere atención. No muestres «sin conexión» como un error si todo sigue funcionando.",
          ],
        },
      ],
      solution: [
        "Guion de la prueba y qué demuestra cada paso:",
        {
          terms: [
            ["Modo avión y 3 gastos", "Aparecen al momento, marcados como pendientes."],
            ["Cerrar la app del todo", "Los pendientes están en disco, no en memoria."],
            ["Abrir sin red", "Los 3 gastos siguen ahí."],
            ["Recuperar la red", "Se envían en orden y desaparece la marca."],
            ["Mirar el servidor", "Hay exactamente 3, no 6."],
            ["Cortar la red a mitad", "Al reintentar no se duplica ninguno."],
          ],
        },
        "El último caso es el que falla más a menudo. Provócalo añadiendo en el servidor una pausa después de guardar y antes de responder, y corta la red ahí: el gasto existe, pero la app no lo sabe. Solo la clave de idempotencia evita el duplicado.",
      ],
    },
    {
      id: "conflictos",
      title: "Sincronizar y resolver conflictos",
      summary: "Hay conflicto cuando el mismo dato cambia en dos sitios desde la última sincronización. La regla para resolverlo es una decisión de producto. Compáralas en el simulador de esta lección.",
      origin: [
        "En cuanto la app funciona sin conexión, dos personas pueden cambiar el mismo dato sin saberlo. Tú editas un gasto en el metro mientras tu pareja lo edita en casa. Cuando vuelve la conexión hay dos versiones, y las dos parecen correctas.",
        "Eso es un **conflicto**. Para detectarlo hay que recordar la **versión base**, la última que los dos lados tenían igual: comparando con ella se sabe quién cambió qué. Después hace falta una **regla** que decida. Ninguna es perfecta. «Gana el último» es fácil, pero pierde cambios; «fusionar por campo» conserva más, pero no resuelve dos cambios en el mismo dato.",
      ],
      goal: "Fusionar dos cambios por campo a partir de la versión común y reconocer cuándo hay que preguntar.",
      bridge: "Es el bloqueo optimista de JPA con `@Version`, pero la persona puede llevar días sin conexión.",
      steps: [
        "Guarda la versión sobre la que se editó.",
        "Envíala con el cambio.",
        "Haz que el servidor responda 409 si ya no coincide.",
        "Elige: última escritura, fusión por campo o preguntar.",
        "Conserva el cambio local hasta resolverlo.",
      ],
      example: "Compara tres versiones de un campo: la común, la tuya y la remota. Si solo cambió un lado, gana ese cambio. Solo hay conflicto si los dos cambiaron y a valores distintos.",
      code: String.raw`enum Merge<Value: Equatable> {
    case value(Value)
    case conflict(local: Value, remote: Value)
}

func merge<V: Equatable>(base: V, local: V, remote: V) -> Merge<V> {
    if local == remote { return .value(local) }
    if local == base   { return .value(remote) }   // solo cambió fuera
    if remote == base  { return .value(local) }    // solo cambió aquí
    return .conflict(local: local, remote: remote)
}`,
      mistake: "Decidir por la hora del dispositivo. Los relojes pueden estar mal: usa versiones del servidor.",
      exercise: "Escribe tests para los cuatro caminos de `merge`.",
      quiz: {
        question: "¿Qué necesitas para fusionar por campos?",
        options: ["Solo los dos valores", "La versión base común", "La hora del iPhone"],
        answer: 1,
        why: "Sin la base no sabes quién cambió qué.",
      },
      deep: [
        {
          title: "Cómo se detecta",
          blocks: [
            "Cada registro lleva una versión que el servidor aumenta en cada cambio. La app envía la versión sobre la que editó. Si no coincide con la actual, alguien cambió algo entre medias.",
            {
              code: String.raw`PUT /expenses/7B0A...
If-Match: "4"

412 Precondition Failed      (la versión actual es la 5)`,
            },
            "Con cabeceras `ETag` e `If-Match`, el código estándar es 412. Muchas API envían la versión en el cuerpo y responden 409. Ambas valen si son coherentes.",
          ],
        },
        {
          title: "Las estrategias, comparadas",
          blocks: [
            {
              terms: [
                [
                  "Última escritura gana",
                  "Muy simple. Pierde cambios en silencio. Aceptable en preferencias.",
                ],
                [
                  "Fusión por campo",
                  "Conserva cambios en campos distintos. Necesita la versión base.",
                ],
                ["Preguntar", "No pierde nada, pero interrumpe. Resérvalo para lo importante."],
                ["Operaciones", "Se envía «suma 5», no «vale 25». Ideal en contadores."],
                ["CRDT", "Estructuras que siempre convergen. Para edición colaborativa; complejo."],
              ],
            },
          ],
        },
        {
          title: "Por qué hace falta la base",
          blocks: [
            "El móvil dice 25 y el servidor dice 20. ¿Quién cambió? Sin saber que ambos partieron de 20, no puedes decirlo. Es la misma fusión a tres bandas que hace Git: tu versión, la otra y el antepasado común.",
            "En la práctica, guarda junto al gasto editado una copia de cómo estaba en la última sincronización.",
          ],
        },
        {
          title: "Fusionar un objeto completo",
          blocks: [
            {
              code: String.raw`struct ExpenseConflict: Equatable {
    var title: (local: String, remote: String)?
    var amount: (local: Decimal, remote: Decimal)?

    static func == (a: Self, b: Self) -> Bool {
        a.title?.local == b.title?.local && a.title?.remote == b.title?.remote &&
        a.amount?.local == b.amount?.local && a.amount?.remote == b.amount?.remote
    }
}

func mergeExpense(base: Expense, local: Expense, remote: Expense)
    -> (merged: Expense, conflict: ExpenseConflict?) {
    var result = remote
    var conflict = ExpenseConflict()

    switch merge(base: base.title, local: local.title, remote: remote.title) {
    case .value(let title): result.title = title
    case .conflict(let mine, let theirs): conflict.title = (mine, theirs)
    }
    switch merge(base: base.amount, local: local.amount, remote: remote.amount) {
    case .value(let amount): result.amount = amount
    case .conflict(let mine, let theirs): conflict.amount = (mine, theirs)
    }
    let hasConflict = conflict.title != nil || conflict.amount != nil
    return (result, hasConflict ? conflict : nil)
}`,
            },
          ],
        },
        {
          title: "Cuando los campos dependen entre sí",
          blocks: [
            "Fusionar por campo puede crear combinaciones que nadie eligió: el importe de una persona con la moneda de otra. Agrupa lo que va junto y trátalo como un solo valor: `Money(amount, currency)`.",
            "Y decide qué pasa si uno edita y otro borra. Lo más prudente suele ser conservar la edición: recuperar algo borrado es más difícil que volver a borrarlo.",
          ],
        },
        {
          title: "Es una decisión de producto",
          blocks: [
            "Tu papel es explicar las opciones con ejemplos: «si dos personas cambian el importe, ¿preferís que gane la última o que se pregunte?». El código viene después.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`@Test func fusionaLosCuatroCaminos() {
    #expect(isValue(merge(base: 20, local: 20, remote: 30), 30))   // cambió fuera
    #expect(isValue(merge(base: 20, local: 25, remote: 20), 25))   // cambió aquí
    #expect(isValue(merge(base: 20, local: 25, remote: 25), 25))   // mismo cambio

    guard case .conflict(let local, let remote) =
        merge(base: 20, local: 25, remote: 30) else {
        Issue.record("Debía haber conflicto")
        return
    }
    #expect(local == 25 && remote == 30)
}

func isValue(_ result: Merge<Int>, _ expected: Int) -> Bool {
    if case .value(let value) = result { return value == expected }
    return false
}`,
        },
        "El tercer caso se olvida a menudo: si los dos llegaron al mismo valor, no hay nada que preguntar. Podrías hacer `Merge` `Equatable` y comparar directamente; quedaría más corto.",
      ],
    },
    {
      id: "reintentos",
      title: "Reintentos e idempotencia",
      summary: "En móvil se pierden respuestas. Reintenta solo lo que tiene sentido, con esperas crecientes y operaciones que se puedan repetir sin duplicar.",
      origin: [
        "Envías un gasto y se corta la conexión antes de recibir la respuesta. ¿Llegó? No puedes saberlo. Si no lo repites, quizá se pierda; si lo repites, quizá quede duplicado. Con un pago, eso es dinero.",
        "Una operación es **idempotente** si hacerla dos veces deja lo mismo que hacerla una, como pulsar el botón de un ascensor que ya has llamado. Se consigue enviando una **clave** única con cada operación: si el servidor ya la ha visto, devuelve el mismo resultado sin repetirla. Entre reintentos se espera cada vez más, el **backoff**, para no aplastar a un servidor que ya tiene problemas.",
      ],
      goal: "Decidir qué peticiones se pueden repetir y proteger las demás con una clave de idempotencia.",
      bridge: "Es lo que harías con Resilience4j, con un cliente que además puede quedarse sin batería.",
      steps: [
        "Reintenta fallos de red, 429 y 503.",
        "No reintentes un 400 o un 422.",
        "Dobla la espera y añade azar.",
        "Limita el número de intentos.",
        "Envía una clave de idempotencia.",
      ],
      example: "Repite una operación que ha fallado por un motivo temporal. La espera se duplica en cada intento y lleva una parte al azar para que miles de móviles no vuelvan a llamar a la vez.",
      code: String.raw`func retrying<T>(
    attempts: Int = 3,
    isRetryable: (any Error) -> Bool,
    _ operation: () async throws -> T
) async throws -> T {
    for attempt in 0..<(attempts - 1) {
        do {
            return try await operation()
        } catch where isRetryable(error) {
            let base = Double(1 << attempt)             // 1, 2, 4...
            let wait = base * Double.random(in: 0.5...1.0)
            try await Task.sleep(for: .seconds(wait))   // respeta la cancelación
        }
    }
    return try await operation()
}`,
      mistake: "Reintentar todos a la vez tras una caída. Sin azar, tus propios usuarios vuelven a tumbar el servidor.",
      exercise: "Haz que `POST /expenses` acepte `Idempotency-Key` en Spring y prueba un envío doble.",
      quiz: {
        question: "¿Qué no debes reintentar sin cambios?",
        options: ["Un tiempo agotado", "Un 503", "Un 422"],
        answer: 2,
        why: "Los datos son inválidos y lo seguirán siendo.",
      },
      deep: [
        {
          title: "El problema de la respuesta perdida",
          blocks: [
            "Envías un gasto, el servidor lo guarda y la conexión se corta antes de que llegue la respuesta. Para la app ha fallado. Si reintentas sin más, habrá dos gastos. Si no reintentas y no había llegado, no hay ninguno. La app **no puede saber** cuál de los dos casos es.",
          ],
        },
        {
          title: "Qué es seguro repetir",
          blocks: [
            {
              terms: [
                ["GET", "Sí: solo lee."],
                ["PUT", "Sí: «debe quedar así»."],
                ["DELETE", "Sí: borrar dos veces deja lo mismo."],
                ["POST", "No, salvo con clave de idempotencia."],
                ["PATCH", "Depende: «importe = 25» sí, «suma 5» no."],
              ],
            },
          ],
        },
        {
          title: "La clave de idempotencia",
          blocks: [
            "El cliente genera un identificador **por operación**, no por intento, y lo repite en cada reintento. El servidor recuerda las claves y, si ya la conoce, devuelve la respuesta guardada sin repetir el trabajo.",
            "Genérala al pulsar Guardar y consérvala con el cambio pendiente. Si la creas dentro de la función de envío, cada reintento lleva una distinta y no sirve de nada: es el error más común.",
          ],
        },
        {
          title: "Esperar cada vez más, con azar",
          blocks: [
            {
              terms: [
                ["Intento 1", "Falla. Espera entre 0,5 y 1 s."],
                ["Intento 2", "Falla. Espera entre 1 y 2 s."],
                ["Intento 3", "Falla. Se informa a la persona."],
              ],
            },
            "Si un servidor cae y diez mil apps reintentan justo un segundo después, vuelve a caer. El azar reparte esas peticiones. Si la respuesta trae `Retry-After`, respeta ese tiempo.",
          ],
        },
        {
          title: "Clasificar los errores",
          blocks: [
            {
              code: String.raw`func isRetryable(_ error: any Error) -> Bool {
    if let error = error as? URLError {
        return [.timedOut, .networkConnectionLost,
                .cannotConnectToHost].contains(error.code)
    }
    if case APIError.server(let code) = error {
        return [429, 502, 503, 504].contains(code)
    }
    return false        // ante la duda, no repetir
}`,
            },
            "Un 500 es dudoso: puede haberse hecho parte del trabajo. Repítelo solo si la operación es idempotente.",
          ],
        },
        {
          title: "No apilar reintentos",
          blocks: [
            "Si reintenta el cliente HTTP, el repositorio y el botón, tres por tres por tres son 27 peticiones. Decide en qué capa se hace y que las demás solo propaguen el error.",
          ],
        },
      ],
      solution: [
        "En Spring, con una restricción única como garantía real:",
        {
          code: String.raw`@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"userId", "idempotencyKey"}))
class ExpenseEntity {
    @Id UUID id;
    String userId;
    UUID idempotencyKey;
    String title;
    BigDecimal amount;
}

@PostMapping
ResponseEntity<ExpenseResponse> create(
        @AuthenticationPrincipal Jwt jwt,
        @RequestHeader("Idempotency-Key") UUID key,
        @Valid @RequestBody CreateExpense body) {
    var user = jwt.getSubject();
    var existing = repository.findByUserIdAndIdempotencyKey(user, key);
    if (existing.isPresent()) {
        return ResponseEntity.ok(ExpenseResponse.from(existing.get()));
    }
    try {
        var saved = service.create(user, key, body);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    } catch (DataIntegrityViolationException e) {
        // Otra petición simultánea con la misma clave ganó la carrera
        return repository.findByUserIdAndIdempotencyKey(user, key)
            .map(found -> ResponseEntity.ok(ExpenseResponse.from(found)))
            .orElseThrow(() -> e);
    }
}`,
        },
        "Consultar antes de insertar no basta: dos peticiones simultáneas pueden no encontrar nada las dos. La restricción de la base de datos es la que lo impide. Pruébalo lanzando dos `curl` a la vez con la misma clave.",
      ],
    },
    {
      id: "token",
      title: "Renovar el token una sola vez",
      summary: "Si varias peticiones reciben 401 a la vez, solo una debe renovar. Un actor guarda la tarea en curso y las demás esperan su resultado.",
      origin: [
        "Por seguridad, el token de acceso caduca pronto, a menudo en minutos. Para no pedir la contraseña cada vez, el servidor da un segundo, el **token de renovación**, que sirve para conseguir otro.",
        "El problema llega cuando la app hace cinco peticiones a la vez con el token caducado. Las cinco reciben un **401** («no sé quién eres») y las cinco intentan renovarlo. Muchos servidores invalidan el token de renovación tras usarlo, así que la primera acierta, las demás fallan y la persona acaba fuera. La solución es que la primera renueve y el resto espere ese mismo resultado.",
      ],
      goal: "Renovar el token una sola vez aunque fallen varias peticiones, sin cerrar la sesión por un corte de red.",
      bridge: "Es el interceptor de Axios con una promesa compartida.",
      steps: [
        "Detecta el 401 en un solo sitio.",
        "Pide el token nuevo al actor.",
        "Si ya hay una renovación, espera esa.",
        "Repite la petición una vez.",
        "Si la renovación falla, cierra la sesión.",
      ],
      example: "Si varias peticiones descubren a la vez que el token ha caducado, solo la primera lo renueva. Las demás encuentran la tarea en `current` y esperan su mismo resultado.",
      code: String.raw`actor TokenRefresher {
    private var current: Task<String, any Error>?
    private let request: @Sendable () async throws -> String

    init(request: @escaping @Sendable () async throws -> String) {
        self.request = request
    }

    func refresh() async throws -> String {
        if let current { return try await current.value }

        let task = Task { try await request() }
        current = task
        defer { current = nil }
        return try await task.value
    }
}`,
      mistake: "Reintentar sin límite tras un 401. Si el token nuevo también se rechaza, entras en un bucle.",
      exercise: "Lanza 20 renovaciones a la vez y comprueba en un test que solo hay una petición.",
      quiz: {
        question: "¿Por qué se guarda la tarea y no un booleano?",
        options: [
          "Ocupa menos",
          "Los actores no admiten booleanos",
          "Las demás pueden esperar su resultado",
        ],
        answer: 2,
        why: "Todas reciben el mismo token o el mismo error.",
      },
      deep: [
        {
          title: "Dos tokens, dos papeles",
          blocks: [
            {
              terms: [
                [
                  "Token de acceso",
                  "Vive minutos. Viaja en cada petición. Si se filtra, dura poco.",
                ],
                [
                  "Token de renovación",
                  "Vive días o semanas. Solo se usa para pedir otro de acceso.",
                ],
              ],
            },
            "Muchos servidores **rotan** el de renovación: cada uso entrega uno nuevo y anula el anterior. Si dos peticiones renuevan a la vez con el mismo, la segunda parece un robo y el servidor puede cerrar la sesión. Por eso debe haber una sola renovación.",
          ],
        },
        {
          title: "Leer el actor con calma",
          blocks: [
            {
              terms: [
                ["if let current", "¿Hay una renovación en marcha? Espero a esa."],
                ["let task = Task { … }", "No la hay: la inicio."],
                ["current = task", "La apunto **antes** de cualquier `await`."],
                ["defer { current = nil }", "Al acabar, bien o mal, la olvido."],
                ["try await task.value", "Todas reciben el mismo resultado."],
              ],
            },
            "Entre comprobar `current` y asignarlo no hay ningún `await`, así que ninguna otra llamada puede colarse. Ese detalle es lo que lo hace correcto.",
          ],
        },
        {
          title: "El cliente que lo usa",
          blocks: [
            {
              code: String.raw`func authorizedData(for request: URLRequest) async throws -> Data {
    let token = tokens.current
    do {
        return try await send(request, token: token)
    } catch APIError.unauthorized {
        // Quizá otra petición ya lo renovó mientras esperábamos
        let fresh = if let latest = tokens.current, latest != token {
            latest
        } else {
            try await refresher.refresh()
        }
        return try await send(request, token: fresh)   // un solo reintento
    }
}`,
            },
            "La comprobación intermedia cubre un caso sutil: una petición lenta que salió con el token viejo y recibe su 401 cuando la renovación ya terminó. Sin ella, renovarías otra vez sin necesidad.",
          ],
        },
        {
          title: "Cuándo cerrar la sesión",
          blocks: [
            {
              terms: [
                ["La renovación responde 401 o 400", "El token ya no vale: cerrar sesión."],
                ["La renovación falla por red", "**No** cerrar: es un problema temporal."],
                ["El reintento vuelve a dar 401", "Parar. Algo no cuadra; no repetir."],
              ],
            },
            "Echar a la gente por entrar en un ascensor es un fallo muy común y muy molesto.",
          ],
        },
        {
          title: "Renovar antes de que caduque",
          blocks: [
            "Si el servidor indica cuándo caduca, puedes renovar un minuto antes y ahorrarte el 401. Es una mejora, no un sustituto: el reloj del móvil puede estar mal y el servidor puede revocar el token en cualquier momento.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`actor CallCounter {
    private(set) var count = 0
    func next() -> Int { count += 1; return count }
}

@Test func veinteLlamadasUnaRenovacion() async throws {
    let counter = CallCounter()
    let refresher = TokenRefresher {
        let number = await counter.next()
        try await Task.sleep(for: .milliseconds(100))
        return "token-\(number)"
    }

    let tokens = try await withThrowingTaskGroup(of: String.self) { group in
        for _ in 0..<20 { group.addTask { try await refresher.refresh() } }
        var result: [String] = []
        for try await token in group { result.append(token) }
        return result
    }

    #expect(await counter.count == 1)
    #expect(Set(tokens) == ["token-1"])
}`,
        },
        "Los 100 ms dan tiempo a que las veinte llamadas coincidan. Añade otro test: si la renovación falla, la siguiente llamada debe poder intentarlo de nuevo. Es lo que garantiza el `defer`.",
      ],
    },
    {
      id: "segundo-plano",
      title: "Segundo plano y notificaciones",
      summary: "iOS suspende tu app al poco de salir. Puedes pedir tiempo o tareas programadas, pero el sistema decide cuándo se ejecutan.",
      origin: [
        "En un ordenador, un programa minimizado sigue trabajando. En un iPhone, no: a los pocos segundos de salir, iOS **suspende** la app para cuidar la batería. Sigue en memoria, pero congelada, y puede cerrarse sin avisar.",
        "Para trabajar fuera de pantalla hay que pedir permiso. Una **tarea en segundo plano** es una solicitud: iOS decide cuándo concederla, y puede no hacerlo. Una **notificación push** va al revés: tu servidor se la entrega a Apple, y Apple la lleva al teléfono. El **token de dispositivo** es la dirección de ese teléfono.",
      ],
      goal: "Elegir la API adecuada para un trabajo y provocar su ejecución desde el depurador.",
      bridge: "No es un `@Scheduled` de Spring: es una petición, no un horario.",
      steps: [
        "Declara la tarea en Info.plist y en las capacidades.",
        "Programa la siguiente ejecución.",
        "Haz poco trabajo y guarda pronto.",
        "Usa una `URLSession` de segundo plano para archivos grandes.",
        "Pide permiso de notificaciones cuando se entienda para qué sirve.",
      ],
      example: "Pide al sistema una actualización futura. La fecha es un mínimo, no una cita: iOS decide cuándo. Los comentarios enseñan el código que se ejecuta cuando concede ese tiempo.",
      code: String.raw`import BackgroundTasks

func scheduleRefresh() throws {
    let request = BGAppRefreshTaskRequest(identifier: "com.ejemplo.gastos.refresh")
    request.earliestBeginDate = Date(timeIntervalSinceNow: 60 * 60)
    try BGTaskScheduler.shared.submit(request)   // no antes de 1 h, sin hora exacta
}

// En la escena:
// .backgroundTask(.appRefresh("com.ejemplo.gastos.refresh")) {
//     try? scheduleRefresh()
//     await syncEngine.syncPending()
// }`,
      mistake: "Depender de una notificación silenciosa para que los datos estén bien. Puede retrasarse o no llegar: sincroniza también al abrir.",
      exercise: "Programa una actualización y simúlala desde el depurador siguiendo la documentación de Apple.",
      quiz: {
        question: "earliestBeginDate a una hora significa:",
        options: ["Se ejecuta en una hora", "No se ejecutará antes de una hora", "Se ejecuta cada hora"],
        answer: 1,
        why: "Depende del uso, la batería y otras condiciones.",
      },
      deep: [
        {
          title: "Qué le pasa a tu app al salir",
          blocks: [
            {
              terms: [
                ["Activa", "En pantalla y recibiendo toques."],
                ["Segundo plano", "Unos segundos para terminar."],
                ["Suspendida", "En memoria, pero sin ejecutar nada."],
                ["Terminada", "El sistema la ha cerrado para liberar memoria. No te avisa."],
              ],
            },
            "Consecuencia práctica: guarda lo importante al pasar a segundo plano, no al cerrar. Puede que no haya otro momento.",
          ],
        },
        {
          title: "Elegir la herramienta",
          blocks: [
            {
              terms: [
                ["beginBackgroundTask", "Terminar algo corto ya empezado, como guardar."],
                ["BGAppRefreshTask", "Una actualización breve, cuando el sistema quiera."],
                ["BGProcessingTask", "Trabajo largo, normalmente de noche y cargando."],
                [
                  "URLSession background",
                  "Subidas y descargas que siguen aunque la app se cierre.",
                ],
                ["Notificación silenciosa", "El servidor sugiere que hay algo nuevo."],
                ["Modos especiales", "Audio, ubicación, llamadas. Solo si la app va de eso."],
              ],
            },
          ],
        },
        {
          title: "Por qué no se ejecuta",
          blocks: [
            "El sistema aprende cuándo se usa cada app y reparte el tiempo según batería, red y costumbre. Una app que se abre a diario recibe más oportunidades que otra olvidada. Si alguien la cierra deslizando hacia arriba o desactiva la actualización en segundo plano, puede no ejecutarse nunca.",
            "Por eso la norma es: el segundo plano **adelanta** trabajo, pero la app debe funcionar igual sin él.",
          ],
        },
        {
          title: "Tener el tiempo contado",
          blocks: [
            "Dispones de unos segundos. Trabaja en pasos pequeños que queden guardados, y atiende la cancelación. Con `.backgroundTask` de SwiftUI, si se agota el tiempo se cancela la tarea, así que `Task.checkCancellation()` te permite parar a tiempo.",
          ],
        },
        {
          title: "Notificaciones",
          blocks: [
            {
              list: [
                "**Permiso:** solo se puede pedir una vez con el aviso del sistema. Explica antes el beneficio y pídelo tras una acción relacionada.",
                "**Token:** puede cambiar. Envíalo al servidor en cada arranque.",
                "**Contenido:** pasa por servidores de Apple y aparece en la pantalla bloqueada. No incluyas datos sensibles.",
                "**Al tocarla:** abre la pantalla correcta, usando la misma ruta que tus enlaces profundos.",
              ],
            },
            "Las locales, como un recordatorio diario, no necesitan servidor: se programan con `UNUserNotificationCenter`.",
          ],
        },
      ],
      solution: [
        "Con la app en un iPhone real, programa la tarea y pasa a segundo plano. Pausa la ejecución en Xcode y escribe en la consola:",
        {
          code: "e -l objc -- (void)[[BGTaskScheduler sharedScheduler] _simulateLaunchForTaskWithIdentifier:@\"com.ejemplo.gastos.refresh\"]",
        },
        "Reanuda y debería ejecutarse. Para probar que acaba bien cuando se agota el tiempo existe la variante `_simulateExpirationForTaskWithIdentifier`. Son funciones privadas: úsalas solo en la consola, nunca en tu código, porque Apple rechazaría la app.",
        {
          list: [
            "¿No se envía la tarea? Revisa que el identificador esté en `BGTaskSchedulerPermittedIdentifiers`.",
            "¿Se envía pero no llega? Es normal sin simularla: puede tardar horas.",
          ],
        },
      ],
    },
    {
      id: "ui-tests",
      title: "Tests de interfaz",
      summary: "`XCUITest` maneja la app desde fuera, como una persona. Son lentos, así que resérvalos para los recorridos que no pueden fallar.",
      origin: [
        "Los tests normales prueban piezas sueltas. Pueden pasar todos y que, aun así, el botón de guardar no haga nada, porque nadie lo conectó.",
        "Un **test de interfaz** abre la app de verdad y la usa como una persona: toca, escribe y mira qué aparece. Es como Playwright o Cypress. Funciona desde otro proceso, así que no ve tus variables: encuentra los elementos por su información de accesibilidad. Es lento y más frágil, por eso se reserva para unos pocos recorridos importantes.",
      ],
      goal: "Automatizar un recorrido con datos falsos y sin esperas fijas.",
      bridge: "Es Playwright o Cypress para iOS.",
      steps: [
        "Elige 3-5 recorridos críticos.",
        "Arranca con datos falsos mediante argumentos.",
        "Localiza por identificador de accesibilidad.",
        "Espera condiciones, no segundos.",
        "Trata un test inestable como un fallo que corregir.",
      ],
      example: "Un recorrido real: abrir el formulario, escribir un título, guardar y ver el gasto. Los elementos se buscan por un identificador fijo y cada espera termina en cuanto aparecen.",
      code: String.raw`import XCTest

final class AddExpenseUITests: XCTestCase {
    @MainActor
    func testAddExpense() {
        let app = XCUIApplication()
        app.launchArguments = ["-useStubs"]   // tu app debe leerlo
        app.launch()

        app.buttons["add-expense"].tap()
        let title = app.textFields["expense-title"]
        XCTAssertTrue(title.waitForExistence(timeout: 3))
        title.tap()
        title.typeText("Café")
        app.buttons["save-expense"].tap()

        XCTAssertTrue(app.staticTexts["Café"].waitForExistence(timeout: 3))
    }
}`,
      mistake: "Poner `sleep(5)`. Alarga la batería de pruebas y sigue fallando cuando la máquina va lenta.",
      exercise: "Automatiza login, creación y borrado sin servidor real.",
      quiz: {
        question: "¿Cuántos tests de interfaz conviene tener?",
        options: ["Pocos, para recorridos críticos", "Uno por función", "Ninguno"],
        answer: 0,
        why: "La lógica se prueba mejor con tests unitarios, que son rápidos.",
      },
      deep: [
        {
          title: "Otro proceso, otra mentalidad",
          blocks: [
            "El test y la app se ejecutan por separado. El test no puede leer tu modelo ni llamar a tus funciones: solo ve lo que ve una persona con VoiceOver. Todo lo que quieras cambiar en la app debe entrar por los argumentos de arranque.",
          ],
        },
        {
          title: "Preparar la app para ser probada",
          blocks: [
            {
              code: String.raw`@main
struct GastosApp: App {
    private let dependencies: AppDependencies

    init() {
        #if DEBUG
        if CommandLine.arguments.contains("-useStubs") {
            dependencies = .preview
            return
        }
        #endif
        dependencies = .live
    }

    var body: some Scene {
        WindowGroup { RootView(dependencies: dependencies) }
    }
}`,
            },
            "El `#if DEBUG` evita que el modo de pruebas llegue a la App Store. Aquí se nota el valor de haber concentrado las dependencias en un sitio.",
          ],
        },
        {
          title: "Encontrar elementos",
          blocks: [
            {
              terms: [
                ["accessibilityIdentifier", "Estable y no se lee en voz alta. La mejor opción."],
                ["Texto visible", "Se rompe al traducir o cambiar una frase."],
                ["Posición", "`buttons.element(boundBy: 2)`: muy frágil."],
              ],
            },
            "Si no encuentras un elemento, imprime `app.debugDescription`. Verás el árbol completo tal como lo ve el test.",
          ],
        },
        {
          title: "Page objects",
          blocks: [
            "Agrupa los pasos de cada pantalla. Si cambia el formulario, corriges un sitio y no veinte tests:",
            {
              code: String.raw`@MainActor
struct AddExpenseScreen {
    let app: XCUIApplication

    func fill(title: String, amount: String) {
        let field = app.textFields["expense-title"]
        XCTAssertTrue(field.waitForExistence(timeout: 3))
        field.tap(); field.typeText(title)
        app.textFields["expense-amount"].tap()
        app.textFields["expense-amount"].typeText(amount)
    }
    func save() { app.buttons["save-expense"].tap() }
}`,
            },
          ],
        },
        {
          title: "Los inestables",
          blocks: [
            "Un test que falla una de cada veinte veces es peor que no tenerlo: enseña al equipo a ignorar el rojo. Causas habituales: esperas fijas, animaciones, datos que deja otro test, red real y alertas del sistema.",
            "Apártalo de la rama principal, abre una tarea con responsable y arréglalo o bórralo. Reintentar hasta que pase solo esconde el problema, que a veces es un fallo real de la app.",
          ],
        },
        {
          title: "Qué recorridos elegir",
          blocks: [
            "Los que harían perder dinero o confianza si se rompieran: entrar, crear, pagar, salir. Las validaciones y los mensajes se prueban mejor en el modelo, cien veces más rápido.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`final class MainJourneyTests: XCTestCase {
    @MainActor
    func testLoginCreateAndDelete() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["-useStubs", "-signedOut"]   // tu app debe leerlos
        app.launch()

        let email = app.textFields["login-email"]
        XCTAssertTrue(email.waitForExistence(timeout: 3))
        email.tap(); email.typeText("prueba@ejemplo.com")
        app.secureTextFields["login-password"].tap()
        app.secureTextFields["login-password"].typeText("clave-de-prueba")
        app.buttons["login-submit"].tap()

        let add = app.buttons["add-expense"]
        XCTAssertTrue(add.waitForExistence(timeout: 3))
        add.tap()
        let screen = AddExpenseScreen(app: app)
        screen.fill(title: "Café", amount: "2")
        screen.save()

        let row = app.staticTexts["Café"]
        XCTAssertTrue(row.waitForExistence(timeout: 3))
        row.swipeLeft()
        app.buttons["Borrar"].tap()
        XCTAssertTrue(row.waitForNonExistence(timeout: 3))
    }
}`,
        },
        "El texto del botón de borrar depende del idioma y de cómo lo hayas definido: con `onDelete`, lo pone el sistema. Fija el idioma del test en el scheme. Si el teclado no aparece en el simulador, desactiva Connect Hardware Keyboard.",
      ],
    },
    {
      id: "snapshots",
      title: "Tests de capturas",
      summary: "Comparan una vista con una imagen de referencia y avisan si cambia. Suelen hacerse con la librería `swift-snapshot-testing`.",
      origin: [
        "Cambias un margen en un componente compartido y se descoloca otra pantalla que no has abierto. Ningún test de lógica lo nota, porque la lógica está bien.",
        "Un **test de capturas** guarda una imagen de la vista cuando está bien, la **referencia**, y en cada ejecución la compara con una nueva. Si difieren, falla y te enseña dónde. No dice si el diseño es bueno, solo si ha cambiado. Cuando el cambio es a propósito, se graba una referencia nueva.",
      ],
      goal: "Detectar un cambio visual involuntario con pocas imágenes, bien elegidas y repetibles.",
      bridge: "Son como los de Chromatic o Percy, no como los snapshots de texto de Jest.",
      steps: [
        "Añade la librería solo al target de tests.",
        "Graba la referencia y revísala a ojo.",
        "Cubre modo oscuro y texto grande.",
        "Fija simulador y versión de iOS.",
        "Revisa cada imagen nueva en el pull request.",
      ],
      example: "Dibuja la fila con texto muy grande y la compara con una imagen aprobada antes. Fija la anchura y el tamaño de letra para que el resultado sea siempre el mismo.",
      code: String.raw`import SnapshotTesting
import SwiftUI
import XCTest

final class ExpenseRowSnapshots: XCTestCase {
    @MainActor
    func testLargeText() {
        let view = ExpenseRow(expense: .sample)
            .environment(\.dynamicTypeSize, .accessibility2)
            .frame(width: 375)

        assertSnapshot(of: UIHostingController(rootView: view), as: .image)
    }
}`,
      mistake: "Regenerar todas las imágenes cuando fallan sin mirarlas. El test deja de proteger nada.",
      exercise: "Rompe el margen de una fila y comprueba que el test lo detecta.",
      quiz: {
        question: "El test pasa en tu Mac y falla en CI. ¿Causa probable?",
        options: ["Distinto simulador o versión de iOS", "El idioma Swift", "Falta memoria"],
        answer: 0,
        why: "El dibujado cambia ligeramente entre versiones.",
      },
      deep: [
        {
          title: "Qué detectan y qué no",
          blocks: [
            {
              terms: [
                ["Sí", "Márgenes, textos cortados, colores, modo oscuro, tamaños de texto."],
                ["No", "Que el botón haga algo, que los datos sean correctos, que sea accesible."],
              ],
            },
            "Son una red contra cambios visuales **involuntarios**. No dicen si el diseño es bueno, solo si es distinto.",
          ],
        },
        {
          title: "El ciclo de trabajo",
          blocks: [
            {
              list: [
                "La primera vez, el test graba la imagen y falla a propósito.",
                "Revisas la imagen y la subes a Git.",
                "En adelante, compara y falla si hay diferencias.",
                "Si el cambio era intencionado, vuelves a grabar y se revisa en el pull request.",
              ],
            },
            "El último paso es donde aportan más: quien revisa ve el antes y el después sin ejecutar la app.",
          ],
        },
        {
          title: "Elegir bien los casos",
          blocks: [
            "Combinar 5 estados, 2 temas, 3 tamaños de texto y 4 dispositivos da 120 imágenes por pantalla. Nadie las revisará. Elige las que descubren problemas:",
            {
              code: String.raw`final class ExpenseRowSnapshots: XCTestCase {
    @MainActor
    func testVariants() {
        check(name: "normal") { $0 }
        check(name: "oscuro") { $0.environment(\.colorScheme, .dark) }
        check(name: "texto-grande") {
            $0.environment(\.dynamicTypeSize, .accessibility3)
        }
    }

    @MainActor
    private func check<V: View>(
        name: String,
        @ViewBuilder _ transform: (ExpenseRow) -> V
    ) {
        let view = transform(ExpenseRow(expense: .fixture))
            .frame(width: 375)
            .background(Color(.systemBackground))
        assertSnapshot(of: UIHostingController(rootView: view),
                       as: .image(size: CGSize(width: 375, height: 200)),
                       named: name)
    }
}`,
            },
          ],
        },
        {
          title: "Hacerlos repetibles",
          blocks: [
            {
              list: [
                "Datos fijos: `.fixture` con fecha, id e importe constantes. Nunca `.now`.",
                "Mismo simulador, versión de iOS e idioma en local y en CI.",
                "Sin animaciones ni imágenes de red.",
                "Una tolerancia pequeña (`precision`) para diferencias invisibles.",
              ],
            },
            "Una tolerancia grande hace que todo pase, incluido un botón que ha desaparecido.",
          ],
        },
        {
          title: "¿Merecen la pena?",
          blocks: [
            "Sobre todo en un sistema de diseño: pocos componentes, usados en todas partes. En pantallas que cambian cada semana, el mantenimiento puede superar al beneficio. Las imágenes también engordan el repositorio; algunos equipos usan Git LFS.",
          ],
        },
      ],
      solution: [
        "Fija el dato de ejemplo y sigue los pasos:",
        {
          code: String.raw`extension Expense {
    static let fixture = Expense(
        id: UUID(uuidString: "00000000-0000-0000-0000-000000000001")!,  // solo tests
        title: "Cena de equipo con un título largo",
        amount: 184,
        category: .food,
        date: Date(timeIntervalSince1970: 1_767_225_600)
    )
}`,
        },
        {
          list: [
            "Ejecuta una vez para grabar y otra para ver el verde.",
            "Cambia `Spacer(minLength: 12)` por `Spacer(minLength: 40)`.",
            "Ejecuta: debe fallar y dejar una imagen con la diferencia.",
            "Deshaz el cambio y comprueba que vuelve al verde.",
          ],
        },
        "Si no falla al cambiar el margen, probablemente el texto corto no llega a tocarlo: por eso el ejemplo usa un título largo.",
      ],
    },
    {
      id: "legado",
      title: "Migrar código antiguo",
      summary: "Mejorar una app en marcha sin detener las entregas. Se avanza en pasos pequeños, reversibles y con el comportamiento protegido por tests.",
      origin: [
        "Código **legado** es el que sigue dando servicio pero nadie se atreve a tocar, muchas veces porque no tiene tests. La tentación es reescribirlo entero. Suele salir mal: se tarda más de lo previsto y se pierden detalles que nadie había apuntado.",
        "La alternativa es sustituirlo por partes, con la app funcionando todo el tiempo. Primero se escriben tests que describen lo que hace hoy, aunque sea raro: **tests de caracterización**. Después se busca una **costura**, un punto donde separar lo viejo de lo nuevo, normalmente con un protocolo. Y se cambia un lado cada vez.",
      ],
      goal: "Cambiar código sin tests en pasos que se puedan publicar y revertir por separado.",
      bridge: "Es el patrón estrangulador que se usa para dividir un monolito de Spring.",
      steps: [
        "Escribe tests de lo que hace hoy, aunque sea raro.",
        "Abre una costura: un protocolo o una fachada.",
        "Migra una pantalla o módulo.",
        "Actívalo de forma gradual.",
        "Borra lo antiguo: sin eso no has terminado.",
      ],
      example: "Tres pasos para sustituir una clase antigua sin parar la app. El protocolo marca la frontera, el adaptador mantiene lo que ya funciona y la versión nueva entra después por el mismo hueco.",
      code: String.raw`// Paso 1: una costura delante del código antiguo
protocol ExpenseLoading {
    func load() async throws -> [Expense]
}

// Paso 2: adaptador que conserva el comportamiento
struct LegacyExpenseLoader: ExpenseLoading {
    let manager: ExpenseManager     // clase antigua con closures
    func load() async throws -> [Expense] {
        try await withCheckedThrowingContinuation { continuation in
            manager.fetch { continuation.resume(with: $0) }
        }
    }
}
// Paso 3: nueva implementación, activación gradual y borrado`,
      mistake: "Proponer reescribirlo todo. Durante meses no entregas valor y pierdes reglas que nadie había documentado.",
      exercise: "Activa la comprobación estricta de concurrencia en un solo módulo y corrige sus avisos.",
      quiz: {
        question: "¿Qué va antes de refactorizar?",
        options: ["Cambiar nombres", "Actualizar iOS", "Tests que fijen el comportamiento actual"],
        answer: 2,
        why: "Sin ellos no sabes si has roto algo.",
      },
      deep: [
        {
          title: "Código antiguo es código que funciona",
          blocks: [
            "Está en producción y paga nóminas. Las rarezas que ves pueden ser descuidos o respuestas a problemas reales que nadie apuntó. Antes de criticarlo, mira el historial de Git y pregunta. Es también la mejor forma de ganarte al equipo.",
          ],
        },
        {
          title: "Tests de caracterización",
          blocks: [
            "No comprueban lo que el código debería hacer, sino lo que hace hoy. Si descubres que redondea mal, el test lo deja escrito tal cual. Corregirlo es otra decisión, en otro cambio.",
            {
              code: String.raw`@Test func comportamientoActualDelDescuento() {
    // Hoy un descuento mayor que el precio da negativo.
    // Parece un error: pendiente de confirmar con producto.
    #expect(LegacyPricing.total(price: 10, discount: 15) == -5)
}`,
            },
          ],
        },
        {
          title: "Encontrar una costura",
          blocks: [
            "Una costura es un punto donde puedes cambiar el comportamiento sin tocar lo de alrededor. Si no existe, se crea con el cambio más pequeño posible:",
            {
              code: String.raw`// Antes: imposible de probar
final class ReportController {
    func load() { ExpenseManager.shared.fetch { /* ... */ } }
}

// Después: mismo comportamiento, ahora sustituible
final class ReportController {
    private let loader: any ExpenseLoading
    init(loader: any ExpenseLoading = LegacyExpenseLoader(manager: .shared)) {
        self.loader = loader
    }
}`,
            },
            "El valor por defecto permite no tocar los cincuenta sitios que ya crean el controlador.",
          ],
        },
        {
          title: "Una migración en cinco entregas",
          blocks: [
            {
              list: [
                "Tests de lo actual y costura.",
                "Implementación nueva, sin usar.",
                "Activación con flag para el equipo.",
                "Despliegue gradual, comparando métricas.",
                "Borrado de lo antiguo y del flag.",
              ],
            },
            "Cada entrega se puede publicar y revertir. Si el proyecto se detiene en la tercera, la app sigue sana.",
          ],
        },
        {
          title: "Separar refactor y cambio",
          blocks: [
            "No mezcles en un pull request mover código y cambiar lo que hace. Quien revisa no podrá distinguirlos. Primero, «no cambia nada». Después, el cambio, pequeño y visible.",
          ],
        },
        {
          title: "Cómo pedir tiempo para esto",
          blocks: [
            "«El código es feo» no convence. «Cada cambio en esta pantalla tarda cuatro días, y dos de los tres últimos fallos salieron de aquí» sí. Une la mejora a trabajo que ya está previsto y deja cada zona un poco mejor que antes.",
          ],
        },
      ],
      solution: [
        "En un paquete, cada módulo puede ir a su ritmo:",
        {
          code: String.raw`// Package.swift
.target(
    name: "ExpensesCore",
    swiftSettings: [.swiftLanguageMode(.v6)]     // errores: ya migrado
),
.target(
    name: "Networking",
    swiftSettings: [
        .swiftLanguageMode(.v5),
        .enableExperimentalFeature("StrictConcurrency")   // solo avisos
    ]
)`,
        },
        {
          list: [
            "Empieza por el módulo sin dependencias, que suele ser el dominio.",
            "Activa los avisos y agrúpalos por causa: suelen repetirse.",
            "Variables globales con `var`: pásalas a `let`, aíslalas o elimínalas.",
            "Clases compartidas: conviértelas en struct, en actor o aíslalas.",
            "Cuando no queden avisos, sube a modo 6.",
          ],
        },
        "En el target de la app, el ajuste equivalente es Strict Concurrency Checking. Evita tapar avisos con `@unchecked Sendable`: si de verdad hace falta, explica en un comentario qué garantiza la seguridad.",
      ],
    },
    {
      id: "objc",
      title: "Leer Objective-C",
      summary: "No necesitas escribirlo con soltura, pero sí seguir una clase, encontrar un fallo y llamarla desde Swift.",
      origin: [
        "**Objective-C** es de los años ochenta. Lo usaba NeXT, la empresa de Steve Jobs que Apple compró, y con él se hicieron las apps de iPhone hasta que llegó Swift en 2014. El prefijo `NS` de tantos tipos viene de ahí: NeXTSTEP.",
        "Es C con objetos añadidos, y su sintaxis extraña tiene una razón: los corchetes envían un **mensaje** a un objeto. `[list addItem:x]` equivale a `list.addItem(x)`. Cada clase se reparte en dos archivos, el `.h` (lo que enseña) y el `.m` (cómo lo hace). No necesitas escribirlo con soltura, solo leerlo y saber cómo se comunica con Swift.",
      ],
      goal: "Leer una clase de Objective-C, señalar sus riesgos y proponer su equivalente en Swift.",
      bridge: "Los corchetes son llamadas a métodos: `[obj metodo:valor]` es `obj.metodo(valor)`.",
      steps: [
        "Distingue el `.h` (lo público) del `.m` (la implementación).",
        "Lee los mensajes de dentro hacia fuera.",
        "Reconoce `strong`, `weak` y `copy`.",
        "Busca `nullable` y `nonnull`.",
        "Usa el bridging header para verlo desde Swift.",
      ],
      example: "La cabecera de una clase y cómo se usa. Lee los atributos de cada propiedad: `weak` no retiene, `copy` guarda su propia copia y `nullable` se convierte en opcional al llegar a Swift.",
      code: String.raw`// ExpenseManager.h
NS_ASSUME_NONNULL_BEGIN
@interface ExpenseManager : NSObject
@property (nonatomic, weak, nullable) id<ExpenseManagerDelegate> delegate;
@property (nonatomic, copy) NSString *currency;
- (nullable Expense *)expenseWithIdentifier:(NSString *)identifier;
@end
NS_ASSUME_NONNULL_END

// Uso en Objective-C:
//   Expense *item = [manager expenseWithIdentifier:@"42"];
// El mismo método desde Swift:
//   let item = manager.expense(withIdentifier: "42")`,
      mistake: "Fiarte de una API sin anotaciones de nulos. Swift la importa como `!` y puede cerrarse la app.",
      exercise: "Lee una clase pequeña de una librería abierta y explica qué hace.",
      quiz: {
        question: "Enviar un mensaje a nil en Objective-C:",
        options: ["No hace nada y devuelve cero o nil", "Cierra la app", "No compila"],
        answer: 0,
        why: "Por eso algunos fallos pasan en silencio.",
      },
      deep: [
        {
          title: "Descifrar una línea",
          blocks: [
            {
              code: "NSString *text = [formatter stringFromNumber:amount locale:locale];",
            },
            {
              terms: [
                ["NSString *text", "Variable `text`, un puntero a un objeto `NSString`."],
                ["[formatter …]", "Se envía un mensaje al objeto `formatter`."],
                ["stringFromNumber:locale:", "El nombre completo del método, con sus dos partes."],
                ["amount, locale", "Los argumentos, intercalados en el nombre."],
              ],
            },
            "En Swift sería `formatter.string(from: amount, locale: locale)`. Las etiquetas de Swift vienen precisamente de aquí.",
          ],
        },
        {
          title: "Símbolos frecuentes",
          blocks: [
            {
              terms: [
                ["@\"texto\"", "Un `NSString`. Sin la arroba, es texto de C."],
                ["@[a, b]", "Un array."],
                ["@{@\"k\": v}", "Un diccionario: primero la clave."],
                ["@42", "Un número convertido en objeto."],
                ["- (void)", "Método de instancia."],
                ["+ (instancetype)", "Método de clase, como `static`."],
                ["^{ … }", "Un bloque: la closure de Objective-C."],
                ["#import", "Incluir un archivo, una sola vez."],
              ],
            },
          ],
        },
        {
          title: "Memoria y bloques",
          blocks: [
            "También usa ARC, así que existen los mismos ciclos. El baile que verás equivale a `[weak self]` con `guard let self`:",
            {
              code: String.raw`__weak typeof(self) weakSelf = self;
self.onFinish = ^{
    __strong typeof(weakSelf) strongSelf = weakSelf;
    if (!strongSelf) { return; }
    [strongSelf reload];
};`,
            },
            "Usar una variable `_nombre` dentro de un bloque también captura `self`, aunque no se vea. Es una fuga clásica.",
          ],
        },
        {
          title: "Trampas de comportamiento",
          blocks: [
            {
              list: [
                "Un mensaje a `nil` no falla: devuelve cero o `nil`. Un error puede manifestarse muy lejos de su origen.",
                "`==` compara punteros. Para contenido: `isEqualToString:`.",
                "Las colecciones no admiten `nil`: insertarlo cierra la app.",
                "`BOOL` usa `YES` y `NO`.",
                "`copy` en propiedades de texto evita que alguien pase un texto modificable y lo cambie después.",
              ],
            },
          ],
        },
        {
          title: "Convivir con Swift",
          blocks: [
            {
              terms: [
                ["App-Bridging-Header.h", "Lo que importes aquí se ve desde Swift."],
                ["App-Swift.h", "Generado: lo que Swift expone a Objective-C."],
                ["@objc", "Marca algo de Swift como visible."],
                ["NS_SWIFT_NAME", "Le da a una API antigua un nombre cómodo en Swift."],
              ],
            },
            "Los structs y los enums con datos de Swift no se ven desde Objective-C. Si una pantalla antigua los necesita, crea una clase pequeña que haga de puente.",
          ],
        },
      ],
      solution: [
        "Un ejemplo resuelto. ¿Qué hace esta clase?",
        {
          code: String.raw`@interface TokenCache ()
@property (nonatomic, strong) NSMutableDictionary<NSString *, NSString *> *items;
@end

@implementation TokenCache
+ (instancetype)shared {
    static TokenCache *instance;
    static dispatch_once_t onceToken;
    dispatch_once(&onceToken, ^{ instance = [[self alloc] init]; });
    return instance;
}
- (instancetype)init {
    if (self = [super init]) { _items = [NSMutableDictionary dictionary]; }
    return self;
}
- (void)setToken:(nullable NSString *)token forUser:(NSString *)user {
    self.items[user] = token;
}
@end`,
        },
        {
          list: [
            "Es un singleton: `dispatch_once` garantiza una sola creación. En Swift, `static let shared`.",
            "Guarda textos por usuario en memoria, no en disco.",
            "Asignar `nil` con corchetes borra la entrada, igual que en Swift.",
            "**Riesgo:** el diccionario no está protegido y `shared` invita a usarlo desde varios hilos.",
            "**Migración:** un `actor` con el mismo contrato.",
          ],
        },
        "Detectar el riesgo del cuarto punto vale más que traducir la sintaxis. Es lo que se espera de ti al leer código antiguo.",
      ],
    },
  ],
  project: [
    "Mide el arranque y mejóralo con datos de antes y después",
    "Permite crear y editar gastos sin conexión",
    "Resuelve un conflicto sin perder datos",
    "Automatiza el recorrido principal con un test de interfaz",
    "Migra una pantalla antigua sin cambiar su comportamiento",
    "Renueva el token una sola vez aunque fallen varias peticiones",
  ],
  interview: [
    {
      question: "La lista va a tirones. ¿Qué haces primero?",
      answer: "Lo reproduzco en un dispositivo real y en Release, y mido con Instruments. Busco trabajo en el hilo principal o vistas que se actualizan de más. Cambio una cosa y vuelvo a medir.",
    },
    {
      question: "¿Cómo diseñas una app que funcione sin conexión?",
      answer: "La interfaz lee siempre de la base local. Los cambios se guardan junto a una operación pendiente que se envía al volver la red, con identificador para no duplicar y una regla clara de conflictos.",
    },
    {
      question: "¿Qué es la idempotencia y por qué importa en móvil?",
      answer: "Repetir una operación da el mismo resultado que hacerla una vez. En móvil se puede perder la respuesta aunque el servidor haya procesado la petición, así que reintentar debe ser seguro.",
    },
    {
      question: "¿Cómo migrarías una app de UIKit a SwiftUI?",
      answer: "Por partes: primero tests sobre lo que hay, después pantallas nuevas o aisladas con UIHostingController, separando la lógica. Sin reescribir todo ni parar las entregas.",
    },
    {
      question: "Cinco peticiones reciben 401 a la vez. ¿Qué haces?",
      answer: "Centralizo la renovación en un actor que guarda la tarea en curso. Todas esperan a la misma y reintentan una vez. Si falla, cierro la sesión.",
    },
  ],
};
