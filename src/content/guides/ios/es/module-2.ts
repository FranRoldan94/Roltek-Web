import type { GuideSection } from "@/types/guide";

export const module2: GuideSection = {
  id: "module-2",
  phase: 1,
  label: "Módulo 2",
  short: "SwiftUI",
  title: "La pantalla sale del estado",
  intro: "Pones interfaz a tu núcleo: listado, formulario y borrado con datos en memoria. Lo esencial es saber dónde vive cada dato.",
  requires: "El paquete `ExpensesCore` del módulo 1, con sus tests en verde.",
  ready: "Ante cualquier dato de una pantalla, dices quién es su dueño y qué vistas solo lo reciben.",
  lessons: [
    {
      id: "vistas",
      title: "Vistas declarativas",
      summary: "Una vista es un struct ligero que describe la interfaz para un estado. SwiftUI llama a `body`, compara y actualiza lo que cambia.",
      origin: [
        "Antes, para cambiar la pantalla dabas órdenes: busca esa etiqueta, cámbiale el texto, oculta ese botón. Con muchos cambios posibles, era fácil olvidar uno y dejar la pantalla mintiendo. React popularizó otra idea en la web, y Apple la llevó a sus sistemas en 2019 con **SwiftUI**.",
        "La idea se llama **declarativa**: describes cómo debe verse la pantalla para unos datos, y el sistema calcula qué hay que cambiar. Una **View** es esa descripción, un struct pequeño y barato, no el dibujo en sí. **`body`** es la propiedad donde la escribes.",
      ],
      goal: "Dividir una pantalla en vistas pequeñas y saber cuándo vuelve a ejecutarse `body`.",
      bridge: "`body` equivale a lo que devuelve un componente de React, y las propiedades del struct son sus props.",
      steps: [
        "Crea un struct que cumpla `View`.",
        "Declara como `let` lo que recibe.",
        "Describe el resultado en `body`.",
        "Extrae una subvista cuando tenga sentido propio.",
        "Añade `#Preview` para verla sin arrancar la app.",
      ],
      example: "Una fila con el título a la izquierda y el importe a la derecha; `Spacer` ocupa el hueco central. `#Preview` la muestra en Xcode sin arrancar la app.",
      code: String.raw`struct ExpenseRow: View {
    let expense: Expense

    var body: some View {
        HStack {
            Text(expense.title)
            Spacer()
            Text(expense.amount, format: .currency(code: "EUR"))
        }
    }
}

#Preview {
    ExpenseRow(expense: .sample)   // crea tú este dato de ejemplo
        .padding()
}`,
      mistake: "Hacer trabajo pesado o cambiar estado dentro de `body`. Puede ejecutarse muchas veces.",
      exercise: "Crea `ExpenseRow` y prueba un título muy largo en la previsualización.",
      quiz: {
        question: "¿Una View es la vista real en pantalla?",
        options: ["Sí, siempre", "No, es una descripción ligera", "Solo si es una class"],
        answer: 1,
        why: "SwiftUI conserva lo que hay en pantalla y crea y descarta tus structs.",
      },
      deep: [
        {
          title: "Describir en vez de ordenar",
          blocks: [
            "En UIKit das órdenes: crea una etiqueta, cambia su texto, ocúltala. En SwiftUI describes cómo debe verse la pantalla para un estado dado, y el sistema hace los cambios. Es la idea de React: la interfaz es una función del estado.",
            {
              code: String.raw`struct StatusView: View {
    let count: Int

    var body: some View {
        if count == 0 {
            Text("Aún no hay gastos")
        } else {
            Text("\(count) gastos")
        }
    }
}`,
            },
            "No hay código para pasar de un texto al otro. Solo describes los dos resultados.",
          ],
        },
        {
          title: "Qué pasa cuando cambia el estado",
          blocks: [
            {
              list: [
                "SwiftUI sabe qué vistas leyeron el dato que ha cambiado.",
                "Vuelve a crear esos structs y llama a su `body`.",
                "Compara la descripción nueva con la anterior.",
                "Actualiza en pantalla solo lo que es distinto.",
              ],
            },
            "Tus structs viven un instante. Lo que persiste es un árbol interno que guarda el estado y lo dibujado. Por eso crear una vista debe ser barato: su `init` puede ejecutarse muchas veces.",
          ],
        },
        {
          title: "Leer una vista por piezas",
          blocks: [
            {
              terms: [
                ["struct ExpenseRow: View", "Un valor que cumple el protocolo `View`."],
                ["let expense: Expense", "Lo que recibe del padre, como una prop."],
                ["var body: some View", "Propiedad calculada: se evalúa cada vez que hace falta."],
                ["Text(...)", "Otra vista. Todo son vistas compuestas de vistas."],
              ],
            },
            "Dentro de `body` puedes listar varias vistas sin comas ni `return`. Lo permite `@ViewBuilder`, que combina esas líneas en un solo tipo. También explica que admita `if` y `switch`, pero no cualquier instrucción.",
          ],
        },
        {
          title: "Cuándo extraer una subvista",
          blocks: [
            "Extrae cuando la pieza tenga nombre propio, se repita o dependa de menos datos que el resto. Lo último mejora el rendimiento: si `ExpenseRow` solo recibe un gasto, no se recalcula porque cambie el filtro.",
            "Prefiere un struct nuevo a una propiedad `var header: some View`. La propiedad ordena el código, pero sigue formando parte del `body` del padre.",
          ],
        },
        {
          title: "La diferencia con React que más confunde",
          blocks: [
            "En React, el estado depende de la posición y de la `key`. En SwiftUI también, pero un `if/else` crea dos identidades distintas. Al pasar de una rama a la otra, el `@State` interior se pierde. Si solo cambia el aspecto, usa un modificador con un valor condicional:",
            {
              code: String.raw`// Conserva identidad y anima bien
Text(title).opacity(isDone ? 0.5 : 1)

// Dos vistas distintas: pierde el estado al cambiar
if isDone { Text(title).opacity(0.5) } else { Text(title) }`,
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct ExpenseRow: View {
    let expense: Expense

    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(expense.title)
                .lineLimit(2)
            Spacer(minLength: 12)
            Text(expense.amount, format: .currency(code: "EUR"))
                .monospacedDigit()
                .layoutPriority(1)      // el importe no se recorta
        }
    }
}

#Preview("Título largo") {
    ExpenseRow(expense: Expense(
        id: UUID(), title: "Cena de fin de año con todo el equipo de producto",
        amount: 184, category: .food, date: .now))
    .padding()
}`,
        },
        "Sin `layoutPriority`, los dos textos compiten por el espacio y puede cortarse el importe, que es el dato importante.",
      ],
    },
    {
      id: "layout",
      title: "Layout y modificadores",
      summary: "`HStack`, `VStack` y `ZStack` colocan vistas. Cada modificador devuelve una vista nueva que envuelve a la anterior, así que el orden importa.",
      origin: [
        "Un iPhone pequeño, uno grande, un iPad, texto ampliado: la misma pantalla tiene que caber en todos. Colocar cada cosa en unas coordenadas fijas no sirve.",
        "SwiftUI lo resuelve como una conversación: el contenedor ofrece un espacio, la vista responde cuánto quiere y el contenedor la coloca. Los contenedores básicos son las **pilas**: `VStack` apila en vertical, `HStack` en horizontal y `ZStack` una encima de otra. Un **modificador**, como `.padding()`, envuelve la vista en otra. Por eso importa el orden: poner margen y luego fondo no es lo mismo que al revés.",
      ],
      goal: "Predecir el resultado de cambiar el orden de dos modificadores y evitar que un texto largo rompa una fila.",
      bridge: "Los stacks recuerdan a flexbox. Pero los modificadores no son un objeto de estilos: se aplican como capas.",
      steps: [
        "Elige el eje: horizontal, vertical o profundidad.",
        "Ajusta `spacing` y `alignment`.",
        "Usa `Spacer` para repartir el espacio.",
        "Aplica los modificadores de dentro hacia fuera.",
        "Prueba con texto grande y modo oscuro.",
      ],
      example: "El mismo texto con los mismos dos modificadores en distinto orden. En el primero, el fondo se pinta después del margen y lo cubre. En el segundo se pinta antes y queda ajustado al texto.",
      code: String.raw`VStack(alignment: .leading, spacing: 12) {
    Text("Con fondo amplio")
        .padding()
        .background(.orange)    // el fondo incluye el padding

    Text("Con fondo ajustado")
        .background(.orange)    // el fondo solo cubre el texto
        .padding()
}`,
      mistake: "Fijar anchos y altos en puntos. Rompe con textos grandes, otros idiomas y otros tamaños de pantalla.",
      exercise: "Haz una tarjeta de resumen que funcione con el tamaño de texto de accesibilidad.",
      quiz: {
        question: "¿Qué hace .background().padding()?",
        options: ["El margen queda fuera del fondo", "El fondo cubre también el margen", "Da error"],
        answer: 0,
        why: "El fondo se aplica antes, así que el padding lo rodea por fuera.",
      },
      deep: [
        {
          title: "La negociación de tamaños",
          blocks: [
            "El layout de SwiftUI es una conversación en tres pasos, y casi todas las sorpresas se explican con ella:",
            {
              list: [
                "El padre **propone** un tamaño al hijo.",
                "El hijo **elige** el suyo. El padre no puede obligarle.",
                "El padre **coloca** al hijo en su espacio.",
              ],
            },
            "`Text` elige lo justo para su contenido. `Color` y `Rectangle` aceptan todo lo que se les ofrece. Por eso un color llena la pantalla y un texto no.",
          ],
        },
        {
          title: "frame no cambia el tamaño del hijo",
          blocks: [
            "`.frame(width: 200)` crea una caja de 200 puntos alrededor y coloca al hijo dentro. Se ve al añadir un fondo antes y después:",
            {
              code: String.raw`Text("Hola")
    .background(.yellow)        // ajustado al texto
    .frame(width: 200)
    .background(.gray)          // ocupa los 200 puntos

Text("Ocupa el ancho")
    .frame(maxWidth: .infinity, alignment: .leading)`,
            },
            "`maxWidth: .infinity` significa «acepta todo lo que te ofrezcan». Es la forma habitual de alinear a la izquierda o de estirar un botón.",
          ],
        },
        {
          title: "El orden, leído como capas",
          blocks: [
            {
              terms: [
                ["Text(\"A\")", "La vista original."],
                [".padding()", "Una vista nueva, más grande, que la contiene."],
                [".background(.blue)", "Fondo de todo lo anterior, incluido el margen."],
                [".clipShape(.rect(cornerRadius: 12))", "Recorta el resultado."],
                [".padding()", "Margen exterior, ya sin fondo."],
              ],
            },
            "Léelo de arriba abajo como quien envuelve un regalo: cada línea añade una capa.",
          ],
        },
        {
          title: "Repartir el espacio",
          blocks: [
            "En un `HStack`, primero se atiende a lo menos flexible y el resto se reparte entre lo flexible. `Spacer` es muy flexible y se queda con lo que sobra. Con `layoutPriority` cambias quién se sirve primero.",
            "Si el contenido puede no caber, `ViewThatFits` prueba varias versiones y usa la primera que entra:",
            {
              code: String.raw`ViewThatFits {
    HStack { titleView; amountView }      // si cabe
    VStack(alignment: .leading) { titleView; amountView }
}`,
            },
          ],
        },
        {
          title: "Zonas seguras y texto dinámico",
          blocks: [
            "SwiftUI evita por defecto la cámara, el indicador inferior y el teclado. Deja que solo los fondos ignoren esa zona, con `.ignoresSafeArea()`. Y usa estilos como `.title` o `.body`, que crecen con el ajuste de cada persona; `.system(size: 17)` no lo hace.",
          ],
        },
        {
          title: "Depurar un layout",
          blocks: [
            "Añade `.border(.red)` a las vistas dudosas. En segundos ves qué tamaño ha elegido cada una y dónde está el espacio que no esperabas.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct SummaryCard: View {
    let total: Decimal
    let count: Int
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        let layout = typeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 8))
            : AnyLayout(HStackLayout(spacing: 12))

        layout {
            Text("\(count) gastos")
                .foregroundStyle(.secondary)
                .frame(maxWidth: .infinity, alignment: .leading)
            Text(total, format: .currency(code: "EUR"))
                .font(.title2.bold())
        }
        .padding()
        .background(.thinMaterial, in: .rect(cornerRadius: 20))
    }
}

#Preview {
    SummaryCard(total: 1240, count: 18)
        .environment(\.dynamicTypeSize, .accessibility3)
}`,
        },
        "`AnyLayout` cambia de horizontal a vertical conservando la identidad de las vistas, así que la transición se puede animar. No hay ninguna altura fija: la tarjeta crece con el texto.",
      ],
    },
    {
      id: "state",
      title: "@State",
      summary: "Guarda un dato que pertenece a esta vista. Cuando cambia, SwiftUI actualiza lo que depende de él.",
      origin: [
        "Una vista es un struct que SwiftUI crea y descarta continuamente. Si guardaras un contador en una propiedad normal, se perdería cada vez. Además, SwiftUI no sabría que ha cambiado y no volvería a dibujar.",
        "**`@State`** resuelve las dos cosas. Le pide a SwiftUI que guarde el valor fuera de la vista, en un sitio que sobrevive, y que vuelva a ejecutar `body` cuando cambie. **Estado** significa eso: los datos que pueden cambiar y de los que depende lo que se ve. La arroba indica un **property wrapper**, un envoltorio que añade comportamiento a una propiedad.",
      ],
      goal: "Guardar un dato propio de la vista y explicar por qué sobrevive cuando el struct se crea de nuevo.",
      bridge: "Es el `useState` de React, pero cambias la variable directamente y no hay función setter.",
      steps: [
        "Pregunta quién es el dueño del dato.",
        "Si es solo esta vista, usa `@State private var`.",
        "Dale un valor inicial.",
        "Cámbialo desde una acción.",
        "No copies en él un valor que ya te llega del padre.",
      ],
      example: "Un botón que cuenta cafés. Al pulsarlo cambia `count`, y SwiftUI vuelve a pedir el `body` para mostrar el número nuevo. En ningún sitio se actualiza el texto a mano.",
      code: String.raw`struct CounterView: View {
    @State private var count = 0

    var body: some View {
        Button("Cafés: \(count)") {
            count += 1
        }
    }
}`,
      mistake: "Inicializar `@State` con una propiedad del padre y esperar que siga sus cambios. Solo toma el valor inicial.",
      exercise: "Añade un botón que reinicie el contador y que se desactive en cero.",
      quiz: {
        question: "¿Por qué @State se marca private?",
        options: [
          "Porque la vista es su dueña y nadie de fuera debería fijarlo",
          "Es obligatorio",
          "Por rendimiento",
        ],
        answer: 0,
        why: "private expresa la propiedad y evita que el padre intente inicializarlo.",
      },
      deep: [
        {
          title: "Dónde vive realmente el valor",
          blocks: [
            "La vista es un struct que se destruye y se recrea sin parar. Si `count` fuera una propiedad normal, volvería a cero cada vez. `@State` guarda el valor fuera del struct, en el almacenamiento que SwiftUI asocia a la identidad de esa vista.",
            {
              terms: [
                ["@State private var count = 0", "Pide un hueco. El 0 solo se usa la primera vez."],
                ["count", "Lee el valor y apunta que esta vista depende de él."],
                ["count += 1", "Escribe y marca la vista para actualizar."],
                ["$count", "Un `Binding`: permiso para que otra vista lo lea y escriba."],
              ],
            },
          ],
        },
        {
          title: "No cambia al instante lo que ya está pintado",
          blocks: [
            "Asignar el valor no redibuja en esa misma línea. SwiftUI agrupa los cambios y actualiza después. A diferencia de `setState` en React, si lees `count` justo después de cambiarlo, ya tiene el valor nuevo: no hay una captura antigua.",
          ],
        },
        {
          title: "El valor inicial solo cuenta una vez",
          blocks: [
            {
              code: String.raw`struct EditView: View {
    @State private var title: String

    init(expense: Expense) {
        _title = State(initialValue: expense.title)
    }

    var body: some View {
        TextField("Título", text: $title)
    }
}`,
            },
            "Funciona como copia de edición. Pero si el padre pasa otro gasto y la vista conserva su identidad, `title` sigue con el texto antiguo. Para empezar de cero, cambia la identidad desde el padre:",
            {
              code: String.raw`EditView(expense: selected)
    .id(selected.id)      // otro gasto, otra vista, otro estado`,
            },
            "Es el mismo truco que poner una `key` distinta en React.",
          ],
        },
        {
          title: "Qué guardar y qué no",
          blocks: [
            {
              list: [
                "**Sí:** texto que se está escribiendo, hoja abierta, elemento elegido, el modelo `@Observable` que crea esta vista.",
                "**No:** algo que llega del padre, algo que se puede calcular, algo que comparten varias pantallas.",
              ],
            },
            "Pregunta útil: si esta vista desaparece, ¿está bien perder el dato? Si la respuesta es no, no es `@State` de esa vista.",
          ],
        },
        {
          title: "Animar un cambio",
          blocks: [
            "Puesto que la interfaz depende del estado, animar consiste en decir que un cambio de estado se haga con animación:",
            {
              code: String.raw`Button("Mostrar detalle") {
    withAnimation(.snappy) { isExpanded.toggle() }
}`,
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct CounterView: View {
    @State private var count = 0

    var body: some View {
        VStack(spacing: 16) {
            Text("Cafés: \(count)")
                .font(.title)
            Button("Añadir") { count += 1 }
            Button("Reiniciar", role: .destructive) { count = 0 }
                .disabled(count == 0)
        }
    }
}`,
        },
        "No existe un `@State var isResetDisabled`. Se calcula con `count == 0`, así que nunca puede contradecir al contador.",
      ],
    },
    {
      id: "binding",
      title: "@Binding",
      summary: "Da acceso de lectura y escritura a un dato que pertenece a otra vista. No crea una copia.",
      origin: [
        "Una pantalla tiene un interruptor dentro de un componente hijo. ¿Quién guarda si está encendido? Si lo guardan los dos, tarde o temprano dirán cosas distintas. En React lo resuelves pasando el valor y una función para cambiarlo.",
        "Un **binding** junta esas dos cosas en una sola: permiso para leer y para escribir un dato que vive en otro sitio. El hijo no tiene una copia, tiene un mando a distancia. Se crea con el signo `$`: `isOn` es el valor; `$isOn`, el mando.",
      ],
      goal: "Hacer que una vista hija modifique un dato del padre sin duplicarlo.",
      bridge: "Equivale a pasar `value` y `onChange` juntos. El `$` crea ese enlace.",
      steps: [
        "Deja el `@State` en el padre.",
        "Declara `@Binding var` en el hijo.",
        "Pasa el dato con `$`.",
        "Si el hijo solo lee, usa `let`.",
      ],
      example: "El padre guarda el dato con `@State` y se lo presta al hijo con `$`. El hijo no tiene copia: al mover el interruptor escribe directamente en el dato del padre.",
      code: String.raw`struct FilterToggle: View {
    @Binding var onlyFood: Bool

    var body: some View {
        Toggle("Solo comida", isOn: $onlyFood)
    }
}

struct ParentView: View {
    @State private var onlyFood = false

    var body: some View {
        FilterToggle(onlyFood: $onlyFood)
    }
}`,
      mistake: "Usar `@Binding` por si acaso. Si el hijo no escribe, solo añade acoplamiento.",
      exercise: "Extrae el selector de categoría a su propia vista con un binding.",
      quiz: {
        question: "Un hijo que solo muestra un título necesita:",
        options: ["@Binding", "@State", "let"],
        answer: 2,
        why: "Para leer basta con una propiedad normal.",
      },
      deep: [
        {
          title: "Un binding son dos funciones",
          blocks: [
            "Un `Binding` no guarda nada. Es una pareja: cómo leer el dato y cómo escribirlo. Puedes crear uno a mano y se ve claro:",
            {
              code: String.raw`let binding = Binding(
    get: { onlyFood },
    set: { onlyFood = $0 }
)
// Es, en esencia, lo que obtienes con $onlyFood`,
            },
            "En React pasarías `value={x}` y `onChange={setX}`. Aquí viajan juntos en un solo valor.",
          ],
        },
        {
          title: "Seguir el recorrido del dato",
          blocks: [
            {
              terms: [
                ["@State private var onlyFood", "El padre es el dueño. Aquí está el valor."],
                ["FilterToggle(onlyFood: $onlyFood)", "El padre entrega acceso, no una copia."],
                ["@Binding var onlyFood: Bool", "El hijo declara que necesita leer y escribir."],
                ["Toggle(isOn: $onlyFood)", "El hijo pasa el mismo acceso al control."],
              ],
            },
            "Al tocar el interruptor, la escritura llega hasta el padre. El padre cambia y las dos vistas se actualizan. Hay un solo dato todo el tiempo.",
          ],
        },
        {
          title: "Bindings a una parte",
          blocks: [
            "El `$` funciona también con propiedades internas. Si tienes un borrador en un struct, cada campo recibe acceso solo a lo suyo:",
            {
              code: String.raw`struct Draft { var title = ""; var amount: Decimal = 0 }

@State private var draft = Draft()

TextField("Título", text: $draft.title)
TextField("Importe", value: $draft.amount, format: .number)

// Y en una lista editable:
ForEach($items) { $item in
    TextField("Título", text: $item.title)
}`,
            },
          ],
        },
        {
          title: "Binding o closure",
          blocks: [
            "Usa un binding cuando el hijo edita un valor de forma continua, como un campo de texto o un interruptor. Usa una closure cuando el hijo avisa de un suceso, como `onSave` o `onDelete`: el padre decide qué hacer.",
            "Si con un binding el hijo puede dejar el dato en un estado inválido, probablemente necesitabas una closure.",
          ],
        },
        {
          title: "Previsualizar vistas con binding",
          blocks: [
            "`.constant(true)` crea un binding fijo, útil para ver el aspecto. Si quieres interactuar en la previsualización, usa `@Previewable`:",
            {
              code: String.raw`#Preview {
    @Previewable @State var onlyFood = false
    FilterToggle(onlyFood: $onlyFood)
}`,
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct CategoryPicker: View {
    @Binding var selection: ExpenseCategory?

    var body: some View {
        Picker("Categoría", selection: $selection) {
            Text("Todas").tag(nil as ExpenseCategory?)
            ForEach(ExpenseCategory.allCases, id: \.self) { category in
                Text(category.rawValue).tag(category as ExpenseCategory?)
            }
        }
    }
}`,
        },
        "El tipo de cada `tag` debe coincidir exactamente con el de `selection`. Si la selección es opcional y las etiquetas no, algunas opciones pueden no responder al elegirlas. En una app real, muestra un nombre traducido en vez de `rawValue`.",
      ],
    },
    {
      id: "observable",
      title: "@Observable",
      summary: "Convierte una clase en un modelo observable. SwiftUI registra qué propiedades lee cada vista y la actualiza cuando cambian.",
      origin: [
        "`@State` va bien para datos sencillos de una sola vista. Cuando hay reglas (cargar, validar, guardar), conviene llevarlas a un objeto aparte, el **modelo**. El problema es que SwiftUI debe enterarse de los cambios dentro de ese objeto.",
        "Hasta iOS 17 se hacía con `ObservableObject` y `@Published`, y lo verás en muchos proyectos: al cambiar cualquier propiedad avisaba a todas las vistas. **`@Observable`** apunta qué propiedades lee cada vista y solo actualiza las afectadas. Es una **macro**: código que el compilador escribe por ti a partir de esa palabra.",
      ],
      goal: "Sacar la lógica de la vista a un modelo que solo él pueda modificar.",
      bridge: "Es como un store de Zustand o MobX. No hacen falta selectores: el seguimiento es por propiedad leída.",
      steps: [
        "Usa una clase `final` con `@Observable`.",
        "Guárdala con `@State` en la vista que la crea.",
        "Pásala como propiedad normal.",
        "Usa `@Bindable` si necesitas enlaces con `$`.",
        "Usa `.environment` si la necesitan muchas vistas lejanas.",
      ],
      example: "El modelo guarda la lista y es el único que puede cambiarla, por `private(set)`. La pantalla lee el número de gastos y se actualiza sola cuando el modelo cambia.",
      code: String.raw`import Observation

@MainActor @Observable
final class ExpensesModel {
    private(set) var items: [Expense] = []

    func add(_ expense: Expense) { items.append(expense) }
    func delete(id: Expense.ID) { items.removeAll { $0.id == id } }
}

struct ExpensesScreen: View {
    @State private var model = ExpensesModel()

    var body: some View {
        Text("\(model.items.count) gastos")
    }
}`,
      mistake: "Mezclar sin motivo el sistema antiguo (`ObservableObject`, `@Published`, `@StateObject`) con el nuevo. Lo verás en código existente, pero para lo nuevo usa `@Observable`.",
      exercise: "Mueve los gastos de la vista al modelo y comprueba que nadie más puede escribir en `items`.",
      quiz: {
        question: "¿Quién guarda el modelo con @State?",
        options: ["La vista que lo crea y es su dueña", "Todas las vistas que lo leen", "Ninguna"],
        answer: 0,
        why: "Las demás lo reciben: hay un dueño y varios lectores.",
      },
      deep: [
        {
          title: "Qué resuelve",
          blocks: [
            "`@State` va bien para un valor suelto. Cuando hay varios datos relacionados y lógica para cambiarlos, conviene juntarlos en un modelo fuera de la vista. Así puedes probarlo sin interfaz.",
            "`@Observable` es una macro: al compilar, añade código que avisa cuando se lee o se escribe cada propiedad. En Xcode puedes hacer clic derecho sobre ella y elegir Expand Macro para verlo.",
          ],
        },
        {
          title: "El seguimiento es por propiedad leída",
          blocks: [
            {
              code: String.raw`@MainActor @Observable
final class Model {
    var items: [Expense] = []
    var isSyncing = false
}

struct CountView: View {
    let model: Model
    var body: some View {
        Text("\(model.items.count)")   // solo lee items
    }
}`,
            },
            "Si cambia `isSyncing`, `CountView` no se actualiza porque nunca lo leyó dentro de `body`. Con el sistema anterior, `ObservableObject`, cualquier `@Published` actualizaba a todos los que observaban el objeto.",
          ],
        },
        {
          title: "Quién usa qué",
          blocks: [
            {
              terms: [
                ["@State private var model = Model()", "La vista que lo crea y lo mantiene vivo."],
                ["let model: Model", "Una vista que lo lee o llama a sus métodos."],
                ["@Bindable var model: Model", "Una vista que necesita `$model.title`."],
                [
                  "@Environment(Model.self) var model",
                  "Una vista lejana, si un antecesor usó `.environment(model)`.",
                ],
              ],
            },
            "Si pides un modelo al entorno y nadie lo ha puesto, la app se cierra en ejecución. Úsalo para cosas realmente globales, como la sesión, y pasa lo demás por el `init`.",
          ],
        },
        {
          title: "Por qué clase y no struct",
          blocks: [
            "Varias vistas deben ver el mismo objeto y sus cambios. Eso es identidad compartida, justo el caso de una clase del módulo 1. Los datos que contiene, como `Expense`, siguen siendo structs.",
          ],
        },
        {
          title: "Proteger el estado",
          blocks: [
            "`private(set)` deja leer a todos, pero solo el modelo escribe. Cada cambio pasa por un método con nombre, y ahí puedes validar y probar. Es la misma razón por la que un servicio de Spring no expone su lista interna.",
          ],
        },
        {
          title: "Lo que verás en proyectos existentes",
          blocks: [
            {
              terms: [
                ["ObservableObject + @Published", "Hoy, `@Observable`."],
                ["@StateObject", "Hoy, `@State`."],
                ["@ObservedObject", "Hoy, propiedad normal o `@Bindable`."],
                ["@EnvironmentObject", "Hoy, `@Environment(Tipo.self)`."],
              ],
            },
            "Debes saber leerlo: `@Observable` necesita iOS 17 y muchas apps admitieron versiones anteriores durante años.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`@MainActor @Observable
final class ExpensesModel {
    private(set) var items: [Expense]

    init(items: [Expense] = []) { self.items = items }

    func add(title: String, amount: Decimal, category: ExpenseCategory) throws {
        try validate(title: title, amount: amount)
        items.append(Expense(id: UUID(), title: title, amount: amount,
                             category: category, date: .now))
    }
    func delete(id: Expense.ID) {
        items.removeAll { $0.id == id }
    }
}

// Desde una vista:
// model.items.append(...)   // no compila: el setter no es accesible`,
        },
        "El error de compilación es la comprobación que pedía el ejercicio. Además, ahora es imposible añadir un gasto sin validarlo.",
      ],
    },
    {
      id: "identidad",
      title: "List e identidad",
      summary: "SwiftUI necesita saber qué elemento es cada uno entre actualizaciones. `Identifiable` aporta un `id` estable.",
      origin: [
        "Si una lista pasa de tener tres filas a tener dos, ¿cuál se ha borrado? Mirando solo el contenido no siempre se sabe, porque puede haber dos cafés de 2 €. Es el mismo problema que resuelve `key` en React.",
        "La **identidad** es la respuesta: un identificador que acompaña a cada elemento toda su vida, aunque cambien su nombre o su posición. **`Identifiable`** es el protocolo que lo exige, con una propiedad `id`. Gracias a él, SwiftUI anima la fila correcta y no mezcla lo que escribiste en una con otra.",
      ],
      goal: "Explicar por qué una fila pierde su estado o se anima mal, y corregirlo con un `id` estable.",
      bridge: "Es la `key` de React, con el mismo problema si usas el índice.",
      steps: [
        "Haz que el modelo cumpla `Identifiable`.",
        "Genera el `id` una vez, al crear el dato.",
        "Pasa la colección a `List` o `ForEach`.",
        "Añade `onDelete` dentro de un `ForEach`.",
      ],
      example: "Una lista que se puede borrar deslizando. `onDelete` entrega posiciones, no gastos, así que primero se convierten en identificadores y después se borra por `id`.",
      code: String.raw`List {
    ForEach(model.items) { expense in
        ExpenseRow(expense: expense)
    }
    .onDelete { offsets in
        let ids = offsets.map { model.items[$0].id }
        ids.forEach { model.delete(id: $0) }
    }
}`,
      mistake: "Declarar `var id: UUID { UUID() }`. Cambia en cada lectura, y se pierden el estado y las animaciones.",
      exercise: "Ordena la lista por importe y observa cómo se mueven las filas.",
      quiz: {
        question: "¿Qué ocurre si cambia el id de una fila?",
        options: ["Nada", "SwiftUI la trata como una vista nueva y pierde su estado", "Se ordena sola"],
        answer: 1,
        why: "Identidad nueva significa estado nuevo.",
      },
      deep: [
        {
          title: "Las dos formas de identidad",
          blocks: [
            {
              terms: [
                [
                  "Estructural",
                  "La posición en el código. El primer `Text` de un `VStack` es siempre el primero.",
                ],
                ["Explícita", "La que das tú, con `id` en una lista o con `.id(valor)`."],
              ],
            },
            "SwiftUI la usa para responder a una pregunta: ¿esta vista es la de antes con datos nuevos o es otra? Si es la misma, conserva el estado y anima el cambio. Si es otra, elimina una y crea la siguiente.",
          ],
        },
        {
          title: "Por qué el índice es mala idea",
          blocks: [
            "Borras el primero de tres elementos. Con índices, SwiftUI ve que quedan 0 y 1, y entiende que desapareció el último y que los otros dos cambiaron de contenido. Se anima la fila equivocada, y el estado interno se queda en el sitio incorrecto.",
            {
              code: String.raw`// Frágil si la lista cambia
ForEach(items.indices, id: \.self) { index in Row(item: items[index]) }

// Correcto
ForEach(items) { item in Row(item: item) }`,
            },
            "Además, con índices puedes leer una posición que ya no existe y cerrar la app.",
          ],
        },
        {
          title: "Qué hace bueno a un identificador",
          blocks: [
            {
              list: [
                "**Único** dentro de la lista.",
                "**Estable:** el mismo gasto conserva su id aunque cambie el título.",
                "**Propio del dato:** viene del servidor o se genera una sola vez al crearlo.",
              ],
            },
            "`id: \\.self` sirve para valores que son su propia identidad y no se repiten, como los casos de un enum. Con textos repetidos, dará problemas.",
          ],
        },
        {
          title: "List, LazyVStack y VStack",
          blocks: [
            {
              terms: [
                [
                  "List",
                  "Aspecto nativo, deslizar para borrar, separadores y reutilización. Tu opción por defecto.",
                ],
                ["ScrollView + LazyVStack", "Diseño libre; crea las filas al acercarse."],
                ["ScrollView + VStack", "Crea todo de golpe. Solo para pocos elementos."],
              ],
            },
          ],
        },
        {
          title: "Borrar sin equivocarse",
          blocks: [
            "`onDelete` entrega posiciones de la colección que muestras. Si está filtrada u ordenada, no coinciden con las del modelo. Traduce siempre las posiciones a identificadores sobre la **misma** colección que has pasado a `ForEach`, y borra por id.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct SortableList: View {
    let model: ExpensesModel
    @State private var byAmount = false

    private var visible: [Expense] {
        byAmount
            ? model.items.sorted { $0.amount > $1.amount }
            : model.items.sorted { $0.date > $1.date }
    }

    var body: some View {
        List {
            ForEach(visible) { ExpenseRow(expense: $0) }
                .onDelete { offsets in
                    let ids = offsets.map { visible[$0].id }
                    ids.forEach { model.delete(id: $0) }
                }
        }
        .toolbar {
            Button("Ordenar") {
                withAnimation { byAmount.toggle() }
            }
        }
    }
}`,
        },
        "Las filas se deslizan a su nueva posición porque SwiftUI reconoce cada gasto. Cambia el `id` por uno nuevo en cada lectura y verás que las filas desaparecen y aparecen en vez de moverse.",
      ],
    },
    {
      id: "formularios",
      title: "Formularios y hojas",
      summary: "`Form` agrupa campos con aspecto nativo y `sheet` presenta una pantalla encima. Se muestra según un dato, no con una orden.",
      origin: [
        "Casi toda app pide datos en algún momento, y las personas esperan que esas pantallas se comporten como las de Ajustes. Hacerlas a mano, con sus márgenes, teclados y accesibilidad, es mucho trabajo repetido.",
        "**`Form`** te da ese aspecto y ese comportamiento. Una **hoja** (`sheet`) es la pantalla que sube desde abajo para una tarea corta y se descarta arrastrando. Lo que se escribe es un **borrador**: datos provisionales que solo pasan a la lista si la persona pulsa Guardar.",
      ],
      goal: "Presentar un formulario, validar lo escrito y devolver el resultado al cerrarlo.",
      bridge: "Son inputs controlados: `$title` hace de `value` y `onChange`.",
      steps: [
        "Guarda el borrador en `@State`.",
        "Enlaza cada campo con `$`.",
        "Calcula `canSave` a partir del borrador.",
        "Al guardar, entrega el gasto con una closure.",
        "Cierra con `dismiss`.",
      ],
      example: "Un formulario que se presenta encima de la lista. `canSave` decide si el botón está activo. Al guardar, avisa a quien lo abrió con `onSave` y se cierra con `dismiss()`.",
      code: String.raw`struct AddExpenseView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    @State private var amount: Decimal = 0
    let onSave: (String, Decimal) -> Void

    private var canSave: Bool { !title.isEmpty && amount > 0 }

    var body: some View {
        NavigationStack {
            Form {
                TextField("Título", text: $title)
                TextField("Importe", value: $amount, format: .number)
                    .keyboardType(.decimalPad)
            }
            .toolbar {
                Button("Guardar") {
                    onSave(title, amount)
                    dismiss()
                }
                .disabled(!canSave)
            }
        }
    }
}
// Presentar: .sheet(isPresented: $showAdd) { AddExpenseView { ... } }`,
      mistake: "Modificar la lista mientras se escribe. Trabaja con un borrador para que cancelar no deje rastro.",
      exercise: "Añade un botón de cancelar y un selector con `ExpenseCategory.allCases`.",
      quiz: {
        question: "¿Dónde vive el texto a medio escribir?",
        options: ["En @State del formulario", "En el modelo global", "En UserDefaults"],
        answer: 0,
        why: "Es un borrador temporal que solo importa a esa pantalla.",
      },
      deep: [
        {
          title: "Presentar es cambiar un dato",
          blocks: [
            "No hay una llamada `abrirPantalla()`. La hoja existe mientras un dato lo diga, y al cerrarla deslizando, SwiftUI pone ese dato en su valor inicial.",
            {
              code: String.raw`// Con un booleano: crear algo nuevo
.sheet(isPresented: $showAdd) { AddExpenseView(onSave: save) }

// Con un opcional: editar algo concreto
@State private var editing: Expense?
.sheet(item: $editing) { expense in
    EditExpenseView(expense: expense)
}`,
            },
            "Para editar, usa `item`. Con un booleano y un gasto por separado, podrías abrir la hoja antes de que el gasto esté listo.",
          ],
        },
        {
          title: "El borrador, separado del dato real",
          blocks: [
            "El formulario trabaja con su copia. Guardar la entrega; cancelar la descarta. Al agrupar los campos en un struct, la validación queda junto a los datos y puedes probarla sin interfaz:",
            {
              code: String.raw`struct ExpenseDraft: Equatable {
    var title = ""
    var amount: Decimal?
    var category: ExpenseCategory = .food

    var isValid: Bool {
        !title.trimmingCharacters(in: .whitespaces).isEmpty && (amount ?? 0) > 0
    }
}`,
            },
            "`amount` es opcional para distinguir un campo vacío de un cero escrito, y para no mostrar un 0 que hay que borrar.",
          ],
        },
        {
          title: "El teclado y el foco",
          blocks: [
            {
              terms: [
                ["@FocusState", "Sabe qué campo está activo y permite moverlo."],
                [".submitLabel(.next)", "Cambia el texto de la tecla de retorno."],
                [".onSubmit { }", "Qué hacer al pulsarla."],
                [
                  ".keyboardType(.decimalPad)",
                  "Muestra números, pero no impide pegar letras: valida siempre.",
                ],
              ],
            },
            {
              code: String.raw`enum Field { case title, amount }
@FocusState private var focus: Field?

TextField("Título", text: $draft.title)
    .focused($focus, equals: .title)
    .submitLabel(.next)
    .onSubmit { focus = .amount }`,
            },
          ],
        },
        {
          title: "Cuándo mostrar los errores",
          blocks: [
            "Desactivar Guardar sin explicar por qué desconcierta. Acompáñalo de un texto en el pie de la sección cuando la persona ya haya tocado el campo. Mostrar todo en rojo al abrir la pantalla también es mala idea.",
          ],
        },
        {
          title: "No perder lo escrito",
          blocks: [
            "Si hay cambios, evita que un gesto accidental los borre con `.interactiveDismissDisabled(draft != original)`, y ofrece un botón Cancelar que pida confirmación.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct AddExpenseView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var draft = ExpenseDraft()
    let onSave: (ExpenseDraft) -> Void

    var body: some View {
        NavigationStack {
            Form {
                TextField("Título", text: $draft.title)
                TextField("Importe", value: $draft.amount, format: .number)
                    .keyboardType(.decimalPad)
                Picker("Categoría", selection: $draft.category) {
                    ForEach(ExpenseCategory.allCases, id: \.self) {
                        Text($0.rawValue)
                    }
                }
            }
            .navigationTitle("Nuevo gasto")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancelar") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Guardar") { onSave(draft); dismiss() }
                        .disabled(!draft.isValid)
                }
            }
            .interactiveDismissDisabled(draft != ExpenseDraft())
        }
    }
}`,
        },
        "`cancellationAction` y `confirmationAction` colocan cada botón donde lo espera el sistema, sin que decidas tú la posición.",
      ],
    },
    {
      id: "derivado",
      title: "Estado derivado",
      summary: "Si un dato se puede calcular a partir de otro, no lo guardes. Una propiedad calculada nunca se desincroniza. Pruébalo en el simulador de esta lección.",
      origin: [
        "Una pantalla de gastos enseña la lista y su total. Si guardas los dos, cada vez que añadas, borres o edites tendrás que acordarte de actualizar el total. El día que se te olvide, la app mostrará una suma falsa.",
        "La salida es guardar solo lo que no se puede deducir y calcular el resto al momento. Lo guardado es la **fuente de verdad**; lo calculado es **estado derivado**. En Swift se escribe con una **propiedad calculada**: parece una variable, pero en realidad es una pequeña función que se ejecuta cada vez que la lees.",
      ],
      goal: "Reducir el estado de una pantalla al mínimo y calcular todo lo demás.",
      bridge: "Es la misma regla que evitar `useEffect` para sincronizar dos `useState`.",
      steps: [
        "Lista todos los `@State` de la pantalla.",
        "Tacha los que salgan de otros.",
        "Conviértelos en propiedades calculadas.",
        "Reserva `onChange` para efectos externos, como guardar una preferencia.",
      ],
      example: "Una pantalla que solo guarda el filtro. `visible` y `total` se calculan cada vez a partir de los gastos y de ese filtro, así que siempre coinciden.",
      code: String.raw`struct SummaryView: View {
    let expenses: [Expense]
    @State private var filter: ExpenseCategory?

    private var visible: [Expense] {
        guard let filter else { return expenses }
        return expenses.filter { $0.category == filter }
    }
    private var total: Decimal {
        visible.map(\.amount).reduce(0, +)
    }

    var body: some View {
        Text(total, format: .currency(code: "EUR"))
    }
}`,
      mistake: "Guardar `items`, `filteredItems` y `total` por separado. Tarde o temprano uno se queda atrás.",
      exercise: "Explica por escrito dónde vive cada dato de tu pantalla y por qué.",
      quiz: {
        question: "¿Cuál debería ser @State?",
        options: ["El total", "La categoría elegida", "La lista filtrada"],
        answer: 1,
        why: "La elección es una fuente de verdad; lo demás se calcula.",
      },
      deep: [
        {
          title: "El origen de la mayoría de los fallos de interfaz",
          blocks: [
            "Un dato guardado dos veces acabará siendo distinto en cada sitio. Con `items`, `filtered` y `total` por separado, cada acción debe acordarse de actualizar los tres. Si alguien añade una acción nueva y olvida uno, la pantalla miente.",
            {
              code: String.raw`// Frágil: tres datos que mantener de acuerdo
@State var items: [Expense]
@State var filtered: [Expense]
@State var total: Decimal

// Sólido: un dato y dos cálculos
let items: [Expense]
@State private var filter: ExpenseCategory?
var filtered: [Expense] { /* items + filter */ }
var total: Decimal { /* filtered */ }`,
            },
          ],
        },
        {
          title: "La prueba para cada propiedad",
          blocks: [
            {
              list: [
                "¿Puedo calcularla con lo que ya tengo? No la guardes.",
                "¿Viene del padre? Recíbela con `let` o `@Binding`.",
                "¿Cambia con el tiempo y nadie más la tiene? Entonces sí es estado.",
              ],
            },
            "Es el mismo análisis que recomienda React en «Thinking in React», así que ya tienes ese hábito.",
          ],
        },
        {
          title: "¿Y si el cálculo es caro?",
          blocks: [
            "Con unos cientos de elementos, filtrar en cada actualización no se nota. Con decenas de miles, calcula en el modelo cuando cambien los datos y deja una sola función responsable:",
            {
              code: String.raw`@MainActor @Observable
final class ListModel {
    private(set) var visible: [Expense] = []
    private var items: [Expense] = []
    var filter: ExpenseCategory? { didSet { refresh() } }

    func replace(with new: [Expense]) { items = new; refresh() }

    private func refresh() {
        visible = filter.map { f in items.filter { $0.category == f } } ?? items
    }
}`,
            },
            "Eso es una caché: ganas velocidad y aceptas la responsabilidad de mantenerla. Mide antes de pagarlo.",
          ],
        },
        {
          title: "El sitio correcto de onChange",
          blocks: [
            "`onChange` es para efectos fuera de la interfaz: guardar una preferencia, registrar un evento, mover el foco. Si dentro asignas otro `@State`, párate: casi siempre es un dato derivado disfrazado.",
            {
              code: String.raw`.onChange(of: filter) { oldValue, newValue in
    preferences.saveFilter(newValue)     // efecto externo: correcto
}`,
            },
          ],
        },
      ],
      solution: [
        "Una respuesta posible para la pantalla de gastos:",
        {
          terms: [
            ["items", "En `ExpensesModel`. Lo comparten la lista, el resumen y el detalle."],
            ["filter", "`@State` de la pantalla. Es una elección de esta vista."],
            ["showAdd", "`@State` de la pantalla. Solo dice si la hoja está abierta."],
            ["draft", "`@State` del formulario. Se puede perder al cancelar."],
            ["visible, total", "Calculados. No se guardan."],
          ],
        },
        "Comprueba tu versión con esta pregunta: ¿qué ocurre con cada dato si salgo de la pantalla y vuelvo? Si la respuesta te sorprende, está en el sitio equivocado.",
      ],
    },
  ],
  project: [
    "Añade ExpensesCore a la app",
    "Muestra una lista de gastos de ejemplo",
    "Crea el formulario en una hoja",
    "Permite borrar deslizando",
    "Añade el filtro y el total calculado",
    "Rehaz el formulario sin mirar el código",
  ],
  interview: [],
};
