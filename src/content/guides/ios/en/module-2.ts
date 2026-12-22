import type { GuideSection } from "@/types/guide";

export const module2: GuideSection = {
  id: "module-2",
  phase: 1,
  label: "Module 2",
  short: "SwiftUI",
  title: "The screen comes from the state",
  intro: "You put an interface on your core: list, form and deletion with data in memory. The essential part is knowing where each piece of data lives.",
  requires: "The `ExpensesCore` package from module 1, with its tests passing.",
  ready: "For any piece of data on a screen, you can say who owns it and which views only receive it.",
  lessons: [
    {
      id: "vistas",
      title: "Declarative views",
      summary: "A view is a lightweight struct that describes the interface for a given state. SwiftUI calls `body`, compares and updates what changes.",
      origin: [
        "Changing the screen used to mean giving orders: find that label, change its text, hide that button. With many possible changes it was easy to forget one and leave the screen lying. React made another idea popular on the web, and Apple brought it to its systems in 2019 with **SwiftUI**.",
        "The idea is called **declarative**: you describe how the screen should look for some data, and the system works out what has to change. A **View** is that description, a small and cheap struct, not the drawing itself. **`body`** is the property where you write it.",
      ],
      goal: "Split a screen into small views and know when `body` runs again.",
      bridge: "`body` is what a React component returns, and the struct's properties are its props.",
      steps: [
        "Create a struct that conforms to `View`.",
        "Declare what it receives with `let`.",
        "Describe the result in `body`.",
        "Extract a subview when it makes sense on its own.",
        "Add `#Preview` to see it without launching the app.",
      ],
      example: "A row with the title on the left and the amount on the right; `Spacer` fills the gap in the middle. `#Preview` shows it in Xcode without launching the app.",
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
    ExpenseRow(expense: .sample)   // create this sample data yourself
        .padding()
}`,
      mistake: "Doing heavy work or changing state inside `body`. It can run many times.",
      exercise: "Create `ExpenseRow` and try a very long title in the preview.",
      quiz: {
        question: "Is a View the real view on screen?",
        options: ["Yes, always", "No, it is a lightweight description", "Only if it is a class"],
        answer: 1,
        why: "SwiftUI keeps what is on screen, and creates and discards your structs.",
      },
      deep: [
        {
          title: "Describing instead of commanding",
          blocks: [
            "In UIKit you give orders: create a label, change its text, hide it. In SwiftUI you describe how the screen should look for a given state, and the system makes the changes. It is React's idea: the interface is a function of the state.",
            {
              code: String.raw`struct StatusView: View {
    let count: Int

    var body: some View {
        if count == 0 {
            Text("No expenses yet")
        } else {
            Text("\(count) expenses")
        }
    }
}`,
            },
            "There is no code to go from one text to the other. You only describe the two results.",
          ],
        },
        {
          title: "What happens when the state changes",
          blocks: [
            {
              list: [
                "SwiftUI knows which views read the data that has changed.",
                "It creates those structs again and calls their `body`.",
                "It compares the new description with the previous one.",
                "It updates on screen only what is different.",
              ],
            },
            "Your structs live for an instant. What persists is an internal tree that holds the state and what has been drawn. That is why creating a view must be cheap: its `init` can run many times.",
          ],
        },
        {
          title: "Reading a view piece by piece",
          blocks: [
            {
              terms: [
                ["struct ExpenseRow: View", "A value that conforms to the `View` protocol."],
                ["let expense: Expense", "What it receives from its parent, like a prop."],
                ["var body: some View", "A computed property: evaluated every time it is needed."],
                ["Text(...)", "Another view. Everything is views made of views."],
              ],
            },
            "Inside `body` you can list several views without commas or `return`. `@ViewBuilder` makes that possible by combining those lines into a single type. It also explains why `if` and `switch` are allowed, but not just any statement.",
          ],
        },
        {
          title: "When to extract a subview",
          blocks: [
            "Extract when the piece has a name of its own, repeats, or depends on less data than the rest. That last case improves performance: if `ExpenseRow` only receives an expense, it isn't recalculated because the filter changes.",
            "Prefer a new struct to a `var header: some View` property. The property tidies the code, but it is still part of the parent's `body`.",
          ],
        },
        {
          title: "The most confusing difference from React",
          blocks: [
            "In React, state depends on position and `key`. In SwiftUI too, but an `if/else` creates two different identities. When you go from one branch to the other, the inner `@State` is lost. If only the appearance changes, use a modifier with a conditional value:",
            {
              code: String.raw`// Keeps its identity and animates well
Text(title).opacity(isDone ? 0.5 : 1)

// Two different views: loses its state when it changes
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
                .layoutPriority(1)      // the amount isn't cut off
        }
    }
}

