import type { GuideSection } from "@/types/guide";

export const phase2: GuideSection = {
  id: "phase-2",
  phase: 2,
  label: "Phase 2",
  short: "Job-ready iOS",
  title: "Ready to work",
  intro: "What iOS teams ask for: UIKit, local data, architecture, continuous integration and publishing on the App Store.",
  requires: "The four modules of phase 1 and a working app of your own.",
  ready: "Your app is published, can be read offline, and every pull request passes the tests.",
  lessons: [
    {
      id: "uikit-ciclo",
      title: "The UIKit life cycle",
      summary: "A `UIViewController` manages a screen and is told when it loads, appears and disappears. Try it in the simulator in this lesson.",
      origin: [
        "**UIKit** is the tool iPhone screens have been built with since 2008, eleven years before SwiftUI. Most company apps still have parts made with it, so you will have to read and change it.",
        "Each screen is an object, a **view controller**, that you create but the system runs. Since you don't decide when it is shown, the system tells you by calling methods with fixed names: “I have loaded your view”, “you are about to appear”, “you are gone”. That sequence is the **life cycle**. `load` happens once; `appear`, every time the screen is seen again.",
      ],
      goal: "Put each task in the right method and find out why a controller isn't released.",
      bridge: "It resembles React class components: `componentDidMount` and `componentWillUnmount`, but with appearing and disappearing separate from creation.",
      steps: [
        "Create the interface and subscriptions in `viewDidLoad`.",
        "Update in `viewWillAppear` whatever may have changed.",
        "Read final sizes in `viewIsAppearing` or `viewDidLayoutSubviews`.",
        "Stop work in `viewDidDisappear`.",
        "Add a `deinit` to check that it is released.",
      ],
      example: "A controller written without a storyboard. It receives the model in the `init`, sets up what is only done once in `viewDidLoad` and refreshes in `viewWillAppear`, which repeats on every appearance.",
      code: String.raw`final class ExpensesViewController: UIViewController {
    private let model: ExpensesModel

    init(model: ExpensesModel) {
        self.model = model
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { fatalError("Created in code") }

    override func viewDidLoad() {
        super.viewDidLoad()
        title = "Expenses"
        view.backgroundColor = .systemBackground
    }

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        // refresh whatever may have changed
    }
}`,
      mistake: "Believing that going to the background calls `viewDidDisappear`. The scene reports that, not the controller.",
      exercise: "Print every method and predict the order when you open a screen and go back.",
      quiz: {
        question: "How many times is viewDidLoad called in a normal controller?",
        options: ["Once, when its view loads", "Each time it appears", "On returning from the background"],
        answer: 0,
        why: "Later appearances call viewWillAppear and viewDidAppear.",
      },
      deep: [
        {
          title: "Why learn UIKit if SwiftUI exists",
          blocks: [
            "Many companies have years of UIKit code, and plenty of job offers still ask for it. SwiftUI also relies on UIKit in many places: when something behaves strangely, understanding the layer below gives you the answer.",
            "The change of mindset is big. In SwiftUI you describe the result. In UIKit you have long-lived objects that you give orders to: if the data changes, you update the label.",
          ],
        },
        {
          title: "What to do at each moment",
          blocks: [
            {
              terms: [
                ["init", "Receive dependencies. The view doesn't exist yet: don't touch it."],
                ["viewDidLoad", "Once. Create subviews, constraints and subscriptions."],
                [
                  "viewWillAppear",
                  "Each time it is about to be shown. Refresh data and hide or show bars.",
                ],
                [
                  "viewIsAppearing",
                  "It already has a size and is in the hierarchy. A good place to scroll to a row.",
                ],
                [
                  "viewDidLayoutSubviews",
                  "It can be called many times. Only light adjustments that depend on the size.",
                ],
                ["viewDidDisappear", "Stop video, sensors or timers."],
              ],
            },
            "Always call `super`. Forgetting it can break system behaviour in ways that are hard to track down.",
          ],
        },
        {
          title: "Updating the view by hand",
          blocks: [
            "Without a `body` that recalculates itself, the healthiest pattern is a single method that draws the complete state:",
            {
              code: String.raw`private func render() {
    switch model.phase {
    case .loading:
        spinner.startAnimating()
        messageLabel.isHidden = true
    case .empty:
        spinner.stopAnimating()
        messageLabel.text = "No expenses yet"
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
            "You recover SwiftUI's idea: the screen is a function of the state. If you scatter the changes over twenty methods, you will get impossible states.",
          ],
        },
        {
          title: "Starting asynchronous work",
          blocks: [
            "There is no `.task`, so you store the task and cancel it yourself:",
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
          title: "App, scene and controller",
          blocks: [
            "The app is the process. A scene is a window, and on iPad there can be several. The controller is a screen inside a window. Going to the background affects the scene, which is why the controller doesn't receive `viewDidDisappear`.",
          ],
        },
      ],
      solution: [
        "On opening the detail and going back, in animated navigation:",
        {
          terms: [
            [
              "Open",
              "Detail `viewDidLoad` → List `viewWillDisappear` → Detail `viewWillAppear` and `viewIsAppearing` → List `viewDidDisappear` → Detail `viewDidAppear`",
            ],
            [
              "Go back",
              "Detail `viewWillDisappear` → List `viewWillAppear` and `viewIsAppearing` → Detail `viewDidDisappear` → List `viewDidAppear` → Detail `deinit`",
            ],
          ],
        },
        "Also try starting the back gesture and changing your mind halfway. You will see `viewWillAppear` without `viewDidAppear`: that is why you shouldn't assume one always follows the other.",
      ],
    },
    {
      id: "autolayout",
      title: "Auto Layout",
      summary: "You describe relationships between views (`constraints`) and the system calculates positions and sizes. They must be enough to fix position and size without contradicting each other.",
      origin: [
        "The first iPhones all had the same screen size, and writing coordinates was enough. In 2012 came the iPhone 5, which was taller, and many screens no longer fitted.",
        "**Auto Layout** replaces coordinates with relationships: “this button is 16 points below the title and just as wide”. Each relationship is a **constraint**. The system solves them together, like a set of equations, and works out where everything goes. If some are missing, the position is ambiguous; if they contradict each other, it breaks one and warns you in the console.",
      ],
      goal: "Fix a row that gets cut off and read a constraint conflict in the console.",
      bridge: "It isn't flexbox: it is a system of equations. `UIStackView` is the closest thing to flexbox.",
      steps: [
        "Turn off `translatesAutoresizingMaskIntoConstraints`.",
        "Add the view before creating the constraints.",
        "Pin edges with `leading` and `trailing`, not with left and right.",
        "Respect `safeAreaLayoutGuide`.",
        "Use `UIStackView` for rows and columns.",
      ],
      example: "A label pinned to the top and sides of the safe area, with a 16-point margin. Its height isn't fixed: it grows with the text and with the person's font size.",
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
      mistake: "Ignoring the warning about incompatible constraints in the console. The system breaks one for you, and it may not be the one you want.",
      exercise: "Create a row with a long title and an amount in which the amount is never cut off.",
      quiz: {
        question: "You don't want the amount to be compressed. What do you adjust?",
        options: ["Its alpha", "The colour", "Its compression resistance priority"],
        answer: 2,
        why: "A higher priority makes the other view compress first.",
      },
      deep: [
        {
          title: "Equations, not positions",
          blocks: [
            "Each constraint is an equation: `attribute A = multiplier × attribute B + constant`. The system solves them all at once. Four things must be clear for each view: horizontal position, vertical position, width and height.",
            {
              terms: [
                [
                  "Information is missing",
                  "Ambiguous layout: the view appears where you don't expect it, or not at all.",
                ],
                [
                  "Too many, and they clash",
                  "Conflict: the system breaks a constraint and warns in the console.",
                ],
                ["Just enough", "There is a single result."],
              ],
            },
          ],
        },
        {
          title: "The content's own size",
          blocks: [
            "A label knows how much room its text takes; a button, what its title takes. It is called `intrinsicContentSize` and saves you giving width and height. Two priorities say what to do if the space doesn't match:",
            {
              terms: [
                ["Content hugging", "Resistance to **growing**. High: I want to fit my content."],
                ["Compression resistance", "Resistance to **shrinking**. High: don't cut me off."],
              ],
            },
            "A trick to remember it: “hugging” is embracing the content; “compression” is withstanding the squeeze.",
          ],
        },
        {
          title: "Priorities",
          blocks: [
            "They go from 1 to 1000. At 1000 the constraint is required and not meeting it is a conflict. At 999 it is a very strong wish that can give way without warnings. It is useful for “I want 300 wide, unless it doesn't fit”:",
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
          title: "Reading a conflict in the console",
          blocks: [
            {
              list: [
                "Look for “Unable to simultaneously satisfy constraints”.",
                "Look at the list: those constraints can't all be met at once.",
                "Read the end: it says which one the system broke.",
                "If `NSAutoresizingMaskLayoutConstraint` appears, you almost certainly forgot `translatesAutoresizingMaskIntoConstraints = false`.",
                "Give your constraints an `identifier` so you can recognise them.",
              ],
            },
          ],
        },
        {
          title: "Stacks for almost everything",
          blocks: [
            "`UIStackView` creates the constraints for you. With `axis`, `spacing`, `alignment` and `distribution` you solve most rows and forms. When you hide a view with `isHidden`, the stack closes the gap, which takes far more work with manual constraints.",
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
        "The amount neither shrinks nor stretches. The title gets what is left and wraps to two lines. It is the same thing you did in SwiftUI with `layoutPriority`. Try it with the largest text size: there it may be better to switch the axis to vertical.",
      ],
    },
    {
      id: "colecciones",
      title: "Lists in UIKit",
      summary: "`UICollectionView` shows many elements by reusing cells. With a `diffable` data source, you hand over a snapshot of the state and it calculates the changes.",
      origin: [
        "A list with ten thousand rows can't create ten thousand views: it would run out of memory. Only about twelve fit on the screen.",
        "UIKit creates a few more than you can see and **reuses** them: the row that leaves at the top comes back in at the bottom with other data. Each reusable row is a **cell**. That explains a classic bug: if you don't clear the previous content, someone else's photo appears. The **data source** answers how many rows there are and what goes in each; the modern version, **diffable**, compares the old list with the new one and animates the changes.",
      ],
      goal: "Build a list with `CellRegistration` and snapshots that doesn't show the wrong images when cells are reused.",
      bridge: "The snapshot does something similar to React's reconciliation with keys.",
      steps: [
        "Define a `Hashable` section and identifier.",
        "Register the cell just once.",
        "Create the data source.",
        "Build a snapshot with the identifiers.",
        "Apply it when the data changes.",
      ],
      example: "The three pieces of a list in UIKit. `registration` says how a cell is filled in, `source` asks for it for each expense and `snapshot` describes which rows there are. UIKit calculates and animates the differences.",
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
      mistake: "Creating the cell registration inside the block that provides cells. It prevents reuse and can crash the app.",
      exercise: "Load images in the cells, scroll quickly and stop the wrong image from appearing.",
      quiz: {
        question: "Why does another row's image appear?",
        options: [
          "The cell was reused before the previous load finished",
          "The network fails",
          "The id is a UUID",
        ],
        answer: 0,
        why: "Cancel the previous load and clear the image when reconfiguring.",
      },
      deep: [
        {
          title: "Reusing for speed",
          blocks: [
            "A list of a thousand elements only shows about ten. Instead of creating a thousand cells, UIKit creates a few and recycles them: the one that leaves at the top comes back in at the bottom with other content.",
            "Hence the golden rule: **always configure every field**. If you only set an icon when the expense is food and don't remove it for the others, icons will appear where they shouldn't.",
          ],
        },
        {
          title: "The three pieces",
          blocks: [
            {
              terms: [
                ["CellRegistration", "How a cell is configured for a piece of data."],
                ["DiffableDataSource", "Which cell corresponds to each position."],
                ["Snapshot", "Which sections and items there are now, in order."],
              ],
            },
            "In the past you implemented methods such as `numberOfItems` and called `insertItems` by hand. If the numbers didn't add up, the app crashed. You will see it in old code; with snapshots, that bug disappears.",
          ],
        },
        {
          title: "The whole element or its id?",
          blocks: [
            "The example in the summary uses `Expense`. It works, but if you change the title, its `hash` changes and the list believes one was deleted and another came in. With identifiers, the row is the same and you ask for it to be configured again:",
            {
              code: String.raw`var snapshot = NSDiffableDataSourceSnapshot<Section, Expense.ID>()
snapshot.appendSections([.main])
snapshot.appendItems(expenses.map(\.id))
snapshot.reconfigureItems(changedIDs)     // they must be in the snapshot
await source.apply(snapshot, animatingDifferences: true)`,
            },
            "It is SwiftUI's identity lesson again, seen from UIKit.",
          ],
        },
        {
          title: "The collection's layout",
          blocks: [
            "For a normal list, one line is enough. For grids or carousels there is `UICollectionViewCompositionalLayout`, which combines items, groups and sections.",
            {
              code: String.raw`var configuration = UICollectionLayoutListConfiguration(appearance: .insetGrouped)
configuration.trailingSwipeActionsConfigurationProvider = { [weak self] indexPath in
    let delete = UIContextualAction(style: .destructive, title: "Delete") { _, _, done in
        self?.delete(at: indexPath)
        done(true)
    }
    return UISwipeActionsConfiguration(actions: [delete])
}
let layout = UICollectionViewCompositionalLayout.list(using: configuration)`,
            },
            "Notice `[weak self]`: the collection stores the layout, the layout stores the closure, and the controller stores the collection. Without it, there is a cycle.",
          ],
        },
        {
          title: "UITableView?",
          blocks: [
            "You will find it in a great deal of code. It is a single-column list with very similar ideas: registration, reuse and a data source, also in a diffable version. If you understand one, you can read the other.",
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
    required init?(coder: NSCoder) { fatalError("Created in code") }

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
        "There are three defences: cancelling the previous load, clearing the image and checking for cancellation before assigning. The last one matters because `ImageLoader` shares downloads and may return data even though this cell no longer wants it.",
      ],
    },
    {
      id: "interop",
      title: "Joining UIKit and SwiftUI",
      summary: "`UIHostingController` puts SwiftUI inside UIKit and `UIViewRepresentable` puts UIKit inside SwiftUI. Almost every older app uses both.",
      origin: [
        "Hardly any company throws its app away to rebuild it in SwiftUI. The usual thing is for new screens to be SwiftUI and live alongside the old UIKit ones.",
        "There is a bridge in each direction. **`UIHostingController`** puts a SwiftUI view into the UIKit world. **`UIViewRepresentable`** does the opposite: it wraps a UIKit piece so you can use it in SwiftUI. In this second case there is usually a **coordinator**, an object that listens to the old piece and passes its messages to the new one.",
      ],
      goal: "Put a SwiftUI view in UIKit and a UIKit one in SwiftUI, without update loops.",
      bridge: "It is like mounting React inside an old website, or wrapping a jQuery plugin in a component.",
      steps: [
        "For a new screen in a UIKit app, use `UIHostingController`.",
        "For a UIKit control, create a `UIViewRepresentable`.",
        "Create in `makeUIView` and synchronise in `updateUIView`.",
        "Use a `Coordinator` for delegates.",
        "Avoid writing if the value hasn't changed.",
      ],
      example: "A UIKit text editor used inside SwiftUI. Data goes down through `updateUIView` and comes up through the `Coordinator`. The comparison before assigning stops them notifying each other endlessly.",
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

// In UIKit: navigationController?.pushViewController(
//     UIHostingController(rootView: SummaryView(expenses: items)), animated: true)`,
      mistake: "Configuring everything in `makeUIView`. It is called once, and later changes only reach `updateUIView`.",
      exercise: "Integrate your SwiftUI summary screen into the UIKit list.",
      quiz: {
        question: "Where do you reflect a change of SwiftUI state?",
        options: ["In makeUIView", "In updateUIView", "In deinit"],
        answer: 1,
        why: "updateUIView is called when the state it depends on changes.",
      },
      deep: [
        {
          title: "Two directions, two tools",
          blocks: [
            {
              terms: [
                ["UIHostingController", "SwiftUI **inside** UIKit. It is a normal controller."],
                ["UIHostingConfiguration", "SwiftUI inside a UIKit **cell**."],
                ["UIViewRepresentable", "A UIKit **view** inside SwiftUI."],
                ["UIViewControllerRepresentable", "A UIKit **controller** inside SwiftUI."],
              ],
            },
          ],
        },
        {
          title: "The cycle of a Representable",
          blocks: [
            {
              list: [
                "`makeCoordinator`: once. Creates the object that will receive the notifications.",
                "`makeUIView`: once. Creates the view and connects the delegate.",
                "`updateUIView`: many times. Copies the SwiftUI state to the view.",
                "`dismantleUIView`: on disappearing. Clean-up, if needed.",
              ],
            },
            "The struct is constantly recreated; the `UIView` and the `Coordinator` are kept. That is why the example updates `context.coordinator.parent`: otherwise, the coordinator would keep the binding from the first version.",
          ],
        },
        {
          title: "Avoiding loops",
          blocks: [
            "The person types → the delegate changes the binding → SwiftUI calls `updateUIView` → you write the text → some controls notify again. Comparing before assigning breaks the cycle. It also stops the cursor from jumping to the end.",
          ],
        },
        {
          title: "Cells with SwiftUI",
          blocks: [
            "It is the most cost-effective way to start modernising an app: you keep the collection and write the content in SwiftUI.",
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
          title: "Who is in charge of navigation",
          blocks: [
            "Mixing a `UINavigationController` with a `NavigationStack` inside it usually produces two bars or duplicate back buttons. Choose one owner. In a UIKit app, UIKit usually stays in charge and SwiftUI screens receive closures such as `onSelect`.",
          ],
        },
        {
          title: "Sharing state",
          blocks: [
            "An `@Observable` model works for both worlds. SwiftUI updates itself. In UIKit, recent versions can also track changes automatically, and earlier ones use `withObservationTracking` or a notification of your own. The important thing is to have a single source of truth.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`final class ExpensesViewController: UIViewController {
    private let model: ExpensesModel
    // init as in the previous concept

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
        "Order matters: `addChild`, add the view, `didMove(toParent:)`. Without that, the child controller doesn't receive appearance notifications properly. `SummaryView` receives a fixed array: to make it update, pass it the observable model or assign a new `rootView`.",
      ],
    },
    {
      id: "concurrencia",
      title: "Concurrency in depth",
      summary: "Structured concurrency ties child tasks to their parent: if it is cancelled, so are they. Actors protect the state, but allow re-entry during an `await`.",
      origin: [
        "You already know how to wait for a response with `await`. The next step is doing several things at once, for example loading expenses and categories together, without losing control: what happens if one fails, or if the person leaves.",
        "**Structured concurrency** answers with a simple rule: child tasks live inside the parent. The parent doesn't finish until they do and, if it is cancelled, they all are. **`async let`** is for a fixed number of tasks; a **task group**, for when you don't know how many there will be. An **actor** protects the data they share.",
      ],
      goal: "Run several tasks with a limit, cancel the surplus ones and share a single download.",
      bridge: "`withThrowingTaskGroup` resembles `Promise.all`, with cancellation included and a variable number of tasks.",
      steps: [
        "Use `async let` for a fixed number of tasks.",
        "Use a group if the number varies.",
        "Limit how many run at once if there are many.",
        "In an actor, check the state again after each `await`.",
        "Leave `Task.detached` for very justified cases.",
      ],
      example: "Downloads several addresses at once. The group starts one task per URL and collects the results as they arrive, in no fixed order. If one fails, the others are cancelled and the error is passed on.",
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
      mistake: "Checking a cache, waiting for the download and storing it, believing nobody else came in. Two calls can download the same thing: store the task in progress.",
      exercise: "Make ten requests for the same image cause a single download.",
      quiz: {
        question: "A task in the group throws an error and it is passed on:",
        options: [
          "The others are cancelled and the group waits for them to finish",
          "The others carry on unsupervised",
          "The app crashes",
        ],
        answer: 0,
        why: "A group never ends leaving child tasks loose.",
      },
      deep: [
        {
          title: "Structured: no task gets lost",
          blocks: [
            "A function with structured concurrency doesn't end until its children do. It is like a `{ }` block for tasks: what starts inside ends inside.",
            {
              terms: [
                ["async let", "A fixed number of children."],
                ["TaskGroup", "A variable number of children."],
                [
                  "Task { }",
                  "Unstructured. It inherits the actor and priority, but nobody waits for it or cancels it for you.",
                ],
                ["Task.detached", "Unstructured and inheriting nothing. Rarely needed."],
              ],
            },
          ],
        },
        {
          title: "What happens when something fails",
          blocks: [
            "If you pass on a child's error in `withThrowingTaskGroup`, the group cancels the others, waits for them to finish and throws the error. If you prefer partial results, handle the error inside each child:",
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
            "Results arrive as they finish, not in the order you requested them. That is why each task also returns its URL.",
          ],
        },
        {
          title: "Limiting how many run at once",
          blocks: [
            "Starting 500 downloads at once uses up memory and saturates the server. Add a few and replace one each time another finishes:",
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
          title: "Asynchronous sequences",
          blocks: [
            "`AsyncStream` turns separate notifications into something you go through with `for await`. It is ideal for location, sockets or network changes. It is like a Reactor `Flux`, but much simpler.",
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
            "`onTermination` is where you release the resource when someone stops listening.",
          ],
        },
        {
          title: "The bugs you will see in reviews",
          blocks: [
            {
              list: [
                "A `Task { }` inside a function that was already `async`: the error and the cancellation are lost.",
                "Assuming an actor keeps its state across an `await`.",
                "Blocking a thread with semaphores to wait for `async` code: it can end in a complete deadlock.",
                "Marking everything as `@MainActor` and then processing large files there.",
              ],
            },
          ],
        },
      ],
      solution: [
        "The `ImageLoader` from module 4 already stores the task in progress. To check that ten requests produce a single download, make it receive the function that downloads:",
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

@Test func tenRequestsOneDownload() async throws {
    let counter = Counter()
    let loader = SharedLoader { _ in
        await counter.add()
        try await Task.sleep(for: .milliseconds(50))
        return Data([1])
    }
    let url = try #require(URL(string: "https://example.com/a.png"))

    try await withThrowingTaskGroup(of: Void.self) { group in
        for _ in 0..<10 { group.addTask { _ = try await loader.load(url) } }
        try await group.waitForAll()
    }
    #expect(await counter.value == 1)
}`,
        },
        "Remove the line that checks `running` and the counter will go up to 10. That way you prove the test really catches the bug.",
      ],
    },
    {
      id: "gcd",
      title: "GCD and older code",
      summary: "Before `async/await`, people used queues (`DispatchQueue`) and completion closures. You will find them in many projects.",
      origin: [
        "Between 2010 and 2021, the normal way to do background work was **GCD** (Grand Central Dispatch). Millions of lines still use it, so you have to be able to read it even if you write new code differently.",
        "The central piece is the **queue**: you add jobs and the system shares them out among threads. `DispatchQueue.main` is the queue for the interface. `async` means “add it and I carry on”; `sync`, “add it and I wait until it is done”. If the main queue waits for itself with `sync`, nobody ever moves on: that is a **deadlock**.",
      ],
      goal: "Read code with `DispatchQueue` and offer it as an `async` function without losing errors.",
      bridge: "It is JavaScript's callback era. Queues are like Java's `ExecutorService`.",
      steps: [
        "Tell a serial queue from a concurrent one.",
        "Recognise `async` (queue it and carry on) and `sync` (wait).",
        "Go back to `DispatchQueue.main` to touch the interface.",
        "Wrap old APIs with a continuation.",
        "Resume the continuation exactly once.",
      ],
      example: "Turns an old function, which reports back with a closure, into one you use with `await`. The continuation must be resumed once, no more and no less: that is where the risk lies.",
      code: String.raw`// Old API
func fetch(completion: @escaping @Sendable (Result<Data, any Error>) -> Void) { /* ... */ }

// Bridge to async/await
func fetch() async throws -> Data {
    try await withCheckedThrowingContinuation { continuation in
        fetch { result in
            continuation.resume(with: result)
        }
    }
}`,
      mistake: "Calling `DispatchQueue.main.sync` from the main thread. It waits for itself and the app locks up.",
      exercise: "Migrate a function with a closure to `async` and test success and error.",
      quiz: {
        question: "If a continuation is never resumed:",
        options: ["It returns nil", "The task waits forever", "It is retried"],
        answer: 1,
        why: "The Checked version warns in the console, but doesn't unblock it.",
      },
      deep: [
        {
          title: "Queues, not threads",
          blocks: [
            "With GCD you don't create threads: you hand blocks of work to a queue and the system decides where to run them.",
            {
              terms: [
                ["DispatchQueue.main", "The interface's queue. Serial."],
                ["DispatchQueue.global()", "Shared concurrent queues for background work."],
                ["DispatchQueue(label:)", "A queue of your own. Serial, unless you say otherwise."],
              ],
            },
          ],
        },
        {
          title: "async and sync aren't what they seem",
          blocks: [
            "In GCD, `async` has nothing to do with `async/await`. It means “queue this and carry on”. `sync` means “queue this and wait until it finishes”.",
            {
              code: String.raw`print("1")
DispatchQueue.main.async { print("2") }
print("3")
// From the main thread: 1, 3, 2`,
            },
            "The block joins the queue and only runs when what was already under way finishes. It is a common interview question, and equivalent to `setTimeout(fn, 0)` in JavaScript.",
          ],
        },
        {
          title: "The pattern you will see a hundred times",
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
    private func readFromDisk() throws -> [String] { ["Coffee"] }
}`,
            },
            {
              list: [
                "Heavy work off the main thread.",
                "Back to the main thread before reporting.",
                "The classic risk: a path that forgets to call `completion` and leaves the screen loading forever.",
              ],
            },
          ],
        },
        {
          title: "Protecting data with a queue",
          blocks: [
            "Before actors, a private serial queue did their job: all access went through it. When you read a class with `queue.sync { }` in every property, think “this is a hand-written actor”.",
          ],
        },
        {
          title: "Migrating without breaking things",
          blocks: [
            {
              list: [
                "Add the `async` version next to the old one, with a continuation.",
                "Change the callers, little by little.",
                "When nobody uses the old one, move the logic to the new one.",
                "Delete the continuation and the queues.",
              ],
            },
            "`withCheckedContinuation` detects at runtime whether you resume twice (it crashes the app) or never (it warns). There is an `unsafe` version without checks: you don't need it.",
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

@Test func loadsSuccessfully() async throws {
    #expect(try await LegacyLoader(shouldFail: false).load() == 42)
}
@Test func passesOnTheError() async {
    await #expect(throws: LoadError.self) {
        try await LegacyLoader(shouldFail: true).load()
    }
}`,
        },
        "`resume(with:)` receives the whole `Result`, so it covers success and error in one line and you can't forget either.",
      ],
    },
    {
      id: "swiftdata",
      title: "SwiftData",
      summary: "Stores objects locally with little code. `@Model` defines the entity, `@Query` reads it and updates the view, and `modelContext` modifies it.",
      origin: [
        "Data in memory disappears when the app closes. A JSON file will do for a little data, but it doesn't let you search or change one item without rewriting everything. That is what databases are for.",
        "**SwiftData**, from 2023, is the layer Apple offers to store Swift objects in a database inside the phone. If you know JPA, it will feel familiar. **`@Model`** marks the class that is stored, like `@Entity`. The **context** is the workbench where you add and delete before saving. The **container** is the database itself. **`@Query`** asks for data and keeps the view up to date.",
      ],
      goal: "Show saved data instantly, filter it in the database and plan a migration.",
      bridge: "It is like JPA: `@Model` resembles `@Entity`, and the context, `EntityManager`.",
      steps: [
        "Mark the class with `@Model`.",
        "Add `.modelContainer` to the app.",
        "Read with `@Query`, with sorting and a filter.",
        "Insert and delete with `modelContext`.",
        "Plan the migration before changing a published model.",
      ],
      example: "Above, the model saved to disk. Below, a list that queries it with `@Query`, sorted by date. When you insert an expense, the list updates without being asked.",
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
                Button("Add") { context.insert(StoredExpense(title: "Coffee", amount: 2)) }
            }
    }
}`,
      mistake: "Passing an `@Model` object to another task. It isn't `Sendable`: pass its `persistentModelID` or a struct. Also, `.unique` isn't compatible with CloudKit sync.",
      exercise: "Show what is saved first and then update with the API's response.",
      quiz: {
        question: "What do you pass to a background task?",
        options: ["The @Model object", "Its identifier or a struct", "The @Query"],
        answer: 1,
        why: "The object is tied to its context.",
      },
      deep: [
        {
          title: "The four pieces",
          blocks: [
            {
              terms: [
                ["@Model", "The class that is saved. The macro also makes it observable."],
                ["ModelContainer", "The database: schema and file. One per app."],
                ["ModelContext", "The workbench: you insert, change and delete there."],
                ["@Query", "A live query: the view updates when the data changes."],
              ],
            },
          ],
        },
        {
          title: "Querying with filters",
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
            "`#Predicate` is translated into a database query, so it doesn't accept just any Swift code. Filter there and not later in memory: with thousands of rows, the difference is large.",
          ],
        },
        {
          title: "When it is saved",
          blocks: [
            "The main context usually saves by itself, at moments such as a change of app state. Convenient, but imprecise. After something important, call `try context.save()` and handle the error: the disk may be full.",
          ],
        },
        {
          title: "Relationships",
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
            "`.cascade` deletes the expenses along with the trip. By default (`.nullify`) they would be left loose. It is JPA's `cascade` and `mappedBy`.",
          ],
        },
        {
          title: "Background work",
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
            "Each actor has its own context. `@Model` objects don't leave it: identifiers or structs travel between actors.",
          ],
        },
        {
          title: "Migrations",
          blocks: [
            "Adding a property that is optional or has a default value usually works itself out. Renaming, changing types or splitting an entity requires a `VersionedSchema` and a `SchemaMigrationPlan`. **Always test by updating from the published version**, not with a clean install: it is the bug only your users see.",
          ],
        },
        {
          title: "One model or two?",
          blocks: [
            "Using `StoredExpense` throughout the app is quick, but ties the views to the database. In a small app, that's fine. If you want to be able to change it or test without it, convert it to `Expense` at the boundary, as you did with the DTO.",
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
        List(items) { Text($0.title) }        // what is saved, instantly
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
            warning = "Showing saved data. Could not refresh."
        }
    }
}`,
        },
        "Since `id` is unique, inserting a repeated one updates the existing one. One case is missing: expenses deleted on the server are still here. You will have to delete those that no longer arrive or ask the server for the list of deletions. You will see it in phase 3.",
      ],
    },
    {
      id: "coredata",
      title: "Core Data",
      summary: "It is what SwiftData is built on, and still present in many companies. It manages an object graph with contexts and saves it, usually, in SQLite.",
      origin: [
        "**Core Data** was born on the Mac in 2005 and reached the iPhone in 2009. SwiftData is built on it, and apps that are a few years old use it directly. That is why it still comes up in interviews and real projects.",
        "It is not a database but an object manager that usually stores things in one (SQLite). Its pieces have long names and a simple job. The **model** is the drawing of entities and fields. The **context** is the workbench, and each one belongs to a thread. A **request** (`NSFetchRequest`) is the query. Almost all the bugs come from using an object on a thread that isn't its own.",
      ],
      goal: "Find your way around an app with Core Data and respect each context's queue.",
      bridge: "Think of Hibernate: contexts, lazy loading, relationships and migrations.",
      steps: [
        "Create an `NSPersistentContainer`.",
        "Use `viewContext` only for the interface.",
        "Write in a background context.",
        "Always work inside `perform`.",
        "Save only if `hasChanges`.",
      ],
      example: "Opens the database and saves several titles in the background. All the work happens inside the closure because the `context` can only be used on its own queue.",
      code: String.raw`import CoreData

