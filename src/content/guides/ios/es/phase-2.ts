import type { GuideSection } from "@/types/guide";

export const phase2: GuideSection = {
  id: "phase-2",
  phase: 2,
  label: "Fase 2",
  short: "Empleo iOS",
  title: "Listo para trabajar",
  intro: "Lo que piden los equipos de iOS: UIKit, datos locales, arquitectura, integración continua y publicación en la App Store.",
  requires: "Los cuatro módulos de la fase 1 y una app propia que funcione.",
  ready: "Tu app está publicada, funciona sin conexión para leer y cada pull request pasa los tests.",
  lessons: [
    {
      id: "uikit-ciclo",
      title: "Ciclo de vida en UIKit",
      summary: "Un `UIViewController` gestiona una pantalla y recibe avisos cuando se carga, aparece y desaparece. Pruébalo en el simulador de esta lección.",
      origin: [
        "**UIKit** es la herramienta con la que se hacen pantallas de iPhone desde 2008, once años antes de SwiftUI. La mayoría de apps de empresa aún tienen partes hechas con ella, así que te tocará leerla y cambiarla.",
        "Cada pantalla es un objeto, un **view controller**, que tú creas pero que maneja el sistema. Como no eres tú quien decide cuándo se muestra, el sistema te avisa llamando a métodos con nombres fijos: «ya he cargado tu vista», «vas a aparecer», «te has ido». Esa secuencia es el **ciclo de vida**. `load` ocurre una vez; `appear`, cada vez que la pantalla vuelve a verse.",
      ],
      goal: "Colocar cada tarea en el método correcto y detectar por qué un controlador no se libera.",
      bridge: "Recuerda a los componentes de clase de React: `componentDidMount` y `componentWillUnmount`, pero con aparición y desaparición separadas de la creación.",
      steps: [
        "Crea la interfaz y las suscripciones en `viewDidLoad`.",
        "Actualiza en `viewWillAppear` lo que pueda haber cambiado.",
        "Lee tamaños definitivos en `viewIsAppearing` o `viewDidLayoutSubviews`.",
        "Detén trabajo en `viewDidDisappear`.",
        "Pon `deinit` para comprobar que se libera.",
      ],
      example: "Un controlador escrito sin storyboard. Recibe el modelo en el `init`, configura lo que solo se hace una vez en `viewDidLoad` y refresca en `viewWillAppear`, que se repite en cada aparición.",
      code: String.raw`final class ExpensesViewController: UIViewController {
    private let model: ExpensesModel

    init(model: ExpensesModel) {
        self.model = model
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { fatalError("Se crea por código") }

    override func viewDidLoad() {
        super.viewDidLoad()
        title = "Gastos"
        view.backgroundColor = .systemBackground
    }

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        // refresca lo que pueda haber cambiado
    }
}`,
      mistake: "Creer que al pasar a segundo plano se llama a `viewDidDisappear`. Eso lo avisa la escena, no el controlador.",
      exercise: "Imprime todos los métodos y predice el orden al abrir una pantalla y volver.",
      quiz: {
        question: "¿Cuántas veces se llama a viewDidLoad en un controlador normal?",
        options: ["Una, al cargar su vista", "Cada vez que aparece", "Al volver del segundo plano"],
        answer: 0,
        why: "Las apariciones posteriores llaman a viewWillAppear y viewDidAppear.",
      },
      deep: [
        {
          title: "Por qué aprender UIKit si existe SwiftUI",
          blocks: [
            "Muchas empresas tienen años de código en UIKit, y bastantes ofertas lo siguen pidiendo. Además, SwiftUI se apoya en UIKit en muchos puntos: cuando algo se comporta raro, entender la capa de abajo te da la respuesta.",
            "El cambio de mentalidad es grande. En SwiftUI describes el resultado. En UIKit tienes objetos que viven mucho tiempo y a los que das órdenes: si cambian los datos, tú actualizas la etiqueta.",
          ],
        },
        {
          title: "Qué hacer en cada momento",
          blocks: [
            {
              terms: [
                ["init", "Recibir dependencias. La vista aún no existe: no la toques."],
                ["viewDidLoad", "Una vez. Crear subvistas, restricciones y suscripciones."],
                [
                  "viewWillAppear",
                  "Cada vez que va a mostrarse. Refrescar datos y ocultar o mostrar barras.",
                ],
                [
                  "viewIsAppearing",
                  "Ya tiene tamaño y está en la jerarquía. Buen sitio para desplazarse a una fila.",
                ],
                [
                  "viewDidLayoutSubviews",
                  "Puede llamarse muchas veces. Solo ajustes ligeros que dependan del tamaño.",
                ],
                ["viewDidDisappear", "Parar vídeo, sensores o temporizadores."],
              ],
            },
            "Llama siempre a `super`. Olvidarlo puede romper comportamientos del sistema de forma difícil de rastrear.",
          ],
        },
        {
          title: "Actualizar la vista a mano",
          blocks: [
            "Sin `body` que se recalcule solo, el patrón más sano es tener un único método que pinta el estado completo:",
            {
              code: String.raw`private func render() {
    switch model.phase {
    case .loading:
        spinner.startAnimating()
        messageLabel.isHidden = true
    case .empty:
        spinner.stopAnimating()
        messageLabel.text = "Aún no hay gastos"
        messageLabel.isHidden = false
    case .failed(let message):
        spinner.stopAnimating()
        messageLabel.text = message
        messageLabel.isHidden = false
    case .loaded(let items):
        spinner.stopAnimating()
        messageLabel.isHidden = true
        apply(items)
    }
}`,
            },
            "Recuperas la idea de SwiftUI: la pantalla es función del estado. Si repartes los cambios por veinte métodos, tendrás estados imposibles.",
          ],
        },
        {
          title: "Lanzar trabajo asíncrono",
          blocks: [
            "No existe `.task`, así que guardas la tarea y la cancelas tú:",
            {
              code: String.raw`private var loadTask: Task<Void, Never>?

override func viewWillAppear(_ animated: Bool) {
    super.viewWillAppear(animated)
    loadTask?.cancel()
    loadTask = Task { [weak self] in
        await self?.model.load()
        self?.render()
    }
}

override func viewDidDisappear(_ animated: Bool) {
    super.viewDidDisappear(animated)
    loadTask?.cancel()
}`,
            },
          ],
        },
        {
          title: "App, escena y controlador",
          blocks: [
            "La app es el proceso. Una escena es una ventana, y en iPad puede haber varias. El controlador es una pantalla dentro de una ventana. Pasar a segundo plano afecta a la escena, y por eso el controlador no recibe `viewDidDisappear`.",
          ],
        },
      ],
      solution: [
        "Al abrir el detalle y volver, en una navegación con animación:",
        {
          terms: [
            [
              "Abrir",
              "Detalle `viewDidLoad` → Lista `viewWillDisappear` → Detalle `viewWillAppear` y `viewIsAppearing` → Lista `viewDidDisappear` → Detalle `viewDidAppear`",
            ],
            [
              "Volver",
              "Detalle `viewWillDisappear` → Lista `viewWillAppear` y `viewIsAppearing` → Detalle `viewDidDisappear` → Lista `viewDidAppear` → Detalle `deinit`",
            ],
          ],
        },
        "Prueba también a empezar el gesto de volver y arrepentirte a mitad. Verás `viewWillAppear` sin `viewDidAppear`: por eso no conviene suponer que uno siempre sigue al otro.",
      ],
    },
    {
      id: "autolayout",
      title: "Auto Layout",
      summary: "Describes relaciones entre vistas (`constraints`) y el sistema calcula posiciones y tamaños. Deben bastar para fijar posición y tamaño sin contradecirse.",
      origin: [
        "Los primeros iPhone tenían todos el mismo tamaño de pantalla, y bastaba con escribir coordenadas. En 2012 llegó el iPhone 5, más alto, y muchas pantallas dejaron de encajar.",
        "**Auto Layout** cambia las coordenadas por relaciones: «este botón está 16 puntos por debajo del título y mide lo mismo de ancho». Cada relación es una **constraint** (restricción). El sistema las resuelve juntas, como un sistema de ecuaciones, y calcula dónde va cada cosa. Si faltan, la posición es ambigua; si se contradicen, rompe una y te avisa en la consola.",
      ],
      goal: "Resolver una fila que se corta y leer un conflicto de restricciones en la consola.",
      bridge: "No es flexbox: es un sistema de ecuaciones. `UIStackView` es lo más cercano a flexbox.",
      steps: [
        "Desactiva `translatesAutoresizingMaskIntoConstraints`.",
        "Añade la vista antes de crear las restricciones.",
        "Fija bordes con `leading` y `trailing`, no con left y right.",
        "Respeta `safeAreaLayoutGuide`.",
        "Usa `UIStackView` para filas y columnas.",
      ],
      example: "Una etiqueta pegada arriba y a los lados del área segura, con 16 puntos de margen. No se fija su altura: crece con el texto y con el tamaño de letra de la persona.",
      code: String.raw`let label = UILabel()
label.numberOfLines = 0
label.font = .preferredFont(forTextStyle: .title2)
label.adjustsFontForContentSizeCategory = true
label.translatesAutoresizingMaskIntoConstraints = false
view.addSubview(label)

let guide = view.safeAreaLayoutGuide
NSLayoutConstraint.activate([
    label.topAnchor.constraint(equalTo: guide.topAnchor, constant: 16),
    label.leadingAnchor.constraint(equalTo: guide.leadingAnchor, constant: 16),
    label.trailingAnchor.constraint(equalTo: guide.trailingAnchor, constant: -16)
])`,
      mistake: "Ignorar el aviso de restricciones incompatibles en consola. El sistema rompe una por ti, y puede no ser la que quieres.",
      exercise: "Crea una fila con título largo e importe en la que el importe nunca se corte.",
      quiz: {
        question: "Quieres que el importe no se comprima. ¿Qué ajustas?",
        options: ["Su alpha", "El color", "Su prioridad de resistencia a la compresión"],
        answer: 2,
        why: "Una prioridad mayor hace que se comprima antes la otra vista.",
      },
      deep: [
        {
          title: "Ecuaciones, no posiciones",
          blocks: [
            "Cada restricción es una ecuación: `atributo A = multiplicador × atributo B + constante`. El sistema las resuelve todas a la vez. Para cada vista deben quedar claras cuatro cosas: posición horizontal, vertical, ancho y alto.",
            {
              terms: [
                ["Faltan datos", "Diseño ambiguo: la vista aparece donde no esperas o no aparece."],
                [
                  "Sobran y chocan",
                  "Conflicto: el sistema rompe una restricción y avisa en consola.",
                ],
                ["Justas", "El resultado es único."],
              ],
            },
          ],
        },
        {
          title: "El tamaño propio del contenido",
          blocks: [
            "Una etiqueta sabe cuánto ocupa su texto; un botón, lo que ocupa su título. Se llama `intrinsicContentSize` y te ahorra dar ancho y alto. Dos prioridades dicen qué hacer si el espacio no coincide:",
            {
              terms: [
                [
                  "Content hugging",
                  "Resistencia a **crecer**. Alta: quiero ajustarme a mi contenido.",
                ],
                ["Compression resistance", "Resistencia a **encoger**. Alta: no me cortes."],
              ],
            },
            "Truco para recordarlo: «hugging» es abrazar el contenido; «compression» es aguantar el aplastamiento.",
          ],
        },
        {
          title: "Las prioridades",
          blocks: [
            "Van de 1 a 1000. Con 1000 la restricción es obligatoria y no cumplirla es un conflicto. Con 999 es un deseo muy fuerte que puede ceder sin avisos. Es útil para «quiero 300 de ancho, salvo que no quepa»:",
            {
              code: String.raw`let width = card.widthAnchor.constraint(equalToConstant: 300)
width.priority = .defaultHigh
NSLayoutConstraint.activate([
    width,
    card.widthAnchor.constraint(lessThanOrEqualTo: view.widthAnchor, constant: -32)
])`,
            },
          ],
        },
        {
          title: "Leer un conflicto en consola",
          blocks: [
            {
              list: [
                "Busca «Unable to simultaneously satisfy constraints».",
                "Mira la lista: esas restricciones no pueden cumplirse a la vez.",
                "Lee el final: indica cuál ha roto el sistema.",
                "Si aparece `NSAutoresizingMaskLayoutConstraint`, casi seguro olvidaste `translatesAutoresizingMaskIntoConstraints = false`.",
                "Pon `identifier` a tus restricciones para reconocerlas.",
              ],
            },
          ],
        },
        {
          title: "Stacks para casi todo",
          blocks: [
            "`UIStackView` crea las restricciones por ti. Con `axis`, `spacing`, `alignment` y `distribution` resuelves la mayoría de filas y formularios. Al ocultar una vista con `isHidden`, el stack cierra el hueco, algo que con restricciones manuales cuesta bastante más.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`let titleLabel = UILabel()
titleLabel.numberOfLines = 2

let amountLabel = UILabel()
amountLabel.setContentCompressionResistancePriority(.required, for: .horizontal)
amountLabel.setContentHuggingPriority(.required, for: .horizontal)

let row = UIStackView(arrangedSubviews: [titleLabel, amountLabel])
row.axis = .horizontal
row.spacing = 12
row.alignment = .firstBaseline`,
        },
        "El importe ni encoge ni se estira. El título se queda con lo que sobra y pasa a dos líneas. Es lo mismo que hiciste en SwiftUI con `layoutPriority`. Pruébalo con el tamaño de texto más grande: ahí quizá convenga cambiar el eje a vertical.",
      ],
    },
    {
      id: "colecciones",
      title: "Listas en UIKit",
      summary: "`UICollectionView` muestra muchos elementos reutilizando celdas. Con una fuente de datos `diffable`, entregas una foto del estado y ella calcula los cambios.",
      origin: [
        "Una lista con diez mil filas no puede crear diez mil vistas: agotaría la memoria. En pantalla solo caben unas doce.",
        "UIKit crea unas pocas más de las que se ven y las **reutiliza**: la fila que sale por arriba vuelve a entrar por abajo con otros datos. Cada fila reutilizable es una **celda**. Eso explica un fallo clásico: si no borras lo anterior, aparece la foto de otra persona. La **fuente de datos** responde cuántas filas hay y qué lleva cada una; la versión moderna, **diffable**, compara la lista vieja con la nueva y anima los cambios.",
      ],
      goal: "Montar una lista con `CellRegistration` y snapshots que no muestre imágenes equivocadas al reutilizar celdas.",
      bridge: "La foto (`snapshot`) hace algo parecido a la reconciliación de React con claves.",
      steps: [
        "Define sección e identificador `Hashable`.",
        "Registra la celda una sola vez.",
        "Crea la fuente de datos.",
        "Construye un snapshot con los identificadores.",
        "Aplícalo cuando cambien los datos.",
      ],
      example: "Las tres piezas de una lista en UIKit. `registration` dice cómo se rellena una celda, `source` la pide para cada gasto y `snapshot` describe qué filas hay. UIKit calcula y anima las diferencias.",
      code: String.raw`enum Section { case main }

let registration = UICollectionView.CellRegistration<UICollectionViewListCell, Expense> {
    cell, _, expense in
    var content = cell.defaultContentConfiguration()
    content.text = expense.title
    content.secondaryText = expense.amount.formatted(.currency(code: "EUR"))
    cell.contentConfiguration = content
}

let source = UICollectionViewDiffableDataSource<Section, Expense>(
    collectionView: collectionView
) { view, indexPath, expense in
    view.dequeueConfiguredReusableCell(using: registration, for: indexPath, item: expense)
}

var snapshot = NSDiffableDataSourceSnapshot<Section, Expense>()
snapshot.appendSections([.main])
snapshot.appendItems(expenses)
await source.apply(snapshot)`,
      mistake: "Crear el registro de celda dentro del bloque que entrega celdas. Impide la reutilización y puede cerrar la app.",
      exercise: "Carga imágenes en las celdas, desplázate rápido y evita que aparezca la imagen equivocada.",
      quiz: {
        question: "¿Por qué aparece una imagen de otra fila?",
        options: [
          "La celda se reutilizó antes de acabar la carga anterior",
          "Falla la red",
          "El id es un UUID",
        ],
        answer: 0,
        why: "Cancela la carga anterior y limpia la imagen al reconfigurar.",
      },
      deep: [
        {
          title: "Reutilizar para ir rápido",
          blocks: [
            "Una lista de mil elementos solo muestra unos diez. En vez de crear mil celdas, UIKit crea unas pocas y las recicla: la que sale por arriba vuelve a entrar por abajo con otro contenido.",
            "De ahí la regla de oro: **configura siempre todos los campos**. Si solo pones un icono cuando el gasto es de comida y no lo quitas en los demás, aparecerán iconos donde no deben.",
          ],
        },
        {
          title: "Las tres piezas",
          blocks: [
            {
              terms: [
                ["CellRegistration", "Cómo se configura una celda para un dato."],
                ["DiffableDataSource", "Qué celda corresponde a cada posición."],
                ["Snapshot", "Qué secciones y elementos hay ahora, en orden."],
              ],
            },
            "Antes se implementaban métodos como `numberOfItems` y se llamaba a `insertItems` a mano. Si las cuentas no cuadraban, la app se cerraba. Lo verás en código antiguo; con snapshots, ese fallo desaparece.",
          ],
        },
        {
          title: "¿El elemento entero o su id?",
          blocks: [
            "El ejemplo del resumen usa `Expense`. Funciona, pero si cambias el título, su `hash` cambia y la lista cree que se ha borrado uno y ha entrado otro. Con identificadores, la fila es la misma y le pides que se vuelva a configurar:",
            {
              code: String.raw`var snapshot = NSDiffableDataSourceSnapshot<Section, Expense.ID>()
snapshot.appendSections([.main])
snapshot.appendItems(expenses.map(\.id))
snapshot.reconfigureItems(changedIDs)     // deben estar en el snapshot
await source.apply(snapshot, animatingDifferences: true)`,
            },
            "Es la misma lección de identidad de SwiftUI, vista desde UIKit.",
          ],
        },
        {
          title: "El diseño de la colección",
          blocks: [
            "Para una lista normal, una línea basta. Para cuadrículas o carruseles existe `UICollectionViewCompositionalLayout`, que combina elementos, grupos y secciones.",
            {
              code: String.raw`var configuration = UICollectionLayoutListConfiguration(appearance: .insetGrouped)
configuration.trailingSwipeActionsConfigurationProvider = { [weak self] indexPath in
    let delete = UIContextualAction(style: .destructive, title: "Borrar") { _, _, done in
        self?.delete(at: indexPath)
        done(true)
    }
    return UISwipeActionsConfiguration(actions: [delete])
}
let layout = UICollectionViewCompositionalLayout.list(using: configuration)`,
            },
            "Fíjate en `[weak self]`: la colección guarda el diseño, el diseño guarda la closure, y el controlador guarda la colección. Sin él, hay ciclo.",
          ],
        },
        {
          title: "¿UITableView?",
          blocks: [
            "La encontrarás en muchísimo código. Es una lista de una columna con ideas muy parecidas: registro, reutilización y fuente de datos, también en versión diffable. Si entiendes una, lees la otra.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`final class PhotoCell: UICollectionViewCell {
    private let imageView = UIImageView()
    private var task: Task<Void, Never>?

    override init(frame: CGRect) {
        super.init(frame: frame)
        imageView.frame = contentView.bounds
        imageView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        contentView.addSubview(imageView)
    }
    required init?(coder: NSCoder) { fatalError("Se crea por código") }

    func configure(url: URL, loader: ImageLoader) {
        task?.cancel()
        imageView.image = nil
        task = Task { [weak self] in
            guard let data = try? await loader.load(url),
                  !Task.isCancelled else { return }
            self?.imageView.image = UIImage(data: data)
        }
    }

    override func prepareForReuse() {
        super.prepareForReuse()
        task?.cancel()
        imageView.image = nil
    }
}`,
        },
        "Hay tres defensas: cancelar la carga anterior, limpiar la imagen y comprobar la cancelación antes de asignar. La última importa porque `ImageLoader` comparte descargas y puede devolver datos aunque esta celda ya no los quiera.",
      ],
    },
    {
      id: "interop",
      title: "Unir UIKit y SwiftUI",
      summary: "`UIHostingController` mete SwiftUI en UIKit y `UIViewRepresentable` mete UIKit en SwiftUI. Casi todas las apps con años usan ambos.",
      origin: [
        "Casi ninguna empresa tira su app para rehacerla en SwiftUI. Lo habitual es que las pantallas nuevas sean de SwiftUI y convivan con las antiguas de UIKit.",
        "Hay un puente en cada sentido. **`UIHostingController`** mete una vista de SwiftUI en el mundo de UIKit. **`UIViewRepresentable`** hace lo contrario: envuelve una pieza de UIKit para usarla en SwiftUI. En este segundo caso suele aparecer un **coordinador**, un objeto que escucha a la pieza antigua y pasa sus avisos a la nueva.",
      ],
      goal: "Meter una vista de SwiftUI en UIKit y una de UIKit en SwiftUI, sin bucles de actualización.",
      bridge: "Es como montar React dentro de una web antigua, o envolver un plugin de jQuery en un componente.",
      steps: [
        "Para una pantalla nueva en una app UIKit, usa `UIHostingController`.",
        "Para un control de UIKit, crea un `UIViewRepresentable`.",
        "Crea en `makeUIView` y sincroniza en `updateUIView`.",
        "Usa un `Coordinator` para delegados.",
        "Evita escribir si el valor no ha cambiado.",
      ],
      example: "Un editor de texto de UIKit usado dentro de SwiftUI. Los datos bajan por `updateUIView` y suben por el `Coordinator`. La comparación antes de asignar evita que ambos se avisen sin fin.",
      code: String.raw`struct NotesEditor: UIViewRepresentable {
    @Binding var text: String

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> UITextView {
        let view = UITextView()
        view.delegate = context.coordinator
        return view
    }

    func updateUIView(_ view: UITextView, context: Context) {
        context.coordinator.parent = self
        if view.text != text { view.text = text }
    }

    final class Coordinator: NSObject, UITextViewDelegate {
        var parent: NotesEditor
        init(_ parent: NotesEditor) { self.parent = parent }
        func textViewDidChange(_ view: UITextView) { parent.text = view.text }
    }
}

// En UIKit: navigationController?.pushViewController(
//     UIHostingController(rootView: SummaryView(expenses: items)), animated: true)`,
      mistake: "Configurar todo en `makeUIView`. Se llama una vez, y los cambios posteriores solo llegan a `updateUIView`.",
      exercise: "Integra tu pantalla de resumen de SwiftUI en el listado de UIKit.",
      quiz: {
        question: "¿Dónde reflejas un cambio de estado de SwiftUI?",
        options: ["En makeUIView", "En updateUIView", "En deinit"],
        answer: 1,
        why: "updateUIView se llama cuando cambia el estado del que depende.",
      },
      deep: [
        {
          title: "Dos direcciones, dos herramientas",
          blocks: [
            {
              terms: [
                ["UIHostingController", "SwiftUI **dentro** de UIKit. Es un controlador normal."],
                ["UIHostingConfiguration", "SwiftUI dentro de una **celda** de UIKit."],
                ["UIViewRepresentable", "Una **vista** de UIKit dentro de SwiftUI."],
                ["UIViewControllerRepresentable", "Un **controlador** de UIKit dentro de SwiftUI."],
              ],
            },
          ],
        },
        {
          title: "El ciclo de un Representable",
          blocks: [
            {
              list: [
                "`makeCoordinator`: una vez. Crea el objeto que recibirá los avisos.",
                "`makeUIView`: una vez. Crea la vista y conecta el delegado.",
                "`updateUIView`: muchas veces. Copia el estado de SwiftUI a la vista.",
                "`dismantleUIView`: al desaparecer. Limpieza, si hace falta.",
              ],
            },
            "El struct se recrea sin parar; la `UIView` y el `Coordinator` se conservan. Por eso el ejemplo actualiza `context.coordinator.parent`: si no, el coordinador seguiría con el binding de la primera versión.",
          ],
        },
        {
          title: "Evitar bucles",
          blocks: [
            "La persona escribe → el delegado cambia el binding → SwiftUI llama a `updateUIView` → escribes el texto → en algunos controles se avisa otra vez. Comparar antes de asignar corta el ciclo. También evita que el cursor salte al final.",
          ],
        },
        {
          title: "Celdas con SwiftUI",
          blocks: [
            "Es la forma más rentable de empezar a modernizar una app: mantienes la colección y escribes el contenido en SwiftUI.",
            {
              code: String.raw`let registration = UICollectionView.CellRegistration<UICollectionViewListCell, Expense> {
    cell, _, expense in
    cell.contentConfiguration = UIHostingConfiguration {
        ExpenseRow(expense: expense)
    }
}`,
            },
          ],
        },
        {
          title: "Quién manda en la navegación",
          blocks: [
            "Mezclar un `UINavigationController` con un `NavigationStack` dentro suele producir dos barras o botones de volver duplicados. Elige un dueño. En una app de UIKit, lo habitual es que siga mandando UIKit y que las pantallas de SwiftUI reciban closures como `onSelect`.",
          ],
        },
        {
          title: "Compartir estado",
          blocks: [
            "Un modelo `@Observable` sirve para los dos mundos. SwiftUI se actualiza solo. En UIKit, las versiones recientes también pueden seguir los cambios de forma automática, y en las anteriores se usa `withObservationTracking` o un aviso propio. Lo importante es que la fuente de verdad sea una sola.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`final class ExpensesViewController: UIViewController {
    private let model: ExpensesModel
    // init como en el concepto anterior

    override func viewDidLoad() {
        super.viewDidLoad()

        let summary = UIHostingController(rootView: SummaryView(expenses: model.items))
        addChild(summary)
        view.addSubview(summary.view)
        summary.view.translatesAutoresizingMaskIntoConstraints = false
        let guide = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            summary.view.topAnchor.constraint(equalTo: guide.topAnchor),
            summary.view.leadingAnchor.constraint(equalTo: guide.leadingAnchor),
            summary.view.trailingAnchor.constraint(equalTo: guide.trailingAnchor)
        ])
        summary.didMove(toParent: self)
    }
}`,
        },
        "El orden importa: `addChild`, añadir la vista, `didMove(toParent:)`. Sin eso, el controlador hijo no recibe bien los avisos de aparición. `SummaryView` recibe un array fijo: para que se actualice, pásale el modelo observable o asigna un nuevo `rootView`.",
      ],
    },
    {
      id: "concurrencia",
      title: "Concurrencia a fondo",
      summary: "La concurrencia estructurada ata las tareas hijas a su padre: si este se cancela, ellas también. Los actores protegen el estado, pero permiten reentradas durante un `await`.",
      origin: [
        "Ya sabes esperar una respuesta con `await`. El siguiente paso es hacer varias cosas a la vez, por ejemplo cargar gastos y categorías juntos, sin perder el control: qué pasa si una falla, o si la persona se va.",
        "La **concurrencia estructurada** responde con una regla sencilla: las tareas hijas viven dentro de la madre. La madre no termina hasta que terminan ellas, y, si se cancela, se cancelan todas. **`async let`** sirve para un número fijo de tareas; un **task group**, cuando no sabes cuántas habrá. Un **actor** protege los datos que comparten.",
      ],
      goal: "Ejecutar varias tareas con un límite, cancelar las que sobran y compartir una misma descarga.",
      bridge: "`withThrowingTaskGroup` recuerda a `Promise.all`, con cancelación incluida y un número variable de tareas.",
      steps: [
        "Usa `async let` para un número fijo de tareas.",
        "Usa un grupo si el número varía.",
        "Limita cuántas corren a la vez si son muchas.",
        "En un actor, vuelve a comprobar el estado tras cada `await`.",
        "Deja `Task.detached` para casos muy justificados.",
      ],
      example: "Descarga varias direcciones a la vez. El grupo lanza una tarea por URL y recoge los resultados según llegan, sin orden fijo. Si una falla, se cancelan las demás y se propaga el error.",
      code: String.raw`func download(_ urls: [URL]) async throws -> [URL: Data] {
    try await withThrowingTaskGroup(of: (URL, Data).self) { group in
        for url in urls {
            group.addTask {
                let (data, _) = try await URLSession.shared.data(from: url)
                return (url, data)
            }
        }
        var result: [URL: Data] = [:]
        for try await (url, data) in group {
            result[url] = data
        }
        return result
    }
}`,
      mistake: "Comprobar una caché, esperar la descarga y guardar, creyendo que nadie más entró. Dos llamadas pueden descargar lo mismo: guarda la tarea en curso.",
      exercise: "Haz que diez peticiones de la misma imagen provoquen una sola descarga.",
      quiz: {
        question: "Una tarea del grupo lanza un error y este se propaga:",
        options: [
          "Las demás se cancelan y el grupo espera a que acaben",
          "Las demás siguen sin control",
          "La app se cierra",
        ],
        answer: 0,
        why: "Un grupo no termina dejando tareas hijas sueltas.",
      },
      deep: [
        {
          title: "Estructurada: ninguna tarea se pierde",
          blocks: [
            "Una función con concurrencia estructurada no termina hasta que terminan sus hijas. Es como un bloque `{ }` para tareas: lo que empieza dentro, acaba dentro.",
            {
              terms: [
                ["async let", "Hijas en número fijo."],
                ["TaskGroup", "Hijas en número variable."],
                [
                  "Task { }",
                  "Sin estructura. Hereda el actor y la prioridad, pero nadie la espera ni la cancela por ti.",
                ],
                ["Task.detached", "Sin estructura y sin heredar nada. Rara vez hace falta."],
              ],
            },
          ],
        },
        {
          title: "Qué pasa cuando algo falla",
          blocks: [
            "Si propagas el error de una hija en `withThrowingTaskGroup`, el grupo cancela a las demás, espera a que acaben y lanza el error. Si prefieres resultados parciales, trata el error dentro de cada hija:",
            {
              code: String.raw`func downloadAvailable(_ urls: [URL]) async -> [URL: Data] {
    await withTaskGroup(of: (URL, Data?).self) { group in
        for url in urls {
            group.addTask {
                (url, try? await URLSession.shared.data(from: url).0)
            }
        }
        var result: [URL: Data] = [:]
        for await (url, data) in group { result[url] = data }
        return result
    }
}`,
            },
            "Los resultados llegan según terminan, no en el orden en que los pediste. Por eso cada tarea devuelve también su URL.",
          ],
        },
        {
          title: "Limitar cuántas van a la vez",
          blocks: [
            "Lanzar 500 descargas de golpe gasta memoria y satura el servidor. Añade unas pocas y repón una cada vez que acabe otra:",
            {
              code: String.raw`func processAll(_ urls: [URL], limit: Int = 4) async throws {
    try await withThrowingTaskGroup(of: Void.self) { group in
        var pending = urls.makeIterator()
        for _ in 0..<limit {
            guard let url = pending.next() else { break }
            group.addTask { try await process(url) }
        }
        while try await group.next() != nil {
            if let url = pending.next() {
                group.addTask { try await process(url) }
            }
        }
    }
}`,
            },
          ],
        },
        {
          title: "Secuencias asíncronas",
          blocks: [
            "`AsyncStream` convierte avisos sueltos en algo que recorres con `for await`. Es ideal para ubicación, sockets o cambios de red. Se parece a un `Flux` de Reactor, mucho más sencillo.",
            {
              code: String.raw`let updates = AsyncStream<Int> { continuation in
    let task = Task {
        for value in 1...3 { continuation.yield(value) }
        continuation.finish()
    }
    continuation.onTermination = { _ in task.cancel() }
}
for await value in updates { print(value) }`,
            },
            "`onTermination` es donde sueltas el recurso cuando alguien deja de escuchar.",
          ],
        },
        {
          title: "Los fallos que verás en revisiones",
          blocks: [
            {
              list: [
                "Un `Task { }` dentro de una función que ya era `async`: se pierde el error y la cancelación.",
                "Suponer que un actor mantiene su estado a lo largo de un `await`.",
                "Bloquear un hilo con semáforos para esperar a código `async`: puede acabar en un bloqueo total.",
                "Marcar todo como `@MainActor` y luego procesar ahí archivos grandes.",
              ],
            },
          ],
        },
      ],
      solution: [
        "El `ImageLoader` del módulo 4 ya guarda la tarea en curso. Para comprobar que diez peticiones producen una sola descarga, hazle recibir la función que descarga:",
        {
          code: String.raw`actor SharedLoader {
    private var cache: [URL: Data] = [:]
    private var running: [URL: Task<Data, any Error>] = [:]
    private let fetch: @Sendable (URL) async throws -> Data

    init(fetch: @escaping @Sendable (URL) async throws -> Data) { self.fetch = fetch }

    func load(_ url: URL) async throws -> Data {
        if let data = cache[url] { return data }
        if let task = running[url] { return try await task.value }
        let task = Task { [fetch] in try await fetch(url) }
        running[url] = task
        defer { running[url] = nil }
        let data = try await task.value
        cache[url] = data
        return data
    }
}

actor Counter { var value = 0; func add() { value += 1 } }

@Test func diezPeticionesUnaDescarga() async throws {
    let counter = Counter()
    let loader = SharedLoader { _ in
        await counter.add()
        try await Task.sleep(for: .milliseconds(50))
        return Data([1])
    }
    let url = try #require(URL(string: "https://ejemplo.com/a.png"))

    try await withThrowingTaskGroup(of: Void.self) { group in
        for _ in 0..<10 { group.addTask { _ = try await loader.load(url) } }
        try await group.waitForAll()
    }
    #expect(await counter.value == 1)
}`,
        },
        "Quita la línea que consulta `running` y el contador subirá a 10. Así compruebas que el test detecta el fallo de verdad.",
      ],
    },
    {
      id: "gcd",
      title: "GCD y código anterior",
      summary: "Antes de `async/await` se usaban colas (`DispatchQueue`) y closures de finalización. Lo encontrarás en muchos proyectos.",
      origin: [
        "Entre 2010 y 2021, la forma normal de hacer trabajo en segundo plano fue **GCD** (Grand Central Dispatch). Millones de líneas la siguen usando, así que hay que saber leerla aunque escribas código nuevo de otra manera.",
        "La pieza central es la **cola**: apuntas trabajos y el sistema los va repartiendo entre hilos. `DispatchQueue.main` es la cola de la interfaz. `async` significa «apúntalo y sigo»; `sync`, «apúntalo y espero a que acabe». Si la cola principal se espera a sí misma con `sync`, nadie avanza nunca: es un **bloqueo mutuo** (deadlock).",
      ],
      goal: "Leer código con `DispatchQueue` y ofrecerlo como función `async` sin perder errores.",
      bridge: "Es la etapa de los callbacks de JavaScript. Las colas se parecen a los `ExecutorService` de Java.",
      steps: [
        "Distingue cola serie de concurrente.",
        "Reconoce `async` (encola y sigue) y `sync` (espera).",
        "Vuelve a `DispatchQueue.main` para tocar la interfaz.",
        "Envuelve las API antiguas con una continuación.",
        "Reanuda la continuación exactamente una vez.",
      ],
      example: "Convierte una función antigua, que avisa con una closure, en una que se usa con `await`. La continuación se debe reanudar una vez, ni más ni menos: ahí está el riesgo.",
      code: String.raw`// API antigua
func fetch(completion: @escaping @Sendable (Result<Data, any Error>) -> Void) { /* ... */ }

// Puente a async/await
func fetch() async throws -> Data {
    try await withCheckedThrowingContinuation { continuation in
        fetch { result in
            continuation.resume(with: result)
        }
    }
}`,
      mistake: "Llamar a `DispatchQueue.main.sync` desde el hilo principal. Se espera a sí mismo y la app se bloquea.",
      exercise: "Migra una función con closure a `async` y prueba éxito y error.",
      quiz: {
        question: "Si una continuación nunca se reanuda:",
        options: ["Devuelve nil", "La tarea queda esperando para siempre", "Se reintenta"],
        answer: 1,
        why: "La versión Checked avisa en consola, pero no la desbloquea.",
      },
      deep: [
        {
          title: "Colas, no hilos",
          blocks: [
            "Con GCD no creas hilos: entregas bloques de trabajo a una cola y el sistema decide dónde ejecutarlos.",
            {
              terms: [
                ["DispatchQueue.main", "La cola de la interfaz. Serie."],
                [
                  "DispatchQueue.global()",
                  "Colas compartidas concurrentes para trabajo en segundo plano.",
                ],
                ["DispatchQueue(label:)", "Una cola propia. Serie, salvo que digas lo contrario."],
              ],
            },
          ],
        },
        {
          title: "async y sync no son lo que parecen",
          blocks: [
            "En GCD, `async` no tiene relación con `async/await`. Significa «encola esto y sigue». `sync` significa «encola esto y espera a que termine».",
            {
              code: String.raw`print("1")
DispatchQueue.main.async { print("2") }
print("3")
// Desde el hilo principal: 1, 3, 2`,
            },
            "El bloque se pone a la cola y solo se ejecuta cuando termina lo que ya estaba en marcha. Es una pregunta habitual de entrevista, y equivale a `setTimeout(fn, 0)` en JavaScript.",
          ],
        },
        {
          title: "El patrón que verás cien veces",
          blocks: [
            {
              code: String.raw`final class LegacyRepository {
    func load(completion: @escaping (Result<[String], any Error>) -> Void) {
        DispatchQueue.global(qos: .userInitiated).async {
            let result = Result { try self.readFromDisk() }
            DispatchQueue.main.async {
                completion(result)
            }
        }
    }
    private func readFromDisk() throws -> [String] { ["Café"] }
}`,
            },
            {
              list: [
                "Trabajo pesado fuera del hilo principal.",
                "Vuelta al principal antes de avisar.",
                "El riesgo clásico: un camino que se olvida de llamar a `completion` y deja la pantalla cargando para siempre.",
              ],
            },
          ],
        },
        {
          title: "Proteger datos con una cola",
          blocks: [
            "Antes de los actores, una cola serie privada hacía su trabajo: todo acceso pasaba por ella. Al leer una clase con `queue.sync { }` en cada propiedad, piensa «esto es un actor escrito a mano».",
          ],
        },
        {
          title: "Migrar sin romper",
          blocks: [
            {
              list: [
                "Añade la versión `async` al lado de la antigua, con una continuación.",
                "Cambia quien llama, poco a poco.",
                "Cuando nadie use la antigua, mueve la lógica a la nueva.",
                "Borra la continuación y las colas.",
              ],
            },
            "`withCheckedContinuation` detecta en ejecución si reanudas dos veces (cierra la app) o ninguna (avisa). Existe una versión `unsafe` sin comprobaciones: no la necesitas.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct LoadError: Error {}

final class LegacyLoader {
    let shouldFail: Bool
    init(shouldFail: Bool) { self.shouldFail = shouldFail }

    func load(completion: @escaping @Sendable (Result<Int, any Error>) -> Void) {
        let result: Result<Int, any Error> = shouldFail ? .failure(LoadError()) : .success(42)
        DispatchQueue.global().async { completion(result) }
    }
}

extension LegacyLoader {
    func load() async throws -> Int {
        try await withCheckedThrowingContinuation { continuation in
            load { continuation.resume(with: $0) }
        }
    }
}

@Test func cargaBien() async throws {
    #expect(try await LegacyLoader(shouldFail: false).load() == 42)
}
@Test func propagaElError() async {
    await #expect(throws: LoadError.self) {
        try await LegacyLoader(shouldFail: true).load()
    }
}`,
        },
        "`resume(with:)` recibe el `Result` entero, así que cubre éxito y error en una línea y es imposible olvidar uno.",
      ],
    },
    {
      id: "swiftdata",
      title: "SwiftData",
      summary: "Guarda objetos en local con poco código. `@Model` define la entidad, `@Query` la lee y actualiza la vista, y `modelContext` la modifica.",
      origin: [
        "Los datos en memoria desaparecen al cerrar la app. Un archivo JSON sirve para pocos, pero no permite buscar ni cambiar uno sin reescribirlo todo. Para eso existen las bases de datos.",
        "**SwiftData**, de 2023, es la capa que Apple ofrece para guardar objetos de Swift en una base de datos dentro del teléfono. Si conoces JPA, te sonará. **`@Model`** marca la clase que se guarda, como `@Entity`. El **contexto** es la mesa de trabajo donde añades y borras antes de guardar. El **contenedor** es la base de datos en sí. **`@Query`** pide datos y mantiene la vista al día.",
      ],
      goal: "Mostrar datos guardados al instante, filtrarlos en la base y planear una migración.",
      bridge: "Es como JPA: `@Model` recuerda a `@Entity` y el contexto, a `EntityManager`.",
      steps: [
        "Marca la clase con `@Model`.",
        "Añade `.modelContainer` a la app.",
        "Lee con `@Query`, con orden y filtro.",
        "Inserta y borra con `modelContext`.",
        "Planifica la migración antes de cambiar un modelo publicado.",
      ],
      example: "Arriba, el modelo que se guarda en disco. Abajo, una lista que lo consulta con `@Query` ordenada por fecha. Al insertar un gasto, la lista se actualiza sin pedirlo.",
      code: String.raw`import SwiftData

@Model
final class StoredExpense {
    @Attribute(.unique) var id: UUID
    var title: String
    var amount: Decimal
    var date: Date

    init(id: UUID = UUID(), title: String, amount: Decimal, date: Date = .now) {
        self.id = id; self.title = title
        self.amount = amount; self.date = date
    }
}

struct SavedList: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \StoredExpense.date, order: .reverse) private var items: [StoredExpense]

    var body: some View {
        List(items) { Text($0.title) }
            .toolbar {
                Button("Añadir") { context.insert(StoredExpense(title: "Café", amount: 2)) }
            }
    }
}`,
      mistake: "Pasar un objeto `@Model` a otra tarea. No es `Sendable`: pasa su `persistentModelID` o un struct. Además, `.unique` no es compatible con la sincronización de CloudKit.",
      exercise: "Muestra primero lo guardado y después actualiza con la respuesta de la API.",
      quiz: {
        question: "¿Qué pasas a una tarea en segundo plano?",
        options: ["El objeto @Model", "Su identificador o un struct", "El @Query"],
        answer: 1,
        why: "El objeto está ligado a su contexto.",
      },
      deep: [
        {
          title: "Las cuatro piezas",
          blocks: [
            {
              terms: [
                ["@Model", "La clase que se guarda. La macro la hace también observable."],
                ["ModelContainer", "La base de datos: esquema y archivo. Uno por app."],
                ["ModelContext", "La mesa de trabajo: insertas, cambias y borras ahí."],
                ["@Query", "Una consulta viva: la vista se actualiza cuando cambian los datos."],
              ],
            },
          ],
        },
        {
          title: "Consultar con filtros",
          blocks: [
            {
              code: String.raw`struct MonthView: View {
    @Query private var items: [StoredExpense]

    init(from start: Date, to end: Date) {
        _items = Query(
            filter: #Predicate { $0.date >= start && $0.date < end },
            sort: \.date,
            order: .reverse
        )
    }
    var body: some View { List(items) { Text($0.title) } }
}`,
            },
            "`#Predicate` se traduce a una consulta de base de datos, por eso no admite cualquier código Swift. Filtra ahí y no después en memoria: con miles de filas, la diferencia es grande.",
          ],
        },
        {
          title: "Cuándo se guarda",
          blocks: [
            "El contexto principal suele guardar solo, en momentos como un cambio de estado de la app. Cómodo, pero impreciso. Tras algo importante, llama a `try context.save()` y trata el error: el disco puede estar lleno.",
          ],
        },
        {
          title: "Relaciones",
          blocks: [
            {
              code: String.raw`@Model
final class Trip {
    var name: String
    @Relationship(deleteRule: .cascade, inverse: \TripExpense.trip)
    var expenses: [TripExpense] = []
    init(name: String) { self.name = name }
}

@Model
final class TripExpense {
    var title: String
    var trip: Trip?
    init(title: String) { self.title = title }
}`,
            },
            "`.cascade` borra los gastos con el viaje. Por defecto (`.nullify`) quedarían sueltos. Es el `cascade` y el `mappedBy` de JPA.",
          ],
        },
        {
          title: "Trabajo en segundo plano",
          blocks: [
            {
              code: String.raw`@ModelActor
actor ExpenseImporter {
    func importAll(_ dtos: [ExpenseDTO]) throws {
        for dto in dtos {
            modelContext.insert(StoredExpense(
                id: dto.id, title: dto.title, amount: dto.amount, date: dto.spentAt))
        }
        try modelContext.save()
    }
}`,
            },
            "Cada actor tiene su propio contexto. Los objetos `@Model` no salen de él: entre actores viajan identificadores o structs.",
          ],
        },
        {
          title: "Migraciones",
          blocks: [
            "Añadir una propiedad opcional o con valor por defecto suele resolverse solo. Renombrar, cambiar tipos o partir una entidad requiere un `VersionedSchema` y un `SchemaMigrationPlan`. **Prueba siempre actualizando desde la versión publicada**, no con una instalación limpia: es el fallo que solo ven tus usuarios.",
          ],
        },
        {
          title: "¿Un modelo o dos?",
          blocks: [
            "Usar `StoredExpense` en toda la app es rápido, pero ata las vistas a la base de datos. En una app pequeña, está bien. Si quieres poder cambiarla o probar sin ella, conviértelo a `Expense` en la frontera, como hiciste con el DTO.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct CachedExpenses: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \StoredExpense.date, order: .reverse) private var items: [StoredExpense]
    let service: any ExpenseService
    @State private var warning: String?

    var body: some View {
        List(items) { Text($0.title) }        // lo guardado, al instante
            .overlay(alignment: .bottom) { if let warning { Text(warning) } }
            .task { await refresh() }
    }

    private func refresh() async {
        do {
            for expense in try await service.list() {
                context.insert(StoredExpense(
                    id: expense.id, title: expense.title,
                    amount: expense.amount, date: expense.date))
            }
            try context.save()
            warning = nil
        } catch is CancellationError {
        } catch {
            warning = "Mostrando datos guardados. No se ha podido actualizar."
        }
    }
}`,
        },
        "Como `id` es único, insertar uno repetido actualiza el existente. Falta un caso: los gastos borrados en el servidor siguen aquí. Tendrás que borrar los que ya no lleguen o pedir al servidor la lista de borrados. Lo verás en la fase 3.",
      ],
    },
    {
      id: "coredata",
      title: "Core Data",
      summary: "Es la base de SwiftData y sigue presente en muchas empresas. Gestiona un grafo de objetos con contextos y lo guarda, normalmente, en SQLite.",
      origin: [
        "**Core Data** nació en el Mac en 2005 y llegó al iPhone en 2009. SwiftData se apoya en ella, y las apps con unos años la usan directamente. Por eso sigue apareciendo en entrevistas y en proyectos reales.",
        "No es una base de datos, sino un gestor de objetos que suele guardar en una (SQLite). Sus piezas tienen nombres largos y una función sencilla. El **modelo** es el dibujo de entidades y campos. El **contexto** es la mesa de trabajo, y cada uno pertenece a un hilo. Una **petición** (`NSFetchRequest`) es la consulta. Casi todos los fallos vienen de usar un objeto en un hilo que no es el suyo.",
      ],
      goal: "Orientarte en una app con Core Data y respetar la cola de cada contexto.",
      bridge: "Piensa en Hibernate: contextos, carga diferida, relaciones y migraciones.",
      steps: [
        "Crea un `NSPersistentContainer`.",
        "Usa `viewContext` solo para la interfaz.",
        "Escribe en un contexto de segundo plano.",
        "Trabaja siempre dentro de `perform`.",
        "Guarda solo si `hasChanges`.",
      ],
      example: "Abre la base de datos y guarda varios títulos en segundo plano. Todo el trabajo ocurre dentro de la closure porque el `context` solo se puede usar en su propia cola.",
      code: String.raw`import CoreData

let container = NSPersistentContainer(name: "Gastos")
container.loadPersistentStores { _, error in
    if let error { print("No se ha podido abrir: \(error)") }
}
container.viewContext.automaticallyMergesChangesFromParent = true

func importTitles(_ titles: [String]) async throws {
    try await container.performBackgroundTask { context in
        for title in titles {
            let item = NSEntityDescription.insertNewObject(
                forEntityName: "ExpenseEntity", into: context)
            item.setValue(title, forKey: "title")
        }
        if context.hasChanges { try context.save() }
    }
}`,
      mistake: "Usar un `NSManagedObject` desde otro contexto. Provoca fallos intermitentes: pasa su `objectID`.",
      exercise: "Lee un tutorial de `NSFetchedResultsController` y explica qué equivale a `@Query`.",
      quiz: {
        question: "¿Dónde importas 10.000 registros?",
        options: ["En viewContext", "En un contexto de segundo plano", "En UserDefaults"],
        answer: 1,
        why: "En viewContext bloquearías la interfaz.",
      },
      deep: [
        {
          title: "No es una base de datos",
          blocks: [
            "Core Data gestiona un grafo de objetos en memoria y sabe guardarlo. Debajo suele haber SQLite, pero trabajas con objetos y relaciones. Si piensas en Hibernate, vas bien encaminado.",
            {
              terms: [
                ["NSManagedObjectModel", "El esquema, dibujado en el archivo `.xcdatamodeld`."],
                ["NSPersistentContainer", "Lo une todo y abre el archivo."],
                [
                  "NSManagedObjectContext",
                  "La sesión de trabajo. Los cambios viven ahí hasta guardar.",
                ],
                ["NSManagedObject", "Una fila convertida en objeto, ligada a su contexto."],
              ],
            },
          ],
        },
        {
          title: "Leer datos",
          blocks: [
            {
              code: String.raw`let request = NSFetchRequest<NSManagedObject>(entityName: "ExpenseEntity")
request.predicate = NSPredicate(format: "amount > %@", NSDecimalNumber(value: 10))
request.sortDescriptors = [NSSortDescriptor(key: "date", ascending: false)]
request.fetchBatchSize = 50

let items = try container.viewContext.fetch(request)`,
            },
            "El predicado es texto: un nombre mal escrito falla al ejecutar, no al compilar. `fetchBatchSize` evita cargar miles de objetos de golpe. Normalmente usarás la clase que genera Xcode, `ExpenseEntity`, en vez de `NSManagedObject`.",
          ],
        },
        {
          title: "Faults: carga diferida",
          blocks: [
            "Un objeto puede llegar como un «fault», un hueco que se rellena al leer una propiedad. Recorrer mil gastos leyendo su categoría puede lanzar mil consultas: el problema N+1 que conoces de JPA. Se evita con `relationshipKeyPathsForPrefetching`.",
          ],
        },
        {
          title: "La regla de los contextos",
          blocks: [
            "Cada contexto pertenece a una cola. Todo acceso debe ir dentro de `perform`. Entre contextos solo viaja el `objectID`:",
            {
              code: String.raw`let id = expense.objectID
try await container.performBackgroundTask { context in
    let copy = try context.existingObject(with: id)
    copy.setValue("Cena", forKey: "title")
    try context.save()
}`,
            },
            "Activa el argumento de arranque `-com.apple.CoreData.ConcurrencyDebug 1` durante el desarrollo: la app se detiene justo donde incumples la regla, en vez de fallar a ratos.",
          ],
        },
        {
          title: "Migraciones y conflictos",
          blocks: [
            "Los cambios simples se migran solos si creas una versión nueva del modelo. **No edites la versión publicada**: quien actualice no podrá abrir sus datos. Si dos contextos cambian lo mismo, `mergePolicy` decide quién gana.",
          ],
        },
        {
          title: "Convivir con SwiftData",
          blocks: [
            "Los dos pueden abrir el mismo archivo si los esquemas coinciden, lo que permite migrar por partes. En una entrevista, basta con saber que SwiftData se apoya en Core Data y por qué elegirías uno u otro.",
          ],
        },
      ],
      solution: [
        {
          terms: [
            [
              "NSFetchedResultsController",
              "El equivalente a `@Query` en UIKit: ejecuta una consulta y avisa cuando cambia el resultado.",
            ],
            ["fetchRequest", "El `filter` y el `sort` de `@Query`."],
            ["sectionNameKeyPath", "Agrupa en secciones, por ejemplo por mes."],
            ["delegate", "Donde recibes los cambios. `@Query` lo hace por ti."],
          ],
        },
        "Su delegado puede entregarte un snapshot listo para una fuente de datos diffable. Es la combinación moderna en UIKit: la base de datos cambia, llega un snapshot y la lista se anima. En SwiftUI con Core Data, el equivalente es `@FetchRequest`.",
      ],
    },
    {
      id: "mvvm",
      title: "Arquitectura: MVVM y dependencias",
      summary: "La vista pinta, el modelo de vista decide y los servicios hablan con el exterior. Las dependencias apuntan hacia el dominio y entran por el `init`.",
      origin: [
        "Cuando la vista también pide datos, valida y decide a dónde ir, acaba con mil líneas que nadie quiere tocar y que no se pueden probar sin abrir la app. Pasó tanto en UIKit que se hizo una broma con las siglas MVC: «Massive View Controller».",
        "Una **arquitectura** es un acuerdo sobre qué va en cada sitio. **MVVM**, que viene de Microsoft, separa tres: el **modelo** (los datos y sus reglas), la **vista** (lo que se dibuja) y el **view model** (el estado de esa pantalla y lo que se puede hacer en ella). La **dependencia** es lo que una pieza necesita de otra, y se entrega desde fuera.",
      ],
      goal: "Dibujar las dependencias de tu app y detectar una flecha que apunta en la dirección equivocada.",
      bridge: "Controlador, servicio y repositorio de Spring te sirven como mapa. El contenedor de dependencias lo escribes tú, y suele caber en un archivo.",
      steps: [
        "Escribe el dominio sin importar SwiftUI.",
        "Pon en el modelo de vista el estado y las acciones.",
        "Define protocolos en las fronteras.",
        "Crea todo en un único punto al arrancar.",
        "Añade casos de uso solo cuando haya lógica que compartir.",
      ],
      example: "Un único lugar decide qué servicio real o falso usa la app. `live` habla con el servidor y `preview` devuelve una lista vacía. El modelo no sabe cuál ha recibido.",
      code: String.raw`struct AppDependencies {
    let expenses: any ExpenseService

    static let live = AppDependencies(
        expenses: APIClient(baseURL: AppConfig.baseURL)
    )
    static let preview = AppDependencies(
        expenses: StubService(result: .success([]))
    )
}

@main
struct GastosApp: App {
    @State private var model = ExpensesModel(service: AppDependencies.live.expenses)
    var body: some Scene {
        WindowGroup { ExpensesScreen(model: model) }   // recibe el modelo por el init
    }
}`,
      mistake: "Copiar una arquitectura de cinco capas para una app de tres pantallas. Cada capa debe resolver un problema que ya tengas.",
      exercise: "Dibuja las dependencias de tu app y busca una flecha que vaya del dominio a la interfaz.",
      quiz: {
        question: "¿Qué no debería conocer el dominio?",
        options: ["Las reglas de negocio", "Los importes", "SwiftUI"],
        answer: 2,
        why: "Así puedes probarlo y reutilizarlo sin interfaz.",
      },
      deep: [
        {
          title: "Qué problema resuelve una arquitectura",
          blocks: [
            "No es una carpeta con nombres bonitos. Responde a tres preguntas: ¿dónde pongo esto?, ¿cómo lo pruebo? y ¿qué se rompe si cambio aquello? Si no mejora ninguna, sobra.",
            {
              terms: [
                ["Vista", "Pinta el estado y envía acciones. Sin reglas de negocio."],
                ["Modelo de vista", "Estado de una pantalla y qué hacer ante cada acción."],
                ["Dominio", "Reglas que serían ciertas sin app: validar, calcular, combinar."],
                ["Datos", "Red, base de datos, Keychain. Detalles sustituibles."],
              ],
            },
          ],
        },
        {
          title: "La dirección de las flechas",
          blocks: [
            "Vista → modelo de vista → dominio ← datos. La última flecha va al revés de lo intuitivo: la capa de datos conoce el protocolo del dominio y lo cumple. Así el dominio no depende de nadie.",
            "Compruébalo mirando los `import`. Si un archivo de dominio importa SwiftUI o SwiftData, la flecha está mal.",
          ],
        },
        {
          title: "¿Hace falta un modelo de vista por vista?",
          blocks: [
            "No. Una fila que recibe un gasto y lo pinta no necesita nada. Crea uno por **pantalla con comportamiento**. SwiftUI ya trae `@State` y `@Binding` para lo local, y hay equipos que prescinden de MVVM en pantallas simples. Es una discusión abierta: explica tu criterio, no lo defiendas como dogma.",
          ],
        },
        {
          title: "Casos de uso",
          blocks: [
            "Una clase por acción (`AddExpenseUseCase`) solo merece la pena si la acción tiene lógica o se usa desde varios sitios. Una que solo llama al repositorio añade un archivo y ningún beneficio. Es el mismo exceso que un servicio de Spring que solo reenvía llamadas.",
          ],
        },
        {
          title: "Inyección sin framework",
          blocks: [
            {
              list: [
                "**Por init:** la opción normal. Lo que falta se ve al compilar.",
                "**Por entorno de SwiftUI:** para dependencias transversales, como el tema o la sesión.",
                "**Contenedor propio:** un struct con todo, creado al arrancar.",
              ],
            },
            "Evita el localizador global del que cualquiera saca lo que quiere: las dependencias se vuelven invisibles.",
          ],
        },
        {
          title: "Otros nombres que oirás",
          blocks: [
            {
              terms: [
                ["MVC", "El original de UIKit. Con descuido, controladores de 2.000 líneas."],
                ["MVVM-C", "Añade un coordinador que decide la navegación."],
                ["VIPER", "Cinco piezas por pantalla. En proyectos grandes y antiguos."],
                ["TCA", "Librería con estado, acciones y reductor. Te sonará a Redux."],
              ],
            },
          ],
        },
      ],
      solution: [
        "Un dibujo sano para tu app de gastos:",
        {
          code: String.raw`ExpensesScreen ──► ExpensesModel ──► ExpenseService (protocolo)
  (SwiftUI)          (Observation)      Expense, validate, total
                                              ▲
                                              │ cumple
                                          APIClient ──► URLSession

GastosApp crea APIClient y se lo entrega a ExpensesModel`,
        },
        "Errores típicos al revisarlo: `Expense` con una propiedad `color: Color` (el dominio conoce la interfaz: mueve el color a una extensión en la capa de vistas) o `ExpensesModel` que crea su propio `APIClient` (no se puede sustituir).",
      ],
    },
    {
      id: "spm",
      title: "Módulos con Swift Package Manager",
      summary: "Un paquete local separa el código en módulos con fronteras que vigila el compilador. Solo se ve desde fuera lo que marcas `public`.",
      origin: [
        "En una app grande, todo ve a todo: cualquier archivo puede usar cualquier otro, y un cambio pequeño obliga a recompilar mucho. También necesitas traer código de otras personas sin copiarlo a mano.",
        "**Swift Package Manager** resuelve ambas cosas. Es el npm o el Maven de Swift, incluido en Xcode desde 2019; antes se usaba sobre todo CocoaPods. Un **paquete** es una carpeta con un `Package.swift` que la describe. Dentro hay **módulos**, y cada uno solo enseña lo que marcas como **`public`**. Lo demás queda oculto.",
      ],
      goal: "Separar el dominio en un paquete y decidir qué parte debe ser `public`.",
      bridge: "Son los módulos de Maven o Gradle, o un monorepo de JavaScript con workspaces.",
      steps: [
        "Crea un paquete local.",
        "Extrae primero el dominio.",
        "Sigue con red y componentes compartidos.",
        "Declara las dependencias en `Package.swift`.",
        "Mantén `internal` todo lo que no haga falta fuera.",
      ],
      example: "El archivo que describe un paquete con tres módulos. Mira las dependencias: `Networking` y `ExpensesFeature` conocen a `ExpensesCore`, pero entre ellos no se conocen, y el núcleo no conoce a nadie.",
      code: String.raw`// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "GastosKit",
    platforms: [.iOS(.v18)],
    products: [
        .library(name: "ExpensesFeature", targets: ["ExpensesFeature"])
    ],
    targets: [
        .target(name: "ExpensesCore"),
        .target(name: "Networking", dependencies: ["ExpensesCore"]),
        .target(name: "ExpensesFeature", dependencies: ["ExpensesCore"]),
        .testTarget(name: "ExpensesCoreTests", dependencies: ["ExpensesCore"])
    ]
)`,
      mistake: "Crear un módulo `Common` donde acaba todo. Se vuelve dependencia de cada módulo y anula el beneficio.",
      exercise: "Consigue que `ExpensesFeature` compile sin importar `Networking`.",
      quiz: {
        question: "Un tipo sin public en un paquete:",
        options: ["Se ve desde la app", "No compila", "Solo se ve dentro de su módulo"],
        answer: 2,
        why: "internal es el nivel por defecto.",
      },
      deep: [
        {
          title: "Qué ganas con módulos",
          blocks: [
            {
              terms: [
                [
                  "Fronteras reales",
                  "Lo que no es `public` no se puede usar, por mucha prisa que haya.",
                ],
                ["Tests rápidos", "`ExpensesCore` puede probarse en el Mac, sin simulador."],
                ["Compilación", "Solo se recompila lo afectado."],
                ["Previsualizaciones", "Más ligeras al trabajar en un módulo pequeño."],
              ],
            },
          ],
        },
        {
          title: "Los niveles de acceso",
          blocks: [
            {
              terms: [
                ["private", "Solo este ámbito y sus extensiones en el mismo archivo."],
                ["fileprivate", "Este archivo."],
                ["internal", "Este módulo. Es el nivel por defecto."],
                ["package", "Todos los módulos del mismo paquete."],
                ["public", "Cualquiera que importe el módulo."],
                ["open", "Además, se puede heredar desde fuera."],
              ],
            },
            "El `init` que genera Swift para un struct es `internal`. Por eso, al mover `Expense` al paquete, la app deja de poder crearlo hasta que escribes uno `public`. Le pasa a todo el mundo la primera vez.",
          ],
        },
        {
          title: "Crear el paquete paso a paso",
          blocks: [
            {
              list: [
                "File, New, Package. Llámalo `GastosKit` y añádelo al proyecto.",
                "Mueve `Expense`, `ExpenseCategory` y los cálculos a `Sources/ExpensesCore`.",
                "Marca `public` solo lo que la app necesite.",
                "Añade el producto al target de la app, en Frameworks and Libraries.",
                "Escribe `import ExpensesCore` donde haga falta.",
              ],
            },
          ],
        },
        {
          title: "Dependencias externas",
          blocks: [
            {
              code: String.raw`dependencies: [
    .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", from: "1.17.0")
]`,
            },
            "`from:` acepta versiones compatibles hasta la siguiente mayor. `Package.resolved` fija la versión exacta, como `package-lock.json`: súbelo a Git en las apps.",
            "Antes de añadir una librería pregúntate cuánto código te ahorra, quién la mantiene y qué pasa si la abandonan. Verás CocoaPods en proyectos antiguos; para empezar algo nuevo, usa SPM.",
          ],
        },
        {
          title: "Recursos en un paquete",
          blocks: [
            "Imágenes, textos y colores del módulo se leen con `Bundle.module`, no con `Bundle.main`. Si una imagen aparece en la previsualización y no en la app, empieza a mirar por ahí.",
          ],
        },
        {
          title: "Cuánto dividir",
          blocks: [
            "Empieza con dos o tres módulos: dominio, red e interfaz común. Separa una funcionalidad cuando la frontera sea estable. Un módulo que cambia siempre a la vez que otro probablemente era parte de él.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// ExpensesCore: el contrato y los datos
public protocol ExpenseService: Sendable {
    func list() async throws -> [Expense]
}

// ExpensesFeature: solo importa ExpensesCore
import ExpensesCore
@MainActor @Observable
public final class ExpensesModel {
    private let service: any ExpenseService
    public init(service: any ExpenseService) { self.service = service }
}

// Networking: también importa ExpensesCore
import ExpensesCore
public struct APIClient: ExpenseService { /* ... */ }

// La app: la única que conoce las dos partes
import ExpensesFeature
import Networking
let model = ExpensesModel(service: APIClient(baseURL: url))`,
        },
        "La clave es poner el protocolo en `ExpensesCore`, no en `Networking`. Si estuviera con su implementación, la funcionalidad tendría que importar la red para poder nombrarlo.",
      ],
    },
    {
      id: "accesibilidad",
      title: "Accesibilidad",
      summary: "Que cualquiera pueda usar la app: con VoiceOver, texto grande, más contraste o menos movimiento. Los controles nativos traen mucho hecho.",
      origin: [
        "Hay quien usa el iPhone sin ver la pantalla, con el texto al triple de tamaño o sin poder tocar con precisión. No es un caso raro, y en muchos productos además es una obligación legal.",
        "**VoiceOver** es el lector de pantalla del iPhone desde 2009: dice en voz alta lo que hay bajo el dedo. No ve píxeles; lee una descripción que tu app le da. Esa descripción tiene tres partes: la **etiqueta** (qué es), el **valor** (cómo está) y el **rasgo** (qué tipo de cosa es, por ejemplo un botón). **Dynamic Type** es el ajuste con el que cada persona elige el tamaño del texto.",
      ],
      goal: "Completar la tarea principal de tu app solo con VoiceOver y con el texto al tamaño máximo.",
      bridge: "Los rasgos y etiquetas son el equivalente a `role` y `aria-label`.",
      steps: [
        "Usa `Button` en vez de `onTapGesture`.",
        "Etiqueta los botones que solo tienen icono.",
        "Agrupa lo que se lee junto.",
        "Usa estilos de texto, no tamaños fijos.",
        "Recorre la app con VoiceOver en tu iPhone.",
      ],
      example: "Dos arreglos habituales. Arriba, el título y el importe se leen juntos como un solo elemento. Abajo, un botón que solo tiene un icono recibe un nombre que VoiceOver puede leer.",
      code: String.raw`HStack {
    Text(expense.title)
    Spacer()
    Text(expense.amount, format: .currency(code: "EUR"))
}
.accessibilityElement(children: .combine)

Button {
    showAdd = true
} label: {
    Image(systemName: "plus")
}
.accessibilityLabel("Añadir gasto")`,
      mistake: "Indicar algo solo con color, como un importe en rojo. Añade texto o un símbolo.",
      exercise: "Crea un gasto con los ojos cerrados usando VoiceOver.",
      quiz: {
        question: "Un botón con solo un icono necesita:",
        options: ["Un color distinto", "Una etiqueta de accesibilidad", "Una animación"],
        answer: 1,
        why: "Sin ella, VoiceOver puede leer el nombre del símbolo o algo poco útil.",
      },
      deep: [
        {
          title: "Para quién lo haces",
          blocks: [
            "No es un caso raro. Mucha gente aumenta el tamaño del texto, usa el móvil a pleno sol, con una mano o con un brazo lesionado. Y en parte de los productos digitales europeos ya es una obligación legal: si trabajas para empresas, te preguntarán por ello.",
          ],
        },
        {
          title: "Qué lee VoiceOver",
          blocks: [
            "Para cada elemento anuncia hasta cuatro cosas. Tu trabajo es que sean ciertas y breves:",
            {
              terms: [
                ["Etiqueta", "Qué es: «Añadir gasto»."],
                ["Valor", "Cómo está: «3 de 5», «activado»."],
                ["Rasgo", "Qué tipo: botón, encabezado, seleccionado."],
                ["Pista", "Qué ocurrirá, si no es evidente. Úsala poco."],
              ],
            },
            "No escribas «Botón añadir»: el rasgo ya dice «botón» y se oiría dos veces.",
          ],
        },
        {
          title: "Lo que más arregla con menos esfuerzo",
          blocks: [
            {
              code: String.raw`// Una fila, una sola parada
row.accessibilityElement(children: .combine)

// Un dibujo decorativo, fuera
Image("fondo").accessibilityHidden(true)

// Los títulos permiten saltar entre secciones
Text("Este mes").font(.title2).accessibilityAddTraits(.isHeader)

// Gestos ocultos, como acciones
row.accessibilityAction(named: "Borrar") { delete() }`,
            },
            "El último caso es importante: deslizar para borrar o mantener pulsado no se descubren solos. Las acciones personalizadas los hacen accesibles. `List` ya expone las suyas.",
          ],
        },
        {
          title: "Texto grande",
          blocks: [
            "Usa estilos (`.body`, `.headline`), evita alturas fijas y deja varias líneas. Para tamaños que no son de texto, `@ScaledMetric` los hace crecer a la vez:",
            {
              code: String.raw`@ScaledMetric(relativeTo: .body) private var iconSize = 24.0
Image(systemName: "cart").frame(width: iconSize, height: iconSize)`,
            },
          ],
        },
        {
          title: "Contraste, tamaño y movimiento",
          blocks: [
            {
              list: [
                "Contraste de 4,5:1 en texto normal y 3:1 en texto grande.",
                "Zonas táctiles de al menos 44 × 44 puntos.",
                "No transmitas nada solo con color.",
                "Respeta `accessibilityReduceMotion` y cambia desplazamientos por fundidos.",
              ],
            },
          ],
        },
        {
          title: "Cómo comprobarlo",
          blocks: [
            "Accessibility Inspector, incluido con Xcode, detecta problemas básicos. Los tests de interfaz pueden llamar a `performAccessibilityAudit()`. Ninguno sustituye a usar la app con VoiceOver: configura el atajo del botón lateral y practica hasta poder moverte sin mirar la pantalla.",
          ],
        },
      ],
      solution: [
        "Recorrido con VoiceOver activado, en un iPhone real:",
        {
          list: [
            "Desliza a la derecha hasta oír «Añadir gasto, botón». Doble toque.",
            "El foco debe pasar a la hoja nueva. Si sigue detrás, hay un problema de presentación.",
            "En cada campo debes oír su nombre. Un `TextField` con solo texto de ejemplo puede quedar confuso cuando ya hay algo escrito: usa `LabeledContent` o una etiqueta.",
            "En el selector, debes oír la categoría elegida.",
            "«Guardar, botón, atenuado» indica que está desactivado. ¿Se entiende por qué?",
            "Al guardar, comprueba que el gasto se puede encontrar en la lista.",
          ],
        },
        "Haz la prueba con la pantalla a oscuras (triple toque con tres dedos). Si te pierdes, anota dónde: esa es tu lista de tareas.",
      ],
    },
    {
      id: "ci",
      title: "Integración continua",
      summary: "Cada pull request compila y pasa los tests en una máquina limpia con macOS. Después puede firmar y subir la app a TestFlight.",
      origin: [
        "«En mi Mac funciona» no sirve a un equipo. Alguien olvida pasar los tests, sube un cambio, y quien llega después se encuentra la app rota.",
        "La **integración continua** (CI) es un ordenador ajeno que, con cada cambio, descarga el código, compila y pasa los tests desde cero. Si algo falla, el cambio no entra. En iOS tiene una particularidad: ese ordenador debe ser un Mac. Un **pipeline** es la lista de pasos que ejecuta, escrita en un archivo del propio proyecto.",
      ],
      goal: "Impedir que se fusione un cambio que no compila o rompe un test.",
      bridge: "La idea es la misma que en web o backend. Lo nuevo es la firma: certificados, perfiles y una clave de App Store Connect.",
      steps: [
        "Comparte el scheme en el repositorio.",
        "Haz que los tests pasen desde la terminal.",
        "Ejecútalo en cada pull request.",
        "Guarda las claves como secretos.",
        "Automatiza la subida a TestFlight con Xcode Cloud o fastlane.",
      ],
      example: "Un flujo de GitHub Actions que ejecuta los tests en cada pull request. Sustituye el nombre del simulador por uno disponible en la máquina, que puedes listar con el comando del final.",
      diagram: String.raw`name: CI
on: pull_request
jobs:
  test:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - name: Tests
        run: |
          xcodebuild test \
            -scheme Gastos \
            -destination 'platform=iOS Simulator,name=NOMBRE_DEL_SIMULADOR'

# Lista los simuladores disponibles: xcrun simctl list devices`,
      mistake: "Confiar en `latest`. Una actualización de Xcode puede romper el pipeline sin que cambies nada: fija la versión.",
      exercise: "Rompe un test a propósito y comprueba que no se puede fusionar.",
      quiz: {
        question: "¿Dónde va la clave de App Store Connect?",
        options: ["En los secretos del CI", "En el repositorio privado", "En Info.plist"],
        answer: 0,
        why: "Info.plist viaja dentro de la app y el repositorio lo lee demasiada gente.",
      },
      deep: [
        {
          title: "Qué debe garantizar",
          blocks: [
            "Que lo que se fusiona compila y pasa los tests en una máquina que no es la tuya. Evita el «en mi Mac funciona», que en iOS suele deberse a versiones de Xcode, archivos sin subir o certificados locales.",
          ],
        },
        {
          title: "Los dos caminos",
          blocks: [
            {
              terms: [
                ["Pull request", "Compilar, tests y estilo. Rápido, sin firmar."],
                ["Rama principal o etiqueta", "Archivar, firmar y subir a TestFlight. Más lento."],
              ],
            },
            "Sepáralos. Los tests en simulador no necesitan certificados, así que la mayor parte del pipeline no toca secretos.",
          ],
        },
        {
          title: "Un pipeline mejor",
          blocks: [
            {
              code: String.raw`jobs:
  test:
    runs-on: macos-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
      - name: Elegir Xcode
        run: sudo xcode-select -s /Applications/Xcode_VERSION.app
      - name: Tests
        run: |
          set -o pipefail
          xcodebuild test -scheme Gastos \
            -destination "platform=iOS Simulator,name=$SIMULADOR" \
            -resultBundlePath Tests.xcresult
      - name: Guardar resultado si falla
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: resultado-tests
          path: Tests.xcresult`,
            },
            "El `.xcresult` se abre en Xcode y muestra capturas y registros del fallo. Sin él, depurar un test de interfaz que solo falla en CI es adivinar. Define `SIMULADOR` y la ruta de Xcode según lo que tenga instalado la máquina.",
          ],
        },
        {
          title: "La firma en CI",
          blocks: [
            {
              terms: [
                ["Certificado de distribución", "Quién publica. Se guarda como secreto."],
                ["Perfil", "Qué app y cómo se distribuye."],
                ["Clave de App Store Connect", "Permite subir sin tu usuario ni doble factor."],
              ],
            },
            "Xcode Cloud gestiona la firma por ti y es la opción más sencilla para empezar. `fastlane match` guarda certificados cifrados en un repositorio y es habitual en equipos.",
          ],
        },
        {
          title: "Numerar versiones",
          blocks: [
            "Cada subida necesita un número de compilación nuevo para esa versión. Que lo ponga el CI, por ejemplo con el número de ejecución, y nadie tendrá que acordarse.",
          ],
        },
        {
          title: "Mantenerlo rápido",
          blocks: [
            "Si tarda 40 minutos, la gente deja de esperarlo. Prueba los módulos sin simulador, deja los tests de interfaz largos para la noche y ten en cuenta que las máquinas con macOS cuestan bastante más que las de Linux.",
          ],
        },
      ],
      solution: [
        {
          list: [
            "Crea una rama y cambia un `#expect` para que falle.",
            "Abre el pull request y espera al resultado en rojo.",
            "En GitHub, crea una regla para la rama principal que exija ese control y al menos una revisión.",
            "Comprueba que el botón de fusionar está bloqueado.",
            "Corrige el test y verifica que se desbloquea.",
          ],
        },
        "El tercer paso es el que se olvida. Sin la regla, el CI avisa pero no impide nada.",
      ],
    },
    {
      id: "publicar",
      title: "TestFlight y App Store",
      summary: "Archivas, subes, pruebas con TestFlight y envías a revisión. Cada paso tiene su propia comprobación.",
      origin: [
        "En la web subes un archivo y ya está. En iOS, un iPhone solo instala apps de origen conocido y, con pocas excepciones, revisadas por Apple. De ahí vienen casi todos los trámites.",
        "Conviene separar las piezas. El **certificado** demuestra quién eres. El **identificador** es el nombre único de la app. El **perfil** une ambos y dice dónde puede instalarse. **Firmar** es sellar la app con todo eso. **App Store Connect** es la web donde la gestionas, y **TestFlight**, la forma de repartirla a quien la prueba antes de publicarla.",
      ],
      goal: "Subir una compilación a TestFlight y preparar una ficha que no se rechace por motivos evitables.",
      bridge: "EAS Build y Submit hacían la firma, el archivado y la subida por ti.",
      steps: [
        "Únete al Apple Developer Program.",
        "Sube versión y número de compilación.",
        "Archiva con Product, Archive.",
        "Rellena privacidad, capturas y cuenta de prueba.",
        "Prueba con TestFlight antes de enviar a revisión.",
      ],
      example: "Una lista para repasar antes de enviar. Cada línea responde a un motivo frecuente de rechazo o a un fallo que solo aparece fuera de tu Mac.",
      diagram: String.raw`Antes de enviar a revisión:

[ ] Probada en un iPhone real, en modo Release
[ ] Funciona sin conexión y con la sesión caducada
[ ] Cada permiso explica para qué se usa
[ ] Declaración de privacidad igual a lo que hace la app
[ ] Manifiesto de privacidad revisado, también el de las librerías
[ ] Si se crean cuentas, se pueden borrar desde la app
[ ] Usuario de prueba y servidor activos para el revisor
[ ] Sin textos de relleno ni enlaces rotos`,
      mistake: "Enviar sin credenciales de prueba. Si el revisor no puede entrar, lo normal es un rechazo.",
      exercise: "Escribe la ficha y la política de privacidad de tu app antes de terminarla.",
      quiz: {
        question: "Tu app permite crear cuentas. ¿Qué exige Apple?",
        options: [
          "Poder iniciar el borrado de la cuenta desde la app",
          "Login con contraseña",
          "Un correo de Apple",
        ],
        answer: 0,
        why: "Es un motivo de rechazo conocido. Consulta las normas vigentes antes de enviar.",
      },
      deep: [
        {
          title: "El recorrido completo",
          blocks: [
            {
              list: [
                "**Archivar:** compilación Release firmada para distribución.",
                "**Subir:** App Store Connect la procesa y revisa cosas automáticas.",
                "**TestFlight:** la pruebas tú y otras personas.",
                "**Enviar a revisión:** una persona de Apple la examina.",
                "**Publicar:** al aprobarse, manualmente o por fases.",
              ],
            },
          ],
        },
        {
          title: "Versión y compilación",
          blocks: [
            {
              terms: [
                ["1.4.0", "Versión: la que ve la gente. Sube con cada publicación."],
                ["37", "Compilación: interna. Distinta en cada subida de la misma versión."],
              ],
            },
          ],
        },
        {
          title: "TestFlight",
          blocks: [
            "Los probadores internos son miembros de tu equipo y reciben la compilación casi al momento. Los externos se invitan por correo o enlace, y la primera compilación pasa una revisión breve. Cada compilación caduca a los 90 días.",
            "Usa TestFlight aunque trabajes a solas: es la única forma cómoda de probar una compilación Release instalada como la recibirá la gente.",
          ],
        },
        {
          title: "Privacidad: tres piezas que deben coincidir",
          blocks: [
            {
              terms: [
                [
                  "Textos de permisos",
                  "En Info.plist. Di para qué: «Para adjuntar la foto del recibo».",
                ],
                [
                  "Etiquetas de privacidad",
                  "En App Store Connect. Qué datos recoges y si se vinculan a la persona.",
                ],
                [
                  "Manifiesto",
                  "`PrivacyInfo.xcprivacy`: datos y motivos de uso de ciertas API, también en librerías.",
                ],
              ],
            },
            "Si una librería de analítica recoge datos, los recoges tú. Revisa qué hace cada dependencia antes de rellenar el formulario.",
          ],
        },
        {
          title: "Motivos de rechazo habituales",
          blocks: [
            {
              list: [
                "No se puede entrar: faltan credenciales de prueba o el servidor está apagado.",
                "Se cierra o tiene pantallas a medias.",
                "Pide permisos sin explicar o que no necesita.",
                "Tiene cuentas y no permite borrarlas desde la app.",
                "Vende contenido digital sin las reglas de pago de Apple, que varían según el país.",
                "Es poco más que una web dentro de una app.",
              ],
            },
            "Si te rechazan, lee la norma citada y responde con educación y pruebas en el centro de resolución. Muchas veces se arregla con una explicación.",
          ],
        },
        {
          title: "Un dato con fecha",
          blocks: [
            "Apple exigirá desde abril de 2027 compilar con el SDK de iOS 27 para subir apps. No obliga a exigir iOS 27 a tus usuarios: el SDK con el que compilas y la versión mínima son ajustes distintos.",
          ],
        },
      ],
      solution: [
        "Un punto de partida para la ficha. Escribirla pronto te obliga a decidir qué es tu app:",
        {
          terms: [
            ["Nombre", "Gastos claros (30 caracteres como máximo)"],
            ["Subtítulo", "Apunta y entiende tus gastos"],
            ["Primera frase", "Qué consigue la persona, no qué tecnología usas."],
            ["Capturas", "La primera debe explicar la app sin leer nada más."],
            [
              "Privacidad",
              "Correo y gastos, vinculados a la cuenta, para que funcione la app. Sin seguimiento.",
            ],
            ["Nota para revisión", "Usuario y contraseña de prueba, y cómo llegar a cada función."],
          ],
        },
        "La política de privacidad debe decir qué recoges, para qué, con quién lo compartes, cuánto lo guardas y cómo pedir el borrado. Si vas a publicar para usuarios reales, pide a alguien con conocimientos legales que la revise.",
      ],
    },
    {
      id: "fallos",
      title: "Registros y fallos",
      summary: "Un informe de fallo señala dónde se cerró la app. Para leerlo necesitas los símbolos (`dSYM`) de esa compilación exacta.",
      origin: [
        "Cuando la app se cierra en tu Mac, Xcode te enseña la línea. Cuando se cierra en el teléfono de otra persona, solo tienes lo que quedó escrito.",
        "Hay dos fuentes. Un **registro** (log) es lo que tu app apunta mientras funciona. Un **informe de fallo** es lo que guarda el sistema cuando se cierra: qué estaba haciendo cada hilo. Llega con direcciones de memoria en vez de nombres. **Simbolizar** es traducirlas a tus funciones, y para eso hace falta el archivo **dSYM** de esa misma compilación. Es lo mismo que un source map.",
      ],
      goal: "Ir de un informe de cierre a la línea exacta y escribir el test que lo reproduce.",
      bridge: "Los `dSYM` son como los source maps. `Logger` hace el papel de SLF4J.",
      steps: [
        "Usa `Logger` en vez de `print`.",
        "Marca como privados los datos personales.",
        "Conserva los `dSYM` de cada versión.",
        "Mira los fallos en Xcode Organizer.",
        "Reproduce, escribe un test y corrige.",
      ],
      example: "Un registro con categoría para la red. La primera línea marca el código como público porque no identifica a nadie. La segunda oculta el correo, pero permite reconocer que se repite.",
      code: String.raw`import OSLog

extension Logger {
    static let network = Logger(subsystem: "com.ejemplo.gastos", category: "network")
}

Logger.network.info("GET /expenses terminó con \(status, privacy: .public)")
Logger.network.error("Fallo para \(email, privacy: .private(mask: .hash))")`,
      mistake: "Registrar tokens o correos. Los registros acaban en informes y en herramientas de terceros.",
      exercise: "Provoca un cierre en TestFlight y encuentra la línea exacta.",
      quiz: {
        question: "El informe solo muestra direcciones de memoria. ¿Qué falta?",
        options: ["Más RAM", "Otro iPhone", "El dSYM de esa compilación"],
        answer: 2,
        why: "Con él se traducen las direcciones a funciones y líneas.",
      },
      deep: [
        {
          title: "Los niveles de registro",
          blocks: [
            {
              terms: [
                ["debug", "Detalle para desarrollar. No se conserva."],
                ["info", "Contexto útil. Se conserva solo en algunos casos."],
                ["notice", "Hechos importantes. Es el nivel por defecto."],
                ["error", "Algo ha fallado y se ha tratado."],
                ["fault", "Un error de programación."],
              ],
            },
            "`Logger` es más rápido que `print`, se filtra por categoría en Consola y protege los datos: los textos dinámicos salen como `<private>` salvo que los marques públicos. Haz públicos códigos y tiempos, nunca correos ni tokens.",
          ],
        },
        {
          title: "Tipos de cierre",
          blocks: [
            {
              terms: [
                [
                  "EXC_BREAKPOINT / SIGTRAP",
                  "Swift detuvo la app: `!` sobre `nil`, índice fuera de rango, `fatalError`.",
                ],
                [
                  "EXC_BAD_ACCESS",
                  "Memoria inválida: suele venir de C, Objective-C o una carrera.",
                ],
                ["0x8badf00d", "El sistema la cerró por bloquear demasiado el hilo principal."],
                ["Jetsam", "Demasiada memoria. No genera un informe de cierre normal."],
              ],
            },
          ],
        },
        {
          title: "Leer un informe",
          blocks: [
            {
              list: [
                "Mira el tipo de excepción.",
                "Busca el hilo que falló: «Crashed».",
                "Baja hasta la primera línea con el nombre de tu módulo.",
                "Lee los marcos anteriores: cómo se llegó allí.",
                "Compara versión de app, de iOS y modelo: ¿afecta a todos?",
              ],
            },
            {
              code: String.raw`Thread 0 Crashed:
0  libswiftCore.dylib   _assertionFailure(...)
1  Gastos               ExpenseDetail.body.getter  (ExpenseDetail.swift:42)
2  SwiftUI              ...`,
            },
            "Aquí la línea útil es la 1. La 0 solo dice que Swift detectó el problema.",
          ],
        },
        {
          title: "Símbolos",
          blocks: [
            "La versión publicada no incluye nombres ni líneas. El `dSYM` los relaciona y es único por compilación. Si usas un servicio externo de fallos, súbelo desde el CI. Si lo pierdes, los informes de esa versión serán casi inútiles.",
          ],
        },
        {
          title: "Más allá de los cierres",
          blocks: [
            "Un bloqueo de tres segundos también es un fallo para quien lo sufre. Xcode Organizer muestra bloqueos, consumo y tiempo de arranque de quienes comparten datos con desarrolladores. La medida resumen más usada es el porcentaje de sesiones o personas sin cierres.",
          ],
        },
        {
          title: "Del informe al arreglo",
          blocks: [
            "Reproduce, escribe el test que falla, corrige y publica. Y pregunta por qué fue posible: si un `!` tumbó la app, el arreglo no es solo quitar ese `!`, sino entender por qué el dato podía faltar.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`#if DEBUG || BETA
Button("Provocar cierre") {
    let empty: [Int] = []
    print(empty[0])
}
#endif`,
        },
        {
          list: [
            "Crea una configuración `BETA` o deja el botón solo en una compilación de TestFlight que no publicarás.",
            "Instala desde TestFlight, sin el depurador conectado, y pulsa.",
            "Vuelve a abrir la app y envía el informe si te lo ofrece.",
            "En Xcode: Window, Organizer, Crashes. Puede tardar en aparecer.",
            "Debes ver el archivo y la línea. Si solo ves direcciones, falta el `dSYM`.",
          ],
        },
        "Con el depurador conectado, Xcode captura el fallo y no se genera el mismo informe. Quita el botón antes de publicar.",
      ],
    },
    {
      id: "empleo",
      title: "Candidaturas y entrevistas",
      summary: "La experiencia en otras plataformas cuenta. Preséntate con una app publicada que demuestre lo que sabes hacer en iOS y explica qué aportas de antes.",
      origin: [
        "Quien contrata no puede ver cuánto sabes: ve un currículum en segundos y después habla contigo un rato. Mucha gente capaz se queda fuera porque cuenta tareas («hice pantallas») en vez de decisiones y resultados.",
        "Tu caso tiene una ventaja que conviene decir en voz alta: ya sabes construir software, y lo nuevo es la plataforma. Una **app publicada** lo demuestra mejor que un curso, porque obliga a resolver todo el camino. En las entrevistas suele haber tres pruebas: preguntas de Swift, un ejercicio con código y una charla sobre algo que hayas hecho.",
      ],
      goal: "Defender una decisión técnica con su contexto, sus alternativas y su coste.",
      bridge: "Si vienes de React, busca también puestos de React Native con partes nativas de iOS.",
      steps: [
        "Deja un repositorio cuidado: README, tests y decisiones.",
        "Prepara un vídeo corto que enseñe el recorrido principal.",
        "Ensaya las preguntas de los exámenes en voz alta.",
        "Practica una pantalla con red desde cero, sin mirar tu código.",
        "Apunta cada pregunta fallada y estúdiala.",
      ],
      example: "Un guion para la portada de tu repositorio. Está ordenado como lo leería alguien con poca atención: primero qué es y cómo verlo, y después las decisiones que demuestran tu criterio.",
      diagram: String.raw`README del proyecto

1. Qué es, en una frase, con captura o vídeo
2. Enlace a la App Store
3. Cómo ejecutarlo, paso a paso
4. Diagrama de módulos
5. Tres decisiones: alternativas, elección y coste
6. Qué se prueba y qué no
7. Qué mejoraría ahora`,
      mistake: "Esperar a sentirte preparado. Preséntate en cuanto tengas una app publicada y sepas defenderla: las entrevistas te dirán qué te falta.",
      exercise: "Explica en voz alta la decisión técnica más difícil de tu app: contexto, opciones, elección y coste.",
      quiz: {
        question: "¿Qué da más valor a tu repositorio?",
        options: [
          "Una app publicada, probada y con decisiones explicadas",
          "Diez proyectos de tutorial",
          "Muchas librerías",
        ],
        answer: 0,
        why: "Muestra criterio, que es lo que se evalúa.",
      },
      deep: [
        {
          title: "Cómo presentarte",
          blocks: [
            "Une tres datos en pocas frases: qué sabías antes, qué sabes hacer en iOS y dónde se puede comprobar. Si vienes de web o backend, ya conoces API, despliegues y trabajo en equipo; dilo sin exagerar ni disculparte.",
            {
              terms: [
                [
                  "Desde web",
                  "«He desarrollado aplicaciones en React. Me he especializado en iOS nativo y esta app publicada lo demuestra.»",
                ],
                [
                  "Desde backend",
                  "«Diseño API y conozco sus fallos. En mi app de iOS resolví la sincronización sin conexión.»",
                ],
                [
                  "Primer empleo",
                  "«Aún no he trabajado en un equipo de iOS. Esta app está publicada, tiene tests y puedo explicar cada decisión.»",
                ],
              ],
            },
          ],
        },
        {
          title: "A qué puestos presentarte",
          blocks: [
            {
              terms: [
                [
                  "iOS junior o medio",
                  "La vía directa. Puede encajar aunque pidan algo más de lo que tienes.",
                ],
                [
                  "React Native con iOS nativo",
                  "Buena opción si vienes de React: pocas personas dominan los dos lados.",
                ],
                ["Full stack con parte móvil", "Una vía de entrada en empresas pequeñas."],
                [
                  "Cambio interno",
                  "Si en tu empresa hay equipo móvil, pide colaborar en una tarea.",
                ],
              ],
            },
            "Si cumples aproximadamente la mitad de los requisitos y entiendes el resto, preséntate.",
          ],
        },
        {
          title: "Cómo suele ser el proceso",
          blocks: [
            {
              list: [
                "**Conversación inicial:** motivación, situación y salario.",
                "**Técnica oral:** ARC, struct y class, concurrencia, estado en SwiftUI.",
                "**Práctica:** una lista con red, en directo o en casa.",
                "**Conversación sobre diseño:** por qué lo hiciste así.",
                "**Equipo:** cómo trabajas, conflictos, errores.",
              ],
            },
          ],
        },
        {
          title: "La prueba práctica",
          blocks: [
            "La más común es pedir datos a una API y mostrarlos. Este orden te asegura tener algo que funcione en todo momento:",
            {
              terms: [
                ["1. Alcance", "Lee todo, pregunta lo ambiguo y di qué dejarás fuera."],
                [
                  "2. Recorrido principal",
                  "Modelo, servicio y lista con datos reales. Es la parte más larga.",
                ],
                ["3. Estados", "Carga, vacío y error, con botón de reintentar."],
                ["4. Tests", "Uno del caso correcto, uno del error y uno del vacío."],
                ["5. Cierre", "Limpia nombres y apunta qué harías a continuación."],
              ],
            },
            "Algo pequeño, terminado y probado gana a algo grande a medias. Decir en voz alta qué dejas fuera y por qué suma puntos.",
          ],
        },
        {
          title: "Responder cuando no lo sabes",
          blocks: [
            "«No lo he usado. Por lo que conozco de X, esperaría que funcionara así, y lo comprobaría en la documentación.» Es mucho mejor que inventar: quien entrevista suele notarlo, y lo que evalúa es si puede fiarse de ti.",
          ],
        },
        {
          title: "Aprender de cada candidatura",
          blocks: [
            "Presentarse también es una habilidad. Pocas candidaturas adaptadas a cada oferta funcionan mejor que muchas iguales. Lleva un registro de empresa, fecha, fase y preguntas falladas. Un rechazo sin explicación casi nunca dice nada concreto sobre tu nivel.",
          ],
        },
      ],
      solution: [
        "Una estructura para contar cualquier decisión técnica, una frase por punto:",
        {
          terms: [
            ["Contexto", "«En mi app, los gastos debían verse sin conexión.»"],
            ["Problema", "«La pantalla leía de la red y mostraba un error al perderla.»"],
            ["Opciones", "«Caché de respuestas o base local como fuente de verdad.»"],
            ["Decisión", "«Elegí SwiftData: también necesitaba crear gastos sin red.»"],
            ["Coste", "«A cambio, asumí las migraciones y los conflictos.»"],
            ["Resultado", "«La lista aparece al instante, y añadí tests del modo sin red.»"],
          ],
        },
        "Usa solo hechos reales de tu proyecto. Grábate, escúchate y quita lo que sobra. La parte del coste es la que más diferencia a quien entiende la decisión de quien solo la copió.",
      ],
    },
  ],
  project: [
    "Rehaz el listado de gastos en UIKit",
    "Guarda los gastos en local para verlos sin conexión",
    "Divide la app en al menos tres módulos",
    "Pasa los tests en cada pull request",
    "Completa las tareas principales solo con VoiceOver",
    "Publica la app en la App Store",
    "Recibe y corrige un fallo real o provocado",
    "Envía tus primeras candidaturas",
  ],
  interview: [
    {
      question: "¿Qué diferencia hay entre viewDidLoad y viewWillAppear?",
      answer: "viewDidLoad se ejecuta una vez, cuando la vista se carga en memoria. viewWillAppear, cada vez que va a mostrarse. Configuro en la primera y refresco lo que pueda haber cambiado en la segunda.",
    },
    {
      question: "¿Por qué se reutilizan las celdas y qué problema trae?",
      answer: "Para no crear una vista por elemento. Una celda puede conservar contenido del anterior, así que configuro siempre todos los campos y cancelo cargas pendientes, como las imágenes.",
    },
    {
      question: "¿Qué es la reentrada en un actor?",
      answer: "Mientras un método del actor espera en un await, otro puede ejecutarse. Protege de accesos simultáneos, pero no garantiza que el estado siga igual después del await.",
    },
    {
      question: "¿Cómo elegirías entre SwiftData y Core Data?",
      answer: "SwiftData en una app nueva con versiones de iOS recientes y necesidades normales. Core Data si ya existe, si hay que soportar versiones antiguas o si necesito control fino de migraciones y contextos.",
    },
    {
      question: "¿Para qué divides una app en módulos?",
      answer: "Para fijar fronteras, compilar y probar por partes y permitir que varias personas trabajen sin pisarse. Tiene un coste, así que lo hago cuando ese beneficio existe.",
    },
  ],
};