#Preview("Long title") {
    ExpenseRow(expense: Expense(
        id: UUID(), title: "New Year's Eve dinner with the whole product team",
        amount: 184, category: .food, date: .now))
    .padding()
}`,
        },
        "Without `layoutPriority`, the two texts compete for space and the amount, which is the important piece of data, may be cut off.",
      ],
    },
    {
      id: "layout",
      title: "Layout and modifiers",
      summary: "`HStack`, `VStack` and `ZStack` place views. Each modifier returns a new view that wraps the previous one, so order matters.",
      origin: [
        "A small iPhone, a large one, an iPad, enlarged text: the same screen has to fit them all. Placing everything at fixed coordinates doesn't work.",
        "SwiftUI solves it as a conversation: the container offers a space, the view answers how much it wants and the container places it. The basic containers are the **stacks**: `VStack` goes vertically, `HStack` horizontally and `ZStack` one on top of another. A **modifier**, such as `.padding()`, wraps the view in another one. That is why order matters: padding and then background is not the same as the reverse.",
      ],
      goal: "Predict the result of swapping two modifiers and stop a long text from breaking a row.",
      bridge: "Stacks resemble flexbox. But modifiers aren't a style object: they are applied as layers.",
      steps: [
        "Choose the axis: horizontal, vertical or depth.",
        "Adjust `spacing` and `alignment`.",
        "Use `Spacer` to distribute the space.",
        "Apply the modifiers from the inside out.",
        "Test with large text and dark mode.",
      ],
      example: "The same text with the same two modifiers in a different order. In the first, the background is painted after the padding and covers it. In the second it is painted before and stays tight around the text.",
      code: String.raw`VStack(alignment: .leading, spacing: 12) {
    Text("With a wide background")
        .padding()
        .background(.orange)    // the background includes the padding

    Text("With a tight background")
        .background(.orange)    // the background only covers the text
        .padding()
}`,
      mistake: "Fixing widths and heights in points. It breaks with large text, other languages and other screen sizes.",
      exercise: "Make a summary card that works at the accessibility text sizes.",
      quiz: {
        question: "What does .background().padding() do?",
        options: [
          "The padding stays outside the background",
          "The background also covers the padding",
          "It gives an error",
        ],
        answer: 0,
        why: "The background is applied first, so the padding surrounds it from the outside.",
      },
      deep: [
        {
          title: "The size negotiation",
          blocks: [
            "SwiftUI layout is a three-step conversation, and it explains almost every surprise:",
            {
              list: [
                "The parent **proposes** a size to the child.",
                "The child **chooses** its own. The parent can't force it.",
                "The parent **places** the child in its space.",
              ],
            },
            "`Text` chooses just enough for its content. `Color` and `Rectangle` accept everything they are offered. That is why a colour fills the screen and a text doesn't.",
          ],
        },
        {
          title: "frame doesn't change the child's size",
          blocks: [
            "`.frame(width: 200)` creates a 200-point box around the child and places it inside. You can see it by adding a background before and after:",
            {
              code: String.raw`Text("Hello")
    .background(.yellow)        // tight around the text
    .frame(width: 200)
    .background(.gray)          // takes up all 200 points

