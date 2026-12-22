import type { GuideSection } from "@/types/guide";

export const module3: GuideSection = {
  id: "module-3",
  phase: 1,
  label: "Módulo 3",
  short: "Red",
  title: "Conecta tu API",
  intro: "Tu app habla con un backend; los ejemplos usan Spring Boot. Aprendes a navegar, pedir datos sin bloquear la pantalla y tratar cada fallo.",
  requires: "La app del módulo 2 y un backend propio, o una API pública de prueba.",
  ready: "Tu pantalla responde bien con datos, vacía, con un error 500 y sin conexión.",
  lessons: [
    {
      id: "navegacion",
      title: "NavigationStack",
      summary: "La navegación es una pila de valores. Añades un valor para avanzar y lo quitas para volver.",
      origin: [
        "En un teléfono solo cabe una pantalla a la vez, así que se colocan una encima de otra: abres un detalle y queda sobre la lista; vuelves y se retira. Es una **pila**, como la de platos: solo pones y quitas por arriba.",
        "Al principio, en SwiftUI cada enlace llevaba dentro su destino, y era difícil abrir una pantalla desde el código, por ejemplo al tocar una notificación. Desde iOS 16, **`NavigationStack`** guarda la pila como una lista de datos, la **ruta**. Navegar es añadir o quitar elementos de esa lista.",
      ],
      goal: "Abrir un detalle, volver al inicio y navegar desde código cambiando solo un dato.",
      bridge: "Es como React Navigation o Expo Router, pero la ruta es un dato con tipo, no un texto.",
      steps: [
        "Envuelve la pantalla raíz en `NavigationStack`.",
        "Usa `NavigationLink(value:)` en cada fila.",
        "Declara el destino con `navigationDestination`.",
        "Guarda `path` si necesitas navegar desde código.",
        "Vacía `path` para volver al inicio.",
      ],
      example: "Una lista que abre un detalle. Cada enlace lleva un gasto como valor y `navigationDestination` dice qué pantalla corresponde a ese tipo. `path` es la pila: vaciarla devuelve al inicio.",
      code: String.raw`struct RootView: View {
    let items: [Expense]
    @State private var path: [Expense] = []

    var body: some View {
        NavigationStack(path: $path) {
            List(items) { expense in
                NavigationLink(expense.title, value: expense)
            }
            .navigationTitle("Gastos")
            .navigationDestination(for: Expense.self) { expense in
                Text(expense.title)
            }
        }
    }
}`,
      mistake: "Poner `navigationDestination` dentro de cada fila de la lista. Colócalo fuera, a nivel de pantalla.",
      exercise: "Tras crear un gasto, abre su detalle desde código.",
      quiz: {
        question: "¿Cómo vuelves a la raíz?",
        options: ["Creando otra RootView", "Vaciando path", "Con window.history"],
        answer: 1,
        why: "La pila refleja el array: sin elementos, queda la raíz.",
      },
      deep: [
        {
          title: "La pila es un array",
          blocks: [
            "Olvida la idea de «ir a una pantalla». Tienes un array, y la pantalla visible es su último elemento. Cambiar el array es navegar.",
            {
              terms: [
                ["path = []", "Estás en la raíz."],
                ["path.append(cafe)", "Entras en el detalle del café."],
                ["path.removeLast()", "Vuelves atrás."],
                ["path = []", "Vuelves al inicio desde cualquier profundidad."],
              ],
            },
            "Cuando la persona desliza para volver, SwiftUI quita el elemento por ti. El array siempre dice la verdad.",
          ],
        },
        {
          title: "Enlace y destino van por separado",
          blocks: [
            "`NavigationLink(value:)` dice **qué** valor se añade. `navigationDestination(for:)` dice **cómo** se muestra un valor de ese tipo. La fila no necesita conocer la pantalla de detalle, y puedes abrir el mismo detalle desde una notificación.",
            "El valor debe ser `Hashable`. Si navegas y no ocurre nada, revisa que exista un destino para ese tipo exacto dentro del mismo `NavigationStack`.",
          ],
        },
        {
          title: "Varios destinos con un enum",
          blocks: [
            "En una app real hay más de un tipo de pantalla. Un enum los reúne y el `switch` obliga a tratarlos todos:",
            {
              code: String.raw`enum Route: Hashable {
    case detail(Expense.ID)
    case category(ExpenseCategory)
    case settings
}

@State private var path: [Route] = []

.navigationDestination(for: Route.self) { route in
    switch route {
    case .detail(let id): ExpenseDetail(id: id)
    case .category(let category): CategoryView(category: category)
    case .settings: SettingsView()
    }
}`,
            },
          ],
        },
        {
          title: "¿Paso el gasto entero o su id?",
          blocks: [
            "Con el objeto entero, el detalle muestra una foto del momento de navegar. Si se edita después, puede quedarse antiguo. Con el `id`, el detalle busca siempre la versión actual en el modelo. Para datos que cambian, usa el id.",
          ],
        },
        {
          title: "Pila, hoja o pestaña",
          blocks: [
            {
              terms: [
                ["NavigationStack", "Profundizar en algo: lista, detalle, más detalle."],
                ["sheet", "Una tarea aparte que se completa o se cancela."],
                ["TabView", "Áreas principales al mismo nivel. Cada una con su propia pila."],
                ["fullScreenCover", "Algo que exige toda la atención, como una cámara."],
              ],
            },
          ],
        },
        {
          title: "Enlaces profundos",
          blocks: [
            "Como la ruta es un dato, abrir la app en un gasto concreto consiste en convertir una URL en un array:",
            {
              code: String.raw`.onOpenURL { url in
    // gastos://expense/7B0A3C6E-...
    guard url.host() == "expense",
          let id = UUID(uuidString: url.lastPathComponent) else { return }
    path = [.detail(id)]
}`,
            },
            "Trata la URL como un dato no fiable: cualquiera puede abrirla con lo que quiera.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct ExpensesScreen: View {
    let model: ExpensesModel
    @State private var path: [Expense.ID] = []
    @State private var showAdd = false

    var body: some View {
        NavigationStack(path: $path) {
            List(model.items) { NavigationLink($0.title, value: $0.id) }
                .toolbar { Button("Añadir") { showAdd = true } }
                .navigationDestination(for: Expense.ID.self) { id in
                    if let expense = model.items.first(where: { $0.id == id }) {
                        Text(expense.title)
                    } else {
                        ContentUnavailableView("Este gasto ya no existe", systemImage: "trash")
                    }
                }
        }
        .sheet(isPresented: $showAdd) {
            AddExpenseView { draft in
                let newID = model.add(draft)   // devuelve el id creado
                path = [newID]
            }
        }
    }
}`,
        },
        "Buscar por id obliga a decidir qué mostrar si alguien borró el gasto. Con el objeto entero, ese caso habría pasado inadvertido.",
      ],
    },
    {
      id: "codable",
      title: "Codable",
      summary: "Convierte tipos Swift en JSON y al revés. Si todos los campos son `Codable`, el compilador escribe el código.",
      origin: [
        "El servidor te envía texto en formato **JSON**. Tu código necesita objetos con tipos. Alguien tiene que traducir, y hacerlo a mano, campo por campo, es aburrido y fácil de romper.",
        "Desde 2017, Swift lo hace por ti. **`Codable`** es una promesa: este tipo sabe convertirse en datos y volver. **Decodificar** es pasar de JSON a tu tipo; **codificar**, lo contrario. Si los nombres de tus propiedades coinciden con los del JSON, no escribes nada más. Si no coinciden, los emparejas con `CodingKeys`.",
      ],
      goal: "Convertir un JSON con fechas y nombres distintos a tus tipos, y localizar el campo que falla.",
      bridge: "Hace el trabajo de Jackson en Spring. Y a diferencia de una interfaz de TypeScript, sí valida en ejecución.",
      steps: [
        "Copia un JSON real de tu API.",
        "Crea un struct con los mismos nombres.",
        "Usa `CodingKeys` si alguno cambia.",
        "Haz opcional solo lo que pueda faltar.",
        "Configura la estrategia de fechas.",
      ],
      example: "El JSON usa `spent_at` y Swift `spentAt`; `CodingKeys` traduce los nombres. Las tres últimas líneas convierten los datos recibidos en una lista de objetos, con las fechas en formato ISO 8601.",
      code: String.raw`struct ExpenseDTO: Codable, Sendable {
    let id: UUID
    let title: String
    let amount: Decimal
    let spentAt: Date

    enum CodingKeys: String, CodingKey {
        case id, title, amount
        case spentAt = "spent_at"
    }
}

let decoder = JSONDecoder()
decoder.dateDecodingStrategy = .iso8601
let items = try decoder.decode([ExpenseDTO].self, from: data)`,
      mistake: "Las fechas. Spring puede enviar fracciones de segundo, y `.iso8601` puede rechazarlas. Acuerda un formato en el backend o usa una estrategia propia.",
      exercise: "Quita un campo del JSON y lee el `DecodingError` completo.",
      quiz: {
        question: "Falta un campo no opcional en el JSON:",
        options: ["Queda nil", "decode lanza un error", "Queda vacío"],
        answer: 1,
        why: "Codable comprueba la estructura y lanza DecodingError.",
      },
      deep: [
        {
          title: "Qué genera el compilador",
          blocks: [
            "Al escribir `Codable`, Swift crea tres cosas: la lista de claves, un `init(from:)` que lee cada campo y un `encode(to:)` que los escribe. Si solo recibes datos, basta con `Decodable`.",
            {
              terms: [
                ["let title: String", "La clave debe existir y contener un texto."],
                ["let note: String?", "Puede faltar o ser `null`; en ambos casos queda `nil`."],
                [
                  "var tags: [String] = []",
                  "Cuidado: el valor por defecto **no** se usa al decodificar. Si falta la clave, falla.",
                ],
              ],
            },
            "El tercer caso sorprende a casi todo el mundo. Para tolerar la ausencia, hazlo opcional o escribe el `init` a mano con `decodeIfPresent`.",
          ],
        },
        {
          title: "Leer un DecodingError",
          blocks: [
            "El error dice exactamente qué falló y dónde. No lo reduzcas a «formato incorrecto»:",
            {
              code: String.raw`do {
    return try decoder.decode([ExpenseDTO].self, from: data)
} catch let DecodingError.keyNotFound(key, context) {
    print("Falta «\(key.stringValue)» en \(context.codingPath.map(\.stringValue))")
    throw APIError.badResponse
} catch let DecodingError.typeMismatch(type, context) {
    print("Se esperaba \(type) en \(context.codingPath.map(\.stringValue))")
    throw APIError.badResponse
}`,
            },
            "`codingPath` es la ruta dentro del JSON. Un índice como «Index 3» señala el cuarto elemento de la lista.",
          ],
        },
        {
          title: "DTO y modelo: dos tipos distintos",
          blocks: [
            "El DTO copia la forma del JSON. El modelo tiene la forma que le conviene a tu app. Separarlos permite que el backend cambie un nombre sin tocar tus pantallas.",
            {
              code: String.raw`extension Expense {
    init(_ dto: ExpenseDTO) {
        self.init(id: dto.id, title: dto.title, amount: dto.amount,
                  category: ExpenseCategory(rawValue: dto.category ?? "") ?? .leisure,
                  date: dto.spentAt)
    }
}`,
            },
            "En este ejemplo el DTO tendría un `category: String?`. Si el JSON y el modelo son idénticos y controlas ambos, puedes empezar con un solo tipo y separarlos cuando duela.",
          ],
        },
        {
          title: "Fechas y nombres",
          blocks: [
            {
              terms: [
                [".iso8601", "`2026-12-21T09:30:00Z`. Puede rechazar fracciones de segundo."],
                [
                  ".secondsSince1970",
                  "Un número. Asegúrate de que no sean milisegundos, como en Java.",
                ],
                [".custom { }", "Cuando el formato no encaja en los anteriores."],
                [
                  "keyDecodingStrategy",
                  "`.convertFromSnakeCase` evita `CodingKeys`, pero convierte `image_url` en `imageUrl`, no en `imageURL`.",
                ],
              ],
            },
            "En Spring puedes pedir a Jackson texto ISO en vez de números desactivando `WRITE_DATES_AS_TIMESTAMPS`.",
          ],
        },
        {
          title: "Que un elemento roto no tire la lista",
          blocks: [
            "Si un gasto de cien viene mal, falla la decodificación entera. Decidir si se descarta o se muestra un error depende del producto: en una red social, descártalo; en un banco, no ocultes que falta un movimiento.",
          ],
        },
      ],
      solution: [
        "Al quitar `amount` del segundo elemento, el error completo se parece a esto:",
        {
          code: String.raw`keyNotFound(
  CodingKeys(stringValue: "amount"),
  Context(
    codingPath: [Index 1],
    debugDescription: "No value associated with key amount"
  )
)`,
        },
        {
          list: [
            "`keyNotFound`: falta la clave. Si viniera con otro tipo, sería `typeMismatch`.",
            "`amount`: qué clave.",
            "`Index 1`: en el segundo elemento, porque se cuenta desde cero.",
          ],
        },
        "Guarda ese JSON roto como caso de prueba: es exactamente el fallo que un día llegará de producción.",
      ],
    },
    {
      id: "backend",
      title: "El contrato con Spring Boot",
      summary: "Antes de escribir el cliente, fija qué rutas, campos, códigos y errores existen. Un contrato claro evita la mayoría de los fallos de integración.",
      origin: [
        "La app y el servidor son dos programas distintos, a menudo de equipos distintos, que solo se conocen por los mensajes que se cruzan. Si uno cambia un nombre sin avisar, el otro deja de funcionar. Y una app ya instalada no se puede corregir al momento.",
        "El **contrato** es el acuerdo sobre esos mensajes: rutas, campos, formato de fechas e importes, y qué ocurre cuando algo falla. Un **DTO** (objeto de transferencia de datos) es el tipo que representa el mensaje tal como viaja. Se mantiene aparte de tu modelo para que un cambio del servidor no se extienda por toda la app.",
      ],
      goal: "Escribir el contrato de una ruta: campos, códigos de respuesta y formato de los errores.",
      bridge: "Aquí juegas en casa. Lo nuevo es que no controlas cuándo se actualiza la app: habrá versiones antiguas llamando a tu API.",
      steps: [
        "Define `POST /login`, y `GET`, `POST` y `DELETE` de `/expenses`.",
        "Devuelve DTO, nunca entidades de JPA.",
        "Usa 401 sin sesión, 422 con datos inválidos y 204 al borrar.",
        "Prueba con curl antes de abrir Xcode.",
        "Añade campos sin romper los que ya existen.",
      ],
      example: "No es código: es la conversación entre la app y el servidor. Arriba, lo que se pide y con qué credencial. Abajo, el código de respuesta y la forma exacta de los datos que la app espera.",
      code: String.raw`GET /expenses
Authorization: Bearer <token>

200 OK
[
  {
    "id": "7B0A3C6E-61F4-4D0B-9F0B-2E5C2B6C1A11",
    "title": "Café",
    "amount": 1.35,
    "spent_at": "2026-12-21T09:30:00Z"
  }
]`,
      mistake: "Renombrar un campo en producción. Las apps instaladas no se actualizan a la vez y dejarían de funcionar.",
      exercise: "Documenta los cinco casos de error que tu app debe entender.",
      quiz: {
        question: "¿Qué cambio es más seguro con apps ya instaladas?",
        options: ["Renombrar amount", "Cambiar amount a texto", "Añadir un campo opcional nuevo"],
        answer: 2,
        why: "Los clientes antiguos ignoran los campos que no conocen.",
      },
      deep: [
        {
          title: "El cliente que no puedes actualizar",
          blocks: [
            "En la web despliegas y todo el mundo tiene la versión nueva. En móvil, una parte de la gente seguirá meses con versiones antiguas. Tu API debe servir a todas a la vez.",
            {
              terms: [
                ["Añadir un campo", "Seguro: quien no lo conoce lo ignora."],
                ["Añadir un valor a un enum", "Peligroso si el cliente no tiene caso de reserva."],
                ["Quitar o renombrar", "Rompe las versiones antiguas."],
                ["Hacer obligatorio un parámetro", "Rompe a quien no lo envía."],
              ],
            },
          ],
        },
        {
          title: "Un controlador mínimo",
          blocks: [
            {
              code: String.raw`@RestController
@RequestMapping("/expenses")
class ExpenseController {
    private final ExpenseService service;

    ExpenseController(ExpenseService service) { this.service = service; }

    @GetMapping
    List<ExpenseResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return service.findAll(jwt.getSubject());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ExpenseResponse create(@AuthenticationPrincipal Jwt jwt,
                           @Valid @RequestBody CreateExpense body) {
        return service.create(jwt.getSubject(), body);
    }
}`,
            },
            "La identidad sale del token, nunca de un `userId` que envíe la app. Si no, cambiando un número se verían los gastos de otra persona.",
          ],
        },
        {
          title: "Errores que una app puede entender",
          blocks: [
            "Un código HTTP indica la familia. Un campo `code` estable indica el caso. El texto es para depurar, no para mostrar:",
            {
              code: String.raw`HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "title": "Datos no válidos",
  "status": 422,
  "code": "AMOUNT_NOT_POSITIVE",
  "field": "amount"
}`,
            },
            "Spring incluye `ProblemDetail`, que genera este formato y admite campos propios. Por defecto, la validación con `@Valid` responde 400: si quieres 422, configúralo en un `@RestControllerAdvice`.",
          ],
        },
        {
          title: "Listas que crecen",
          blocks: [
            "Devolver todo funciona con 50 gastos, no con 50.000. Deja previsto un cursor desde el principio, aunque al inicio devuelvas una sola página:",
            {
              code: String.raw`GET /expenses?limit=50&cursor=eyJ...

{ "items": [ ... ], "next_cursor": "eyJ..." }`,
            },
            "Un array en la raíz no admite añadir campos después. Un objeto con `items` sí. Si usas esta forma, crea en Swift un DTO de página en vez de decodificar un array.",
          ],
        },
        {
          title: "Pensar en la red del móvil",
          blocks: [
            {
              list: [
                "Una petición puede llegar dos veces: acepta un id generado por el cliente al crear.",
                "Una respuesta puede perderse: borrar algo ya borrado debería responder 204 también.",
                "Cada viaje cuesta: devuelve el gasto creado para no obligar a pedir la lista otra vez.",
              ],
            },
          ],
        },
      ],
      solution: [
        {
          terms: [
            ["Sin conexión", "No hay respuesta. Mostrar lo guardado y ofrecer reintentar."],
            ["401", "Sesión caducada. Volver al login sin perder el borrador."],
            ["404", "El gasto ya no existe. Quitarlo de la lista y avisar."],
            ["422", "Datos inválidos. Señalar el campo según `field`."],
            ["500 o 503", "Fallo del servidor. Mensaje general y reintento con espera."],
          ],
        },
        "Fíjate en que la tabla describe lo que hace la app, no solo lo que significa el código. Si dos casos llevan a la misma acción, trátalos igual.",
      ],
    },
    {
      id: "async",
      title: "async/await",
      summary: "Una función `async` puede suspenderse mientras espera, sin bloquear el hilo. `await` marca dónde puede ocurrir.",
      origin: [
        "Pedir datos por internet tarda. Si la app se quedara esperando, la pantalla se congelaría. Antes se resolvía pasando una función para «cuando termine»; con varias peticiones seguidas, el código acababa anidado y difícil de seguir.",
        "Desde 2021, Swift tiene **`async`/`await`**, como JavaScript. `async` marca una función que puede tardar. `await` marca el punto donde puede **suspenderse**: se aparta, deja que el teléfono haga otras cosas y sigue por donde iba cuando llega la respuesta. Se lee de arriba abajo, como código normal.",
      ],
      goal: "Pedir datos en paralelo cuando no dependen entre sí y en serie cuando sí.",
      bridge: "La sintaxis es la de JavaScript, pero Swift puede ejecutar trabajo en varios hilos y no llamas a una función async sin esperarla.",
      steps: [
        "Marca la función con `async throws`.",
        "Llama con `try await`.",
        "Desde un botón, abre un `Task`.",
        "Usa `async let` para dos peticiones independientes.",
        "Tras cada `await`, piensa que el estado pudo cambiar.",
      ],
      example: "Dos peticiones que no dependen entre sí. `async let` inicia ambas a la vez y `await` espera a las dos. El botón de abajo enseña cómo entrar en código asíncrono desde una acción normal.",
      code: String.raw`func loadDashboard() async throws -> ([Expense], User) {
    async let expenses = service.list()
    async let user = service.profile()
    return try await (expenses, user)   // en paralelo
}

Button("Actualizar") {
    Task { await model.load() }
}`,
      mistake: "Esperar en serie lo que no depende entre sí. Dos peticiones de un segundo tardan dos en vez de uno.",
      exercise: "Simula dos cargas con `Task.sleep(for: .seconds(1))` y mide ambas versiones.",
      quiz: {
        question: "¿await bloquea la interfaz?",
        options: ["Sí", "Solo en el simulador", "No, suspende la función y libera el hilo"],
        answer: 2,
        why: "Lo que bloquea es el cálculo pesado hecho en el actor principal.",
      },
      deep: [
        {
          title: "Qué hace await de verdad",
          blocks: [
            "Al llegar a `await`, la función puede pausarse y devolver el hilo al sistema para que atienda otra cosa. Cuando llega el resultado, continúa. No es «esperar parado»: es «avísame cuando esté».",
            {
              terms: [
                ["async", "Esta función puede suspenderse."],
                ["await", "Aquí puede ocurrir. Es un aviso para quien lee."],
                ["Task { }", "Puente desde código normal, como la acción de un botón."],
                ["async let", "Empieza ya; esperaré más tarde."],
              ],
            },
          ],
        },
        {
          title: "Diferencias con JavaScript",
          blocks: [
            {
              list: [
                "Llamar a una función `async` no devuelve una promesa: el compilador te exige `await` o `async let`.",
                "No hay un bucle de eventos único. El trabajo puede repartirse entre varios hilos.",
                "Las tareas se pueden cancelar, y las hijas se cancelan con su padre.",
              ],
            },
          ],
        },
        {
          title: "En serie o en paralelo",
          blocks: [
            {
              code: String.raw`// En serie: 1 s + 1 s
let expenses = try await service.list()
let user = try await service.profile()

// En paralelo: 1 s
async let expenses = service.list()
async let user = service.profile()
let result = try await (expenses, user)`,
            },
            "Usa serie cuando la segunda necesita el resultado de la primera. Con `async let`, si sales de la función sin esperar una tarea, se cancela y se espera a que termine: no quedan tareas sueltas.",
          ],
        },
        {
          title: "El estado puede cambiar durante la espera",
          blocks: [
            "Entre la línea anterior y la posterior a un `await` pueden pasar segundos. La persona ha podido cambiar el filtro o cerrar sesión:",
            {
              code: String.raw`func search(_ text: String) async {
    query = text
    let found = (try? await service.search(text)) ?? []
    guard query == text else { return }   // ya se busca otra cosa
    results = found
}`,
            },
            "Sin el `guard`, una respuesta lenta puede sobrescribir a otra más reciente. Es la misma carrera que en React con un `fetch` dentro de `useEffect`.",
          ],
        },
        {
          title: "Suspender no evita bloquear",
          blocks: [
            "`async` no manda el trabajo a otro hilo por arte de magia. Si decodificas 20 MB en el actor principal, la interfaz se congela aunque la función sea `async`. El trabajo pesado debe salir de ese actor; en Swift 6.2 y posteriores puedes marcar la función con `@concurrent`:",
            {
              code: String.raw`@concurrent
nonisolated func decode(_ data: Data) async throws -> [ExpenseDTO] {
    try JSONDecoder().decode([ExpenseDTO].self, from: data)
}`,
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`func slow(_ name: String) async throws -> String {
    try await Task.sleep(for: .seconds(1))
    return name
}

let clock = ContinuousClock()

let serial = try await clock.measure {
    _ = try await slow("gastos")
    _ = try await slow("perfil")
}

let parallel = try await clock.measure {
    async let a = slow("gastos")
    async let b = slow("perfil")
    _ = try await (a, b)
}

print(serial, parallel)   // unos 2 s y 1 s`,
        },
        "`Task.sleep` suspende sin ocupar un hilo. `Thread.sleep`, en cambio, lo bloquea: no lo uses en código asíncrono.",
      ],
    },
    {
      id: "urlsession",
      title: "URLSession",
      summary: "Es el cliente HTTP del sistema. Devuelve los datos y la respuesta, y te toca comprobar el código de estado.",
      origin: [
        "Para hablar con un servidor necesitas algo que abra la conexión, envíe la petición y recoja la respuesta. En la web es `fetch`; en iOS es **`URLSession`**, que viene incluido con el sistema.",
        "Una petición (`URLRequest`) lleva dirección, método, cabeceras y, a veces, un cuerpo. La respuesta trae dos piezas: los **datos** en bruto y la **respuesta HTTP**, con su código. 200 significa bien; 404, no existe; 500, ha fallado el servidor. Igual que `fetch`, un 500 no lanza ningún error: ha habido respuesta, aunque sea mala, y te toca a ti mirarla.",
      ],
      goal: "Hacer una petición, comprobar su código y distinguir un fallo del servidor de uno de red.",
      bridge: "Como `fetch`: un 404 o un 500 no lanza error por sí solo.",
      steps: [
        "Construye la URL desde una base.",
        "Configura método, cabeceras y cuerpo.",
        "Llama a `data(for:)`.",
        "Comprueba el código de estado.",
        "Decodifica solo si ha ido bien.",
      ],
      example: "Una función para enviar cualquier petición. `URLSession` no considera error un 404 ni un 500, así que el `switch` convierte cada código en datos o en un error propio.",
      code: String.raw`enum APIError: Error, Equatable {
    case unauthorized, server(Int), badResponse
}

func send(_ request: URLRequest) async throws -> Data {
    let (data, response) = try await URLSession.shared.data(for: request)
    guard let http = response as? HTTPURLResponse else {
        throw APIError.badResponse
    }
    switch http.statusCode {
    case 200..<300: return data
    case 401: throw APIError.unauthorized
    default: throw APIError.server(http.statusCode)
    }
}`,
      mistake: "Decodificar sin mirar el estado. Un 500 acaba pareciendo un error de JSON.",
      exercise: "Añade un tiempo máximo de 15 segundos y pruébalo con una ruta lenta.",
      quiz: {
        question: "URLSession recibe un 500. ¿Qué hace?",
        options: ["Lanza un error", "Devuelve la respuesta con normalidad", "Reintenta"],
        answer: 1,
        why: "Solo lanza por fallos de transporte, como no tener conexión.",
      },
      deep: [
        {
          title: "Dos clases de fallo",
          blocks: [
            {
              terms: [
                [
                  "Transporte",
                  "No hubo respuesta: sin red, tiempo agotado, certificado inválido. `URLSession` lanza `URLError`.",
                ],
                [
                  "HTTP",
                  "Sí hubo respuesta, pero dice 401 o 500. No lanza nada: lo compruebas tú.",
                ],
                ["Contenido", "Un 200 con un cuerpo que no esperabas. Falla al decodificar."],
              ],
            },
            "Tu código debe distinguir los tres, porque la persona necesita mensajes diferentes.",
          ],
        },
        {
          title: "Construir la petición",
          blocks: [
            {
              code: String.raw`func makeRequest(_ path: String, method: String = "GET",
                 body: (any Encodable)? = nil) throws -> URLRequest {
    var request = URLRequest(url: baseURL.appending(path: path))
    request.httpMethod = method
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    if let token = tokenProvider() {
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    }
    if let body {
        request.httpBody = try encoder.encode(body)
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    }
    return request
}`,
            },
            "Todo pasa por un solo sitio: base, cabeceras, autenticación. Es tu interceptor de Axios. Los parámetros de consulta añádelos con `URLComponents` o `appending(queryItems:)`, nunca pegando textos, para que se codifiquen bien.",
          ],
        },
        {
          title: "shared o sesión propia",
          blocks: [
            "`URLSession.shared` sirve para empezar. Crea una propia cuando quieras ajustar tiempos, caché o cabeceras comunes. Hazlo una vez y reutilízala: una sesión por petición desperdicia conexiones.",
            {
              code: String.raw`let configuration = URLSessionConfiguration.default
configuration.timeoutIntervalForRequest = 15
configuration.waitsForConnectivity = false
let session = URLSession(configuration: configuration)`,
            },
          ],
        },
        {
          title: "Traducir a errores de tu app",
          blocks: [
            "La interfaz no debería conocer `URLError`. Convierte los fallos en la frontera:",
            {
              code: String.raw`do {
    return try await session.data(for: request)
} catch let error as URLError {
    switch error.code {
    case .cancelled: throw CancellationError()
    case .notConnectedToInternet, .networkConnectionLost: throw AppError.offline
    case .timedOut: throw AppError.timeout
    default: throw AppError.network
    }
}`,
            },
            "Así, la cancelación se trata igual venga de donde venga.",
          ],
        },
        {
          title: "Seguridad básica",
          blocks: [
            {
              list: [
                "HTTPS siempre fuera de desarrollo.",
                "No registres cabeceras de autorización ni cuerpos con datos personales.",
                "No pongas claves secretas en la app: se pueden extraer. Deben vivir en tu servidor.",
              ],
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`var request = URLRequest(url: baseURL.appending(path: "slow"))
request.timeoutInterval = 15

do {
    _ = try await URLSession.shared.data(for: request)
} catch let error as URLError where error.code == .timedOut {
    print("El servidor tarda demasiado")
}

// En Spring, solo para la prueba:
// @GetMapping("/slow")
// String slow() throws InterruptedException {
//     Thread.sleep(20_000); return "ok";
// }`,
        },
        "El tiempo cuenta la inactividad, no la duración total: si van llegando datos, se reinicia. Para limitar el total existe `timeoutIntervalForResource` en la configuración.",
      ],
    },
    {
      id: "cliente",
      title: "Servicio e inyección",
      summary: "La pantalla depende de un protocolo, no de la red. Puedes cambiar el servidor real por uno falso en tests y previsualizaciones.",
      origin: [
        "Si cada pantalla construye sus propias peticiones, la dirección del servidor y el token acaban repetidos por toda la app. Y no puedes probar una pantalla sin tener un servidor encendido.",
        "Se reúne todo en un tipo, el **servicio** o cliente, y las pantallas le piden «dame los gastos». **Inyectar** ese servicio significa entregárselo a la pantalla desde fuera, en vez de que ella lo cree. Es lo que hace Spring con el constructor, pero aquí lo pasas tú. Así, en un test le das uno falso.",
      ],
      goal: "Cambiar el servidor real por uno falso desde el `init`, sin modificar la pantalla.",
      bridge: "Es `ExpenseService` con su implementación en Spring, y la versión falsa hace el papel de un mock de Mockito.",
      steps: [
        "Define qué necesita la pantalla.",
        "Impleméntalo con `URLSession`.",
        "Crea una versión falsa.",
        "Pásalo por el `init` del modelo.",
        "Elige la implementación real en un solo sitio, al arrancar.",
      ],
      example: "El protocolo dice qué se necesita: una lista de gastos. `StubService` lo cumple con una respuesta preparada. Los comentarios enseñan cómo cambia lo que se pasa al modelo en la app y en los tests.",
      code: String.raw`protocol ExpenseService: Sendable {
    func list() async throws -> [Expense]
}

struct StubService: ExpenseService {
    let result: Result<[Expense], APIError>
    func list() async throws -> [Expense] {
        try result.get()
    }
}

// En la app:       ExpensesModel(service: APIClient(baseURL: url))
// En los tests:    ExpensesModel(service: StubService(result: .success([])))`,
      mistake: "Llamar a `URLSession.shared` desde la vista. Mezcla interfaz y red, y no se puede probar.",
      exercise: "Haz una previsualización por estado usando `StubService`.",
      quiz: {
        question: "¿Qué ganas con el protocolo?",
        options: ["Probar y previsualizar sin servidor", "Peticiones más rápidas", "Menos archivos"],
        answer: 0,
        why: "Separas lo que necesitas de cómo se consigue.",
      },
      deep: [
        {
          title: "Tres piezas y una dirección",
          blocks: [
            {
              terms: [
                [
                  "ExpenseService",
                  "El protocolo. Dice lo que la app necesita, en su idioma: `list()`, no `get(\"/expenses\")`.",
                ],
                ["APIClient", "La implementación con HTTP, JSON y tokens."],
                ["ExpensesModel", "Usa el protocolo. No sabe que existe una red."],
              ],
            },
            "Las dependencias apuntan al protocolo. Si mañana los datos vienen de disco, el modelo no cambia.",
          ],
        },
        {
          title: "La implementación real",
          blocks: [
            {
              code: String.raw`struct APIClient: ExpenseService {
    let baseURL: URL

    func list() async throws -> [Expense] {
        let request = URLRequest(url: baseURL.appending(path: "expenses"))
        let data = try await send(request)
        return try Self.makeDecoder()
            .decode([ExpenseDTO].self, from: data)
            .map(Expense.init)
    }

    private static func makeDecoder() -> JSONDecoder {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        return decoder
    }
}`,
            },
            "Reutiliza la función `send` del concepto anterior. El DTO no sale de aquí: hacia fuera solo se ve `Expense`.",
          ],
        },
        {
          title: "Falso, simulado o espía",
          blocks: [
            {
              terms: [
                ["Stub", "Devuelve una respuesta fijada. Es el que más usarás."],
                ["Fake", "Una versión simple que funciona, como un repositorio en memoria."],
                ["Spy", "Apunta cómo se le ha llamado, para comprobarlo después."],
              ],
            },
            "En Swift no hay un equivalente directo a Mockito, porque el lenguaje no permite crear clases al vuelo como la JVM. Se escriben a mano, y si el protocolo es pequeño son cinco líneas.",
          ],
        },
        {
          title: "Protocolos del tamaño justo",
          blocks: [
            "Un `APIService` con cuarenta métodos obliga a cada stub a implementarlos todos. Crea uno por necesidad: `ExpenseService`, `SessionService`. `APIClient` puede cumplir varios.",
          ],
        },
        {
          title: "Dónde se decide cuál usar",
          blocks: [
            "En un único punto, al arrancar la app. Si aparecen `APIClient()` repartidos por las pantallas, no podrás sustituirlos. Un `static let shared` usado por dentro tiene el mismo problema: es una dependencia que el `init` no confiesa.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct SlowService: ExpenseService {
    func list() async throws -> [Expense] {
        try await Task.sleep(for: .seconds(3600))
        return []
    }
}

#Preview("Cargando") {
    ExpensesScreen(model: ExpensesModel(service: SlowService()))
}
#Preview("Vacío") {
    ExpensesScreen(model: ExpensesModel(service: StubService(result: .success([]))))
}
#Preview("Error") {
    ExpensesScreen(model: ExpensesModel(
        service: StubService(result: .failure(.server(500)))))
}
#Preview("Con datos") {
    ExpensesScreen(model: ExpensesModel(
        service: StubService(result: .success([.sample]))))
}`,
        },
        "Con estas cuatro previsualizaciones revisas en segundos pantallas que en la app real costaría provocar, como el error 500.",
      ],
    },
    {
      id: "estados",
      title: "Los cuatro estados de carga",
      summary: "Una pantalla remota puede estar cargando, vacía, con error o con datos. Un enum hace imposible estar en dos a la vez. Pruébalo en el simulador de esta lección.",
      origin: [
        "Mientras se piden datos pueden pasar cuatro cosas: aún no han llegado, han llegado, han llegado pero no hay ninguno, o algo ha fallado. Muchas apps solo diseñan la segunda, y la persona acaba mirando una pantalla en blanco sin saber qué ocurre.",
        "Llamamos **fase** a la situación en la que está la pantalla en cada momento. Como solo puede ser una, encaja con un enum: `.loading`, `.loaded`, `.empty` y `.failed`. La vista hace un `switch` y dibuja lo que corresponde, y el compilador te obliga a pensar en las cuatro.",
      ],
      goal: "Modelar la carga de una pantalla con un enum y ofrecer una salida en cada caso.",
      bridge: "Sustituye a `isLoading`, `error` y `data` por separado, que permiten combinaciones absurdas.",
      steps: [
        "Declara el enum `Phase`.",
        "Pinta cada caso con `switch`.",
        "Ofrece reintentar en el error.",
        "Explica qué hacer cuando está vacío.",
        "No trates la cancelación como error.",
      ],
      example: "El modelo de una pantalla remota. `Phase` recoge las cuatro situaciones posibles y `load` pasa de una a otra. Fíjate en que cancelar no se trata como un error.",
      code: String.raw`@MainActor @Observable
final class ExpensesModel {
    enum Phase { case loading, empty, failed(String), loaded([Expense]) }

    private(set) var phase: Phase = .loading
    private let service: any ExpenseService
    init(service: any ExpenseService) { self.service = service }

    func load() async {
        phase = .loading
        do {
            let items = try await service.list()
            phase = items.isEmpty ? .empty : .loaded(items)
        } catch is CancellationError {
            return
        } catch let error as URLError where error.code == .cancelled {
            return
        } catch {
            phase = .failed("No se han podido cargar los gastos.")
        }
    }
}`,
      mistake: "Enseñar `error.localizedDescription` tal cual. Registra el detalle técnico y muestra a la persona qué puede hacer.",
      exercise: "Al refrescar, conserva los datos anteriores en vez de volver a la pantalla de carga.",
      quiz: {
        question: "¿Por qué un enum y no tres variables?",
        options: ["Impide combinaciones imposibles", "Ocupa menos", "Lo exige SwiftUI"],
        answer: 0,
        why: "No puedes estar cargando y fallando a la vez.",
      },
      deep: [
        {
          title: "Contar las combinaciones",
          blocks: [
            "Con `isLoading: Bool`, `error: String?` e `items: [Expense]` hay ocho combinaciones según estén o no presentes. ¿Qué pintas si está cargando, hay error y hay datos? Cada pantalla lo resolverá a su manera.",
            "El enum tiene cuatro casos y cada uno lleva solo lo que necesita. No puedes leer un mensaje de error si no estás en `.failed`.",
          ],
        },
        {
          title: "La vista es un switch",
          blocks: [
            {
              code: String.raw`struct ExpensesScreen: View {
    let model: ExpensesModel

    var body: some View {
        Group {
            switch model.phase {
            case .loading:
                ProgressView("Cargando gastos")
            case .empty:
                ContentUnavailableView("Aún no hay gastos",
                    systemImage: "tray",
                    description: Text("Añade el primero con el botón +."))
            case .failed(let message):
                ContentUnavailableView {
                    Label("Algo ha fallado", systemImage: "wifi.exclamationmark")
                } description: {
                    Text(message)
                } actions: {
                    Button("Reintentar") { Task { await model.load() } }
                }
            case .loaded(let items):
                List(items) { ExpenseRow(expense: $0) }
            }
        }
        .task { await model.load() }
    }
}`,
            },
            "`.task` va en el `Group`, no dentro de un caso. Si estuviera en `ProgressView`, desaparecería al cambiar de fase y se cancelaría la carga.",
          ],
        },
        {
          title: "Un mensaje que ayuda",
          blocks: [
            {
              terms: [
                ["Qué ha pasado", "«No hay conexión», no «Error -1009»."],
                ["Qué puede hacer", "Reintentar, revisar la red o esperar."],
                ["Qué no se ha perdido", "«Tu gasto está guardado en este iPhone»."],
              ],
            },
          ],
        },
        {
          title: "Evitar el parpadeo",
          blocks: [
            "Si la carga tarda 100 ms, un indicador que aparece y desaparece molesta más que ayuda. Puedes retrasarlo un poco o mostrar el contenido anterior mientras llega el nuevo. Esto último casi siempre es lo mejor.",
          ],
        },
        {
          title: "Cargas simultáneas",
          blocks: [
            "Si alguien pulsa Reintentar varias veces, habrá varias cargas y ganará la última en llegar, no la última pedida. Desactiva el botón durante la carga o guarda la tarea y cancela la anterior.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`@MainActor @Observable
final class ExpensesModel {
    private(set) var phase: Phase = .loading
    private(set) var refreshError: String?

    func load() async {
        let previous = phase
        let hasContent = if case .loaded = previous { true } else { false }
        if !hasContent { phase = .loading }
        refreshError = nil

        do {
            let items = try await service.list()
            phase = items.isEmpty ? .empty : .loaded(items)
        } catch is CancellationError {
            phase = previous
        } catch {
            if hasContent {
                refreshError = "No se ha podido actualizar."
            } else {
                phase = .failed("No se han podido cargar los gastos.")
            }
        }
    }
    // Phase, service e init, como en el resumen
}`,
        },
        "`refreshError` se muestra como un aviso discreto encima de la lista. La persona sigue viendo sus gastos, que es lo que quería.",
      ],
    },
    {
      id: "task",
      title: ".task y cancelación",
      summary: "`.task` inicia trabajo asíncrono al aparecer la vista y lo cancela al desaparecer. La cancelación es cooperativa: el código debe atenderla.",
      origin: [
        "Una pantalla pide datos al abrirse. Si la persona sale antes de que lleguen, ese trabajo ya no sirve, y gasta batería y datos. En React lo controlas con `useEffect` y su función de limpieza.",
        "Una **tarea** (`Task`) es un trabajo asíncrono en marcha. El modificador **`.task`** crea una al aparecer la vista y la **cancela** al desaparecer. Cancelar no es apagar de golpe: es avisar. La tarea ve el aviso y se detiene en el siguiente punto donde lo comprueba; `URLSession` ya lo hace por ti.",
      ],
      goal: "Lanzar una carga ligada a la vista y evitar que una respuesta antigua pise a la nueva.",
      bridge: "Es `useEffect` con un `AbortController` ya montado. Con `.task(id:)` se reinicia al cambiar un valor.",
      steps: [
        "Carga con `.task`, no con `onAppear`.",
        "Usa `.task(id:)` si depende de un filtro.",
        "Añade `.refreshable` para tirar y actualizar.",
        "En bucles largos, llama a `Task.checkCancellation()`.",
        "Recuerda que un `Task { }` suelto no se cancela al salir.",
      ],
      example: "Un buscador que espera a que dejes de escribir. Cada vez que cambia `query`, SwiftUI cancela la tarea anterior y empieza otra; la pausa de 300 ms evita una petición por letra.",
      code: String.raw`List(results) { ExpenseRow(expense: $0) }
    .task(id: query) {
        do {
            try await Task.sleep(for: .milliseconds(300))
            results = try await service.search(query)
        } catch {
            // cancelado o fallido: trátalo según el caso
        }
    }
    .refreshable { await model.load() }`,
      mistake: "Suponer que se ejecuta una sola vez. Si la vista desaparece y vuelve, la tarea empieza de nuevo.",
      exercise: "Escribe rápido en un buscador y comprueba cuántas peticiones llegan al servidor.",
      quiz: {
        question: "La vista desaparece durante la petición:",
        options: ["Sigue siempre hasta el final", "La app se cierra", "Se cancela la tarea de .task"],
        answer: 2,
        why: "SwiftUI pide la cancelación, y URLSession la respeta.",
      },
      deep: [
        {
          title: "La tarea pertenece a la vista",
          blocks: [
            "Con `.task`, la vida del trabajo queda unida a la de la vista. Si se va, SwiftUI pide cancelar. Evitas actualizar una pantalla que ya no existe y gastar datos para nada.",
            {
              terms: [
                [".onAppear { Task { } }", "La tarea queda suelta: nadie la cancela."],
                [".task { }", "Empieza al aparecer y se cancela al desaparecer."],
                [".task(id: x) { }", "Además, cancela y reinicia cuando cambia `x`."],
              ],
            },
          ],
        },
        {
          title: "Cancelar es pedir, no matar",
          blocks: [
            "La cancelación solo activa una señal. El código debe mirarla. `URLSession` y `Task.sleep` lo hacen y lanzan un error. Un bucle tuyo no lo hará si no lo escribes:",
            {
              code: String.raw`for expense in thousands {
    try Task.checkCancellation()   // lanza CancellationError
    process(expense)
}

if Task.isCancelled { return }     // para salir sin lanzar`,
            },
            "Es más seguro que interrumpir un hilo a la fuerza: siempre puedes dejar los datos en buen estado antes de salir.",
          ],
        },
        {
          title: "Debounce en tres líneas",
          blocks: [
            "El ejemplo del buscador combina dos ideas. Cada letra cambia `query`; `.task(id: query)` cancela la tarea anterior e inicia otra; y la tarea empieza durmiendo 300 ms. Solo sobrevive la de la última pausa.",
            "No necesitas ninguna librería ni guardar un temporizador.",
          ],
        },
        {
          title: "Cuándo no usar .task",
          blocks: [
            {
              list: [
                "**Acciones de la persona:** guardar un gasto va en un `Task` desde el botón. No quieres que se cancele por salir de la pantalla.",
                "**Trabajo que debe terminar:** una subida importante debe pertenecer al modelo o a un servicio, no a la vista.",
              ],
            },
          ],
        },
        {
          title: "¿Por qué se repite la carga?",
          blocks: [
            "Al entrar en un detalle y volver, la lista reaparece y `.task` se ejecuta de nuevo. Decide si te conviene. Si no, comprueba en el modelo si los datos siguen siendo recientes, en vez de usar un booleano en la vista.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct SearchView: View {
    let service: any SearchService    // protocolo con search(_:)
    @State private var query = ""
    @State private var results: [Expense] = []

    var body: some View {
        List(results) { ExpenseRow(expense: $0) }
            .searchable(text: $query)
            .task(id: query) {
                guard !query.isEmpty else { results = []; return }
                do {
                    try await Task.sleep(for: .milliseconds(300))
                    results = try await service.search(query)
                } catch is CancellationError {
                    // se ha escrito otra letra: no hacer nada
                } catch {
                    results = []      // en la app real, muestra el fallo
                }
            }
    }
}`,
        },
        "Al escribir «cena» deprisa debería llegar una sola petición. Quita la pausa y llegarán cuatro, aunque las tres primeras se cancelen: el servidor quizá ya las haya recibido. Si tu cliente no traduce `URLError.cancelled`, captúralo también.",
      ],
    },
    {
      id: "local",
      title: "iPhone y servidor local",
      summary: "En el simulador, `localhost` es tu Mac. En el iPhone, es el propio teléfono. Además, iOS restringe HTTP sin cifrar mediante App Transport Security.",
      origin: [
        "Mientras desarrollas, tu servidor corre en tu ordenador. En la web escribes `localhost` y funciona, porque el navegador está en esa misma máquina. Un iPhone es otro aparato: para él, `localhost` es él mismo.",
        "Necesitas la **dirección IP** de tu ordenador en la red de casa, algo como `192.168.1.20`, y que ambos estén en la misma Wi-Fi. Además, iOS exige conexiones cifradas (HTTPS). Esa norma se llama **App Transport Security**, y hay que declarar una excepción para desarrollar en local.",
      ],
      goal: "Conectar un iPhone real con un servidor de tu red y diagnosticar por qué no responde.",
      bridge: "Con Expo es el mismo problema de siempre: necesitas una dirección a la que llegue el teléfono.",
      steps: [
        "Conecta el iPhone y el servidor a la misma wifi.",
        "Usa el nombre local del Mac, como `mi-mac.local`, o la IP del equipo.",
        "Abre esa URL en Safari del iPhone para descartar el cortafuegos.",
        "Permite la red local en la configuración de desarrollo.",
        "Acepta el permiso de red local en el iPhone.",
      ],
      example: "Configuración, no código. La primera clave permite HTTP sin cifrar dentro de tu red local. La segunda es el texto que verá la persona cuando iOS pida permiso para usar esa red.",
      code: String.raw`<!-- Info.plist, solo para desarrollo -->
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsLocalNetworking</key>
    <true/>
</dict>
<key>NSLocalNetworkUsageDescription</key>
<string>Conecta con el servidor de desarrollo.</string>`,
      mistake: "Activar `NSAllowsArbitraryLoads` y publicar así. Desactiva la protección para cualquier servidor.",
      exercise: "Lee la URL base desde la configuración, con un valor para Debug y otro para Release.",
      quiz: {
        question: "Funciona en el simulador y no en el iPhone. ¿Primera sospecha?",
        options: ["La URL usa localhost", "Codable", "La versión de Swift"],
        answer: 0,
        why: "En el teléfono, localhost apunta al propio teléfono.",
      },
      deep: [
        {
          title: "Quién es localhost",
          blocks: [
            "`localhost` significa «este mismo aparato». El simulador comparte la red de tu Mac, así que ambos son el mismo. El iPhone es otro aparato: allí no hay ningún Spring escuchando.",
            {
              terms: [
                ["Simulador", "`http://localhost:8080`"],
                ["iPhone, servidor en el Mac", "`http://nombre-del-mac.local:8080`"],
                [
                  "iPhone, servidor en Windows",
                  "`http://IP-del-PC:8080`, por ejemplo 192.168.1.40",
                ],
                ["Fuera de casa", "Un servidor de pruebas con HTTPS"],
              ],
            },
            "Si el backend está en un PC con Windows y Xcode en el Mac, usa la tercera fila, también para el simulador.",
          ],
        },
        {
          title: "Encontrar la dirección",
          blocks: [
            {
              code: String.raw`# En Windows (PowerShell): busca «Dirección IPv4»
ipconfig

# En el Mac: nombre local
scutil --get LocalHostName

# Desde el Mac, comprueba que responde
curl -i http://192.168.1.40:8080/expenses`,
            },
            "Un 401 en esa prueba es buena señal: el servidor responde y solo falta el token.",
          ],
        },
        {
          title: "Diagnóstico en orden",
          blocks: [
            {
              list: [
                "¿Responde desde el propio equipo del servidor? Si no, es Spring.",
                "¿Responde en Safari del iPhone? Si no, es la red o el cortafuegos.",
                "¿Safari sí y tu app no? Es el permiso de red local o App Transport Security.",
                "¿La app conecta y falla después? Ya es tu código.",
              ],
            },
            "En Windows, el cortafuegos suele preguntar la primera vez que arrancas Java. Permítelo solo en redes privadas. En algunas wifis de empresa u hoteles, los aparatos no pueden verse entre sí.",
          ],
        },
        {
          title: "App Transport Security",
          blocks: [
            "iOS exige HTTPS por defecto. `NSAllowsLocalNetworking` abre una excepción limitada a tu red local. No la confundas con `NSAllowsArbitraryLoads`, que la desactiva para todo.",
            "El permiso de red local es otra cosa: es el aviso que ve la persona. Si se rechazó, se cambia en Ajustes, dentro de los permisos de tu app.",
          ],
        },
        {
          title: "La alternativa cómoda",
          blocks: [
            "Un entorno de pruebas en internet con HTTPS evita todo lo anterior y se parece más a producción. Mantén el servidor local para trabajar en el backend y usa el de pruebas para el iPhone.",
          ],
        },
      ],
      solution: [
        "Crea dos archivos de configuración y asígnalos a Debug y Release en la pestaña Info del proyecto:",
        {
          code: String.raw`// Debug.xcconfig
API_HOST = 192.168.1.40:8080
API_SCHEME = http

// Release.xcconfig
API_HOST = api.ejemplo.com
API_SCHEME = https

// Info.plist: claves APIHost = $(API_HOST) y APIScheme = $(API_SCHEME)

enum AppConfig {
    static let baseURL: URL = {
        guard let host = Bundle.main.object(forInfoDictionaryKey: "APIHost") as? String,
              let scheme = Bundle.main.object(forInfoDictionaryKey: "APIScheme") as? String,
              let url = URL(string: "\(scheme)://\(host)") else {
            preconditionFailure("Falta la configuración de la API")
        }
        return url
    }()
}`,
        },
        "Se separan esquema y servidor porque en un `.xcconfig` las dos barras `//` empiezan un comentario y cortarían la URL. Todo lo que pongas aquí se puede leer en la app instalada: nada de claves secretas.",
      ],
    },
    {
      id: "tests-red",
      title: "Tests sin red",
      summary: "Pruebas el modelo con el servicio falso: rápido, repetible y sin servidor. La decodificación se prueba con un JSON fijo.",
      origin: [
        "Un test que llama a un servidor real falla si se cae la Wi-Fi, si alguien cambia los datos o si el servidor va lento. Cuando falla, no sabes si el problema es tuyo.",
        "La solución es sustituir el servidor por un doble que responde lo que tú decidas. Un **doble** (stub o mock) es un objeto que ocupa el lugar del real durante el test. Funciona porque la pantalla pide un protocolo y no una clase concreta: no distingue uno de otro. Así también puedes provocar un error 500 cuando quieras.",
      ],
      goal: "Probar datos, vacío y error de una pantalla sin arrancar ningún servidor.",
      bridge: "Como un test unitario con Mockito, sin levantar el contexto de Spring.",
      steps: [
        "Crea el modelo con `StubService`.",
        "Llama a `await model.load()`.",
        "Comprueba la fase resultante.",
        "Repite con vacío, 401 y 500.",
        "Prueba la decodificación con un texto JSON.",
      ],
      example: "Comprueba que una lista vacía lleva a la fase vacía. El servicio falso responde al momento, así que el test no necesita servidor ni esperas.",
      code: String.raw`@MainActor
@Test func sinGastosMuestraVacio() async {
    let model = ExpensesModel(service: StubService(result: .success([])))

    await model.load()

    guard case .empty = model.phase else {
        Issue.record("Se esperaba .empty")
        return
    }
}`,
      mistake: "Llamar a la API real en los tests unitarios. Fallarán por motivos ajenos a tu código.",
      exercise: "Prueba que tras un fallo, un segundo intento correcto muestra los datos.",
      quiz: {
        question: "¿Qué debe hacer fallar un test unitario?",
        options: ["Que caiga el wifi", "Un cambio incorrecto en tu lógica", "Que el servidor tarde"],
        answer: 1,
        why: "Aísla lo que pruebas para poder fiarte del resultado.",
      },
      deep: [
        {
          title: "Qué se prueba en cada capa",
          blocks: [
            {
              terms: [
                ["Decodificación", "Un JSON fijo se convierte en los objetos correctos."],
                ["Modelo", "Ante un resultado, la fase es la que toca."],
                ["Cliente", "Envía el método, la ruta y las cabeceras correctas."],
                ["Todo junto", "Uno o dos tests de interfaz. Son lentos; pocos bastan."],
              ],
            },
          ],
        },
        {
          title: "Probar la decodificación",
          blocks: [
            {
              code: String.raw`@Test func decodificaUnGasto() throws {
    let json = """
    [{"id":"7B0A3C6E-61F4-4D0B-9F0B-2E5C2B6C1A11",
      "title":"Café","amount":1.35,"spent_at":"2026-12-21T09:30:00Z"}]
    """
    let decoder = JSONDecoder()
    decoder.dateDecodingStrategy = .iso8601

    let items = try decoder.decode([ExpenseDTO].self, from: Data(json.utf8))

    #expect(items.count == 1)
    #expect(items.first?.title == "Café")
}`,
            },
            "Copia el JSON de una respuesta real. Si lo inventas, pruebas lo que crees que envía el servidor, no lo que envía.",
          ],
        },
        {
          title: "Varios fallos, un solo test",
          blocks: [
            {
              code: String.raw`@MainActor
@Test(arguments: [APIError.unauthorized, .server(500), .badResponse])
func cualquierFalloMuestraError(_ error: APIError) async {
    let model = ExpensesModel(service: StubService(result: .failure(error)))
    await model.load()
    guard case .failed = model.phase else {
        Issue.record("Fase inesperada: \(model.phase)")
        return
    }
}`,
            },
            "Cada argumento aparece como un caso separado en Xcode, así que sabrás cuál ha fallado.",
          ],
        },
        {
          title: "Probar el cliente sin internet",
          blocks: [
            "`URLProtocol` intercepta las peticiones de una sesión y responde lo que tú digas. Sirve para comprobar que se envía `Authorization` o que un 401 se traduce bien. Es más laborioso: déjalo para cuando los tests del modelo estén sólidos.",
          ],
        },
        {
          title: "Esperar sin dormir",
          blocks: [
            "Si un test necesita `Task.sleep` para que «dé tiempo», es frágil. Haz que la función sea `async` y espérala con `await`, como aquí. Si el modelo lanza un `Task` por dentro, expón un método esperable y deja que el botón cree la tarea.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`actor SequenceService: ExpenseService {
    private var results: [Result<[Expense], APIError>]
    init(_ results: [Result<[Expense], APIError>]) { self.results = results }

    func list() async throws -> [Expense] {
        try results.removeFirst().get()
    }
}

@MainActor
@Test func reintentarTrasUnFalloMuestraLosDatos() async {
    let service = SequenceService([.failure(.server(500)), .success([.sample])])
    let model = ExpensesModel(service: service)

    await model.load()
    guard case .failed = model.phase else {
        Issue.record("El primer intento debía fallar")
        return
    }

    await model.load()
    guard case .loaded(let items) = model.phase else {
        Issue.record("El segundo intento debía cargar")
        return
    }
    #expect(items.count == 1)
}`,
        },
        "Es un actor porque guarda estado que cambia entre llamadas y el protocolo exige `Sendable`. Si el modelo llamara más veces de las previstas, `removeFirst` cerraría el test: también es una comprobación.",
      ],
    },
  ],
  project: [
    "Crea POST /login y GET, POST y DELETE de /expenses",
    "Crea el servicio y su versión falsa",
    "Muestra cargando, vacío, error y datos",
    "Añade el detalle con navegación",
    "Permite reintentar con el servidor apagado",
    "Prueba la decodificación y dos errores",
  ],
  interview: [],
};