let container = NSPersistentContainer(name: "Expenses")
container.loadPersistentStores { _, error in
    if let error { print("Could not open: \(error)") }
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
      mistake: "Using an `NSManagedObject` from another context. It causes intermittent failures: pass its `objectID`.",
      exercise: "Read a tutorial on `NSFetchedResultsController` and explain what is equivalent to `@Query`.",
      quiz: {
        question: "Where do you import 10,000 records?",
        options: ["In viewContext", "In a background context", "In UserDefaults"],
        answer: 1,
        why: "In viewContext you would block the interface.",
      },
      deep: [
        {
          title: "It isn't a database",
          blocks: [
            "Core Data manages an object graph in memory and knows how to save it. Underneath there is usually SQLite, but you work with objects and relationships. If you think of Hibernate, you are on the right track.",
            {
              terms: [
                ["NSManagedObjectModel", "The schema, drawn in the `.xcdatamodeld` file."],
                ["NSPersistentContainer", "Joins everything together and opens the file."],
                ["NSManagedObjectContext", "The working session. Changes live there until saved."],
                ["NSManagedObject", "A row turned into an object, tied to its context."],
              ],
            },
          ],
        },
        {
          title: "Reading data",
          blocks: [
            {
              code: String.raw`let request = NSFetchRequest<NSManagedObject>(entityName: "ExpenseEntity")
request.predicate = NSPredicate(format: "amount > %@", NSDecimalNumber(value: 10))
request.sortDescriptors = [NSSortDescriptor(key: "date", ascending: false)]
request.fetchBatchSize = 50

let items = try container.viewContext.fetch(request)`,
            },
            "The predicate is text: a misspelled name fails at runtime, not at compile time. `fetchBatchSize` avoids loading thousands of objects at once. You will normally use the class Xcode generates, `ExpenseEntity`, instead of `NSManagedObject`.",
          ],
        },
        {
          title: "Faults: lazy loading",
          blocks: [
            "An object can arrive as a “fault”, a gap that is filled in when you read a property. Going through a thousand expenses reading their category can launch a thousand queries: JPA's well-known N+1 problem. You avoid it with `relationshipKeyPathsForPrefetching`.",
          ],
        },
        {
          title: "The rule of contexts",
          blocks: [
            "Each context belongs to a queue. All access must go inside `perform`. Only the `objectID` travels between contexts:",
            {
              code: String.raw`let id = expense.objectID
try await container.performBackgroundTask { context in
    let copy = try context.existingObject(with: id)
    copy.setValue("Dinner", forKey: "title")
    try context.save()
}`,
            },
            "Turn on the launch argument `-com.apple.CoreData.ConcurrencyDebug 1` during development: the app stops exactly where you break the rule, instead of failing now and then.",
          ],
        },
        {
          title: "Migrations and conflicts",
          blocks: [
            "Simple changes migrate by themselves if you create a new version of the model. **Don't edit the published version**: whoever updates won't be able to open their data. If two contexts change the same thing, `mergePolicy` decides who wins.",
          ],
        },
        {
          title: "Living alongside SwiftData",
          blocks: [
            "Both can open the same file if the schemas match, which allows a gradual migration. In an interview, it is enough to know that SwiftData builds on Core Data and why you would choose one or the other.",
          ],
        },
      ],
      solution: [
        {
          terms: [
            [
              "NSFetchedResultsController",
              "The UIKit equivalent of `@Query`: it runs a query and reports when the result changes.",
            ],
            ["fetchRequest", "`@Query`'s `filter` and `sort`."],
            ["sectionNameKeyPath", "Groups into sections, for example by month."],
            ["delegate", "Where you receive the changes. `@Query` does it for you."],
          ],
        },
        "Its delegate can give you a snapshot ready for a diffable data source. It is the modern combination in UIKit: the database changes, a snapshot arrives and the list animates. In SwiftUI with Core Data, the equivalent is `@FetchRequest`.",
      ],
    },
    {
      id: "mvvm",
      title: "Architecture: MVVM and dependencies",
      summary: "The view draws, the view model decides and services talk to the outside. Dependencies point towards the domain and come in through the `init`.",
      origin: [
        "When the view also fetches data, validates and decides where to go, it ends up with a thousand lines nobody wants to touch and that can't be tested without opening the app. It happened so often in UIKit that people joked about the initials MVC: “Massive View Controller”.",
        "An **architecture** is an agreement about what goes where. **MVVM**, which comes from Microsoft, separates three things: the **model** (the data and its rules), the **view** (what is drawn) and the **view model** (that screen's state and what can be done on it). A **dependency** is what one piece needs from another, and it is handed over from outside.",
      ],
      goal: "Draw your app's dependencies and spot an arrow pointing in the wrong direction.",
      bridge: "Spring's controller, service and repository serve as a map. You write the dependency container yourself, and it usually fits in one file.",
      steps: [
        "Write the domain without importing SwiftUI.",
        "Put state and actions in the view model.",
        "Define protocols at the boundaries.",
        "Create everything in a single place at launch.",
        "Add use cases only when there is logic to share.",
      ],
      example: "A single place decides which real or fake service the app uses. `live` talks to the server and `preview` returns an empty list. The model doesn't know which one it received.",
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
        WindowGroup { ExpensesScreen(model: model) }   // receives the model through the init
    }
}`,
      mistake: "Copying a five-layer architecture for a three-screen app. Each layer must solve a problem you already have.",
      exercise: "Draw your app's dependencies and look for an arrow going from the domain to the interface.",
      quiz: {
        question: "What shouldn't the domain know about?",
        options: ["Business rules", "Amounts", "SwiftUI"],
        answer: 2,
        why: "That way you can test it and reuse it without an interface.",
      },
      deep: [
        {
          title: "What problem an architecture solves",
          blocks: [
            "It isn't a folder with nice names. It answers three questions: where do I put this?, how do I test it? and what breaks if I change that? If it improves none of them, you don't need it.",
            {
              terms: [
                ["View", "Draws the state and sends actions. No business rules."],
                ["View model", "A screen's state and what to do on each action."],
                [
                  "Domain",
                  "Rules that would be true without an app: validating, calculating, combining.",
                ],
                ["Data", "Network, database, Keychain. Replaceable details."],
              ],
            },
          ],
        },
        {
          title: "The direction of the arrows",
          blocks: [
            "View → view model → domain ← data. The last arrow goes against intuition: the data layer knows the domain's protocol and conforms to it. That way the domain depends on nobody.",
            "Check it by looking at the `import`s. If a domain file imports SwiftUI or SwiftData, the arrow is wrong.",
          ],
        },
        {
          title: "Do you need one view model per view?",
          blocks: [
            "No. A row that receives an expense and draws it needs nothing. Create one per **screen with behaviour**. SwiftUI already has `@State` and `@Binding` for local matters, and some teams do without MVVM on simple screens. It is an open debate: explain your criteria, don't defend them as dogma.",
          ],
        },
        {
          title: "Use cases",
          blocks: [
            "One class per action (`AddExpenseUseCase`) is only worth it if the action has logic or is used from several places. One that only calls the repository adds a file and no benefit. It is the same excess as a Spring service that only forwards calls.",
          ],
        },
        {
          title: "Injection without a framework",
          blocks: [
            {
              list: [
                "**Through the init:** the normal option. What is missing shows up at compile time.",
                "**Through the SwiftUI environment:** for cross-cutting dependencies, such as the theme or the session.",
                "**Your own container:** a struct with everything, created at launch.",
              ],
            },
            "Avoid the global locator from which anyone takes whatever they want: dependencies become invisible.",
          ],
        },
        {
          title: "Other names you will hear",
          blocks: [
            {
              terms: [
                ["MVC", "UIKit's original. If neglected, 2,000-line controllers."],
                ["MVVM-C", "Adds a coordinator that decides the navigation."],
                ["VIPER", "Five pieces per screen. In large, old projects."],
                [
                  "TCA",
                  "A library with state, actions and a reducer. It will remind you of Redux.",
                ],
              ],
            },
          ],
        },
      ],
      solution: [
        "A healthy drawing for your expenses app:",
        {
          code: String.raw`ExpensesScreen ──► ExpensesModel ──► ExpenseService (protocol)
  (SwiftUI)          (Observation)      Expense, validate, total
                                              ▲
                                              │ conforms
                                          APIClient ──► URLSession