Text("Fills the width")
    .frame(maxWidth: .infinity, alignment: .leading)`,
            },
            "`maxWidth: .infinity` means “accept everything you are offered”. It is the usual way to align to the left or stretch a button.",
          ],
        },
        {
          title: "Order, read as layers",
          blocks: [
            {
              terms: [
                ["Text(\"A\")", "The original view."],
                [".padding()", "A new, larger view that contains it."],
                [".background(.blue)", "A background for everything before it, padding included."],
                [".clipShape(.rect(cornerRadius: 12))", "Clips the result."],
                [".padding()", "Outer margin, now without a background."],
              ],
            },
            "Read it from top to bottom like someone wrapping a present: each line adds a layer.",
          ],
        },
        {
          title: "Sharing out the space",
          blocks: [
            "In an `HStack`, the least flexible items are served first and the rest is shared among the flexible ones. `Spacer` is very flexible and takes whatever is left. With `layoutPriority` you change who is served first.",
            "If the content may not fit, `ViewThatFits` tries several versions and uses the first that fits:",
            {
              code: String.raw`ViewThatFits {
    HStack { titleView; amountView }      // if it fits
    VStack(alignment: .leading) { titleView; amountView }
}`,
            },
          ],
        },
        {
          title: "Safe areas and Dynamic Type",
          blocks: [
            "By default, SwiftUI avoids the camera, the home indicator and the keyboard. Let only backgrounds ignore that area, with `.ignoresSafeArea()`. And use styles such as `.title` or `.body`, which grow with each person's setting; `.system(size: 17)` doesn't.",
          ],
        },
        {
          title: "Debugging a layout",
          blocks: [
            "Add `.border(.red)` to the views in doubt. In seconds you will see what size each one chose and where the unexpected space is.",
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
            Text("\(count) expenses")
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
        "`AnyLayout` switches from horizontal to vertical while keeping the identity of the views, so the transition can be animated. There is no fixed height: the card grows with the text.",
      ],
    },
    {
      id: "state",
      title: "@State",
      summary: "Stores a piece of data that belongs to this view. When it changes, SwiftUI updates whatever depends on it.",
      origin: [
        "A view is a struct that SwiftUI creates and discards all the time. If you kept a counter in a normal property, it would be lost each time. Besides, SwiftUI wouldn't know it had changed and wouldn't draw again.",
        "**`@State`** solves both things. It asks SwiftUI to keep the value outside the view, somewhere that survives, and to run `body` again when it changes. **State** means exactly that: the data that can change and that the screen depends on. The at sign marks a **property wrapper**, a layer that adds behaviour to a property.",
      ],
      goal: "Store data that belongs to the view, and explain why it survives when the struct is created again.",
      bridge: "It is React's `useState`, but you change the variable directly and there is no setter function.",
      steps: [
        "Ask who owns the data.",
        "If it is only this view, use `@State private var`.",
        "Give it an initial value.",
        "Change it from an action.",
        "Don't copy into it a value that already comes from the parent.",
      ],
      example: "A button that counts coffees. Pressing it changes `count`, and SwiftUI asks for the `body` again to show the new number. Nowhere is the text updated by hand.",
      code: String.raw`struct CounterView: View {
    @State private var count = 0

    var body: some View {
        Button("Coffees: \(count)") {
            count += 1
        }
    }
}`,
      mistake: "Initialising `@State` with a property from the parent and expecting it to follow its changes. It only takes the initial value.",
      exercise: "Add a button that resets the counter and is disabled at zero.",
      quiz: {
        question: "Why is @State marked private?",
        options: [
          "Because the view owns it and nobody outside should set it",
          "It is compulsory",
          "For performance",
        ],
        answer: 0,
        why: "private expresses ownership and stops the parent from trying to initialise it.",
      },
      deep: [
        {
          title: "Where the value really lives",
          blocks: [
            "The view is a struct that is constantly destroyed and recreated. If `count` were a normal property, it would go back to zero every time. `@State` keeps the value outside the struct, in the storage SwiftUI associates with that view's identity.",
            {
              terms: [
                [
                  "@State private var count = 0",
                  "Asks for a slot. The 0 is only used the first time.",
                ],
                ["count", "Reads the value and records that this view depends on it."],
                ["count += 1", "Writes and marks the view for updating."],
                ["$count", "A `Binding`: permission for another view to read and write it."],
              ],
            },
          ],
        },
        {
          title: "It doesn't change what is already drawn instantly",
          blocks: [
            "Assigning the value doesn't redraw on that very line. SwiftUI groups the changes and updates later. Unlike `setState` in React, if you read `count` right after changing it, it already has the new value: there is no stale capture.",
          ],
        },
        {
          title: "The initial value only counts once",
          blocks: [
            {
              code: String.raw`struct EditView: View {
    @State private var title: String

    init(expense: Expense) {
        _title = State(initialValue: expense.title)
    }

    var body: some View {
        TextField("Title", text: $title)
    }
}`,
            },
            "It works as an editing copy. But if the parent passes another expense and the view keeps its identity, `title` still holds the old text. To start afresh, change the identity from the parent:",
            {
              code: String.raw`EditView(expense: selected)
    .id(selected.id)      // another expense, another view, another state`,
            },
            "It is the same trick as giving a different `key` in React.",
          ],
        },
        {
          title: "What to store and what not to",
          blocks: [
            {
              list: [
                "**Yes:** text being typed, an open sheet, the selected item, the `@Observable` model this view creates.",
                "**No:** something that comes from the parent, something that can be calculated, something several screens share.",
              ],
            },
            "A useful question: if this view disappears, is it all right to lose the data? If the answer is no, it isn't that view's `@State`.",
          ],
        },
        {
          title: "Animating a change",
          blocks: [
            "Since the interface depends on the state, animating means saying that a change of state should happen with an animation:",
            {
              code: String.raw`Button("Show detail") {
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
            Text("Coffees: \(count)")
                .font(.title)
            Button("Add") { count += 1 }
            Button("Reset", role: .destructive) { count = 0 }
                .disabled(count == 0)
        }
    }
}`,
        },
        "There is no `@State var isResetDisabled`. It is calculated with `count == 0`, so it can never contradict the counter.",
      ],
    },
    {
      id: "binding",
      title: "@Binding",
      summary: "Gives read and write access to data that belongs to another view. It doesn't create a copy.",
      origin: [
        "A screen has a switch inside a child component. Who stores whether it is on? If both do, sooner or later they will disagree. In React you solve it by passing the value and a function to change it.",
        "A **binding** joins those two things in one: permission to read and write data that lives somewhere else. The child doesn't have a copy, it has a remote control. You create it with the `$` sign: `isOn` is the value; `$isOn`, the remote.",
      ],
      goal: "Let a child view modify its parent's data without duplicating it.",
      bridge: "It is like passing `value` and `onChange` together. The `$` creates that link.",
      steps: [
        "Leave the `@State` in the parent.",
        "Declare `@Binding var` in the child.",
        "Pass the data with `$`.",
        "If the child only reads, use `let`.",
      ],
      example: "The parent stores the data with `@State` and lends it to the child with `$`. The child has no copy: flipping the switch writes directly to the parent's data.",
      code: String.raw`struct FilterToggle: View {
    @Binding var onlyFood: Bool

    var body: some View {
        Toggle("Food only", isOn: $onlyFood)
    }
}

struct ParentView: View {
    @State private var onlyFood = false

    var body: some View {
        FilterToggle(onlyFood: $onlyFood)
    }
}`,
      mistake: "Using `@Binding` just in case. If the child doesn't write, it only adds coupling.",
      exercise: "Extract the category picker into its own view with a binding.",
      quiz: {
        question: "A child that only shows a title needs:",
        options: ["@Binding", "@State", "let"],
        answer: 2,
        why: "A normal property is enough for reading.",
      },
      deep: [
        {
          title: "A binding is two functions",
          blocks: [
            "A `Binding` stores nothing. It is a pair: how to read the data and how to write it. You can create one by hand, which makes it clear:",
            {
              code: String.raw`let binding = Binding(
    get: { onlyFood },
    set: { onlyFood = $0 }
)
// This is, in essence, what you get with $onlyFood`,
            },
            "In React you would pass `value={x}` and `onChange={setX}`. Here they travel together in a single value.",
          ],
        },
        {
          title: "Following the data",
          blocks: [
            {
              terms: [
                ["@State private var onlyFood", "The parent is the owner. The value is here."],
                ["FilterToggle(onlyFood: $onlyFood)", "The parent hands over access, not a copy."],
                [
                  "@Binding var onlyFood: Bool",
                  "The child declares that it needs to read and write.",
                ],
                ["Toggle(isOn: $onlyFood)", "The child passes the same access to the control."],
              ],
            },
            "When the switch is tapped, the write reaches the parent. The parent changes and both views update. There is only one piece of data all along.",
          ],
        },
        {
          title: "Bindings to a part",
          blocks: [
            "The `$` also works with inner properties. If you have a draft in a struct, each field gets access only to its own part:",
            {
              code: String.raw`struct Draft { var title = ""; var amount: Decimal = 0 }

@State private var draft = Draft()

TextField("Title", text: $draft.title)
TextField("Amount", value: $draft.amount, format: .number)

// And in an editable list:
ForEach($items) { $item in
    TextField("Title", text: $item.title)
}`,
            },
          ],
        },
        {
          title: "Binding or closure",
          blocks: [
            "Use a binding when the child edits a value continuously, like a text field or a switch. Use a closure when the child reports an event, such as `onSave` or `onDelete`: the parent decides what to do.",
            "If a binding lets the child leave the data in an invalid state, you probably needed a closure.",
          ],
        },
        {
          title: "Previewing views with a binding",
          blocks: [
            "`.constant(true)` creates a fixed binding, useful for checking the appearance. If you want to interact in the preview, use `@Previewable`:",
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
        Picker("Category", selection: $selection) {
            Text("All").tag(nil as ExpenseCategory?)
            ForEach(ExpenseCategory.allCases, id: \.self) { category in
                Text(category.rawValue).tag(category as ExpenseCategory?)
            }
        }
    }
}`,
        },
        "The type of each `tag` must match that of `selection` exactly. If the selection is optional and the tags aren't, some options may not respond when chosen. In a real app, show a translated name instead of `rawValue`.",
      ],
    },
    {
      id: "observable",
      title: "@Observable",
      summary: "Turns a class into an observable model. SwiftUI records which properties each view reads and updates it when they change.",
      origin: [
        "`@State` works well for simple data in a single view. When there are rules (load, validate, save), it is better to move them to a separate object, the **model**. The problem is that SwiftUI has to hear about changes inside that object.",
        "Until iOS 17 this was done with `ObservableObject` and `@Published`, and you will see it in many projects: changing any property notified every view. **`@Observable`** notes which properties each view reads and only updates the affected ones. It is a **macro**: code the compiler writes for you from that word.",
      ],
      goal: "Move the logic out of the view into a model that only it can modify.",
      bridge: "It is like a Zustand or MobX store. You don't need selectors: tracking is per property read.",
      steps: [
        "Use a `final` class with `@Observable`.",
        "Store it with `@State` in the view that creates it.",
        "Pass it as a normal property.",
        "Use `@Bindable` if you need `$` links.",
        "Use `.environment` if many distant views need it.",
      ],
      example: "The model stores the list and is the only one that can change it, because of `private(set)`. The screen reads the number of expenses and updates itself when the model changes.",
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
        Text("\(model.items.count) expenses")
    }
}`,
      mistake: "Mixing the old system (`ObservableObject`, `@Published`, `@StateObject`) with the new one for no reason. You will see it in existing code, but use `@Observable` for anything new.",
      exercise: "Move the expenses from the view to the model and check that nobody else can write to `items`.",
      quiz: {
        question: "Who stores the model with @State?",
        options: ["The view that creates it and owns it", "Every view that reads it", "None"],
        answer: 0,
        why: "The others receive it: there is one owner and several readers.",
      },
      deep: [
        {
          title: "What it solves",
          blocks: [
            "`@State` is fine for a single value. When there are several related pieces of data and logic to change them, it is better to gather them in a model outside the view. That way you can test it without an interface.",
            "`@Observable` is a macro: at compile time it adds code that reports when each property is read or written. In Xcode you can right-click it and choose Expand Macro to see it.",
          ],
        },
        {
          title: "Tracking is per property read",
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
        Text("\(model.items.count)")   // only reads items
    }
}`,
            },
            "If `isSyncing` changes, `CountView` isn't updated because it never read it inside `body`. With the previous system, `ObservableObject`, any `@Published` updated everyone observing the object.",
          ],
        },
        {
          title: "Who uses what",
          blocks: [
            {
              terms: [
                [
                  "@State private var model = Model()",
                  "The view that creates it and keeps it alive.",
                ],
                ["let model: Model", "A view that reads it or calls its methods."],
                ["@Bindable var model: Model", "A view that needs `$model.title`."],
                [
                  "@Environment(Model.self) var model",
                  "A distant view, if an ancestor used `.environment(model)`.",
                ],
              ],
            },
            "If you ask the environment for a model nobody has provided, the app crashes at runtime. Use it for truly global things, such as the session, and pass the rest through the `init`.",
          ],
        },
        {
          title: "Why a class and not a struct",
          blocks: [
            "Several views must see the same object and its changes. That is shared identity, exactly the case for a class from module 1. The data it contains, such as `Expense`, is still structs.",
          ],
        },
        {
          title: "Protecting the state",
          blocks: [
            "`private(set)` lets everyone read, but only the model writes. Every change goes through a named method, where you can validate and test. It is the same reason a Spring service doesn't expose its internal list.",
          ],
        },
        {
          title: "What you will see in existing projects",
          blocks: [
            {
              terms: [
                ["ObservableObject + @Published", "Today, `@Observable`."],
                ["@StateObject", "Today, `@State`."],
                ["@ObservedObject", "Today, a normal property or `@Bindable`."],
                ["@EnvironmentObject", "Today, `@Environment(Type.self)`."],
              ],
            },
            "You must know how to read it: `@Observable` needs iOS 17, and many apps supported earlier versions for years.",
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

// From a view:
// model.items.append(...)   // doesn't compile: the setter isn't accessible`,
        },
        "The compile error is the check the exercise asked for. Also, it is now impossible to add an expense without validating it.",
      ],
    },
    {
      id: "identidad",
      title: "List and identity",
      summary: "SwiftUI needs to know which element is which between updates. `Identifiable` provides a stable `id`.",
      origin: [
        "If a list goes from three rows to two, which one was deleted? Looking only at the content you can't always tell, because there may be two coffees at €2. It is the same problem that `key` solves in React.",
        "**Identity** is the answer: an identifier that stays with each element all its life, even if its name or position changes. **`Identifiable`** is the protocol that requires it, with an `id` property. Thanks to it, SwiftUI animates the right row and doesn't mix what you typed in one with another.",
      ],
      goal: "Explain why a row loses its state or animates badly, and fix it with a stable `id`.",
      bridge: "It is React's `key`, with the same problem if you use the index.",
      steps: [
        "Make the model conform to `Identifiable`.",
        "Generate the `id` once, when the data is created.",
        "Pass the collection to `List` or `ForEach`.",
        "Add `onDelete` inside a `ForEach`.",
      ],
      example: "A list whose rows can be deleted by swiping. `onDelete` provides positions, not expenses, so they are first converted to identifiers and then deleted by `id`.",
      code: String.raw`List {
    ForEach(model.items) { expense in
        ExpenseRow(expense: expense)
    }
    .onDelete { offsets in
        let ids = offsets.map { model.items[$0].id }
        ids.forEach { model.delete(id: $0) }
    }
}`,
      mistake: "Declaring `var id: UUID { UUID() }`. It changes on every read, and state and animations are lost.",
      exercise: "Sort the list by amount and watch how the rows move.",
      quiz: {
        question: "What happens if a row's id changes?",
        options: ["Nothing", "SwiftUI treats it as a new view and it loses its state", "It sorts itself"],
        answer: 1,
        why: "A new identity means a new state.",
      },
      deep: [
        {
          title: "The two forms of identity",
          blocks: [
            {
              terms: [
                [
                  "Structural",
                  "The position in the code. The first `Text` in a `VStack` is always the first.",
                ],
                ["Explicit", "The one you give, with `id` in a list or with `.id(value)`."],
              ],
            },
            "SwiftUI uses it to answer one question: is this the same view as before with new data, or another one? If it is the same, it keeps the state and animates the change. If it is another, it removes one and creates the next.",
          ],
        },
        {
          title: "Why the index is a bad idea",
          blocks: [
            "You delete the first of three elements. With indices, SwiftUI sees that 0 and 1 remain, and concludes that the last one went away and the other two changed content. The wrong row animates, and the internal state ends up in the wrong place.",
            {
              code: String.raw`// Fragile if the list changes
ForEach(items.indices, id: \.self) { index in Row(item: items[index]) }

// Correct
ForEach(items) { item in Row(item: item) }`,
            },
            "Also, with indices you can read a position that no longer exists and crash the app.",
          ],
        },
        {
          title: "What makes a good identifier",
          blocks: [
            {
              list: [
                "**Unique** within the list.",
                "**Stable:** the same expense keeps its id even if the title changes.",
                "**Part of the data:** it comes from the server or is generated once, on creation.",
              ],
            },
            "`id: \\.self` works for values that are their own identity and don't repeat, such as the cases of an enum. With repeated texts, it will cause trouble.",
          ],
        },
        {
          title: "List, LazyVStack and VStack",
          blocks: [
            {
              terms: [
                [
                  "List",
                  "Native look, swipe to delete, separators and reuse. Your default option.",
                ],
                ["ScrollView + LazyVStack", "Free design; creates rows as they come near."],
                ["ScrollView + VStack", "Creates everything at once. Only for a few elements."],
              ],
            },
          ],
        },
        {
          title: "Deleting without mistakes",
          blocks: [
            "`onDelete` provides positions in the collection you display. If it is filtered or sorted, they don't match the model's. Always translate positions to identifiers using the **same** collection you passed to `ForEach`, and delete by id.",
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
            Button("Sort") {
                withAnimation { byAmount.toggle() }
            }
        }
    }
}`,
        },
        "The rows slide to their new position because SwiftUI recognises each expense. Change the `id` to a new one on each read and you will see rows disappear and appear instead of moving.",
      ],
    },
    {
      id: "formularios",
      title: "Forms and sheets",
      summary: "`Form` groups fields with a native look and `sheet` presents a screen on top. It is shown according to a piece of data, not by an order.",
      origin: [
        "Almost every app asks for data at some point, and people expect those screens to behave like the ones in Settings. Building them by hand, with their margins, keyboards and accessibility, is a lot of repeated work.",
        "**`Form`** gives you that look and behaviour. A **sheet** is the screen that slides up from the bottom for a short task and is dismissed by dragging. What people type is a **draft**: temporary data that only reaches the list if they tap Save.",
      ],
      goal: "Present a form, validate what was typed and return the result when it closes.",
      bridge: "They are controlled inputs: `$title` acts as `value` and `onChange`.",
      steps: [
        "Store the draft in `@State`.",
        "Link each field with `$`.",
        "Calculate `canSave` from the draft.",
        "On saving, hand over the expense with a closure.",
        "Close with `dismiss`.",
      ],
      example: "A form presented on top of the list. `canSave` decides whether the button is active. On saving, it notifies whoever opened it through `onSave` and closes with `dismiss()`.",
      code: String.raw`struct AddExpenseView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    @State private var amount: Decimal = 0
    let onSave: (String, Decimal) -> Void

    private var canSave: Bool { !title.isEmpty && amount > 0 }

    var body: some View {
        NavigationStack {
            Form {
                TextField("Title", text: $title)
                TextField("Amount", value: $amount, format: .number)
                    .keyboardType(.decimalPad)
            }
            .toolbar {
                Button("Save") {
                    onSave(title, amount)
                    dismiss()
                }
                .disabled(!canSave)
            }
        }
    }
}
// To present it: .sheet(isPresented: $showAdd) { AddExpenseView { ... } }`,
      mistake: "Modifying the list while someone types. Work with a draft so that cancelling leaves no trace.",
      exercise: "Add a cancel button and a picker with `ExpenseCategory.allCases`.",
      quiz: {
        question: "Where does half-typed text live?",
        options: ["In the form's @State", "In the global model", "In UserDefaults"],
        answer: 0,
        why: "It is a temporary draft that only matters to that screen.",
      },
      deep: [
        {
          title: "Presenting is changing a piece of data",
          blocks: [
            "There is no `openScreen()` call. The sheet exists for as long as a piece of data says so, and when it is swiped away, SwiftUI sets that data back to its initial value.",
            {
              code: String.raw`// With a boolean: create something new
.sheet(isPresented: $showAdd) { AddExpenseView(onSave: save) }

// With an optional: edit something specific
@State private var editing: Expense?
.sheet(item: $editing) { expense in
    EditExpenseView(expense: expense)
}`,
            },
            "For editing, use `item`. With a separate boolean and expense, you could open the sheet before the expense is ready.",
          ],
        },
        {
          title: "The draft, separate from the real data",
          blocks: [
            "The form works with its own copy. Saving hands it over; cancelling discards it. By grouping the fields in a struct, validation stays next to the data and you can test it without an interface:",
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
            "`amount` is optional so as to tell an empty field from a typed zero, and to avoid showing a 0 that has to be deleted.",
          ],
        },
        {
          title: "Keyboard and focus",
          blocks: [
            {
              terms: [
                ["@FocusState", "Knows which field is active and lets you move the focus."],
                [".submitLabel(.next)", "Changes the text of the return key."],
                [".onSubmit { }", "What to do when it is pressed."],
                [
                  ".keyboardType(.decimalPad)",
                  "Shows numbers, but doesn't stop letters being pasted: always validate.",
                ],
              ],
            },
            {
              code: String.raw`enum Field { case title, amount }
@FocusState private var focus: Field?

TextField("Title", text: $draft.title)
    .focused($focus, equals: .title)
    .submitLabel(.next)
    .onSubmit { focus = .amount }`,
            },
          ],
        },
        {
          title: "When to show errors",
          blocks: [
            "Disabling Save without explaining why is baffling. Add a text in the section footer once the person has touched the field. Showing everything in red when the screen opens is also a bad idea.",
          ],
        },
        {
          title: "Not losing what was typed",
          blocks: [
            "If there are changes, stop an accidental gesture from discarding them with `.interactiveDismissDisabled(draft != original)`, and offer a Cancel button that asks for confirmation.",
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
                TextField("Title", text: $draft.title)
                TextField("Amount", value: $draft.amount, format: .number)
                    .keyboardType(.decimalPad)
                Picker("Category", selection: $draft.category) {
                    ForEach(ExpenseCategory.allCases, id: \.self) {
                        Text($0.rawValue)
                    }
                }
            }
            .navigationTitle("New expense")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { onSave(draft); dismiss() }
                        .disabled(!draft.isValid)
                }
            }
            .interactiveDismissDisabled(draft != ExpenseDraft())
        }
    }
}`,
        },
        "`cancellationAction` and `confirmationAction` place each button where the system expects it, without you deciding the position.",
      ],
    },
    {
      id: "derivado",
      title: "Derived state",
      summary: "If one piece of data can be calculated from another, don't store it. A computed property never gets out of sync. Try it in the simulator in this lesson.",
      origin: [
        "An expenses screen shows the list and its total. If you store both, each time you add, delete or edit you will have to remember to update the total. The day you forget, the app will show a wrong sum.",
        "The way out is to store only what can't be worked out and calculate the rest on the spot. What you store is the **source of truth**; what you calculate is **derived state**. In Swift you write it with a **computed property**: it looks like a variable, but it is really a small function that runs each time you read it.",
      ],
      goal: "Reduce a screen's state to the minimum and calculate everything else.",
      bridge: "It is the same rule as avoiding `useEffect` to synchronise two `useState`s.",
      steps: [
        "List every `@State` on the screen.",
        "Cross out those that follow from others.",
        "Turn them into computed properties.",
        "Keep `onChange` for external effects, such as saving a preference.",
      ],
      example: "A screen that only stores the filter. `visible` and `total` are calculated each time from the expenses and that filter, so they always agree.",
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
      mistake: "Storing `items`, `filteredItems` and `total` separately. Sooner or later one is left behind.",
      exercise: "Explain in writing where each piece of data on your screen lives, and why.",
      quiz: {
        question: "Which one should be @State?",
        options: ["The total", "The chosen category", "The filtered list"],
        answer: 1,
        why: "The choice is a source of truth; the rest is calculated.",
      },
      deep: [
        {
          title: "The origin of most interface bugs",
          blocks: [
            "Data stored twice will end up different in each place. With separate `items`, `filtered` and `total`, every action must remember to update all three. If someone adds a new action and forgets one, the screen lies.",
            {
              code: String.raw`// Fragile: three pieces of data to keep in agreement
