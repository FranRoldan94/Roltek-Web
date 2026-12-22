import type { GuideSection } from "@/types/guide";

export const module1: GuideSection = {
  id: "module-1",
  phase: 1,
  label: "Módulo 1",
  short: "Swift",
  title: "Piensa en Swift",
  intro: "Construyes el núcleo de una app de gastos, sin interfaz. Al terminar tendrás un paquete con modelos, cálculos y tests.",
  requires: "Saber programar en otro lenguaje. Un Mac con Xcode.",
  ready: "Escribes un modelo con sus tests sin copiar código y explicas cuándo usar un struct y cuándo una clase.",
  lessons: [
    {
      id: "xcode",
      title: "Xcode y tu primer arranque",
      summary: "Xcode reúne editor, compilador, simulador y depurador. Un `target` es un producto que se compila, un `scheme` dice qué ejecutar y la firma demuestra a tu iPhone quién ha creado la app.",
      origin: [
        "Un iPhone no ejecuta texto: ejecuta una app compilada, firmada y empaquetada. Apple reúne en **Xcode** todo lo que lleva del texto a esa app, así que es la puerta de entrada obligada. Haría el papel de tu editor, de Vite o Maven y de las herramientas del navegador, juntos.",
        "Tres palabras que verás siempre. El **proyecto** es la carpeta con tus archivos. Un **target** es cada cosa que se fabrica con ellos: la app, sus tests. Un **scheme** es la receta que usa el botón ▶: qué target compilar y cómo ejecutarlo.",
      ],
      goal: "Instalar tu app en un iPhone, detenerla en una línea y leer el valor de una variable en la consola.",
      bridge: "El target se parece a un módulo de Maven con su propio artefacto. Con Expo, casi todo esto lo hacía EAS por ti.",
      steps: [
        "Crea un proyecto: iOS, App, con interfaz SwiftUI.",
        "En Signing & Capabilities, elige tu equipo con tu Apple ID.",
        "Conecta el iPhone y activa el modo desarrollador en Ajustes, Privacidad y seguridad.",
        "Elige el iPhone como destino y pulsa Cmd+R.",
        "Pon un punto de interrupción pulsando en el número de línea y vuelve a ejecutar.",
      ],
      example: "La app más pequeña posible. `@main` marca por dónde arranca, `App` describe la aplicación y `WindowGroup` crea su ventana. Lo único que se ve en pantalla es el `Text`.",
      code: String.raw`import SwiftUI

@main
struct GastosApp: App {
    var body: some Scene {
        WindowGroup {
            Text("Hola, iPhone")
        }
    }
}`,
      mistake: "Probar solo en el simulador. El rendimiento, el teclado y la red se comportan distinto en un teléfono real.",
      exercise: "Cambia el texto, ejecuta en el iPhone y haz tu primer commit.",
      quiz: {
        question: "¿Qué controla un scheme?",
        options: [
          "Qué se compila y ejecuta, y con qué configuración",
          "El color de la app",
          "La versión de Swift instalada",
        ],
        answer: 0,
        why: "El scheme une targets, acciones (ejecutar, probar, archivar) y configuración.",
      },
      deep: [
        {
          title: "Qué ocurre cuando pulsas Cmd+R",
          blocks: [
            "Xcode no «abre» tu código: lo transforma en un paquete `.app` y lo instala. Saber qué paso falla te ahorra horas.",
            {
              list: [
                "**Compilar:** cada archivo Swift se convierte en código máquina para la arquitectura de destino. Aquí aparecen los errores de tipos.",
                "**Enlazar:** se une tu código con las librerías y se crea el ejecutable.",
                "**Copiar recursos:** imágenes, textos e `Info.plist` entran en el paquete.",
                "**Firmar:** se sella el paquete con tu certificado.",
                "**Instalar y lanzar:** se copia al dispositivo y el depurador se conecta.",
              ],
            },
          ],
        },
        {
          title: "Las cuatro piezas que se confunden",
          blocks: [
            {
              terms: [
                [
                  "Proyecto",
                  "Contenedor con archivos y ajustes. Es el `.xcodeproj` que ves en la carpeta.",
                ],
                [
                  "Target",
                  "Una receta para crear un producto: la app, sus tests o un widget. Un archivo puede pertenecer a varios targets o a ninguno.",
                ],
                [
                  "Scheme",
                  "Qué targets compilar y con qué configuración al ejecutar, probar o archivar.",
                ],
                [
                  "Configuración",
                  "Debug conserva información para depurar y optimiza poco. Release optimiza y es lo que recibe la gente.",
                ],
              ],
            },
            "Si Xcode dice que no encuentra un tipo que sí existe, mira en el inspector a qué target pertenece ese archivo. Es una de las primeras causas que conviene descartar.",
          ],
        },
        {
          title: "La firma, sin misterio",
          blocks: [
            "iOS solo ejecuta código firmado. Intervienen tu certificado (quién eres), el identificador de la app (cuál es, por ejemplo `com.tunombre.gastos`) y el perfil de aprovisionamiento (qué dispositivos y permisos admite). Con la firma automática, Xcode gestiona los tres.",
            "Con una cuenta gratuita puedes probar en tu iPhone, pero la firma caduca a los pocos días y hay que volver a instalar. Para TestFlight y la App Store necesitas el programa de pago.",
          ],
        },
        {
          title: "Depurar mejor que con print",
          blocks: [
            "Detén la app en un punto de interrupción y usa la consola. Puedes consultar valores sin añadir código ni recompilar.",
            {
              code: String.raw`po expense          // descripción del objeto
p expense.amount    // valor con su tipo
bt                  // cómo se ha llegado hasta aquí`,
            },
            "Haz clic derecho en el punto de interrupción para ponerle una condición, como `amount < 0`. Así solo se detiene en el caso que buscas.",
          ],
        },
      ],
      solution: [
        "Cambia el texto de `Text`, pulsa Cmd+R con el iPhone elegido y guarda el cambio en Git:",
        {
          code: String.raw`git add .
git commit -m "Primera ejecución en iPhone"`,
        },
        "Si el iPhone no aparece, comprueba en este orden: que esté desbloqueado, que hayas aceptado confiar en el Mac, que el modo desarrollador esté activo y que su versión de iOS no sea inferior a la mínima del proyecto.",
      ],
    },
    {
      id: "tipos",
      title: "Constantes, variables y tipos",
      summary: "`let` crea un valor que no se reasigna y `var` uno que sí. Swift deduce el tipo, pero este queda fijo al compilar y no hay conversiones numéricas implícitas.",
      origin: [
        "Muchos errores nacen de un valor que cambió cuando nadie lo esperaba, o de un texto donde debía haber un número. Swift se presentó en 2014 con la idea de detectar esos errores al compilar, antes de que la app llegue a nadie.",
        "Por eso te hace decidir dos cosas al guardar un valor. La primera, si puede cambiar: `let` es una caja cerrada y `var`, una abierta. La segunda, su **tipo**: qué clase de dato cabe dentro. Casi nunca lo escribes, porque Swift lo deduce del valor inicial; eso se llama **inferencia**.",
      ],
      goal: "Elegir entre `Int`, `Double` y `Decimal`, y corregir un error de tipos sin probar al azar.",
      bridge: "`let` de Swift equivale a `const` de JavaScript o `final` de Java. Cuidado: `let` de JavaScript equivale a `var` de Swift.",
      steps: [
        "Escribe todo con `let`.",
        "Cambia a `var` solo cuando el compilador te lo pida.",
        "Anota el tipo si la deducción no es la que quieres.",
        "Convierte de forma explícita: `Double(entero)`.",
        "Usa `Decimal` para dinero y créalo desde texto.",
      ],
      example: "Calcula el coste de dos cafés. Swift deduce el tipo de cada valor, pero no mezcla `Int` y `Decimal`: por eso aparece `Decimal(units)`. Fíjate en la última línea: subir `units` después no recalcula `total`.",
      code: String.raw`import Foundation

let title = "Café"            // String
var units = 2                 // Int
let price = Decimal(string: "1.35") ?? 0
let total = price * Decimal(units)

units += 1
print("\(title): \(total)")   // total no cambia: 2.70`,
      mistake: "Usar `Double` para dinero. Los decimales binarios no representan 0,1 con exactitud y los errores se acumulan.",
      exercise: "Calcula el total de 3 cafés y 2 bocadillos con `Decimal`.",
      quiz: {
        question: "¿Qué equivale a const de JavaScript?",
        options: ["let", "var", "static"],
        answer: 0,
        why: "let impide reasignar el valor.",
      },
      deep: [
        {
          title: "Por qué Swift insiste en let",
          blocks: [
            "Un valor que no cambia es un problema menos: no hay que buscar quién lo modificó ni preocuparse de que dos tareas lo toquen a la vez. Por eso el compilador avisa si usas `var` sin necesidad.",
            "`let` protege cosas distintas según el tipo. Con un struct, congela todo el valor. Con una clase, solo congela la referencia: no puedes apuntar a otro objeto, pero sí cambiar sus propiedades.",
            {
              code: String.raw`struct Point { var x = 0 }
final class Box { var x = 0 }

let point = Point()
// point.x = 5      // no compila: todo el valor es constante

let box = Box()
box.x = 5           // sí compila: la referencia no cambia`,
            },
          ],
        },
        {
          title: "La inferencia ocurre al compilar",
          blocks: [
            "Escribir `let units = 2` no crea una variable de tipo dinámico, como en JavaScript. El compilador decide `Int` y ya no cambia. Anotar el tipo sirve cuando la deducción por defecto no es la que quieres.",
            {
              code: String.raw`let a = 2            // Int
let b = 2.0          // Double
let c: Decimal = 2   // Decimal, por la anotación
let d: [String] = [] // imprescindible: vacío no da pistas`,
            },
          ],
        },
        {
          title: "Por qué no se mezclan los números",
          blocks: [
            "`Int + Double` no compila. Java convertiría en silencio y JavaScript solo tiene un tipo numérico habitual. Swift te obliga a decidir porque la conversión puede perder información.",
            {
              code: String.raw`let units = 3
let weight = 1.5
let total = Double(units) * weight   // 4.5

Int(4.9)            // 4: corta, no redondea
Int((4.9).rounded()) // 5`,
            },
            "Otra diferencia con Java: si un `Int` supera su máximo, Swift detiene la app en vez de dar la vuelta a un número negativo. Un fallo visible es mejor que un dato corrupto.",
          ],
        },
        {
          title: "El dinero, a fondo",
          blocks: [
            "`Double` guarda fracciones en binario, y 0,1 no tiene representación exacta. `Decimal` trabaja en base 10, como `BigDecimal` en Java.",
            {
              code: String.raw`0.1 + 0.2 == 0.3                      // false con Double

let x = Decimal(string: "0.1")!      // en un ejemplo; no en producción
let y = Decimal(string: "0.2")!
x + y == Decimal(string: "0.3")!     // true`,
            },
            "Cuidado con `let p: Decimal = 3.133`: el literal pasa antes por `Double` y puede arrastrar el error. Los enteros no tienen ese problema. Para decimales, crea el valor desde texto.",
            "Otra opción habitual es guardar céntimos en un `Int`. Es simple y exacta, pero debes acordarte de la unidad en todas partes y hay monedas sin dos decimales.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`import Foundation

let coffee = Decimal(string: "1.35") ?? 0
let sandwich = Decimal(string: "3.20") ?? 0

let total = coffee * 3 + sandwich * 2
print(total)   // 10.45`,
        },
        "Aquí `3` y `2` funcionan sin convertir porque son literales, y el compilador puede crearlos como `Decimal`. Si vinieran de una variable `Int`, tendrías que escribir `Decimal(units)`.",
      ],
    },
    {
      id: "funciones",
      title: "Funciones y etiquetas",
      summary: "Los parámetros pueden tener una etiqueta externa, que se lee en la llamada, y un nombre interno. El resultado se lee casi como una frase.",
      origin: [
        "En muchos lenguajes, una llamada como `transfer(50, 3, true)` no dice qué es cada valor: hay que abrir la función para saberlo. Objective-C, el lenguaje anterior de Apple, ya ponía nombre a cada dato en la llamada, y Swift heredó esa costumbre.",
        "Un **parámetro** es el dato que la función espera. Una **etiqueta** es el nombre que escribe quien la llama. Pueden ser distintos: en `func send(to person: String)`, fuera se lee `send(to: \"Ana\")` y dentro usas `person`. El objetivo es que la llamada se lea como una frase.",
      ],
      goal: "Escribir una función que se lea como una frase al llamarla y que descarte los casos inválidos con `guard`.",
      bridge: "Sustituyen al objeto de opciones que pasarías en JavaScript. También hay valores por defecto, que en Java resolverías con sobrecarga.",
      steps: [
        "Escribe `func nombre(etiqueta interno: Tipo) -> Resultado`.",
        "Usa `_` cuando la etiqueta no aporte nada.",
        "Añade valores por defecto a lo opcional.",
        "Usa `guard` para salir pronto si algo no es válido.",
      ],
      example: "Una función que suma importes y resta un descuento. Compara la declaración con las dos llamadas: `of` y `applying` son lo que lee quien la usa, y el descuento se puede omitir porque tiene valor por defecto.",
      code: String.raw`func total(of amounts: [Decimal], applying discount: Decimal = 0) -> Decimal {
    guard !amounts.isEmpty else { return 0 }
    let sum = amounts.reduce(0, +)
    return sum - discount
}

let a = total(of: [10, 5])
let b = total(of: [10, 5], applying: 3)`,
      mistake: "Anidar varios `if`. Con `guard`, el camino principal queda sin sangrar y los casos inválidos se ven arriba.",
      exercise: "Escribe `average(of:)` y decide qué devuelve con una lista vacía.",
      quiz: {
        question: "¿Qué hace guard?",
        options: ["Repite un bloque", "Captura errores", "Exige una condición y, si falla, obliga a salir"],
        answer: 2,
        why: "El else de guard debe abandonar el ámbito: return, throw, continue o break.",
      },
      deep: [
        {
          title: "Dos nombres para cada parámetro",
          blocks: [
            "Swift separa lo que lee quien llama de lo que usa quien implementa. La etiqueta externa explica la llamada y el nombre interno explica el cuerpo.",
            {
              terms: [
                [
                  "func move(from origin: Int, to end: Int)",
                  "Etiquetas `from` y `to`; dentro usas `origin` y `end`.",
                ],
                [
                  "move(from: 1, to: 5)",
                  "La llamada se lee como una frase. Las etiquetas son obligatorias y van en orden.",
                ],
                ["func square(_ n: Int)", "El guion bajo elimina la etiqueta: `square(4)`."],
                [
                  "func greet(name: String)",
                  "Un solo nombre sirve para las dos cosas: `greet(name: \"Ana\")`.",
                ],
              ],
            },
            "Las etiquetas forman parte del nombre: `total(of:)` y `total(in:)` son dos funciones distintas y pueden convivir.",
          ],
        },
        {
          title: "guard: el camino feliz sin sangrar",
          blocks: [
            "Compara las dos versiones. La segunda deja claras las condiciones de entrada y lo importante queda al nivel principal.",
            {
              code: String.raw`// Anidado
func pay(_ amount: Decimal, from account: Account?) -> Bool {
    if let account {
        if amount > 0 {
            return account.withdraw(amount)
        }
    }
    return false
}

// Con guard
func pay(_ amount: Decimal, from account: Account?) -> Bool {
    guard let account else { return false }
    guard amount > 0 else { return false }
    return account.withdraw(amount)
}`,
            },
            "Lo que desenvuelves con `guard let` sigue disponible en el resto de la función. Con `if let` solo existe dentro de sus llaves.",
          ],
        },
        {
          title: "Los parámetros son constantes",
          blocks: [
            "No puedes reasignar un parámetro. Si necesitas modificar el valor de quien llama, existe `inout`, y la llamada lo hace visible con `&`.",
            {
              code: String.raw`func applyDiscount(_ discount: Decimal, to price: inout Decimal) {
    price -= discount
}

var price: Decimal = 20
applyDiscount(5, to: &price)   // price vale 15`,
            },
            "Úsalo poco. Devolver un valor nuevo suele ser más claro y más fácil de probar.",
          ],
        },
        {
          title: "Funciones como valores",
          blocks: [
            "Una función tiene tipo, igual que en JavaScript. `(Int, Int) -> Int` es el tipo de cualquier función que recibe dos enteros y devuelve otro. Por eso puedes escribir `reduce(0, +)`: el operador `+` es una función.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`func average(of amounts: [Decimal]) -> Decimal? {
    guard !amounts.isEmpty else { return nil }
    return amounts.reduce(0, +) / Decimal(amounts.count)
}

average(of: [10, 20])   // 15
average(of: [])         // nil`,
        },
        "Devolver `nil` es mejor que `0`: una media de cero euros es un dato real, y «no hay gastos» es otra cosa. El tipo obliga a quien llama a decidir qué mostrar.",
      ],
    },
    {
      id: "opcionales",
      title: "Opcionales",
      summary: "`String?` significa que hay un texto o no hay nada (`nil`). El compilador te obliga a tratar la ausencia antes de usar el valor.",
      origin: [
        "A veces un dato no existe: una nota sin escribir, una búsqueda sin resultados. Muchos lenguajes lo representan con `null` y dejan que cualquier variable lo contenga. Si olvidas comprobarlo, la app falla en marcha: es el `NullPointerException` de Java o el «undefined is not a function» de JavaScript.",
        "Swift parte de lo contrario: una variable normal siempre tiene valor. Si puede faltar, lo dices con un `?` en el tipo. Imagina una caja que quizá esté vacía: `String?` es la caja, no el texto. **Desenvolver** es abrirla y mirar, y el compilador no te deja usar el contenido sin hacerlo. **`nil`** es el nombre de «vacía».",
      ],
      goal: "Tratar un valor que puede faltar con `if let`, `guard let` o `??`, sin usar `!`.",
      bridge: "Como `string | null` con TypeScript estricto, u `Optional<T>` de Java, pero integrado en el lenguaje.",
      steps: [
        "Declara opcional solo lo que de verdad pueda faltar.",
        "Usa `if let` para actuar cuando exista.",
        "Usa `guard let` si sin él no puedes seguir.",
        "Usa `??` para dar un valor por defecto.",
        "Encadena con `?.`: si algo es `nil`, todo es `nil`.",
      ],
      example: "Dos formas de tratar un texto que puede faltar. En la función, `guard let` sale pronto si no hay nombre. Abajo, `?.` y `??` devuelven 0 cuando la nota no existe.",
      code: String.raw`func greeting(for name: String?) -> String {
    guard let name, !name.isEmpty else {
        return "Hola"
    }
    return "Hola, \(name)"
}

let note: String? = nil
let length = note?.count ?? 0   // 0`,
      mistake: "Escribir `valor!`. Si es `nil`, la app se cierra. Resérvalo para lo que sería un fallo de programación.",
      exercise: "Convierte un texto en `Decimal` y devuelve `nil` si es negativo.",
      quiz: {
        question: "¿De qué tipo es note?.count si note es String?",
        options: ["Int?", "Int", "String?"],
        answer: 0,
        why: "El encadenamiento siempre devuelve un opcional.",
      },
      deep: [
        {
          title: "Qué es de verdad un opcional",
          blocks: [
            "No es un valor especial como `null`. Es un enum con dos casos, y `String?` es una forma corta de escribir `Optional<String>`.",
            {
              code: String.raw`enum Optional<Wrapped> {      // versión simplificada
    case none
    case some(Wrapped)
}`,
            },
            "Por eso `String` y `String?` son tipos distintos: uno es el valor y el otro, una caja que puede estar vacía. En Java, cualquier referencia puede ser `null` sin que la firma lo diga.",
          ],
        },
        {
          title: "Cinco formas de abrir la caja",
          blocks: [
            {
              terms: [
                ["if let note { }", "Haz algo solo si hay valor."],
                ["guard let note else { return }", "Sin valor no se puede continuar."],
                ["note ?? \"Sin nota\"", "Hay un sustituto razonable."],
                ["note?.count", "Pregunta algo al valor y sigue siendo opcional."],
                ["note!", "Estoy seguro. Si me equivoco, la app se cierra."],
              ],
            },
            "Para elegir, pregúntate qué debería pasar cuando falta. La respuesta es de producto, no de sintaxis.",
          ],
        },
        {
          title: "map y flatMap en opcionales",
          blocks: [
            "Transforman el contenido sin abrir la caja a mano. `map` aplica una función normal, y `flatMap` se usa si esa función también devuelve un opcional.",
            {
              code: String.raw`let text: String? = "42"

let length = text.map { $0.count }      // Int?  -> 2
let number = text.flatMap { Int($0) }   // Int?  -> 42
let nested = text.map { Int($0) }       // Int?? -> doble caja`,
            },
            "Si ves un tipo con `??` en un aviso, casi siempre querías `flatMap`.",
          ],
        },
        {
          title: "La trampa de ??",
          blocks: [
            "Un valor por defecto puede tapar un error. `Decimal(string: input) ?? 0` convierte «no lo entiendo» en «cero euros», y el gasto se guarda mal sin que nadie se entere. Úsalo cuando el valor sustituto sea correcto, no para que compile.",
          ],
        },
        {
          title: "Cuándo se acepta !",
          blocks: [
            "En tests, o con un valor que escribes tú y no puede fallar, como una URL fija. Incluso entonces, deja escrito el motivo:",
            {
              code: String.raw`guard let url = URL(string: "https://api.ejemplo.com") else {
    preconditionFailure("La URL fija de la API no es válida")
}`,
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`func parseAmount(_ text: String) -> Decimal? {
    let clean = text
        .trimmingCharacters(in: .whitespaces)
        .replacingOccurrences(of: ",", with: ".")

    let allowed = clean.allSatisfy { $0.isNumber || $0 == "." }
    guard !clean.isEmpty, allowed,
          clean.filter({ $0 == "." }).count <= 1,
          let amount = Decimal(string: clean), amount >= 0 else {
        return nil
    }
    return amount
}

parseAmount("12,50")   // 12.5
parseAmount("-3")      // nil
parseAmount("12abc")   // nil`,
        },
        "El detalle importante: `Decimal(string: \"12abc\")` puede devolver 12, porque lee hasta donde entiende. Por eso se comprueban antes los caracteres. Esta versión no admite separadores de miles; en una app real, usa un `TextField` con formato numérico.",
      ],
    },
    {
      id: "struct-class",
      title: "Struct frente a class",
      summary: "Un `struct` tiene semántica de valor: al asignarlo obtienes una copia independiente. Una `class` tiene semántica de referencia: varias variables apuntan al mismo objeto. Pruébalo en el simulador de esta lección.",
      origin: [
        "Cuando escribes `var b = a`, el lenguaje tiene que decidir qué significa. Puede darte una fotocopia, que cambias sin afectar al original. O puede darte otro nombre para el mismo papel, y entonces lo que escribas lo ven los dos.",
        "Swift te deja elegir al crear el tipo. Un **struct** se comporta como la fotocopia: es un **tipo de valor**. Una **class** se comporta como el papel compartido: es un **tipo de referencia**. Una **referencia** es eso, un camino hasta un objeto que vive en la memoria. Tener dos caminos no crea dos objetos.",
        "En la mayoría de apps, los datos (un gasto, una persona) son structs, porque nadie quiere que cambien por sorpresa. Lo que se comparte a propósito, como una sesión iniciada, es una clase.",
      ],
      goal: "Predecir si cambiar una variable afecta a otra, y justificar cuál de los dos tipos usar.",
      bridge: "En Java y JavaScript los objetos son referencias. En Swift, lo habitual es empezar por `struct`, y también son structs `Array`, `String` y las vistas de SwiftUI.",
      steps: [
        "Empieza con `struct`.",
        "Pasa a `class` si necesitas identidad compartida o un ciclo de vida.",
        "Marca con `mutating` los métodos que cambian un struct.",
        "Marca la clase como `final` si no se va a heredar.",
        "Compara contenido con `==` e identidad con `===`.",
      ],
      example: "El modelo principal de la app, escrito como struct. `mutating` avisa de que `rename` cambia el propio valor. Los protocolos de la primera línea permiten usarlo en listas, compararlo, guardarlo y pasarlo entre tareas.",
      code: String.raw`struct Expense: Identifiable, Hashable, Codable, Sendable {
    let id: UUID
    var title: String
    var amount: Decimal
    var category: ExpenseCategory
    var date: Date

    mutating func rename(to newTitle: String) {
        title = newTitle
    }
}

// Si lo usas desde la app y vive en un paquete,
// marca tipo, propiedades e init como public.`,
      mistake: "Creer que copiar un array grande siempre es caro. Las colecciones comparten almacenamiento hasta que una copia se modifica (copy-on-write).",
      exercise: "Escribe la misma prueba con struct y class, y predice el resultado antes de ejecutar.",
      quiz: {
        question: "¿Para qué elegirías una class?",
        options: ["Un importe con moneda", "Una sesión compartida por varias pantallas", "Una coordenada"],
        answer: 1,
        why: "La sesión tiene identidad: todos deben ver el mismo objeto.",
      },
      deep: [
        {
          title: "Copia o referencia: el modelo mental",
          blocks: [
            "Un struct es como un documento que fotocopias: cada persona anota en su copia. Una clase es como un documento compartido en la nube: todas ven los mismos cambios.",
            {
              code: String.raw`struct CopyExpense { var amount: Int }
final class SharedExpense {
    var amount: Int
    init(amount: Int) { self.amount = amount }
}

let a = CopyExpense(amount: 10)
var b = a
b.amount = 50        // a.amount sigue en 10

let c = SharedExpense(amount: 10)
let d = c
d.amount = 50        // c.amount también es 50`,
            },
            "El struct recibe un `init` gratis con sus propiedades. La clase te obliga a escribirlo. Fíjate también en que `d` es `let` y aun así cambia su contenido.",
          ],
        },
        {
          title: "El fallo que evitan los structs",
          blocks: [
            "Imagina que pasas un gasto a la pantalla de edición. Con una clase, cada tecla modifica el gasto de la lista, y cancelar no puede deshacerlo. Con un struct, editas una copia y solo la guardas al confirmar. Es el mismo motivo por el que en React no mutas el estado.",
          ],
        },
        {
          title: "¿No es caro copiar tanto?",
          blocks: [
            "Los structs pequeños se copian muy rápido. Y `Array`, `Dictionary` y `String` usan copy-on-write: al asignar solo se comparte el almacenamiento, y la copia real ocurre cuando alguien modifica y el almacenamiento está compartido.",
            {
              code: String.raw`var first = Array(repeating: 0, count: 1_000_000)
var second = first    // rápido: comparten memoria
second[0] = 1         // aquí se copia, una sola vez
second[1] = 2         // ya no hace falta copiar`,
            },
            "Tus propios structs no tienen copy-on-write automático, pero sí se benefician de él a través de los arrays y textos que contienen.",
          ],
        },
        {
          title: "Igualdad e identidad",
          blocks: [
            {
              terms: [
                [
                  "a == b",
                  "¿Tienen el mismo contenido? Requiere `Equatable`. En un struct, Swift la genera si todas las propiedades lo son.",
                ],
                ["c === d", "¿Son el mismo objeto? Solo para clases."],
              ],
            },
            "En Java, `==` compara referencias y `equals` compara contenido. Aquí es al revés: `==` es el contenido.",
          ],
        },
        {
          title: "Cuándo una clase es lo correcto",
          blocks: [
            {
              list: [
                "Hay **una** cosa compartida: la sesión, una caché, una conexión.",
                "Necesitas ejecutar algo al desaparecer, con `deinit`.",
                "SwiftUI debe observar cambios con `@Observable`, que solo funciona en clases.",
                "Heredas de UIKit u otra librería que lo exige.",
              ],
            },
            "**En una entrevista:** «Empiezo por struct porque evita cambios a distancia y facilita la concurrencia. Uso clase cuando la identidad importa». Añade un ejemplo tuyo: es lo que convence.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// ¿Qué imprime?
var x = CopyExpense(amount: 1)
var list = [x]
x.amount = 9
print(list[0].amount)        // 1: el array guardó una copia

let y = SharedExpense(amount: 1)
let shared = [y]
y.amount = 9
print(shared[0].amount)      // 9: el array guarda la referencia`,
        },
        "Si has fallado el primer caso, repite la idea en voz alta: meter un struct en un array también lo copia.",
      ],
    },
    {
      id: "enums",
      title: "Enums con datos",
      summary: "Un `enum` enumera todas las opciones posibles y cada caso puede llevar sus propios datos. `switch` te obliga a cubrirlas todas.",
      origin: [
        "Imagina que guardas el resultado de una carga en tres variables: `isLoading`, `error` y `data`. Nada impide que las tres digan cosas contradictorias, como cargando y con error a la vez. Esos estados imposibles son una fuente constante de fallos.",
        "Un **enum** es una lista cerrada de posibilidades, de las que solo se cumple una. Cada posibilidad es un **case**. Lo que distingue a los de Swift es que cada case puede llevar sus propios datos, llamados **valores asociados**: «falló» lleva el error; «cargado» lleva la lista.",
      ],
      goal: "Representar estados con datos asociados para que las combinaciones imposibles no compilen.",
      bridge: "Son las uniones discriminadas de TypeScript, o las `sealed interface` con records de Java.",
      steps: [
        "Lista los casos que se excluyen entre sí.",
        "Añade datos solo al caso que los necesita.",
        "Recórrelos con `switch`, evitando `default`.",
        "Usa `String` como valor base si debe viajar en JSON.",
        "Añade `CaseIterable` para pintarlos en un selector.",
      ],
      example: "Dos enums con usos distintos. `ExpenseCategory` es una lista cerrada que se puede guardar como texto. `Payment` lleva datos propios en uno de sus casos, y el `switch` los extrae.",
      code: String.raw`enum ExpenseCategory: String, Codable, CaseIterable, Sendable {
    case food, transport, home, leisure
}

enum Payment {
    case cash
    case card(lastDigits: String)
}

func label(for payment: Payment) -> String {
    switch payment {
    case .cash: "Efectivo"
    case .card(let digits): "Tarjeta \(digits)"
    }
}`,
      mistake: "Poner `default` por costumbre. Al añadir un caso nuevo, el compilador ya no te avisa de lo que falta. Evita también llamarlo `Category`: puede chocar con un nombre del sistema.",
      exercise: "Modela un filtro con `.all` y `.category(ExpenseCategory)`.",
      quiz: {
        question: "¿Qué ganas al no poner default?",
        options: ["El compilador señala los casos nuevos sin tratar", "Velocidad", "Menos memoria"],
        answer: 0,
        why: "La exhaustividad convierte un olvido en error de compilación.",
      },
      deep: [
        {
          title: "Hacer imposible lo incorrecto",
          blocks: [
            "Un buen modelo no permite representar situaciones absurdas. Compara estas dos formas de describir un pago:",
            {
              code: String.raw`// Permite combinaciones sin sentido
struct PaymentA {
    var isCash: Bool
    var cardDigits: String?     // ¿efectivo con tarjeta?
}

// Solo permite lo que existe
enum PaymentB {
    case cash
    case card(lastDigits: String)
}`,
            },
            "`PaymentA` admite cuatro combinaciones y solo dos son válidas. Cada función tendría que comprobarlo. Con `PaymentB`, el compilador lo garantiza.",
          ],
        },
        {
          title: "Valor base y valores asociados",
          blocks: [
            {
              terms: [
                [
                  "enum Category: String",
                  "**Valor base:** un texto fijo por caso, igual siempre. Sirve para JSON y se lee con `rawValue`.",
                ],
                [
                  "case card(lastDigits: String)",
                  "**Valor asociado:** datos que cambian en cada uso. Se leen con `switch` o `if case`.",
                ],
              ],
            },
            {
              code: String.raw`let category = ExpenseCategory(rawValue: "food")   // ExpenseCategory?
let unknown = ExpenseCategory(rawValue: "xyz")     // nil`,
            },
            "El `init` devuelve un opcional porque el texto puede no corresponder a ningún caso.",
          ],
        },
        {
          title: "Leer un solo caso",
          blocks: [
            "Cuando solo te interesa uno, `switch` es excesivo:",
            {
              code: String.raw`if case .card(let digits) = payment {
    print("Tarjeta \(digits)")
}

let hasCard = payments.contains {
    if case .card = $0 { true } else { false }
}`,
            },
          ],
        },
        {
          title: "Los enums también tienen comportamiento",
          blocks: [
            "Pueden llevar propiedades calculadas y métodos. Así, lo que depende del caso queda junto a él:",
            {
              code: String.raw`extension ExpenseCategory {
    var symbol: String {
        switch self {
        case .food: "fork.knife"
        case .transport: "bus"
        case .home: "house"
        case .leisure: "ticket"
        }
    }
}`,
            },
            "Si añades `.health`, este `switch` deja de compilar hasta que decidas su símbolo. Ese error es una ayuda.",
          ],
        },
        {
          title: "El peligro que viene de la API",
          blocks: [
            "Si el servidor añade una categoría nueva, las apps ya instaladas no la conocen y falla la decodificación de toda la lista. Protégete con un caso de reserva:",
            {
              code: String.raw`enum SafeCategory: String, Codable {
    case food, transport, other

    init(from decoder: any Decoder) throws {
        let text = try decoder.singleValueContainer().decode(String.self)
        self = SafeCategory(rawValue: text) ?? .other
    }
}`,
            },
            "Ten en cuenta que, si después guardas ese gasto, enviarás `other` y perderás el valor original.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`enum ExpenseFilter: Hashable {
    case all
    case category(ExpenseCategory)

    func includes(_ expense: Expense) -> Bool {
        switch self {
        case .all: true
        case .category(let category): expense.category == category
        }
    }
}

let visible = expenses.filter(ExpenseFilter.category(.food).includes)`,
        },
        "`ExpenseCategory?` también serviría, con `nil` como «todas». El enum se entiende mejor y admite crecer, por ejemplo con `.month(Date)`.",
      ],
    },
    {
      id: "closures",
      title: "Colecciones y closures",
      summary: "Una closure es una función sin nombre que se puede guardar o pasar. `filter`, `map` y `reduce` transforman colecciones con ellas.",
      origin: [
        "Muchas tareas son «recorre esta lista y haz algo con cada elemento». El recorrido siempre es igual; lo que cambia es ese «algo». Si puedes pasar un trozo de código como si fuera un dato, el recorrido se escribe una sola vez.",
        "Ese trozo de código sin nombre es una **closure**. Es la función flecha de JavaScript o la lambda de Java. El nombre viene de que «encierra» las variables que usa de su alrededor y se las lleva consigo; más adelante verás que eso influye en la memoria. `$0` es un atajo para «el primer dato que recibo».",
      ],
      goal: "Filtrar, ordenar y sumar una lista, y leer sin dudar una closure abreviada con `$0`.",
      bridge: "Son las funciones flecha de JavaScript o las lambdas de Java. `$0` es el primer argumento.",
      steps: [
        "Escribe la forma larga con parámetros.",
        "Redúcela a `$0` si sigue siendo clara.",
        "Filtra antes de transformar.",
        "Usa `Dictionary(grouping:by:)` para agrupar.",
        "Si la closure se guarda para después, será `@escaping`: en el módulo 4 verás por qué importa.",
      ],
      example: "Dos operaciones sobre una lista de gastos. La primera filtra por mes, se queda con los importes y los suma: léela de arriba abajo. La segunda reparte los gastos en grupos por categoría.",
      code: String.raw`func total(_ expenses: [Expense],
           inSameMonthAs date: Date,
           calendar: Calendar = .current) -> Decimal {
    expenses
        .filter { calendar.isDate($0.date, equalTo: date, toGranularity: .month) }
        .map(\.amount)
        .reduce(0, +)
}

func grouped(_ expenses: [Expense]) -> [ExpenseCategory: [Expense]] {
    Dictionary(grouping: expenses, by: \.category)
}`,
      mistake: "Acceder a `array[0]` sin comprobar. Un índice inexistente cierra la app: usa `first`.",
      exercise: "Devuelve los 3 gastos más altos con `sorted` y `prefix`.",
      quiz: {
        question: "¿Qué devuelve [1, 2, 3].filter { $0 > 1 }?",
        options: ["[false, true, true]", "[2, 3]", "2"],
        answer: 1,
        why: "filter conserva los elementos que cumplen la condición.",
      },
      deep: [
        {
          title: "De la forma larga a la corta",
          blocks: [
            "Todas estas líneas hacen lo mismo. Swift elimina lo que puede deducir:",
            {
              code: String.raw`expenses.filter({ (expense: Expense) -> Bool in return expense.amount > 10 })
expenses.filter({ expense in expense.amount > 10 })
expenses.filter { expense in expense.amount > 10 }
expenses.filter { $0.amount > 10 }`,
            },
            "`in` separa los parámetros del cuerpo, como `=>` en JavaScript. Si la closure es el último argumento, puede ir fuera de los paréntesis. Usa `$0` en una línea; si hay varias, pon nombre.",
          ],
        },
        {
          title: "Leer una cadena paso a paso",
          blocks: [
            {
              terms: [
                [
                  ".filter { … }",
                  "De todos los gastos, quedan los de este mes. Sigue siendo `[Expense]`.",
                ],
                [
                  ".map(\\.amount)",
                  "De cada gasto, su importe: `[Decimal]`. `\\.amount` es un key path, una referencia a la propiedad.",
                ],
                [".reduce(0, +)", "Empieza en 0 y suma uno a uno. El resultado es un `Decimal`."],
              ],
            },
            "Para depurar una cadena, guarda cada paso en una constante y mira su valor.",
          ],
        },
        {
          title: "Las otras transformaciones útiles",
          blocks: [
            {
              code: String.raw`["1", "x", "3"].compactMap { Int($0) }    // [1, 3]: descarta los nil
[[1, 2], [3]].flatMap { $0 }              // [1, 2, 3]: aplana
expenses.contains { $0.amount > 100 }     // se detiene al encontrarlo
expenses.first { $0.title == "Cena" }     // opcional
expenses.sorted { $0.date > $1.date }     // del más reciente al más antiguo`,
            },
          ],
        },
        {
          title: "Capturar: la parte que da problemas",
          blocks: [
            "Una closure puede usar variables de fuera, y captura la variable, no una copia de su valor:",
            {
              code: String.raw`var count = 0
let add = { count += 1 }
add(); add()
print(count)                       // 2

var price = 10
let show = { [price] in print(price) }   // copia el valor de ahora
price = 99
show()                             // 10`,
            },
            "Los corchetes son la lista de captura. En el módulo 4 los usarás con `[weak self]` para evitar fugas de memoria.",
          ],
        },
        {
          title: "@escaping: ¿ahora o después?",
          blocks: [
            "La closure de `filter` se ejecuta y termina antes de que `filter` devuelva el resultado. En cambio, la acción de un botón se guarda para más tarde: escapa de la función. Swift obliga a marcarlo con `@escaping` porque lo que captura vivirá más tiempo.",
          ],
        },
        {
          title: "Coste de las cadenas",
          blocks: [
            "Cada `filter` o `map` crea un array nuevo. Con cientos de elementos no importa. Con cientos de miles, `expenses.lazy` evita los intermedios. Mide antes de complicarlo.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`func topThree(_ expenses: [Expense]) -> [Expense] {
    Array(
        expenses
            .sorted { $0.amount > $1.amount }
            .prefix(3)
    )
}`,
        },
        "`prefix(3)` no falla si hay menos de tres. Devuelve un `ArraySlice`, una ventana sobre el array original, y por eso se convierte con `Array`. `sorted` devuelve uno nuevo; `sort` modifica el actual y exige `var`.",
      ],
    },
    {
      id: "protocolos",
      title: "Protocolos y extensiones",
      summary: "Un `protocol` define lo que un tipo sabe hacer. Una `extension` añade comportamiento a un tipo, incluso si no es tuyo.",
      origin: [
        "Tu pantalla necesita gastos, pero no le importa si vienen de internet, de un archivo o de un test. Si la atas a una clase concreta, solo funcionará con esa. Hace falta una forma de pedir «algo que sepa darme gastos».",
        "Un **protocolo** es esa petición por escrito: una lista de lo que un tipo debe saber hacer, sin decir cómo. Es la interfaz de Java. Un tipo **se conforma** al protocolo cuando cumple la lista. Una **extensión** añade funciones a un tipo que ya existe, incluso a uno de Apple, sin tocar su código.",
      ],
      goal: "Sustituir una dependencia real por una falsa sin tocar el código que la usa.",
      bridge: "Un protocolo es como una interfaz de Java. Además, puedes hacer que un tipo existente lo cumpla después.",
      steps: [
        "Define el protocolo desde lo que necesita quien lo usa.",
        "Hazlo pequeño.",
        "Conforma tus tipos en una extensión.",
        "Recibe el protocolo en el `init`: es inyección de dependencias sin framework.",
      ],
      example: "`Report` necesita gastos, pero no sabe de dónde salen: solo pide algo que cumpla `ExpenseStore`. Hoy es una lista en memoria y mañana puede ser una base de datos, sin tocar `Report`.",
      code: String.raw`protocol ExpenseStore {
    func all() -> [Expense]
}

struct MemoryStore: ExpenseStore {
    let items: [Expense]
    func all() -> [Expense] { items }
}

struct Report {
    let store: any ExpenseStore
    var count: Int { store.all().count }
}

extension Decimal {
    var isPositive: Bool { self > 0 }
}`,
      mistake: "Crear un protocolo para cada tipo, como a veces ocurre en Spring. Hazlo cuando haya una frontera real, como red, disco o reloj.",
      exercise: "Crea un segundo `ExpenseStore` vacío y prueba `Report` con ambos.",
      quiz: {
        question: "En Spring usarías @Autowired. ¿Y aquí, para empezar?",
        options: [
          "Un singleton global",
          "Pasar la dependencia por el init",
          "Una anotación @Inject de Swift",
        ],
        answer: 1,
        why: "El init deja las dependencias a la vista y facilita los tests.",
      },
      deep: [
        {
          title: "Programar contra una capacidad",
          blocks: [
            "`Report` no necesita saber si los gastos vienen de memoria, disco o red. Solo necesita que alguien se los dé. Ese «alguien» es el protocolo.",
            {
              terms: [
                ["protocol ExpenseStore", "El contrato: qué se puede pedir."],
                ["struct MemoryStore: ExpenseStore", "Una forma de cumplirlo."],
                ["let store: any ExpenseStore", "`Report` acepta cualquier implementación."],
                ["Report(store: MemoryStore(items: []))", "Quien crea el informe elige cuál."],
              ],
            },
            "Es la inversión de dependencias que ya usas en Spring, con la diferencia de que aquí conectas las piezas tú.",
          ],
        },
        {
          title: "Implementación por defecto",
          blocks: [
            "Una extensión del protocolo da código a todos los que lo cumplen, como los métodos `default` de las interfaces de Java:",
            {
              code: String.raw`extension ExpenseStore {
    var isEmpty: Bool { all().isEmpty }
}

MemoryStore(items: []).isEmpty    // true, sin escribirlo en MemoryStore`,
            },
          ],
        },
        {
          title: "Una trampa de entrevista",
          blocks: [
            "Lo que solo está en la extensión se decide según el tipo con el que miras. Lo que está en el protocolo se decide según el objeto real.",
            {
              code: String.raw`protocol Greeter { func hello() -> String }
extension Greeter {
    func hello() -> String { "hola" }
    func bye() -> String { "adiós" }      // no está en el protocolo
}
struct Pirate: Greeter {
    func hello() -> String { "¡ah del barco!" }
    func bye() -> String { "¡a la mar!" }
}

let greeter: any Greeter = Pirate()
greeter.hello()   // "¡ah del barco!"
greeter.bye()     // "adiós"`,
            },
            "Si quieres que cada tipo pueda personalizar un método, decláralo también en el protocolo.",
          ],
        },
        {
          title: "Composición en vez de herencia",
          blocks: [
            "Un struct no hereda, pero puede cumplir varios protocolos. `Expense` es `Identifiable` (tiene `id`), `Hashable` (sirve en conjuntos y navegación) y `Codable` (viaja en JSON). Cada uno añade una capacidad concreta.",
            "Muchos los genera el compilador si las propiedades también los cumplen.",
          ],
        },
        {
          title: "¿Cuándo crear uno?",
          blocks: [
            {
              list: [
                "**Sí:** hay dos implementaciones reales, o una real y otra para tests.",
                "**Sí:** marca la frontera con algo externo, como red, disco o reloj.",
                "**No:** solo existe una implementación y no se va a sustituir.",
                "**No:** para copiar cada método de una clase «por si acaso».",
              ],
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct EmptyStore: ExpenseStore {
    func all() -> [Expense] { [] }
}

Report(store: EmptyStore()).count              // 0
Report(store: MemoryStore(items: [cafe])).count  // 1`,
        },
        "`Report` no ha cambiado en ninguno de los dos casos. Esa es la prueba de que la separación funciona.",
      ],
    },
    {
      id: "genericos",
      title: "Genéricos",
      summary: "Permiten escribir código para muchos tipos sin perder la comprobación del compilador. Las restricciones indican qué debe cumplir el tipo.",
      origin: [
        "Quieres una función que devuelva el primer elemento de una lista. Sirve igual para textos, números o gastos, pero sin otra herramienta tendrías que copiarla por cada tipo, o aceptar «cualquier cosa» y perder la ayuda del compilador.",
        "Un **genérico** deja un hueco para el tipo. En `func first<T>(...)`, `T` es ese hueco, y se rellena en cada uso. Ya los usas sin saberlo: `[Expense]` es una lista genérica rellenada con `Expense`. Una **restricción**, como `T: Comparable`, limita qué tipos pueden entrar en el hueco.",
      ],
      goal: "Escribir una función que sirva para varios tipos y elegir la restricción mínima que necesita.",
      bridge: "Se parecen a `<T extends X>` de TypeScript o Java, pero Swift conserva la información del tipo en ejecución.",
      steps: [
        "Escribe primero la versión concreta.",
        "Si aparece repetida, sustituye el tipo por `T`.",
        "Añade solo las restricciones que uses.",
        "Lee `some P` como un tipo concreto que no se nombra, y `any P` como una caja con cualquier tipo que cumpla P.",
      ],
      example: "`largest` encuentra el elemento mayor de cualquier lista. `T` es el tipo de los elementos y `V` el dato por el que se comparan, que debe poder ordenarse. El comentario enseña cómo se llama.",
      code: String.raw`func largest<T, V: Comparable>(
    in items: [T],
    by value: (T) -> V
) -> T? {
    items.max { value($0) < value($1) }
}

// largest(in: expenses, by: \.amount)

func show(_ values: some Collection<String>) {
    print(values.joined(separator: ", "))
}`,
      mistake: "Empezar por lo genérico. Con un solo uso, solo añade ruido.",
      exercise: "Escribe `unique` para eliminar duplicados. ¿Qué restricción necesita el elemento?",
      quiz: {
        question: "¿Qué significa some View?",
        options: [
          "Cualquier vista, y puede cambiar cada vez",
          "Un tipo de vista concreto que no se nombra",
          "Una vista opcional",
        ],
        answer: 1,
        why: "some oculta un único tipo concreto; any admite varios.",
      },
      deep: [
        {
          title: "El problema que resuelven",
          blocks: [
            "Quieres una función que devuelva el primer y el último elemento. Sin genéricos, repites el código por cada tipo o pierdes la información usando `Any`.",
            {
              code: String.raw`func ends<T>(of items: [T]) -> (first: T, last: T)? {
    guard let first = items.first, let last = items.last else { return nil }
    return (first, last)
}

ends(of: [1, 2, 3])        // T es Int
ends(of: ["a", "b"])       // T es String`,
            },
            "`T` se decide en cada llamada, al compilar. El resultado conserva el tipo exacto y no necesitas convertir nada.",
          ],
        },
        {
          title: "Las restricciones son permisos",
          blocks: [
            "Sin restricciones, de `T` no sabes nada: ni siquiera puedes compararlo. Cada restricción te permite hacer algo más.",
            {
              terms: [
                ["<T>", "Guardar, mover y devolver."],
                ["<T: Equatable>", "Además, comparar con `==`."],
                ["<T: Comparable>", "Además, ordenar con `<`."],
                ["<T: Hashable>", "Además, usarlo en un `Set` o como clave."],
              ],
            },
            "Pide solo la que uses. Cuantas menos exijas, más tipos podrán aprovechar la función.",
          ],
        },
        {
          title: "some y any, por fin claros",
          blocks: [
            {
              code: String.raw`func a(_ store: some ExpenseStore) { }  // un tipo concreto por llamada
func b(_ store: any ExpenseStore) { }   // una caja con cualquier tipo

let mixed: [any ExpenseStore] = [MemoryStore(items: []), EmptyStore()]`,
            },
            "Con `some`, el compilador conoce el tipo real aunque tú no lo escribas, y puede optimizar. Con `any`, el tipo se descubre en ejecución: permite mezclar tipos, con un pequeño coste.",
            "Regla práctica: empieza por `some` en parámetros. Usa `any` si guardas la dependencia en una propiedad sin complicar el tipo, o si mezclas implementaciones.",
          ],
        },
        {
          title: "Tipos genéricos que ya usas",
          blocks: [
            "`Array<Element>`, `Dictionary<Key, Value>`, `Optional<Wrapped>` y `Result<Success, Failure>` son genéricos. `[Expense]` es solo la forma corta de `Array<Expense>`.",
            "Los protocolos usan `associatedtype` para lo mismo. En `Collection`, por ejemplo, `Element` depende de cada colección.",
          ],
        },
        {
          title: "Diferencia con Java",
          blocks: [
            "Java borra los genéricos al compilar: en ejecución, `List<String>` es solo `List`. Swift conserva el tipo, así que puedes preguntar `T.self`. Por eso `decode([Expense].self, from: data)` sabe qué construir sin los `TypeReference` de Jackson.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`func unique<T: Hashable>(_ items: [T]) -> [T] {
    var seen = Set<T>()
    return items.filter { seen.insert($0).inserted }
}

unique([3, 1, 3, 2, 1])   // [3, 1, 2]`,
        },
        "Hace falta `Hashable` para usar un `Set`. `insert` devuelve si el elemento era nuevo, y eso decide si pasa el filtro. `Array(Set(items))` es más corto, pero pierde el orden.",
      ],
    },
    {
      id: "errores",
      title: "Errores",
      summary: "Una función que puede fallar se marca con `throws`. Quien la llama debe escribir `try` y tratar el error o propagarlo.",
      origin: [
        "Leer un archivo o llamar a un servidor puede salir mal aunque tu código sea correcto. En algunos lenguajes, una función puede fallar sin avisar en ningún sitio, y te enteras cuando ya ha fallado.",
        "En Swift, una función que puede fallar lo declara con **`throws`**, y quien la llama debe escribir **`try`**. Así ves en el propio código cada punto que puede romperse. **Lanzar** un error es interrumpir la función y devolver el problema en vez del resultado. **Capturarlo** con `catch` es decidir qué hacer con él.",
      ],
      goal: "Definir tus errores, lanzarlos y mostrar un mensaje distinto para cada uno.",
      bridge: "Se parece a las excepciones comprobadas de Java, porque el fallo aparece en la firma.",
      steps: [
        "Crea un `enum` que cumpla `Error`.",
        "Lanza con `throw`.",
        "Llama con `try` dentro de `do`.",
        "Captura los casos concretos y luego el general.",
        "Traduce el error a un texto útil al llegar a la interfaz.",
      ],
      example: "Un recorrido completo: se definen los errores posibles, la función los lanza y el `do/catch` responde a cada uno. El último `catch` recoge cualquier error que no hayas previsto.",
      code: String.raw`enum ExpenseError: Error, Equatable {
    case emptyTitle
    case invalidAmount
}

func validate(title: String, amount: Decimal) throws {
    guard !title.isEmpty else { throw ExpenseError.emptyTitle }
    guard amount > 0 else { throw ExpenseError.invalidAmount }
}

do {
    try validate(title: "", amount: 5)
} catch ExpenseError.emptyTitle {
    print("Escribe un título")
} catch {
    print("Revisa los datos: \(error)")
}`,
      mistake: "Usar `try?` en todas partes. Convierte el fallo en `nil` y pierdes el motivo.",
      exercise: "Añade `titleTooLong(max: Int)` y muestra el límite en el mensaje.",
      quiz: {
        question: "Una llamada escrita con try? falla. ¿Qué ocurre?",
        options: ["Se reintenta la llamada", "La app se cierra", "El resultado es nil"],
        answer: 2,
        why: "try? transforma el error en nil. La variante que cierra la app es try!.",
      },
      deep: [
        {
          title: "El error forma parte de la firma",
          blocks: [
            "`throws` avisa de que la función puede no terminar bien, y `try` marca en la llamada el punto exacto donde puede ocurrir. Al leer el código ves todas las salidas posibles.",
            {
              terms: [
                ["throw", "Sale de la función con un error."],
                ["try", "Aquí puede fallar; si falla, el error sube."],
                ["do { } catch { }", "Aquí me hago cargo."],
                ["try?", "Conviérteme el fallo en `nil`."],
                ["try!", "Si falla, cierra la app."],
              ],
            },
          ],
        },
        {
          title: "Propagar o tratar",
          blocks: [
            "Trata el error donde puedas hacer algo útil. Las capas intermedias normalmente solo lo dejan pasar:",
            {
              code: String.raw`func saveExpense(title: String, amount: Decimal) throws {
    try validate(title: title, amount: amount)   // si falla, sube
    try store.save(title, amount)
}

func saveTapped() {                              // la interfaz decide
    do {
        try saveExpense(title: title, amount: amount)
        message = nil
    } catch let error as ExpenseError {
        message = text(for: error)
    } catch {
        message = "No se ha podido guardar. Inténtalo de nuevo."
    }
}`,
            },
            "El último `catch` sin condición es necesario: Swift no sabe que ya has cubierto todos los errores posibles.",
          ],
        },
        {
          title: "¿Opcional, error o cierre?",
          blocks: [
            {
              terms: [
                [
                  "Opcional",
                  "La ausencia es normal y no hay nada que explicar: buscar un gasto que no existe.",
                ],
                ["throws", "Puede fallar por varios motivos y quien llama debe distinguirlos."],
                [
                  "precondition",
                  "Solo pasa si hay un error de programación. Mejor detenerse que seguir con datos corruptos.",
                ],
              ],
            },
          ],
        },
        {
          title: "Separar el error del mensaje",
          blocks: [
            "El error describe qué ha pasado; el texto depende del idioma y de la pantalla. Un `switch` completo te obliga a pensar en cada caso:",
            {
              code: String.raw`func text(for error: ExpenseError) -> String {
    switch error {
    case .emptyTitle: "Escribe un título."
    case .invalidAmount: "El importe debe ser mayor que cero."
    }
}`,
            },
          ],
        },
        {
          title: "defer y errores con tipo",
          blocks: [
            "`defer` ejecuta algo al salir, haya ido bien o mal. Cumple la función de `finally`, pero se escribe junto a lo que abre.",
            {
              code: String.raw`isSaving = true
defer { isSaving = false }
try saveExpense(title: title, amount: amount)`,
            },
            "Desde Swift 6 también puedes concretar el tipo con `throws(ExpenseError)`. Es útil en módulos pequeños y cerrados. En API que van a crecer, `throws` a secas te deja añadir errores sin romper a quien te usa.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`enum ExpenseError: Error, Equatable {
    case emptyTitle
    case invalidAmount
    case titleTooLong(max: Int)
}

func validate(title: String, amount: Decimal, maxLength: Int = 40) throws {
    guard !title.isEmpty else { throw ExpenseError.emptyTitle }
    guard title.count <= maxLength else {
        throw ExpenseError.titleTooLong(max: maxLength)
    }
    guard amount > 0 else { throw ExpenseError.invalidAmount }
}

// En text(for:):
// case .titleTooLong(let max): "Usa \(max) caracteres como máximo."`,
        },
        "El límite viaja dentro del error, así que el mensaje no puede contradecir a la validación. `title.count` cuenta caracteres visibles: un emoji cuenta como uno.",
      ],
    },
    {
      id: "testing",
      title: "Swift Testing",
      summary: "Es el framework moderno de tests. Marcas funciones con `@Test` y compruebas con `#expect`.",
      origin: [
        "Comprobar a mano que todo sigue funcionando es lento y se olvida. Un test es código que usa tu código y avisa si el resultado no es el esperado. Lo repites en segundos después de cada cambio.",
        "Durante años, en Apple se usó **XCTest**, y lo verás en casi todos los proyectos. En 2024 llegó **Swift Testing**, más corto y claro, que es el que usamos aquí. **`@Test`** marca una función como prueba. **`#expect`** es la comprobación: escribes lo que debería ser verdad y, si no lo es, te enseña los valores reales.",
      ],
      goal: "Probar una regla con varios casos y límites, usando fechas y datos fijos.",
      bridge: "Se parece a JUnit 5 o Jest. `#require` detiene el test si falta algo imprescindible.",
      steps: [
        "Importa `Testing` y tu módulo con `@testable`.",
        "Prepara los datos, ejecuta y comprueba.",
        "Fija las fechas: no dependas de hoy.",
        "Usa argumentos para probar varios casos.",
        "Ejecuta con Cmd+U.",
      ],
      example: "Dos tests de la validación anterior. El primero comprueba que un título vacío lanza el error exacto. El segundo se ejecuta una vez por cada valor de `arguments`: cero y menos uno.",
      code: String.raw`import Testing
import Foundation
@testable import ExpensesCore

@Test func rechazaTituloVacio() {
    #expect(throws: ExpenseError.emptyTitle) {
        try validate(title: "", amount: 5)
    }
}

@Test(arguments: [Decimal(0), Decimal(-1)])
func rechazaImporte(_ amount: Decimal) {
    #expect(throws: ExpenseError.invalidAmount) {
        try validate(title: "Café", amount: amount)
    }
}`,
      mistake: "Probar solo el caso feliz. Los límites (vacío, cero, cambio de mes) esconden la mayoría de los fallos.",
      exercise: "Prueba el total mensual con gastos del 31 de enero y del 1 de febrero.",
      quiz: {
        question: "¿Cuándo usas #require en vez de #expect?",
        options: ["Siempre", "Solo en tests de interfaz", "Cuando no tiene sentido seguir si falla"],
        answer: 2,
        why: "#expect anota el fallo y continúa; #require lanza y termina el test.",
      },
      deep: [
        {
          title: "Qué merece un test",
          blocks: [
            "Prueba las decisiones: cálculos, reglas, límites y conversiones. No pruebes que Swift suma ni que SwiftUI pinta un texto. Una buena pregunta es: si alguien rompe esto, ¿me enteraría?",
          ],
        },
        {
          title: "Anatomía de un test",
          blocks: [
            {
              code: String.raw`@Test("El total ignora otros meses")
func totalIgnoraOtrosMeses() throws {
    // Preparar
    let january = try date(2026, 1, 31)
    let february = try date(2026, 2, 1)
    let items = [expense(10, on: january), expense(5, on: february)]

    // Ejecutar
    let result = total(items, inSameMonthAs: january, calendar: calendar)

    // Comprobar
    #expect(result == 10)
}`,
            },
            "El nombre dice la regla, no el método. Si falla en CI, sabrás qué se ha roto sin abrir el código.",
          ],
        },
        {
          title: "Swift Testing frente a XCTest",
          blocks: [
            {
              terms: [
                ["@Test", "Sustituye a la clase y al prefijo `test`."],
                [
                  "#expect(a == b)",
                  "Una sola macro para todo. Al fallar, muestra los dos valores.",
                ],
                ["try #require(x)", "Desenvuelve un opcional o detiene el test."],
                ["@Suite struct", "Agrupa tests. Se crea una instancia nueva para cada uno."],
              ],
            },
            "Los tests se ejecutan en paralelo por defecto. Si dos comparten un archivo o una variable global, fallarán a ratos. XCTest sigue siendo necesario para tests de interfaz y de rendimiento.",
          ],
        },
        {
          title: "Fechas: la fuente clásica de fallos raros",
          blocks: [
            "Un test con `Date()` puede pasar hoy y fallar el día 1. Y el mismo instante puede ser 31 de enero en Madrid y 1 de febrero en Tokio. Fija la fecha, el calendario y la zona horaria:",
            {
              code: String.raw`let calendar: Calendar = {
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = TimeZone(secondsFromGMT: 0)!   // aceptable en un test
    return calendar
}()

func date(_ year: Int, _ month: Int, _ day: Int) throws -> Date {
    let parts = DateComponents(year: year, month: month, day: day, hour: 12)
    return try #require(calendar.date(from: parts))
}`,
            },
            "Por eso `total` recibe el calendario como parámetro. Que algo sea difícil de probar suele indicar una dependencia escondida.",
          ],
        },
        {
          title: "El ciclo de trabajo",
          blocks: [
            {
              list: [
                "Escribe el test y comprueba que **falla**. Si pasa a la primera, quizá no prueba nada.",
                "Escribe lo mínimo para que pase.",
                "Limpia el código con el test en verde.",
                "Ante un fallo real, reprodúcelo primero con un test.",
              ],
            },
          ],
        },
      ],
      solution: [
        "Con las funciones `calendar` y `date` de arriba, falta crear gastos de forma cómoda:",
        {
          code: String.raw`func expense(_ amount: Decimal, on date: Date) -> Expense {
    Expense(id: UUID(), title: "Prueba", amount: amount,
            category: .food, date: date)
}

@Test func separaEneroDeFebrero() throws {
    let january = try date(2026, 1, 31)
    let february = try date(2026, 2, 1)
    let items = [expense(10, on: january), expense(5, on: february)]

    #expect(total(items, inSameMonthAs: january, calendar: calendar) == 10)
    #expect(total(items, inSameMonthAs: february, calendar: calendar) == 5)
}

@Test func enero2025NoCuentaEn2026() throws {
    let old = expense(10, on: try date(2025, 1, 15))
    let result = total([old], inSameMonthAs: try date(2026, 1, 15), calendar: calendar)
    #expect(result == 0)
}`,
        },
        "El segundo test es el que más gente olvida: comparar solo el número de mes mezclaría años distintos.",
      ],
    },
  ],
  project: [
    "Crea un paquete Swift llamado ExpensesCore",
    "Modela Expense y ExpenseCategory",
    "Escribe filtros por categoría y total por mes",
    "Define ExpenseError y valida título e importe",
    "Consigue 8-10 tests en verde",
    "Revisa que no haya ningún ! forzando opcionales",
  ],
  interview: [],
};