GastosApp crea APIClient y se lo entrega a ExpensesModel`,
        },
        "Typical mistakes when reviewing it: `Expense` with a `color: Color` property (the domain knows the interface: move the colour to an extension in the view layer) or an `ExpensesModel` that creates its own `APIClient` (it can't be replaced).",
      ],
    },
    {
      id: "spm",
      title: "Modules with Swift Package Manager",
      summary: "A local package separates the code into modules with boundaries the compiler watches over. Only what you mark `public` is visible from outside.",
      origin: [
        "In a large app, everything sees everything: any file can use any other, and a small change forces a lot of recompiling. You also need to bring in other people's code without copying it by hand.",
        "**Swift Package Manager** solves both. It is Swift's npm or Maven, included in Xcode since 2019; before that, CocoaPods was the usual choice. A **package** is a folder with a `Package.swift` that describes it. Inside there are **modules**, and each one only shows what you mark as **`public`**. The rest stays hidden.",
      ],
      goal: "Separate the domain into a package and decide which part must be `public`.",
      bridge: "They are Maven or Gradle modules, or a JavaScript monorepo with workspaces.",
      steps: [
        "Create a local package.",
        "Extract the domain first.",
        "Continue with networking and shared components.",
        "Declare the dependencies in `Package.swift`.",
        "Keep `internal` everything that isn't needed outside.",
      ],
      example: "The file that describes a package with three modules. Look at the dependencies: `Networking` and `ExpensesFeature` know `ExpensesCore`, but not each other, and the core knows nobody.",
      code: String.raw`// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "ExpensesKit",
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
      mistake: "Creating a `Common` module where everything ends up. It becomes a dependency of every module and cancels out the benefit.",
      exercise: "Get `ExpensesFeature` to compile without importing `Networking`.",
      quiz: {
        question: "A type without public in a package:",
        options: ["Is visible from the app", "Doesn't compile", "Is only visible inside its module"],
        answer: 2,
        why: "internal is the default level.",
      },
      deep: [
        {
          title: "What you gain with modules",
          blocks: [
            {
              terms: [
                [
                  "Real boundaries",
                  "What isn't `public` can't be used, however much of a hurry you are in.",
                ],
                ["Fast tests", "`ExpensesCore` can be tested on the Mac, without a simulator."],
                ["Build", "Only what is affected gets rebuilt."],
                ["Previews", "Lighter when you work in a small module."],
              ],
            },
          ],
        },
        {
          title: "Access levels",
          blocks: [
            {
              terms: [
                ["private", "Only this scope and its extensions in the same file."],
                ["fileprivate", "This file."],
                ["internal", "This module. It is the default level."],
                ["package", "Every module in the same package."],
                ["public", "Anyone who imports the module."],
                ["open", "It can also be inherited from outside."],
              ],
            },
            "The `init` Swift generates for a struct is `internal`. So when you move `Expense` to the package, the app can no longer create it until you write a `public` one. It happens to everyone the first time.",
          ],
        },
        {
          title: "Creating the package step by step",
          blocks: [
            {
              list: [
                "File, New, Package. Call it `ExpensesKit` and add it to the project.",
                "Move `Expense`, `ExpenseCategory` and the calculations to `Sources/ExpensesCore`.",
                "Mark as `public` only what the app needs.",
                "Add the product to the app target, in Frameworks and Libraries.",
                "Write `import ExpensesCore` where needed.",
              ],
            },
          ],
        },
        {
          title: "External dependencies",
          blocks: [
            {
              code: String.raw`dependencies: [
    .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", from: "1.17.0")
]`,
            },
            "`from:` accepts compatible versions up to the next major one. `Package.resolved` pins the exact version, like `package-lock.json`: commit it to Git in apps.",
            "Before adding a library, ask yourself how much code it saves you, who maintains it and what happens if they abandon it. You will see CocoaPods in old projects; to start something new, use SPM.",
          ],
        },
        {
          title: "Resources in a package",
          blocks: [
            "A module's images, texts and colours are read with `Bundle.module`, not `Bundle.main`. If an image appears in the preview but not in the app, start looking there.",
          ],
        },
        {
          title: "How much to split",
          blocks: [
            "Start with two or three modules: domain, networking and shared interface. Separate a feature when the boundary is stable. A module that always changes along with another was probably part of it.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// ExpensesCore: the contract and the data
public protocol ExpenseService: Sendable {
    func list() async throws -> [Expense]
}

// ExpensesFeature: only imports ExpensesCore
import ExpensesCore
@MainActor @Observable
public final class ExpensesModel {
    private let service: any ExpenseService
    public init(service: any ExpenseService) { self.service = service }
}

// Networking: also imports ExpensesCore
import ExpensesCore
public struct APIClient: ExpenseService { /* ... */ }

// The app: the only one that knows both parts
import ExpensesFeature
import Networking
let model = ExpensesModel(service: APIClient(baseURL: url))`,
        },
        "The key is to put the protocol in `ExpensesCore`, not in `Networking`. If it were next to its implementation, the feature would have to import networking just to name it.",
      ],
    },
    {
      id: "accesibilidad",
      title: "Accessibility",
      summary: "Making sure anyone can use the app: with VoiceOver, large text, more contrast or less motion. Native controls come with a lot already done.",
      origin: [
        "Some people use the iPhone without seeing the screen, with text at three times the size or without being able to tap precisely. It isn't a rare case, and for many products it is also a legal requirement.",
        "**VoiceOver** has been the iPhone's screen reader since 2009: it says out loud what is under your finger. It doesn't see pixels; it reads a description your app provides. That description has three parts: the **label** (what it is), the **value** (how it is) and the **trait** (what kind of thing it is, such as a button). **Dynamic Type** is the setting with which each person chooses their text size.",
      ],
      goal: "Complete your app's main task using only VoiceOver, and with the text at its largest size.",
      bridge: "Traits and labels are the equivalent of `role` and `aria-label`.",
      steps: [
        "Use `Button` instead of `onTapGesture`.",
        "Label buttons that only have an icon.",
        "Group what is read together.",
        "Use text styles, not fixed sizes.",
        "Go through the app with VoiceOver on your iPhone.",
      ],
      example: "Two common fixes. Above, the title and amount are read together as a single element. Below, a button with only an icon gets a name VoiceOver can read.",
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
.accessibilityLabel("Add expense")`,
      mistake: "Conveying something with colour alone, such as an amount in red. Add text or a symbol.",
      exercise: "Create an expense with your eyes closed using VoiceOver.",
      quiz: {
        question: "A button with only an icon needs:",
        options: ["A different colour", "An accessibility label", "An animation"],
        answer: 1,
        why: "Without it, VoiceOver may read the symbol's name or something unhelpful.",
      },
      deep: [
        {
          title: "Who you do it for",
          blocks: [
            "It isn't a rare case. Many people increase the text size, or use their phone in bright sunlight, with one hand or with an injured arm. And for some European digital products it is already a legal obligation: if you work for companies, they will ask you about it.",
          ],
        },
        {
          title: "What VoiceOver reads",
          blocks: [
            "For each element it announces up to four things. Your job is to make them true and brief:",
            {
              terms: [
                ["Label", "What it is: “Add expense”."],
                ["Value", "How it is: “3 of 5”, “on”."],
                ["Trait", "What kind: button, heading, selected."],
                ["Hint", "What will happen, if it isn't obvious. Use it sparingly."],
              ],
            },
            "Don't write “Add button”: the trait already says “button” and it would be heard twice.",
          ],
        },
        {
          title: "What fixes the most with the least effort",
          blocks: [
            {
              code: String.raw`// A row, a single stop
row.accessibilityElement(children: .combine)

// A decorative picture, left out
Image("background").accessibilityHidden(true)

// Headings let people jump between sections
Text("This month").font(.title2).accessibilityAddTraits(.isHeader)

// Hidden gestures, as actions
row.accessibilityAction(named: "Delete") { delete() }`,
            },
            "The last case is important: swipe to delete or press and hold can't be discovered on their own. Custom actions make them accessible. `List` already exposes its own.",
          ],
        },
        {
          title: "Large text",
          blocks: [
            "Use styles (`.body`, `.headline`), avoid fixed heights and allow several lines. For sizes that aren't text, `@ScaledMetric` makes them grow alongside it:",
            {
              code: String.raw`@ScaledMetric(relativeTo: .body) private var iconSize = 24.0
Image(systemName: "cart").frame(width: iconSize, height: iconSize)`,
            },
          ],
        },
        {
          title: "Contrast, size and motion",
          blocks: [
            {
              list: [
                "A contrast of 4.5:1 for normal text and 3:1 for large text.",
                "Touch areas of at least 44 × 44 points.",
                "Convey nothing with colour alone.",
                "Respect `accessibilityReduceMotion` and replace sliding with fades.",
              ],
            },
          ],
        },
        {
          title: "How to check it",
          blocks: [
            "Accessibility Inspector, included with Xcode, detects basic problems. Interface tests can call `performAccessibilityAudit()`. Neither replaces using the app with VoiceOver: set up the side button shortcut and practise until you can move around without looking at the screen.",
          ],
        },
      ],
      solution: [
        "A walkthrough with VoiceOver on, on a real iPhone:",
        {
          list: [
            "Swipe right until you hear “Add expense, button”. Double tap.",
            "The focus should move to the new sheet. If it stays behind, there is a presentation problem.",
            "You should hear the name of each field. A `TextField` with only placeholder text can be confusing once something has been typed: use `LabeledContent` or a label.",
            "In the picker, you should hear the chosen category.",
            "“Save, button, dimmed” means it is disabled. Is it clear why?",
            "On saving, check that the expense can be found in the list.",
          ],
        },
        "Do the test with the screen dark (triple tap with three fingers). If you get lost, note where: that is your to-do list.",
      ],
    },
    {
      id: "ci",
      title: "Continuous integration",
      summary: "Every pull request builds and passes the tests on a clean macOS machine. Afterwards it can sign the app and upload it to TestFlight.",
      origin: [
        "“It works on my Mac” is no use to a team. Someone forgets to run the tests, pushes a change, and whoever comes next finds the app broken.",
        "**Continuous integration** (CI) is someone else's computer that, on every change, downloads the code, builds it and runs the tests from scratch. If something fails, the change doesn't go in. On iOS there is one peculiarity: that computer must be a Mac. A **pipeline** is the list of steps it runs, written in a file in the project itself.",
      ],
      goal: "Stop a change that doesn't compile or breaks a test from being merged.",
      bridge: "The idea is the same as on the web or backend. What is new is signing: certificates, profiles and an App Store Connect key.",
      steps: [
        "Share the scheme in the repository.",
        "Get the tests to pass from the terminal.",
        "Run it on every pull request.",
        "Store the keys as secrets.",
        "Automate the upload to TestFlight with Xcode Cloud or fastlane.",
      ],
      example: "A GitHub Actions workflow that runs the tests on every pull request. Replace the simulator's name with one available on the machine, which you can list with the command at the end.",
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
            -scheme Expenses \
            -destination 'platform=iOS Simulator,name=SIMULATOR_NAME'

# List the available simulators: xcrun simctl list devices`,
      mistake: "Trusting `latest`. An Xcode update can break the pipeline without you changing anything: pin the version.",
      exercise: "Break a test on purpose and check that it can't be merged.",
      quiz: {
        question: "Where does the App Store Connect key go?",
        options: ["In the CI secrets", "In the private repository", "In Info.plist"],
        answer: 0,
        why: "Info.plist travels inside the app, and too many people read the repository.",
      },
      deep: [
        {
          title: "What it must guarantee",
          blocks: [
            "That what gets merged compiles and passes the tests on a machine that isn't yours. It prevents “it works on my Mac”, which on iOS is usually due to Xcode versions, files that weren't committed or local certificates.",
          ],
        },
        {
          title: "The two paths",
          blocks: [
            {
              terms: [
                ["Pull request", "Build, tests and style. Fast, unsigned."],
                ["Main branch or tag", "Archive, sign and upload to TestFlight. Slower."],
              ],
            },
            "Keep them apart. Simulator tests don't need certificates, so most of the pipeline never touches secrets.",
          ],
        },
        {
          title: "A better pipeline",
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
          xcodebuild test -scheme Expenses \
            -destination "platform=iOS Simulator,name=$SIMULATOR" \
            -resultBundlePath Tests.xcresult
      - name: Save the result on failure
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: resultado-tests
          path: Tests.xcresult`,
            },
            "The `.xcresult` opens in Xcode and shows screenshots and logs of the failure. Without it, debugging an interface test that only fails in CI is guesswork. Define `SIMULATOR` and the Xcode path according to what the machine has installed.",
          ],
        },
        {
          title: "Signing in CI",
          blocks: [
            {
              terms: [
                ["Distribution certificate", "Who publishes. Stored as a secret."],
                ["Profile", "Which app, and how it is distributed."],
                [
                  "App Store Connect key",
                  "Lets you upload without your user or two-factor authentication.",
                ],
              ],
            },
            "Xcode Cloud manages signing for you and is the simplest option to start with. `fastlane match` keeps encrypted certificates in a repository and is common in teams.",
          ],
        },
        {
          title: "Numbering versions",
          blocks: [
            "Each upload needs a new build number for that version. Let CI set it, for example with the run number, and nobody will have to remember.",
          ],
        },
        {
          title: "Keeping it fast",
          blocks: [
            "If it takes 40 minutes, people stop waiting for it. Test the modules without a simulator, leave long interface tests for the night and bear in mind that macOS machines cost considerably more than Linux ones.",
          ],
        },
      ],
      solution: [
        {
          list: [
            "Create a branch and change an `#expect` so that it fails.",
            "Open the pull request and wait for the red result.",
            "On GitHub, create a rule for the main branch that requires that check and at least one review.",
            "Check that the merge button is blocked.",
            "Fix the test and verify that it is unblocked.",
          ],
        },
        "The third step is the one people forget. Without the rule, CI warns but prevents nothing.",
      ],
    },
    {
      id: "publicar",
      title: "TestFlight and App Store",
      summary: "You archive, upload, test with TestFlight and submit for review. Each step has its own check.",
      origin: [
        "On the web you upload a file and that's it. On iOS, an iPhone only installs apps of known origin and, with few exceptions, reviewed by Apple. Almost all the paperwork comes from there.",
        "It helps to separate the pieces. The **certificate** proves who you are. The **identifier** is the app's unique name. The **profile** joins both and says where it can be installed. **Signing** is sealing the app with all that. **App Store Connect** is the website where you manage it, and **TestFlight** is how you hand it to people who try it before release.",
      ],
      goal: "Upload a build to TestFlight and prepare a listing that isn't rejected for avoidable reasons.",
      bridge: "EAS Build and Submit did the signing, archiving and uploading for you.",
      steps: [
        "Join the Apple Developer Program.",
        "Increase the version and build number.",
        "Archive with Product, Archive.",
        "Fill in privacy, screenshots and a test account.",
        "Test with TestFlight before submitting for review.",
      ],
      example: "A list to go through before submitting. Each line answers a common reason for rejection or a bug that only appears away from your Mac.",
      diagram: String.raw`Before submitting for review:

[ ] Tested on a real iPhone, in Release mode
[ ] Works offline and with an expired session
[ ] Each permission explains what it is used for
[ ] Privacy declaration matches what the app does
[ ] Privacy manifest reviewed, including the libraries'
[ ] If accounts can be created, they can be deleted in the app
[ ] Test user and server active for the reviewer
[ ] No filler text or broken links`,
      mistake: "Submitting without test credentials. If the reviewer can't get in, a rejection is the usual outcome.",
      exercise: "Write your app's listing and privacy policy before finishing it.",
      quiz: {
        question: "Your app lets people create accounts. What does Apple require?",
        options: [
          "Being able to start deleting the account from the app",
          "Login with a password",
          "An Apple email address",
        ],
        answer: 0,
        why: "It is a well-known reason for rejection. Check the current rules before submitting.",
      },
      deep: [
        {
          title: "The complete journey",
          blocks: [
            {
              list: [
                "**Archive:** a Release build signed for distribution.",
                "**Upload:** App Store Connect processes it and checks things automatically.",
                "**TestFlight:** you and other people test it.",
                "**Submit for review:** a person at Apple examines it.",
                "**Release:** once approved, manually or in phases.",
              ],
            },
          ],
        },
        {
          title: "Version and build",
          blocks: [
            {
              terms: [
                ["1.4.0", "Version: what people see. It goes up with each release."],
                ["37", "Build: internal. Different for each upload of the same version."],
              ],
            },
          ],
        },
        {
          title: "TestFlight",
          blocks: [
            "Internal testers are members of your team and receive the build almost at once. External ones are invited by email or link, and the first build goes through a short review. Each build expires after 90 days.",
            "Use TestFlight even if you work alone: it is the only convenient way to test a Release build installed as people will receive it.",
          ],
        },
        {
          title: "Privacy: three pieces that must match",
          blocks: [
            {
              terms: [
                [
                  "Permission texts",
                  "In Info.plist. Say what for: “To attach the photo of the receipt”.",
                ],
                [
                  "Privacy labels",
                  "In App Store Connect. Which data you collect and whether it is linked to the person.",
                ],
                [
                  "Manifest",
                  "`PrivacyInfo.xcprivacy`: data and reasons for using certain APIs, in libraries too.",
                ],
              ],
            },
            "If an analytics library collects data, you collect it. Check what each dependency does before filling in the form.",
          ],
        },
        {
          title: "Common reasons for rejection",
          blocks: [
            {
              list: [
                "They can't get in: test credentials are missing or the server is off.",
                "It crashes or has half-finished screens.",
                "It asks for permissions without explaining, or that it doesn't need.",
                "It has accounts and doesn't let you delete them from the app.",
                "It sells digital content without following Apple's payment rules, which vary by country.",
                "It is little more than a website inside an app.",
              ],
            },
            "If you are rejected, read the rule cited and answer politely and with evidence in the resolution centre. Often an explanation solves it.",
          ],
        },
        {
          title: "A dated fact",
          blocks: [
            "From April 2027 Apple will require building with the iOS 27 SDK to upload apps. It doesn't force you to require iOS 27 of your users: the SDK you build with and the minimum version are different settings.",
          ],
        },
      ],
      solution: [
        "A starting point for the listing. Writing it early forces you to decide what your app is:",
        {
          terms: [
            ["Name", "Clear Expenses (30 characters at most)"],
            ["Subtitle", "Track and understand spending"],
            ["First sentence", "What the person achieves, not which technology you use."],
            ["Screenshots", "The first must explain the app without reading anything else."],
            [
              "Privacy",
              "Email and expenses, linked to the account, so the app can work. No tracking.",
            ],
            ["Note for review", "Test user and password, and how to reach each feature."],
          ],
        },
        "The privacy policy must say what you collect, what for, who you share it with, how long you keep it and how to request deletion. If you are going to publish for real users, ask someone with legal knowledge to review it.",
      ],
    },
    {
      id: "fallos",
      title: "Logs and crashes",
      summary: "A crash report shows where the app closed. To read it you need the symbols (`dSYM`) of that exact build.",
      origin: [
        "When the app crashes on your Mac, Xcode shows you the line. When it crashes on someone else's phone, you only have what was written down.",
        "There are two sources. A **log** is what your app notes while it runs. A **crash report** is what the system saves when it closes: what each thread was doing. It arrives with memory addresses instead of names. **Symbolicating** is translating them into your functions, and for that you need the **dSYM** file from that very build. It is the same as a source map.",
      ],
      goal: "Go from a crash report to the exact line and write the test that reproduces it.",
      bridge: "`dSYM`s are like source maps. `Logger` plays the part of SLF4J.",
      steps: [
        "Use `Logger` instead of `print`.",
        "Mark personal data as private.",
        "Keep each version's `dSYM`s.",
        "Look at crashes in Xcode Organizer.",
        "Reproduce, write a test and fix.",
      ],
      example: "A log with a category for networking. The first line marks the code as public because it identifies nobody. The second hides the email, but lets you recognise that it is repeated.",
      code: String.raw`import OSLog

extension Logger {
    static let network = Logger(subsystem: "com.example.expenses", category: "network")
}

Logger.network.info("GET /expenses finished with \(status, privacy: .public)")
Logger.network.error("Failure for \(email, privacy: .private(mask: .hash))")`,
      mistake: "Logging tokens or emails. Logs end up in reports and third-party tools.",
      exercise: "Cause a crash in TestFlight and find the exact line.",
      quiz: {
        question: "The report only shows memory addresses. What is missing?",
        options: ["More RAM", "Another iPhone", "The dSYM for that build"],
        answer: 2,
        why: "It translates the addresses into functions and lines.",
      },
      deep: [
        {
          title: "Log levels",
          blocks: [
            {
              terms: [
                ["debug", "Development detail. Not kept."],
                ["info", "Useful context. Kept only in some cases."],
                ["notice", "Important events. It is the default level."],
                ["error", "Something failed and was handled."],
                ["fault", "A programming error."],
              ],
            },
            "`Logger` is faster than `print`, can be filtered by category in Console and protects data: dynamic texts appear as `<private>` unless you mark them public. Make codes and timings public, never emails or tokens.",
          ],
        },
        {
          title: "Types of crash",
          blocks: [
            {
              terms: [
                [
                  "EXC_BREAKPOINT / SIGTRAP",
                  "Swift stopped the app: `!` on `nil`, index out of range, `fatalError`.",
                ],
                [
                  "EXC_BAD_ACCESS",
                  "Invalid memory: it usually comes from C, Objective-C or a race.",
                ],
                ["0x8badf00d", "The system closed it for blocking the main thread too long."],
                ["Jetsam", "Too much memory. It doesn't generate a normal crash report."],
              ],
            },
          ],
        },
        {
          title: "Reading a report",
          blocks: [
            {
              list: [
                "Look at the exception type.",
                "Find the thread that failed: “Crashed”.",
                "Go down to the first line with your module's name.",
                "Read the earlier frames: how it got there.",
                "Compare app version, iOS version and model: does it affect everyone?",
              ],
            },
            {
              code: String.raw`Thread 0 Crashed:
0  libswiftCore.dylib   _assertionFailure(...)
1  Expenses             ExpenseDetail.body.getter  (ExpenseDetail.swift:42)
2  SwiftUI              ...`,
            },
            "Here the useful line is 1. Line 0 only says that Swift detected the problem.",
          ],
        },
        {
          title: "Symbols",
          blocks: [
            "The published version doesn't include names or lines. The `dSYM` maps them and is unique to each build. If you use an external crash service, upload it from CI. If you lose it, that version's reports will be almost useless.",
          ],
        },
        {
          title: "Beyond crashes",
          blocks: [
            "A three-second hang is also a failure for whoever suffers it. Xcode Organizer shows hangs, energy use and launch time from people who share data with developers. The most widely used summary measure is the percentage of crash-free sessions or users.",
          ],
        },
        {
          title: "From the report to the fix",
          blocks: [
            "Reproduce, write the failing test, fix and release. And ask why it was possible: if a `!` brought down the app, the fix isn't just removing that `!`, but understanding why the data could be missing.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`#if DEBUG || BETA
Button("Cause a crash") {
    let empty: [Int] = []
    print(empty[0])
}
#endif`,
        },
        {
          list: [
            "Create a `BETA` configuration or leave the button only in a TestFlight build you won't release.",
            "Install from TestFlight, without the debugger attached, and press it.",
            "Reopen the app and send the report if it offers to.",
            "In Xcode: Window, Organizer, Crashes. It may take a while to appear.",
            "You should see the file and the line. If you only see addresses, the `dSYM` is missing.",
          ],
        },
        "With the debugger attached, Xcode catches the failure and the same report isn't generated. Remove the button before releasing.",
      ],
    },
    {
      id: "empleo",
      title: "Applications and interviews",
      summary: "Experience on other platforms counts. Introduce yourself with a published app that shows what you can do on iOS, and explain what you bring from before.",
      origin: [
        "Whoever is hiring can't see how much you know: they see a CV in seconds and then talk to you for a while. Many capable people are left out because they list tasks (“I made screens”) instead of decisions and results.",
        "Your case has an advantage worth saying out loud: you already know how to build software, and what is new is the platform. A **published app** proves it better than a course, because it forces you to solve the whole journey. Interviews usually have three parts: Swift questions, a coding exercise and a chat about something you have built.",
      ],
      goal: "Defend a technical decision with its context, its alternatives and its cost.",
      bridge: "If you come from React, also look for React Native positions with native iOS parts.",
      steps: [
        "Leave a well-kept repository: README, tests and decisions.",
        "Prepare a short video showing the main journey.",
        "Rehearse the interview questions out loud.",
        "Practise building a networked screen from scratch, without looking at your code.",
        "Write down each question you miss and study it.",
      ],
      example: "An outline for your repository's front page. It is ordered the way someone with little attention to spare would read it: first what it is and how to see it, then the decisions that show your judgement.",
      diagram: String.raw`Project README

1. What it is, in one sentence, with a screenshot or video
2. Link to the App Store
3. How to run it, step by step
4. Module diagram
5. Three decisions: alternatives, choice and cost
6. What is tested and what isn't
7. What I would improve now`,
      mistake: "Waiting until you feel ready. Apply as soon as you have a published app and can defend it: interviews will tell you what you are missing.",
      exercise: "Explain out loud the hardest technical decision in your app: context, options, choice and cost.",
      quiz: {
        question: "What adds most value to your repository?",
        options: [
          "A published, tested app with its decisions explained",
          "Ten tutorial projects",
          "Lots of libraries",
        ],
        answer: 0,
        why: "It shows judgement, which is what is being assessed.",
      },
      deep: [
        {
          title: "How to introduce yourself",
          blocks: [
            "Join three facts in a few sentences: what you knew before, what you can do on iOS and where it can be checked. If you come from the web or backend, you already know APIs, deployments and teamwork; say so without exaggerating or apologising.",
            {
              terms: [
                [
                  "From the web",
                  "“I have built applications in React. I have specialised in native iOS, and this published app proves it.”",
                ],
                [
                  "From the backend",
                  "“I design APIs and know how they fail. In my iOS app I solved offline sync.”",
                ],
                [
                  "First job",
                  "“I haven't worked in an iOS team yet. This app is published, has tests and I can explain every decision.”",
                ],
              ],
            },
          ],
        },
        {
          title: "Which positions to apply for",
          blocks: [
            {
              terms: [
                [
                  "Junior or mid-level iOS",
                  "The direct route. It can be a fit even if they ask for a little more than you have.",
                ],
                [
                  "React Native with native iOS",
                  "A good option if you come from React: few people master both sides.",
                ],
                ["Full stack with a mobile part", "A way in at small companies."],
                ["Internal move", "If your company has a mobile team, ask to help with a task."],
              ],
            },
            "If you meet roughly half the requirements and understand the rest, apply.",
          ],
        },
        {
          title: "What the process is usually like",
          blocks: [
            {
              list: [
                "**First conversation:** motivation, situation and salary.",
                "**Technical, spoken:** ARC, struct and class, concurrency, state in SwiftUI.",
                "**Practical:** a networked list, live or at home.",
                "**Conversation about design:** why you did it that way.",
                "**Team:** how you work, conflicts, mistakes.",
              ],
            },
          ],
        },
        {
          title: "The practical test",
          blocks: [
            "The most common one is requesting data from an API and showing it. This order makes sure you have something that works at every moment:",
            {
              terms: [
                [
                  "1. Scope",
                  "Read everything, ask about what is ambiguous and say what you will leave out.",
                ],
                [
                  "2. Main journey",
                  "Model, service and list with real data. It is the longest part.",
                ],
                ["3. States", "Loading, empty and error, with a retry button."],
                [
                  "4. Tests",
                  "One for the correct case, one for the error and one for the empty case.",
                ],
                ["5. Wrap-up", "Tidy up names and note what you would do next."],
              ],
            },
            "Something small, finished and tested beats something large and half done. Saying out loud what you leave out and why earns points.",
          ],
        },
        {
          title: "Answering when you don't know",
          blocks: [
            "“I haven't used it. From what I know of X, I would expect it to work like this, and I'd check it in the documentation.” It is much better than making it up: interviewers usually notice, and what they are assessing is whether they can trust you.",
          ],
        },
        {
          title: "Learning from each application",
          blocks: [
            "Applying is a skill too. A few applications adapted to each offer work better than many identical ones. Keep a record of company, date, stage and questions missed. A rejection without an explanation almost never says anything specific about your level.",
          ],
        },
      ],
      solution: [
        "A structure for telling any technical decision, one sentence per point:",
        {
          terms: [
            ["Context", "“In my app, expenses had to be visible offline.”"],
            ["Problem", "“The screen read from the network and showed an error when it was lost.”"],
            ["Options", "“Caching responses, or a local database as the source of truth.”"],
            ["Decision", "“I chose SwiftData: I also needed to create expenses offline.”"],
            ["Cost", "“In exchange, I took on migrations and conflicts.”"],
            ["Result", "“The list appears instantly, and I added tests for offline mode.”"],
          ],
        },
        "Use only real facts from your project. Record yourself, listen and remove what is surplus. The part about cost is what best separates those who understand the decision from those who just copied it.",
      ],
    },
  ],
  project: [
    "Rebuild the expenses list in UIKit",
    "Store expenses locally so they can be seen offline",
    "Split the app into at least three modules",
    "Pass the tests on every pull request",
    "Complete the main tasks using only VoiceOver",
    "Publish the app on the App Store",
    "Receive and fix a real or induced crash",
    "Send your first applications",
  ],
  interview: [
    {
      question: "What is the difference between viewDidLoad and viewWillAppear?",
      answer: "viewDidLoad runs once, when the view is loaded into memory. viewWillAppear, each time it is about to be shown. I set things up in the first and refresh what may have changed in the second.",
    },
    {
      question: "Why are cells reused and what problem does that bring?",
      answer: "So as not to create one view per element. A cell may keep content from the previous one, so I always configure every field and cancel pending loads, such as images.",
    },
    {
      question: "What is re-entry in an actor?",
      answer: "While one of the actor's methods waits at an await, another can run. It protects against simultaneous access, but doesn't guarantee that the state is still the same after the await.",
    },
    {
      question: "How would you choose between SwiftData and Core Data?",
      answer: "SwiftData in a new app with recent iOS versions and ordinary needs. Core Data if it is already there, if old versions must be supported or if I need fine control over migrations and contexts.",
    },
    {
      question: "Why do you split an app into modules?",
      answer: "To set boundaries, build and test in parts and let several people work without treading on each other's toes. It has a cost, so I do it when that benefit exists.",
    },
  ],
};
