import type { GuideSection } from "@/types/guide";

export const module4: GuideSection = {
  id: "module-4",
  phase: 1,
  label: "Módulo 4",
  short: "Memoria",
  title: "Memoria y sesión",
  intro: "Cierras la app con login seguro y entiendes por qué se fuga memoria, una pregunta habitual en entrevistas de iOS.",
  requires: "La app conectada a una API del módulo 3.",
  ready: "Encuentras una fuga con el depurador de memoria y explicas por qué el token no va en `UserDefaults`.",
  lessons: [
    {
      id: "arc",
      title: "ARC",
      summary: "Swift cuenta las referencias fuertes a cada objeto de una clase. Cuando llegan a cero, lo libera al momento y ejecuta `deinit`.",
      origin: [
        "Cada objeto de una clase ocupa memoria. Alguien tiene que devolver esa memoria cuando el objeto ya no hace falta; si no, la app crece hasta que iOS la cierra. En Java y JavaScript, un recolector pasa de vez en cuando y limpia. Apple quería evitar esas pausas en un teléfono.",
        "Al principio, cada persona lo hacía a mano: `retain` para decir «lo estoy usando» y `release` para decir «ya no». Un olvido dejaba memoria ocupada; uno de más cerraba la app. Desde 2011, el compilador escribe esas llamadas por ti. Eso es **ARC**, contar referencias de forma automática.",
        "Funciona con un contador por objeto. Cada variable o propiedad que lo guarda suma uno: es una **referencia fuerte**, alguien que dice «lo necesito». Cuando la variable cambia o desaparece, resta uno. Al llegar a cero nadie lo necesita, y se borra. **`deinit`** es el código que se ejecuta justo antes de borrarse.",
      ],
      goal: "Seguir las referencias a un objeto y decir en qué línea se libera.",
      bridge: "No es el recolector de Java o JavaScript. ARC no busca ciclos: si dos objetos se retienen entre sí, nadie los libera.",
      steps: [
        "Añade `deinit` con un `print`.",
        "Crea el objeto y guárdalo en una variable opcional.",
        "Asígnalo a otra variable: hay dos referencias.",
        "Pon ambas a `nil`.",
        "Comprueba que el mensaje aparece en la segunda.",
      ],
      example: "Sigue el número de los comentarios: son las referencias fuertes al mismo objeto. Al poner `a` a nil sigue vivo porque `b` lo retiene. Al llegar a cero se ejecuta `deinit`.",
      code: String.raw`final class Session {
    init()   { print("creada") }
    deinit   { print("liberada") }
}

var a: Session? = Session()   // 1 referencia fuerte
var b = a                     // 2
a = nil                       // 1: sigue viva
b = nil                       // 0: imprime "liberada"`,
      mistake: "Pensar que ARC se aplica a los structs. Cuenta referencias a objetos de clases, aunque un struct puede contener una.",
      exercise: "Predice cuándo se imprime el mensaje si añades el objeto a un array.",
      quiz: {
        question: "¿Cuándo se libera un objeto?",
        options: ["Cuando no quedan referencias fuertes", "Cuando pasa el recolector", "Al cerrar la app"],
        answer: 0,
        why: "Ocurre de forma inmediata y predecible.",
      },
      deep: [
        {
          title: "Contar en vez de recolectar",
          blocks: [
            "Cada objeto de una clase lleva un contador de referencias fuertes. El compilador inserta el código que suma cuando alguien lo guarda y resta cuando lo suelta. Al llegar a cero, el objeto desaparece en ese mismo momento.",
            {
              terms: [
                [
                  "Java, JavaScript",
                  "Un recolector busca de vez en cuando lo que ya no se alcanza. No sabes cuándo.",
                ],
                [
                  "Swift",
                  "Se libera justo al soltar la última referencia. Sin pausas, pero los ciclos no se detectan.",
                ],
              ],
            },
          ],
        },
        {
          title: "Qué cuenta y qué no",
          blocks: [
            {
              terms: [
                ["let a = Session()", "Suma: una variable fuerte."],
                ["array.append(a)", "Suma: el array la guarda."],
                ["{ a.save() }", "Suma mientras exista la closure."],
                ["weak var b = a", "No suma."],
                [
                  "Un struct",
                  "No tiene contador propio, pero suma si contiene una referencia a clase.",
                ],
              ],
            },
          ],
        },
        {
          title: "Seguir la cuenta paso a paso",
          blocks: [
            {
              code: String.raw`final class Session { deinit { print("liberada") } }

func example() {
    let first = Session()      // cuenta: 1
    var list = [first]         // cuenta: 2
    list.removeAll()           // cuenta: 1
    print("fin de la función")
}                              // cuenta: 0 -> "liberada"`,
            },
            "Una variable local suelta su referencia al terminar. En compilaciones optimizadas puede ocurrir incluso antes, tras su último uso, así que no dependas del momento exacto.",
          ],
        },
        {
          title: "Para qué sirve deinit",
          blocks: [
            "Para soltar lo que ARC no conoce: cancelar una tarea, cerrar un archivo, dar de baja un observador. No necesitas poner propiedades a `nil`: se sueltan solas.",
            "No existe en los structs normales, porque no tienen identidad ni contador.",
          ],
        },
        {
          title: "Por qué importa en una app",
          blocks: [
            "iOS no tiene la memoria de un servidor. Si tu app usa demasiada, el sistema la cierra sin avisar, y para la persona es un fallo más. Una pantalla que se fuga cada vez que se abre parece inofensiva hasta que alguien la abre cincuenta veces.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`var session: Session? = Session()     // cuenta: 1
var list: [Session] = []
if let session { list.append(session) }   // cuenta estable: 2

session = nil                         // cuenta: 1, no imprime nada
print("todavía viva")
list.removeAll()                      // cuenta: 0 -> "liberada"`,
        },
        "El orden en consola es «todavía viva» y después «liberada». Si esperabas lo contrario, recuerda: `nil` no destruye el objeto, solo suelta una referencia.",
      ],
    },
    {
      id: "ciclos",
      title: "Retain cycles, weak y unowned",
      summary: "Hay un ciclo cuando A retiene a B y B retiene a A. Se rompe haciendo que una referencia no cuente. Pruébalo en el simulador de esta lección.",
      origin: [
        "ARC borra un objeto cuando su contador llega a cero. Ese método tiene un punto ciego. Imagina a dos personas agarradas de la mano que solo se irán cuando la otra suelte: ninguna se va nunca. Con los objetos pasa igual: si A guarda a B y B guarda a A, los dos contadores se quedan en 1 aunque nadie más los use.",
        "Eso es un **ciclo de retención**, y la memoria que queda ocupada sin uso es una **fuga**. No da ningún error: la app solo consume más y más.",
        "Se arregla decidiendo quién es el dueño. El dueño guarda al otro con una referencia fuerte. El otro apunta de vuelta con una **débil** (`weak`): puede encontrar a su dueño, pero no cuenta como alguien que lo necesita. Si el dueño se borra, esa referencia pasa sola a `nil`. **`unowned`** es parecida, pero no pasa a `nil`: si te equivocas, la app se cierra.",
      ],
      goal: "Reconocer dos objetos que se retienen entre sí y elegir entre `weak` y `unowned`.",
      bridge: "En Java, un padre y un hijo que se apuntan no dan problemas. Aquí hay que decidir quién es el dueño.",
      steps: [
        "Dibuja quién apunta a quién.",
        "Decide quién es el dueño: su referencia es fuerte.",
        "Haz `weak` la referencia de vuelta.",
        "Usa `unowned` solo si el otro vive siempre al menos lo mismo.",
        "Comprueba con `deinit`.",
      ],
      example: "Dos objetos que se apuntan entre sí. `Owner` retiene a `Card`, pero la vuelta es `weak` y no cuenta. Por eso, al soltar `owner`, el objeto se libera y `card.owner` pasa a ser nil.",
      code: String.raw`final class Owner {
    var card: Card?
    deinit { print("Owner liberado") }
}

final class Card {
    weak var owner: Owner?      // rompe el ciclo
    deinit { print("Card liberada") }
}

var owner: Owner? = Owner()
let card = Card()
owner?.card = card
card.owner = owner
owner = nil                    // Owner se libera; card.owner es nil`,
      mistake: "Poner `weak` en todo. Un objeto al que nadie retiene con fuerza desaparece antes de tiempo.",
      exercise: "Quita `weak`, comprueba que no se ejecuta `deinit` y vuelve a ponerlo.",
      quiz: {
        question: "Diferencia clave entre weak y unowned:",
        options: [
          "weak es más nuevo",
          "weak pasa a nil; unowned falla si el objeto ya no existe",
          "unowned retiene el objeto",
        ],
        answer: 1,
        why: "Por eso weak es opcional y es la elección segura en caso de duda.",
      },
      deep: [
        {
          title: "Cómo se forma",
          blocks: [
            "Dos personas se agarran de la mano y cada una promete no soltar hasta que suelte la otra. Nadie sujeta al grupo desde fuera, pero ninguna suelta.",
            {
              terms: [
                ["owner → card", "Fuerte: la persona posee la tarjeta."],
                ["card → owner", "Fuerte también: aquí está el error."],
                ["owner = nil", "Queda la referencia de la tarjeta: cuenta 1."],
                ["card = nil", "Queda la referencia de la persona: cuenta 1."],
              ],
            },
            "Los dos siguen en memoria y ya no tienes ninguna variable para llegar a ellos. Es justo lo que muestra el simulador.",
          ],
        },
        {
          title: "Decidir quién posee a quién",
          blocks: [
            "No memorices «pon weak». Pregunta: si A desaparece, ¿tiene sentido que B siga existiendo? El que da sentido al otro es el dueño y guarda la referencia fuerte. La referencia de vuelta es `weak`.",
            {
              list: [
                "Una pantalla posee su modelo; el modelo no posee la pantalla.",
                "Un padre posee a sus hijos; el hijo conoce al padre con `weak`.",
                "Quien delega no posee a su delegado.",
              ],
            },
          ],
        },
        {
          title: "weak y unowned, con precisión",
          blocks: [
            {
              terms: [
                [
                  "weak var owner: Owner?",
                  "Pasa a `nil` sola cuando el objeto se libera. Siempre `var` opcional.",
                ],
                [
                  "unowned let owner: Owner",
                  "No es opcional. Si accedes cuando ya no existe, la app se cierra.",
                ],
              ],
            },
            "`unowned` expresa una garantía: «el otro vive al menos tanto como yo». Si esa garantía depende de que nadie cambie el código, usa `weak`.",
          ],
        },
        {
          title: "El caso clásico: delegados",
          blocks: [
            {
              code: String.raw`protocol DownloadDelegate: AnyObject {      // solo clases
    func downloadDidFinish()
}

final class Downloader {
    weak var delegate: (any DownloadDelegate)?
}`,
            },
            "`AnyObject` limita el protocolo a clases. Es necesario porque `weak` no tiene sentido con un struct. UIKit está lleno de este patrón, y olvidar el `weak` en un delegado propio es una fuga típica.",
          ],
        },
        {
          title: "Con structs no ocurre",
          blocks: [
            "Un struct se copia, así que no puede formar un ciclo por sí mismo. Es otra razón para que tus datos sean structs y reserves las clases para modelos y servicios.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`final class Card {
    var owner: Owner?          // sin weak
    deinit { print("Card liberada") }
}

var owner: Owner? = Owner()
var card: Card? = Card()
owner?.card = card
card?.owner = owner

owner = nil
card = nil
// No se imprime nada: fuga

// Con «weak var owner: Owner?» se imprime:
// Owner liberado
// Card liberada`,
        },
        "Con `weak`, `owner = nil` deja a `Owner` sin referencias fuertes y se libera, soltando su tarjeta. Esta sigue viva por la variable `card`, hasta la línea siguiente. Usa un proyecto de consola: en un playground, el propio entorno puede retener objetos.",
      ],
    },
    {
      id: "capturas",
      title: "Capturas en closures",
      summary: "Una closure retiene los objetos que usa. Si el objeto guarda esa closure, se forma un ciclo.",
      origin: [
        "Una closure es código que se ejecutará más tarde. Para poder hacerlo, guarda las variables que usa de su alrededor. A eso se le llama **capturar**, y, si lo capturado es un objeto, cuenta como una referencia fuerte más.",
        "El problema aparece cuando un objeto guarda una closure que lo usa a él mismo: el objeto retiene a la closure y la closure retiene al objeto. Es el ciclo de la lección anterior, pero más difícil de ver. La **lista de captura**, `[weak self]`, le dice a la closure que apunte a `self` sin retenerlo. **`self`** es el propio objeto, como `this`.",
      ],
      goal: "Decidir si una closure necesita `[weak self]` según quién la guarda.",
      bridge: "En React, una closure antigua te da datos viejos. Aquí, además, puede impedir que se libere memoria.",
      steps: [
        "Pregunta si la closure se guarda.",
        "Si la guarda `self` y usa `self`, hay ciclo.",
        "Escribe `[weak self]`.",
        "Recupera `self` con `guard let self`.",
        "No lo añadas en closures que se ejecutan al momento, como `map`.",
      ],
      example: "El objeto guarda una closure que usa el propio objeto. Sin `[weak self]` se retendrían mutuamente. El `guard` de dentro sale sin hacer nada si el objeto ya no existe.",
      code: String.raw`final class Downloader {
    var onFinish: (() -> Void)?
    private(set) var isDone = false

    func start() {
        onFinish = { [weak self] in
            guard let self else { return }
            isDone = true
        }
    }
    deinit { print("Downloader liberado") }
}`,
      mistake: "Creer que todo `Task` crea un ciclo. Retiene `self` hasta que termina, y solo es permanente si no acaba nunca o el ciclo sigue guardado.",
      exercise: "Crea un `Task` con un bucle infinito que use `self` y consigue que se pueda liberar.",
      quiz: {
        question: "¿Dónde hace falta [weak self]?",
        options: ["array.map { ... }", "Una closure que self guarda y que usa self", "En todas"],
        answer: 1,
        why: "map ejecuta la closure y la suelta, así que no hay ciclo.",
      },
      deep: [
        {
          title: "Una closure es un objeto que guarda cosas",
          blocks: [
            "Cuando una closure usa `self`, necesita que siga existiendo al ejecutarse, y por eso lo retiene con fuerza. El problema llega si `self` guarda a su vez esa closure:",
            {
              terms: [
                ["self → onFinish", "El objeto guarda la closure."],
                ["onFinish → self", "La closure guarda el objeto."],
                ["Resultado", "Un ciclo, aunque solo veas una clase."],
              ],
            },
          ],
        },
        {
          title: "Decidir en dos preguntas",
          blocks: [
            {
              list: [
                "¿La closure **se guarda** más allá de la llamada? Si no, no hay problema: `map`, `filter`, `withAnimation`.",
                "¿La guarda, directa o indirectamente, **el mismo objeto** que captura? Si sí, hay ciclo.",
              ],
            },
            "En las vistas de SwiftUI no usas `[weak self]`: son structs y `weak` no se aplica. En `Button { model.save() }` tampoco hay ciclo, porque el modelo no guarda el botón.",
          ],
        },
        {
          title: "Las formas de escribirlo",
          blocks: [
            {
              code: String.raw`// Ignorar si ya no existe
onFinish = { [weak self] in self?.reload() }

// Varias líneas: recuperarlo una vez
onFinish = { [weak self] in
    guard let self else { return }
    isDone = true
    reload()
}

// Capturar solo lo que hace falta: a veces lo mejor
onFinish = { [service] in service.log("fin") }`,
            },
            "La tercera evita el problema de raíz: si no usas `self`, no lo capturas.",
          ],
        },
        {
          title: "Tareas: temporal o para siempre",
          blocks: [
            {
              terms: [
                [
                  "Task { await load() }",
                  "Retiene `self` hasta que termina. Suele ser correcto: dura poco.",
                ],
                [
                  "Un bucle sin fin",
                  "Lo retiene para siempre. Aquí sí hace falta `weak` y cancelar.",
                ],
                ["for await x in stream", "Igual que un bucle: dura lo que dure la secuencia."],
              ],
            },
            "Poner `[weak self]` en todas las tareas no es más seguro: puede hacer que un guardado no se complete porque la pantalla se cerró.",
          ],
        },
        {
          title: "La trampa del guard dentro del bucle",
          blocks: [
            {
              code: String.raw`Task { [weak self] in
    guard let self else { return }   // fuerte durante TODA la tarea
    while !Task.isCancelled {
        refresh()
        try? await Task.sleep(for: .seconds(5))
    }
}`,
            },
            "Se escribió `weak`, pero el `guard` lo vuelve fuerte y el bucle no acaba nunca. Hay fuga igualmente. La solución es recuperar `self` solo un instante en cada vuelta.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`@MainActor
final class Poller {
    private var task: Task<Void, Never>?

    func start() {
        task?.cancel()
        task = Task { [weak self] in
            while !Task.isCancelled {
                guard self?.refresh() != nil else { return }
                try? await Task.sleep(for: .seconds(5))
            }
        }
    }
    func stop() { task?.cancel(); task = nil }

    private func refresh() { print("actualizando") }

    deinit {
        task?.cancel()
        print("Poller liberado")
    }
}`,
        },
        "`self?.refresh()` retiene el objeto solo durante esa llamada, no mientras duerme. Si ya no existe, devuelve `nil` y el bucle termina. En SwiftUI, un `.task` con el bucle suele ser aún más sencillo.",
      ],
    },
    {
      id: "memory-graph",
      title: "Depurar fugas en Xcode",
      summary: "El Memory Graph muestra los objetos vivos y quién los retiene. Instruments permite ver la memoria a lo largo del tiempo.",
      origin: [
        "Una fuga no rompe nada a la vista. La app funciona, solo que cada vez ocupa más, y al cabo de un rato iOS la cierra. Leer el código en busca de ciclos es lento, porque el ciclo suele pasar por varios archivos.",
        "Xcode puede congelar la app y dibujar todos los objetos vivos y quién retiene a cada uno. Ese dibujo es el **grafo de memoria**: puntos (objetos) unidos por flechas (referencias). Si cierras una pantalla y su objeto sigue ahí, sigues las flechas hacia atrás hasta encontrar a quien no lo ha soltado.",
      ],
      goal: "Encontrar en Xcode quién mantiene vivo un objeto que debería haberse liberado.",
      bridge: "Hace el papel de la pestaña Memory de Chrome o de un volcado de memoria en Java.",
      steps: [
        "Ejecuta la app y abre y cierra la pantalla cinco veces.",
        "Pulsa Debug Memory Graph en la barra de depuración.",
        "Busca tu clase: ¿hay una o cinco?",
        "Selecciona una y sigue las flechas que la retienen.",
        "Corrige y repite la misma prueba.",
      ],
      example: "Un truco para sospechar de una fuga antes de abrir herramientas: imprimir al crear y al liberar. Si al salir de la pantalla no aparece el signo menos, algo la sigue reteniendo.",
      code: String.raw`// Ayuda rápida durante el desarrollo:
final class DetailModel {
    init() { print("DetailModel +") }
    deinit { print("DetailModel -") }
}
// Al entrar y salir cinco veces deberías ver
// tantos "-" como "+", salvo cachés intencionadas.`,
      mistake: "Buscar solo fugas marcadas en morado. Un objeto retenido por una caché que nunca se vacía también es un problema, aunque sea alcanzable.",
      exercise: "Documenta tu ciclo provocado con una captura de antes y otra de después.",
      quiz: {
        question: "Cierras una pantalla cinco veces y hay cinco modelos vivos. Significa que:",
        options: ["Es normal", "Algo los sigue reteniendo", "Falta memoria"],
        answer: 1,
        why: "Sigue la cadena de referencias hasta encontrar quién los retiene.",
      },
      deep: [
        {
          title: "Dos problemas parecidos",
          blocks: [
            {
              terms: [
                [
                  "Fuga",
                  "Nadie puede llegar al objeto, pero sigue vivo. Es un ciclo. Xcode suele marcarlo.",
                ],
                [
                  "Memoria abandonada",
                  "Alguien lo retiene sin necesidad, como una caché sin límite. Ninguna herramienta puede saber que sobra.",
                ],
              ],
            },
            "Por eso no basta con que no haya avisos. Tienes que comparar cuántos objetos hay con cuántos esperabas.",
          ],
        },
        {
          title: "El método de repetir",
          blocks: [
            {
              list: [
                "Lleva la app a un punto de partida.",
                "Haz una acción de ida y vuelta: abrir y cerrar el detalle.",
                "Repítela cinco veces.",
                "Mira cuántos `DetailModel` hay. Lo esperado es cero, o uno si algo lo conserva a propósito.",
                "Si hay cinco, se queda uno por cada visita.",
              ],
            },
            "Repetir es la clave: una sola vez puede ser una caché legítima; cinco veces es un patrón.",
          ],
        },
        {
          title: "Leer el grafo",
          blocks: [
            {
              terms: [
                [
                  "Panel izquierdo",
                  "Clases y número de instancias. Filtra por el nombre de tu módulo.",
                ],
                ["Centro", "El objeto elegido y quién lo retiene. Se lee hacia la izquierda."],
                ["Línea gruesa", "Referencia fuerte. Las débiles se ven más claras."],
                ["Panel derecho", "Dónde se creó, si activas Malloc Stack Logging en el scheme."],
              ],
            },
            "Sigue la cadena hasta encontrar una referencia que no debería existir. Suele ser una closure, un temporizador, un delegado sin `weak` o un singleton.",
          ],
        },
        {
          title: "Instruments para ver la evolución",
          blocks: [
            "En Allocations, pulsa Mark Generation después de cada repetición. Cada marca enseña lo que se creó y sigue vivo. Si todas crecen igual, tienes la fuga acotada.",
            "La memoria total del panel de Xcode engaña: el sistema conserva espacio por si acaso. Que no baje al instante no demuestra una fuga.",
          ],
        },
        {
          title: "Una prueba automática",
          blocks: [
            "Puedes proteger lo que has arreglado con un test que compruebe que el objeto se libera:",
            {
              code: String.raw`@MainActor
@Test func elModeloSeLibera() async {
    weak var reference: ExpensesModel?
    do {
        let model = ExpensesModel(service: StubService(result: .success([])))
        reference = model
        await model.load()
    }
    #expect(reference == nil)
}`,
            },
          ],
        },
      ],
      solution: [
        "Una plantilla para documentarlo, útil también como material de entrevista:",
        {
          terms: [
            ["Síntoma", "Tras abrir y cerrar el detalle cinco veces, hay 5 `DetailModel`."],
            ["Cadena", "`DetailModel` → `onFinish` → contexto de la closure → `DetailModel`."],
            ["Causa", "La closure guardada usaba `self` con fuerza."],
            ["Arreglo", "`[weak self]` en la captura."],
            ["Prueba", "0 instancias tras repetirlo, y un test que lo protege."],
          ],
        },
        "Contar un caso real, con su cadena y su prueba, vale más en una entrevista que recitar la definición de retain cycle.",
      ],
    },
    {
      id: "mainactor",
      title: "MainActor y Sendable",
      summary: "La interfaz se actualiza en el actor principal. `Sendable` marca los valores que pueden cruzar entre tareas sin riesgo de carreras de datos.",
      origin: [
        "Un teléfono hace varias cosas a la vez, repartidas en **hilos**. Si dos hilos cambian el mismo dato a la vez, el resultado es imprevisible: es una **carrera de datos**. Estos fallos aparecen una de cada mil veces, y casi nunca cuando miras. Además, la pantalla solo puede tocarse desde un hilo, el principal.",
        "Un **actor** es como una ventanilla: atiende de uno en uno a quien quiera tocar sus datos. **`MainActor`** es la ventanilla de la interfaz. **`Sendable`** es la etiqueta de los datos que pueden pasar de un hilo a otro sin riesgo. Con Swift 6, el compilador comprueba todo esto antes de ejecutar.",
      ],
      goal: "Decir en qué actor se ejecuta una línea y mover un trabajo pesado fuera del principal.",
      bridge: "JavaScript tiene un solo hilo para tu código. Java te deja compartir y equivocarte; Swift 6 detecta muchas carreras al compilar.",
      steps: [
        "Marca los modelos de interfaz con `@MainActor`.",
        "Pasa structs inmutables entre tareas.",
        "Usa un `actor` para estado compartido fuera de la interfaz.",
        "Mira el ajuste de aislamiento por defecto: los proyectos recientes de Xcode suelen usar MainActor.",
        "Lee el aviso antes de silenciarlo.",
      ],
      example: "Una caché que pueden usar varias tareas a la vez. El `actor` atiende las peticiones de una en una, sin bloqueos escritos a mano. Por eso desde fuera hace falta `await`.",
      code: String.raw`actor ImageCache {
    private var storage: [URL: Data] = [:]

    func data(for url: URL) -> Data? { storage[url] }
    func insert(_ data: Data, for url: URL) { storage[url] = data }
}

let cache = ImageCache()
let image = await cache.data(for: url)   // acceso serializado`,
      mistake: "Usar `@unchecked Sendable` para quitar el aviso. Le prometes al compilador una seguridad que nadie comprueba.",
      exercise: "Convierte una caché escrita como clase en un `actor` y mira qué llamadas necesitan `await`.",
      quiz: {
        question: "¿Qué protege un actor?",
        options: ["La interfaz", "Los datos en disco", "Su estado mutable frente a accesos simultáneos"],
        answer: 2,
        why: "Solo una tarea a la vez accede a su estado. Pero tras un await interno, pudo cambiar.",
      },
      deep: [
        {
          title: "Qué es una carrera de datos",
          blocks: [
            "Dos hilos tocan la misma variable a la vez y al menos uno escribe. El resultado depende del azar: funciona mil veces y falla una, sin poder reproducirlo. En Java lo evitabas con `synchronized`; en Swift, el compilador ayuda a evitarlo.",
            {
              terms: [
                ["Actor", "Un objeto que atiende de uno en uno a quien quiere tocar su estado."],
                [
                  "@MainActor",
                  "Un actor único y global, ligado al hilo principal: el de la interfaz.",
                ],
                ["Sendable", "Una etiqueta: este tipo puede pasar entre actores sin peligro."],
                ["nonisolated", "Esto no pertenece a ningún actor."],
              ],
            },
          ],
        },
        {
          title: "Qué es Sendable y por qué",
          blocks: [
            {
              list: [
                "**Structs y enums** con contenido `Sendable`: sí, porque se copian. En tipos públicos debes declararlo.",
                "**Actores:** sí, se protegen solos.",
                "**Clases finales** con todo `let` y contenido `Sendable`: pueden serlo, declarándolo.",
                "**Clases con `var`:** no, salvo que estén aisladas en un actor.",
              ],
            },
            "Vuelve a aparecer la ventaja de modelar con structs: tus datos ya pueden viajar.",
          ],
        },
        {
          title: "Leer el error más común",
          blocks: [
            "«Sending 'x' risks causing data races» significa que pasas algo no seguro a otra tarea mientras quizá lo sigues usando. Por orden de preferencia:",
            {
              list: [
                "Convierte el tipo en un struct inmutable.",
                "Aísla la clase con `@MainActor` si es de interfaz.",
                "Conviértela en un `actor` si es estado compartido.",
                "Pasa solo el dato que hace falta, no el objeto entero.",
              ],
            },
          ],
        },
        {
          title: "El aislamiento por defecto",
          blocks: [
            "Los proyectos nuevos de Xcode recientes suelen aislar en `MainActor` todo lo que no diga otra cosa. Es razonable: la mayor parte de una app es interfaz, y empiezas sin concurrencia accidental. Compruébalo en Build Settings, en Default Actor Isolation.",
            "Los paquetes Swift no lo activan por defecto. Por eso el mismo código puede compilar en la app y dar avisos en `ExpensesCore`.",
          ],
        },
        {
          title: "Los actores permiten reentrar",
          blocks: [
            "Esta caché tiene un fallo sutil. Dos llamadas para la misma URL pueden descargar dos veces, porque durante el `await` el actor atiende a otros:",
            {
              code: String.raw`actor ImageLoader {
    private var cache: [URL: Data] = [:]
    private var running: [URL: Task<Data, any Error>] = [:]

    func load(_ url: URL) async throws -> Data {
        if let data = cache[url] { return data }
        if let task = running[url] { return try await task.value }

        let task = Task { try await URLSession.shared.data(from: url).0 }
        running[url] = task
        defer { running[url] = nil }
        let data = try await task.value
        cache[url] = data
        return data
    }
}`,
            },
            "Guardar la tarea en curso lo resuelve: la segunda llamada espera a la primera. Lo que se apunta **antes** del `await` ya lo ven los demás.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// Antes: cualquier hilo puede tocar el diccionario
final class UnsafeCache {
    var storage: [URL: Data] = [:]
}

// Después
actor SafeCache {
    private var storage: [URL: Data] = [:]
    func value(for url: URL) -> Data? { storage[url] }
    func store(_ data: Data, for url: URL) { storage[url] = data }
}

let cache = SafeCache()
await cache.store(data, for: url)          // desde fuera: await
let saved = await cache.value(for: url)    // desde fuera: await`,
        },
        "Dentro del actor no hace falta `await` para usar `storage`: ya estás en su turno. Desde fuera siempre, porque quizá haya que esperar. Y no hagas públicas las propiedades modificables: mejor métodos con intención.",
      ],
    },
    {
      id: "keychain",
      title: "Keychain",
      summary: "Es el almacén cifrado del sistema para secretos. `UserDefaults` es para preferencias y no está pensado para guardar tokens.",
      origin: [
        "Al iniciar sesión, el servidor te da un **token**: una clave que demuestra quién eres sin volver a pedir la contraseña. Quien lo consiga puede hacerse pasar por ti. `UserDefaults`, el sitio habitual para guardar preferencias, lo deja en un archivo sin protección especial.",
        "Apple ofrece un almacén cifrado para secretos, el **Keychain** (llavero), que nació en el Mac y es donde el sistema guarda contraseñas. Su interfaz es antigua y está en C, por eso parece tan distinta del resto: llenas un diccionario con lo que quieres y recibes un código numérico. Lo normal es envolverla una vez en un tipo propio.",
      ],
      goal: "Guardar, leer y borrar un token en el Keychain, y tratar el código de error que devuelve.",
      bridge: "`UserDefaults` equivale a AsyncStorage y Keychain a `expo-secure-store`, que en iOS lo usa por debajo.",
      steps: [
        "Identifica el dato con servicio y cuenta.",
        "Borra el valor anterior y guarda el nuevo.",
        "Comprueba siempre el `OSStatus`.",
        "Elige cuándo es accesible.",
        "Bórralo al cerrar sesión.",
      ],
      example: "Guarda, lee y borra un único token. Las tres operaciones comparten `base`, que identifica el dato. La API es antigua y devuelve un código numérico: hay que comprobarlo siempre.",
      code: String.raw`import Foundation
import Security

struct KeychainError: Error { let status: OSStatus }

struct TokenStore {
    private var base: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: "com.ejemplo.gastos",
         kSecAttrAccount as String: "token"]
    }

    func save(_ token: String) throws {
        try delete()
        var item = base
        item[kSecValueData as String] = Data(token.utf8)
        item[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        let status = SecItemAdd(item as CFDictionary, nil)
        guard status == errSecSuccess else { throw KeychainError(status: status) }
    }

    func load() -> String? {
        var query = base
        query[kSecReturnData as String] = true
        var result: AnyObject?
        guard SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess,
              let data = result as? Data else { return nil }
        return String(decoding: data, as: UTF8.self)
    }

    func delete() throws {
        let status = SecItemDelete(base as CFDictionary)
        guard status == errSecSuccess || status == errSecItemNotFound else {
            throw KeychainError(status: status)
        }
    }
}`,
      mistake: "Suponer que desinstalar la app borra el Keychain. El dato puede seguir ahí al reinstalar, así que valida siempre el token.",
      exercise: "Añade un protocolo para `TokenStore` y una versión en memoria para los tests.",
      quiz: {
        question: "¿Dónde guardas el modo de ordenar la lista?",
        options: ["Keychain", "En el token", "UserDefaults"],
        answer: 2,
        why: "No es un secreto: es una preferencia.",
      },
      deep: [
        {
          title: "Qué guardar en cada sitio",
          blocks: [
            {
              terms: [
                ["Keychain", "Secretos pequeños: tokens, claves, contraseñas."],
                ["UserDefaults", "Preferencias: orden de la lista, último filtro."],
                [
                  "Archivos o SwiftData",
                  "Contenido: gastos, imágenes. iOS también los cifra con el bloqueo del dispositivo.",
                ],
                ["Memoria", "Lo que no necesita sobrevivir al cierre."],
              ],
            },
            "`UserDefaults` es un archivo de preferencias sin un cifrado propio para secretos. Puede acabar en copias de seguridad y leerse con acceso al dispositivo.",
          ],
        },
        {
          title: "Una API antigua, entendida",
          blocks: [
            "Keychain usa diccionarios porque su API es de C. Es como una tabla con filas, y cada diccionario es una consulta:",
            {
              terms: [
                ["kSecClass", "El tipo de fila: aquí, una contraseña genérica."],
                ["kSecAttrService", "De quién es: normalmente, el identificador de la app."],
                ["kSecAttrAccount", "Qué dato: `token`, `refresh`."],
                ["kSecValueData", "El secreto, como `Data`."],
                ["kSecReturnData", "En una lectura: devuélveme el contenido."],
              ],
            },
            "Servicio y cuenta forman la clave única. Si añades dos veces la misma, obtienes `errSecDuplicateItem`. Por eso el ejemplo borra antes de guardar.",
          ],
        },
        {
          title: "Los códigos que verás",
          blocks: [
            {
              terms: [
                ["errSecSuccess", "Todo bien."],
                ["errSecItemNotFound", "No existe. Al leer o borrar, suele ser normal."],
                ["errSecDuplicateItem", "Ya había uno: actualiza o borra antes."],
                [
                  "errSecInteractionNotAllowed",
                  "El iPhone está bloqueado y tu opción de acceso no lo permite.",
                ],
              ],
            },
            "`SecCopyErrorMessageString(status, nil)` traduce el número a un texto para depurar.",
          ],
        },
        {
          title: "Cuándo se puede leer",
          blocks: [
            {
              terms: [
                ["WhenUnlocked", "Solo con el iPhone desbloqueado. Buena opción por defecto."],
                [
                  "AfterFirstUnlock",
                  "Tras el primer desbloqueo. Necesaria si trabajas en segundo plano.",
                ],
                ["…ThisDeviceOnly", "No pasa a otro dispositivo al restaurar una copia."],
              ],
            },
          ],
        },
        {
          title: "Límites reales",
          blocks: [
            "Protege frente a otras apps y a quien encuentre el iPhone bloqueado. No protege frente a tu propio código si registra el token, ni garantiza nada en un dispositivo comprometido. Usa tokens de vida corta y permite revocarlos desde el servidor.",
            "El dato puede sobrevivir a desinstalar la app. Si no quieres heredar una sesión antigua, guarda una marca en `UserDefaults`, que sí se borra. Si al arrancar no está, limpia el Keychain.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`protocol TokenStoring {
    func load() -> String?
    func save(_ token: String) throws
    func delete() throws
}

extension TokenStore: TokenStoring {}      // ya cumple los tres métodos

final class MemoryTokenStore: TokenStoring {
    private(set) var token: String?
    init(token: String? = nil) { self.token = token }

    func load() -> String? { token }
    func save(_ token: String) throws { self.token = token }
    func delete() throws { token = nil }
}`,
        },
        "La versión en memoria es una clase porque debe conservar los cambios al compartirla. Con un struct, cada quien tendría su copia y los métodos deberían ser `mutating`.",
      ],
    },
    {
      id: "sesion",
      title: "Flujo de sesión",
      summary: "La app está comprobando, sin sesión o con sesión. La raíz pinta una cosa u otra según ese único estado.",
      origin: [
        "La app tiene que recordar quién eres entre un uso y otro, enseñar el login si no lo sabe y reaccionar si el permiso caduca. Si cada pantalla lo comprueba por su cuenta, alguna se olvidará.",
        "La **sesión** es ese dato único: hay alguien dentro o no. Se guarda en un solo objeto que decide qué se ve al abrir la app. Verás un tercer estado, «comprobando»: el momento en que se lee el token guardado. Sin él, el login parpadea un instante aunque ya hubieras entrado.",
      ],
      goal: "Restaurar la sesión al arrancar, cerrarla ante un 401 y enseñar siempre la pantalla correcta.",
      bridge: "Es el guard de rutas de React, pero no rediriges: cambia el estado y cambia el árbol de vistas.",
      steps: [
        "Modela los estados con un enum.",
        "Al arrancar, busca el token.",
        "Tras el login, guarda el token y cambia el estado.",
        "Ante un 401, borra el token y vuelve al login.",
        "Mantén esta lógica en un solo sitio.",
      ],
      example: "Un modelo con tres estados: comprobando, fuera y dentro. Cada función actualiza primero el Keychain y después el estado, y la raíz de la app decide qué pantalla mostrar con un `switch`.",
      code: String.raw`@MainActor @Observable
final class SessionModel {
    enum State { case checking, signedOut, signedIn }
    private(set) var state: State = .checking
    private let store = TokenStore()

    func restore() {
        state = store.load() == nil ? .signedOut : .signedIn
    }
    func signIn(token: String) throws {
        try store.save(token)
        state = .signedIn
    }
    func signOut() {
        try? store.delete()
        state = .signedOut
    }
}

// En la raíz:
// switch session.state { case .checking: ProgressView() ... }`,
      mistake: "Abrir el login encima de la app con una hoja. Las pantallas privadas siguen vivas debajo, con datos de la sesión anterior.",
      exercise: "Haz que un 401 en cualquier petición cierre la sesión una sola vez.",
      quiz: {
        question: "¿Qué debe pasar ante un 401?",
        options: [
          "Mostrar un error genérico y seguir",
          "Limpiar la sesión y volver al login",
          "Reintentar sin fin",
        ],
        answer: 1,
        why: "La credencial ya no vale. Más adelante podrás añadir renovación de token.",
      },
      deep: [
        {
          title: "La sesión como máquina de estados",
          blocks: [
            "Hay pocos estados y pocas formas de pasar de uno a otro. Dibujarlo antes de programar evita casi todos los fallos:",
            {
              terms: [
                ["checking → signedIn", "Había un token guardado."],
                ["checking → signedOut", "No había ninguno."],
                ["signedOut → signedIn", "Login correcto."],
                ["signedIn → signedOut", "Cierre voluntario, 401 o cuenta borrada."],
              ],
            },
            "`checking` existe para no enseñar el login durante un instante a quien ya tiene sesión.",
          ],
        },
        {
          title: "La raíz decide",
          blocks: [
            {
              code: String.raw`struct RootView: View {
    @State private var session = SessionModel()

    var body: some View {
        Group {
            switch session.state {
            case .checking: ProgressView()
            case .signedOut: LoginView(session: session)
            case .signedIn: MainView(session: session)
            }
        }
        .task { session.restore() }
    }
}`,
            },
            "Al pasar a `signedOut`, SwiftUI elimina `MainView` con todo su estado. No quedan datos de la persona anterior en memoria, siempre que los modelos vivan dentro de esa rama.",
          ],
        },
        {
          title: "El login completo",
          blocks: [
            {
              code: String.raw`@MainActor @Observable
final class LoginModel {
    var email = ""
    var password = ""
    private(set) var isLoading = false
    private(set) var message: String?

    private let auth: any AuthService
    private let session: SessionModel
    init(auth: any AuthService, session: SessionModel) {
        self.auth = auth; self.session = session
    }

    func submit() async {
        guard !isLoading else { return }          // evita el doble toque
        isLoading = true; message = nil
        defer { isLoading = false }
        do {
            let token = try await auth.login(email: email, password: password)
            try session.signIn(token: token)
            password = ""
        } catch APIError.unauthorized {
            message = "El correo o la contraseña no son correctos."
        } catch {
            message = "No se ha podido iniciar sesión. Inténtalo de nuevo."
        }
    }
}`,
            },
            "No digas cuál de los dos datos está mal: revelaría qué correos tienen cuenta. En los campos, usa `.textContentType(.username)` y `.password` para que funcione el autorrelleno.",
          ],
        },
        {
          title: "Tener token no es tener sesión",
          blocks: [
            "El token guardado puede haber caducado. No hace falta validarlo al arrancar: entra, y si la primera petición devuelve 401, cierra la sesión. Así la app abre rápido y funciona sin conexión.",
          ],
        },
        {
          title: "Qué limpiar al salir",
          blocks: [
            {
              list: [
                "El token del Keychain.",
                "Los datos locales de esa persona.",
                "Las cachés de imágenes privadas.",
                "El registro de notificaciones en el servidor.",
                "El token en el servidor, si admite revocarlo.",
              ],
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// En SessionModel
func handleUnauthorized() {
    guard state == .signedIn else { return }   // las demás no hacen nada
    signOut()
}

// Una envoltura común para las llamadas de los modelos
func authorized<T>(_ operation: () async throws -> T) async throws -> T {
    do {
        return try await operation()
    } catch APIError.unauthorized {
        handleUnauthorized()
        throw APIError.unauthorized
    }
}`,
        },
        "Como `SessionModel` está en `@MainActor`, las llamadas entran de una en una. La primera cambia el estado y las siguientes salen en el `guard`. Sin actor, cinco respuestas 401 podrían cerrar la sesión cinco veces.",
      ],
    },
    {
      id: "tests-sesion",
      title: "Tests de la sesión",
      summary: "Pruebas las transiciones: qué ocurre al entrar, al fallar y al caducar. Inyecta red y almacén para no tocar el Keychain real.",
      origin: [
        "El login es la puerta de la app: si falla, nada más importa. Y sus casos delicados, como un token caducado o una red que se corta a mitad, son difíciles de provocar a mano.",
        "Con dobles los provocas a voluntad. Aquí hay dos piezas que sustituir: el servidor y el Keychain. Se prueba el **comportamiento**, lo que alguien notaría desde fuera («si la contraseña es incorrecta, no se guarda ningún token»), y no los pasos internos, que pueden cambiar sin que nada se rompa.",
      ],
      goal: "Probar entrada, fallo y caducidad de la sesión sin red ni Keychain reales.",
      bridge: "Igual que probar un servicio de Spring con sus dos repositorios simulados.",
      steps: [
        "Extrae el protocolo `TokenStoring`.",
        "Inyéctalo en `SessionModel`.",
        "Crea la versión en memoria.",
        "Prueba cada transición por separado.",
        "Comprueba también que el token se ha borrado.",
      ],
      example: "Un almacén que guarda el token en una variable sustituye al Keychain. El test entra, cierra la sesión y comprueba dos cosas: que el token se ha borrado y que el estado es el correcto.",
      code: String.raw`protocol TokenStoring {
    func load() -> String?
    func save(_ token: String) throws
    func delete() throws
}

final class MemoryTokenStore: TokenStoring {
    var token: String?
    func load() -> String? { token }
    func save(_ token: String) throws { self.token = token }
    func delete() throws { token = nil }
}

// Cambia SessionModel para recibir: init(store: any TokenStoring)
@MainActor
@Test func cerrarSesionBorraElToken() throws {
    let store = MemoryTokenStore()
    let session = SessionModel(store: store)
    try session.signIn(token: "abc")

    session.signOut()

    #expect(store.token == nil)
    #expect(session.state == .signedOut)
}`,
      mistake: "Comprobar qué métodos se llaman en vez del resultado. El test se rompe al refactorizar aunque todo funcione.",
      exercise: "Prueba que un login fallido no deja ningún token guardado.",
      quiz: {
        question: "¿Qué comprobación es más útil?",
        options: [
          "Que no queda token y el estado es signedOut",
          "Que se llamó a delete una vez",
          "Que el método es corto",
        ],
        answer: 0,
        why: "Comprueba lo observable, no los pasos internos.",
      },
      deep: [
        {
          title: "Probar transiciones, no métodos",
          blocks: [
            "Convierte la tabla de estados en tests. Cada fila tiene un estado inicial, un suceso y un resultado. Si falta un test para una fila, sabes exactamente qué no está cubierto.",
            {
              terms: [
                ["Arranque con token", "`signedIn`"],
                ["Arranque sin token", "`signedOut`"],
                ["Login correcto", "`signedIn` y token guardado"],
                ["Login fallido", "`signedOut` y nada guardado"],
                ["401 con sesión", "`signedOut` y token borrado"],
                ["401 sin sesión", "Sin cambios"],
              ],
            },
          ],
        },
        {
          title: "Preparar el modelo para poder probarlo",
          blocks: [
            "La versión inicial creaba `TokenStore()` por dentro, así que un test tocaría el Keychain real. Con la dependencia en el `init`, el test decide:",
            {
              code: String.raw`@MainActor @Observable
final class SessionModel {
    enum State { case checking, signedOut, signedIn }
    private(set) var state: State = .checking
    private let store: any TokenStoring

    init(store: any TokenStoring = TokenStore()) { self.store = store }
    // restore, signIn y signOut no cambian
}`,
            },
            "El valor por defecto mantiene cómoda la app: `SessionModel()` sigue funcionando.",
          ],
        },
        {
          title: "Agrupar con una suite",
          blocks: [
            {
              code: String.raw`@MainActor
@Suite("Sesión")
struct SessionTests {
    let store = MemoryTokenStore(token: "abc")

    @Test func restauraLaSesion() {
        let session = SessionModel(store: store)
        session.restore()
        #expect(session.state == .signedIn)
    }

    @Test func salirBorraElToken() {
        let session = SessionModel(store: store)
        session.restore()
        session.signOut()
        #expect(session.state == .signedOut)
        #expect(store.token == nil)
    }
}`,
            },
            "Swift Testing crea una instancia de la suite por cada test, así que cada uno recibe un `store` nuevo. No hay orden ni restos del anterior.",
          ],
        },
        {
          title: "Probar que algo falla al guardar",
          blocks: [
            "¿Y si el Keychain rechaza el token? Un almacén que siempre lanza error te lo enseña:",
            {
              code: String.raw`struct BrokenStore: TokenStoring {
    struct Failure: Error {}
    func load() -> String? { nil }
    func save(_ token: String) throws { throw Failure() }
    func delete() throws {}
}

@MainActor
@Test func siNoSeGuardaNoHaySesion() {
    let session = SessionModel(store: BrokenStore())
    #expect(throws: BrokenStore.Failure.self) {
        try session.signIn(token: "abc")
    }
    #expect(session.state != .signedIn)
}`,
            },
            "Funciona porque `signIn` guarda primero y cambia el estado después. Si alguien invierte las dos líneas, este test lo detecta.",
          ],
        },
        {
          title: "Lo que has conseguido con la fase 1",
          blocks: [
            "Tienes estado, red, memoria y seguridad cubiertos por tests que corren en segundos. Es el tipo de proyecto que puedes enseñar en una entrevista y defender línea a línea.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`protocol AuthService: Sendable {
    func login(email: String, password: String) async throws -> String
}

struct StubAuth: AuthService {
    let result: Result<String, APIError>
    func login(email: String, password: String) async throws -> String {
        try result.get()
    }
}

@MainActor
@Test func loginFallidoNoGuardaToken() async {
    let store = MemoryTokenStore()
    let session = SessionModel(store: store)
    session.restore()
    let login = LoginModel(auth: StubAuth(result: .failure(.unauthorized)),
                           session: session)

    await login.submit()

    #expect(store.token == nil)
    #expect(session.state == .signedOut)
    #expect(login.message != nil)
    #expect(login.isLoading == false)
}`,
        },
        "La última comprobación parece menor, pero detecta un fallo real: un botón que se queda cargando para siempre tras un error.",
      ],
    },
  ],
  project: [
    "Provoca un retain cycle y arréglalo",
    "Guarda el token en Keychain",
    "Restaura la sesión al arrancar",
    "Cierra la sesión al recibir un 401",
    "Prueba login correcto, fallido y caducado",
    "Escribe el README y graba un vídeo corto",
  ],
  interview: [
    {
      question: "¿Cuándo eliges struct y cuándo class?",
      answer: "Struct por defecto, para datos con semántica de valor. Class cuando necesito identidad compartida, ciclo de vida con deinit o herencia. Con struct evito cambios inesperados desde otro sitio.",
    },
    {
      question: "¿Qué es un retain cycle y cuándo usas weak?",
      answer: "Dos o más objetos se retienen con referencias fuertes y nunca llegan a cero. Uso weak en la referencia que no expresa propiedad, como un delegado o un self capturado por una closure que él mismo guarda.",
    },
    {
      question: "¿En qué se diferencian @State, @Binding y @Observable?",
      answer: "@State guarda un dato cuyo dueño es la vista. @Binding da lectura y escritura sobre un dato de otro. @Observable hace que SwiftUI pueda seguir las propiedades de una clase.",
    },
    {
      question: "¿Qué ocurre con .task cuando desaparece la vista?",
      answer: "SwiftUI cancela la tarea. La cancelación es cooperativa: URLSession la respeta y mi código debe comprobarla. No la muestro como un error.",
    },
    {
      question: "¿Por qué pones el cliente de API detrás de un protocolo?",
      answer: "Para que el modelo dependa de lo que necesita y no de la red. Así puedo sustituirlo en tests y previsualizaciones y probar cada fallo.",
    },
    {
      question: "¿Por qué guardas el token en Keychain?",
      answer: "Porque es un secreto. Keychain lo cifra y controla cuándo es accesible; UserDefaults es para preferencias. Lo borro al cerrar sesión y lo valido, porque puede sobrevivir a una reinstalación.",
    },
  ],
};