@State var items: [Expense]
@State var filtered: [Expense]
@State var total: Decimal

// Solid: one piece of data and two calculations
let items: [Expense]
@State private var filter: ExpenseCategory?
var filtered: [Expense] { /* items + filter */ }
var total: Decimal { /* filtered */ }`,
            },
          ],
        },
        {
          title: "The test for each property",
          blocks: [
            {
              list: [
                "Can I calculate it from what I already have? Don't store it.",
                "Does it come from the parent? Receive it with `let` or `@Binding`.",
                "Does it change over time and nobody else has it? Then it is state.",
              ],
            },
            "It is the same analysis React recommends in “Thinking in React”, a habit you may already have.",
          ],
        },
        {
          title: "What if the calculation is expensive?",
          blocks: [
            "With a few hundred elements, filtering on every update goes unnoticed. With tens of thousands, calculate in the model when the data changes and leave a single function in charge:",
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
            "That is a cache: you gain speed and accept the responsibility of maintaining it. Measure before you pay for it.",
          ],
        },
        {
          title: "The right place for onChange",
          blocks: [
            "`onChange` is for effects outside the interface: saving a preference, logging an event, moving the focus. If you assign another `@State` inside it, stop: it is almost always derived data in disguise.",
            {
              code: String.raw`.onChange(of: filter) { oldValue, newValue in
    preferences.saveFilter(newValue)     // external effect: correct
}`,
            },
          ],
        },
      ],
      solution: [
        "A possible answer for the expenses screen:",
        {
          terms: [
            ["items", "In `ExpensesModel`. Shared by the list, the summary and the detail."],
            ["filter", "The screen's `@State`. It is a choice made in this view."],
            ["showAdd", "The screen's `@State`. It only says whether the sheet is open."],
            ["draft", "The form's `@State`. It can be lost on cancelling."],
            ["visible, total", "Calculated. Not stored."],
          ],
        },
        "Check your version with this question: what happens to each piece of data if I leave the screen and come back? If the answer surprises you, it is in the wrong place.",
      ],
    },
  ],
  project: [
    "Add ExpensesCore to the app",
    "Show a list of sample expenses",
    "Create the form in a sheet",
    "Allow swipe to delete",
    "Add the filter and the calculated total",
    "Rebuild the form without looking at the code",
  ],
  interview: [],
};
