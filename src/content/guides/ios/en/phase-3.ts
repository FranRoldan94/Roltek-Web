import type { GuideSection } from "@/types/guide";

export const phase3: GuideSection = {
  id: "phase-3",
  phase: 3,
  label: "Phase 3",
  short: "Solid mid-level",
  title: "Solid mid-level",
  intro: "The problems of an app with real users: measuring performance, coping without a connection and improving code other people wrote.",
  requires: "A published app or daily work on an iOS project.",
  ready: "You improve a performance problem with before and after measurements, and synchronise changes without duplicating or losing data.",
  lessons: [
    {
      id: "instruments",
      title: "Measuring with Instruments",
      summary: "Instruments records what the app does: CPU, memory, hangs and launch. You optimise what you have measured, not what you suspect.",
      origin: [
        "When an app is slow, almost everyone optimises what looks suspicious to them, and they are almost always in the wrong place. The time goes where nobody was looking.",
        "**Instruments** is Apple's tool that watches the app while it runs and notes what it spends time, memory or battery on. It is similar to the browser's Performance tab. Each kind of measurement is a **template**; `Time Profiler`, the most used, asks many times per second which function is running. That is what **profiling** is: measuring before touching anything.",
      ],
      goal: "Choose the tool according to the symptom and prove an improvement with two comparable measurements.",
      bridge: "It is Chrome's Performance tab, or JFR and VisualVM in Java.",
      steps: [
        "Use a real iPhone and Product, Profile, which builds in Release.",
        "Write down what you want to measure.",
        "Record with Time Profiler.",
        "Look for your code on the main thread.",
        "Change one thing and repeat the measurement.",
      ],
      example: "Marks the start and end of an operation so you can see it by name on the Instruments timeline. `defer` makes sure the interval is closed even if decoding fails.",
      code: String.raw`import OSLog

let signposter = OSSignposter(subsystem: "com.example.expenses", category: "loading")

func parse(_ data: Data) throws -> [ExpenseDTO] {
    let state = signposter.beginInterval("Decode")
    defer { signposter.endInterval("Decode", state) }
    return try JSONDecoder().decode([ExpenseDTO].self, from: data)
}
// The interval appears by name in Instruments.`,
      mistake: "Measuring in the simulator. It uses your Mac's power and the results don't represent an iPhone.",
      exercise: "Load 5,000 expenses and find the function that takes the most time.",
      quiz: {
        question: "Where do you measure performance?",
        options: ["Simulator in Debug", "Real iPhone in Release", "Preview"],
        answer: 1,
        why: "Debug turns off optimisations and the simulator is a different machine.",
      },
      deep: [
        {
          title: "The method matters more than the tool",
          blocks: [
            {
              list: [
                "Describe the problem with numbers: “the list takes 2 s to appear with 5,000 expenses”.",
                "Measure three times and note the result.",
                "Form a hypothesis.",
                "Change **one** thing.",
                "Measure again, under the same conditions.",
              ],
            },
            "Without the initial measurement you can't prove you have improved anything. And if you change three things at once, you won't know which one worked.",
          ],
        },
        {
          title: "Which template to choose",
          blocks: [
            {
              terms: [
                ["Time Profiler", "What is the CPU spending time on? Your usual starting point."],
                ["Animation Hitches", "Why does scrolling stutter?"],
                ["SwiftUI", "Which views update and how long do they take?"],
                ["Allocations", "What takes up memory and grows?"],
                ["Leaks", "Are there unreachable cycles?"],
                ["App Launch", "What happens during launch?"],
                ["Network", "Which requests go out and how long do they take?"],
              ],
            },
          ],
        },
        {
          title: "Reading Time Profiler without getting lost",
          blocks: [
            {
              list: [
                "Select only the slow stretch of the timeline.",
                "Filter by the main thread.",
                "Turn on Hide System Libraries to see your code.",
                "Turn on Invert Call Tree to see what consumes the most first.",
                "Double-click a function to see its lines.",
              ],
            },
            "The tool takes a sample roughly every millisecond. “300 ms in `sort`” means it appeared in about 300 samples. A function with little time of its own can be to blame if it calls another expensive one many times: look at who is calling, too.",
          ],
        },
        {
          title: "When the CPU is quiet and it is still slow",
          blocks: [
            "The app may be **waiting**: network, disk or a lock. Time Profiler shows nothing because nobody is working. That is where `OSSignposter` intervals help: they name your operations and show how long they last from start to finish.",
          ],
        },
        {
          title: "Launch",
          blocks: [
            "It is measured from the tap on the icon until useful content appears. Work done at start-up makes it longer: opening databases, initialising libraries, reading files. Ask about each thing: does the first screen need it? If not, do it later.",
            {
              code: String.raw`// A performance test that watches over launch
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
        "Generate the data and cause a known problem, to learn to recognise it:",
        {
          code: String.raw`let items = (0..<5_000).map { index in
    Expense(id: UUID(), title: "Expense \(index)", amount: Decimal(index),
            category: .food, date: .now.addingTimeInterval(Double(-index) * 3600))
}

// Slow on purpose: creates one formatter per row
func slowText(_ expense: Expense) -> String {
    let formatter = DateFormatter()
    formatter.dateStyle = .medium
    return formatter.string(from: expense.date)
}`,
        },
        "If you call `slowText` for all 5,000 rows in the model, Time Profiler will point to the creation of `DateFormatter`. With `expense.date.formatted(date: .abbreviated, time: .omitted)`, which reuses the configuration, the time should go down. Note both results: your iPhone's numbers are the ones that count.",
      ],
    },
    {
      id: "rendimiento-ui",
      title: "Smoothness in SwiftUI",
      summary: "At 60 Hz there are about 16.7 ms per frame, and at 120 Hz about 8.3 ms. If the main thread takes longer, you notice a stutter.",
      origin: [
        "An animation is a series of still images. At 60 per second, each one has about 16 milliseconds to get ready; on 120 screens, about 8. If you take longer, the previous one is repeated and you notice a jerk.",
        "Each image is a **frame**, and that jerk is called a **hitch**. In SwiftUI it usually comes from two places: doing heavy work inside `body`, which runs many times, or causing it to run when nothing visible has changed. It is the same story as unnecessary renders in React.",
      ],
      goal: "Tell a slow `body` from one that repeats, and fix the one you have.",
      bridge: "It is like avoiding extra renders in React, but without `useMemo`: here it helps to split views and read only what is needed.",
      steps: [
        "Take heavy calculations out of `body`.",
        "Split large views to narrow down what depends on what.",
        "Use `List` or `LazyVStack` with many elements.",
        "Keep identifiers stable.",
        "Use `Self._printChanges()` to find out what caused the update.",
      ],
      example: "The list receives rows that are already sorted and with their text prepared, so that `body` is cheap. `_printChanges` writes to the console which data caused the update; it is only used when debugging.",
      code: String.raw`struct ExpensesList: View {
    let rows: [ExpenseRowData]   // already sorted and formatted

    var body: some View {
        #if DEBUG
        let _ = Self._printChanges()   // for debugging only
        #endif
        List(rows) { row in
            RowView(row: row)
        }
    }
}`,
      mistake: "Sorting or creating formatters inside `body`. With a thousand rows, that cost is repeated on every update.",
      exercise: "Cause a stutter by sorting 20,000 elements in `body` and fix it.",
      quiz: {
        question: "How much time do you have per frame at 120 Hz?",
        options: ["About 8.3 ms", "About 16.7 ms", "100 ms"],
        answer: 0,
        why: "1,000 ms divided by 120 is about 8.3 ms, and not all of it is for your code.",
      },
      deep: [
        {
          title: "A frame's budget",
          blocks: [
            "The screen refreshes 60 or 120 times per second. On each refresh the state and layout have to be calculated and drawn. If you don't make it in time, the previous frame is repeated and you notice a jump. The app doesn't have to be fast all the time: it is enough for the main thread never to fall far behind.",
          ],
        },
        {
          title: "Two causes, two solutions",
          blocks: [
            {
              terms: [
                ["A slow body", "It does too much work each time. Move the calculation out."],
                [
                  "A body that repeats",
                  "It is called more than necessary. Reduce what it depends on.",
                ],
              ],
            },
            "They are different problems, and fixing the wrong one changes nothing. The SwiftUI instrument tells you which one you have.",
          ],
        },
        {
          title: "Reducing dependencies",
          blocks: [
            "A view updates when something it has read, or a value it receives, changes. Passing a large model to every row makes them all depend on it. Pass only what is needed:",
            {
              code: String.raw`// Each row reads selectedID: when it changes, all are recalculated
ForEach(model.items) { item in
    BadRow(item: item, model: model)      // inside: model.selectedID == item.id
}

// Each row receives a Bool: only two change
ForEach(model.items) { item in
    GoodRow(item: item, isSelected: model.selectedID == item.id)
}`,
            },
            "The container is recalculated, but SwiftUI sees that the other rows receive the same values and doesn't run their `body`.",
          ],
        },
        {
          title: "Preparing the data beforehand",
          blocks: [
            "Turn the model into something ready to draw just once, when the data changes, and not on every update:",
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
            "Remember to create the texts again if the person changes language or region.",
          ],
        },
        {
          title: "Details that add up",
          blocks: [
            {
              list: [
                "`AnyView` hides the type and makes comparing harder. Use `@ViewBuilder` or `Group`.",
                "`.id(UUID())` recreates the view on every update.",
                "Large shadows and blurs on many rows are costly.",
                "`GeometryReader` in every row multiplies the layout work. Try `containerRelativeFrame` or `onGeometryChange`.",
              ],
            },
            "Don't apply this list as a precaution. Use it when the measurement points there.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// Before: sorts 20,000 elements on every update
struct SlowList: View {
    let items: [Expense]
    @State private var query = ""
    var body: some View {
        List(items.sorted { $0.amount > $1.amount }) { Text($0.title) }
            .searchable(text: $query)      // each letter sorts again
    }
}

// After: sorts once, off the main actor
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
        "Here a derived value is stored, and deliberately: it is a cache renewed when `items` changes. `@concurrent` requires Swift 6.2 or later. Comparing 20,000 elements in `.task(id:)` also has a cost; in a real app, use a version number or do it in the model.",
      ],
    },
    {
      id: "imagenes",
      title: "Memory and images",
      summary: "An image takes up memory according to its pixels, not the file size. A 4000 × 3000 one is around 48 MB once decompressed.",
      origin: [
        "A photo that weighs 3 MB on disk can take up 48 MB in memory. The file is compressed, but to draw it you have to store the colour of each pixel: width × height × 4 bytes. It makes no difference that it is shown at the size of a stamp.",
        "**Decoding** is that step from file to pixels. **Downsampling** is decoding straight to the size it will be shown at, without going through the large one. A **cache** keeps the ones already prepared so the work isn't repeated. If the app uses too much memory, iOS closes it without showing any error.",
      ],
      goal: "Calculate how much memory an image takes and reduce it to the size at which it is shown.",
      bridge: "On the web you solved it with `srcset`. Here you downsize it yourself before showing it.",
      steps: [
        "Ask the server for the right size.",
        "Downsize the image off the main thread.",
        "Cache the reduced version.",
        "Use `NSCache`, which can empty itself when memory is low.",
        "Check the peak with Allocations.",
      ],
      example: "Reduces an image to the size at which it will be shown. It calculates a scale that keeps the proportions and never enlarges, and requests the thumbnail off the main thread.",
      code: String.raw`func thumbnail(from data: Data, side: CGFloat) async -> UIImage? {
    guard let image = UIImage(data: data) else { return nil }
    let scale = min(side / image.size.width, side / image.size.height, 1)
    let size = CGSize(width: image.size.width * scale,
                      height: image.size.height * scale)
    return await image.byPreparingThumbnail(ofSize: size)
}`,
      mistake: "Looking only at the size of the JPEG. A 2 MB file may need 48 MB to be shown.",
      exercise: "Show 100 photos and cut the memory peak to less than half.",
      quiz: {
        question: "What determines the memory of an image on screen?",
        options: ["The file's MB", "Its pixels and bytes per pixel", "Its name"],
        answer: 1,
        why: "4000 × 3000 × 4 bytes is 48 million bytes.",
      },
      deep: [
        {
          title: "Why the file is misleading",
          blocks: [
            "A JPEG is compressed. To draw it, it has to be turned into pixels, and each one normally takes 4 bytes. The sum is simple: width × height × 4.",
            {
              terms: [
                ["4000 × 3000", "48 MB, even if the file is 2 MB."],
                ["400 × 300", "0.48 MB: a hundred times less."],
                [
                  "100 large photos",
                  "4.8 GB if they were all kept. The system would close the app.",
                ],
              ],
            },
            "Showing it in a small box with `.resizable()` saves no memory: it is decompressed whole first.",
          ],
        },
        {
          title: "Downsizing without decompressing everything",
          blocks: [
            "The function in the summary is convenient. `ImageIO` gives more control and can create the thumbnail straight from the file, without loading the full image as a `UIImage`:",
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
            "`WithTransform` respects the camera's orientation. Without it, some photos come out rotated.",
          ],
        },
        {
          title: "Points and pixels",
          blocks: [
            "A 100-point box on an @3x screen needs 300 pixels. Ask for fewer and it will look blurred; ask for more and you waste memory. Multiply by `displayScale`, available in the SwiftUI environment.",
          ],
        },
        {
          title: "Two different caches",
          blocks: [
            {
              terms: [
                [
                  "On disk",
                  "The downloaded file. It avoids repeating the download. `URLCache` does it if the server sends the right headers.",
                ],
                [
                  "In memory",
                  "The finished thumbnail. It avoids decompressing again. `NSCache` with a limit.",
                ],
              ],
            },
            {
              code: String.raw`let cache = NSCache<NSURL, UIImage>()
cache.totalCostLimit = 50 * 1024 * 1024      // about 50 MB

func store(_ image: UIImage, for url: URL) {
    let pixels = image.size.width * image.scale * image.size.height * image.scale
    cache.setObject(image, forKey: url as NSURL, cost: Int(pixels * 4))
}`,
            },
            "The limit is approximate, not exact. `NSCache` can empty itself if memory runs short, so always handle the case where it isn't there.",
          ],
        },
        {
          title: "Is AsyncImage enough?",
          blocks: [
            "`AsyncImage` is fine for a few images. It gives no control over the decompressed size or the cache. In long lists, many teams use Nuke or Kingfisher. It is a reasonable dependency, and now you know what it solves for you.",
          ],
        },
      ],
      solution: [
        "Measure with Allocations or with Xcode's memory panel, in this order:",
        {
          terms: [
            [
              "Starting point",
              "100 original photos in a `LazyVGrid`, scrolling to the end. Note the peak.",
            ],
            [
              "Step 1",
              "Thumbnails the size of the cell times `displayScale`. This is usually the big improvement.",
            ],
            [
              "Step 2",
              "`NSCache` with a limit. Smoother when scrolling back, without growing endlessly.",
            ],
            ["Step 3", "Cancel the loading of cells that leave the screen."],
          ],
        },
        "Calculate beforehand what you expect: 100 thumbnails of 300 × 300 pixels are 36 MB. If you measure much more, something is still holding the originals. Comparing calculation and measurement is exactly what a senior does.",
      ],
    },
    {
      id: "offline",
      title: "Working offline",
      summary: "The local database is the interface's source of truth. The network only synchronises it in the background.",
      origin: [
        "A phone loses its connection in the metro, in a lift or on a plane. If every action waits for the server, the app stops being useful right then.",
        "The alternative is to turn it around: the app always reads and writes to a database on the phone itself, and another piece talks to the server when it can. That is called **local-first**. Unsent changes are noted in a queue of **pending** items (the outbox), like the emails you write without coverage.",
      ],
      goal: "Create data offline and send it later, without duplicates even if the app is closed.",
      bridge: "It goes beyond React Query's cache: you also write locally first.",
      steps: [
        "Always read from the local database.",
        "When editing, save locally at once.",
        "Save a pending change in the same operation.",
        "Send the pending ones when there is a connection.",
        "Show whether something is pending or has failed.",
      ],
      example: "A pending change stores what was done and with which data. The important part is in `write`: the expense and its pending change are written together, so that one never exists without the other.",
      code: String.raw`struct PendingChange: Codable, Identifiable, Sendable {
    enum Kind: String, Codable { case create, update, delete }
    let id: UUID              // also the idempotency key
    let expenseID: UUID
    let kind: Kind
    let payload: Data
    var attempts = 0
}

func save(_ expense: Expense) async throws {
    let change = PendingChange(
        id: UUID(), expenseID: expense.id, kind: .update,
        payload: try JSONEncoder().encode(expense))
    try await database.write(expense, enqueue: change)  // one transaction
    await syncEngine.wake()
}`,
      mistake: "Checking for a connection before each request. It can drop a moment later: try, and handle the failure.",
      exercise: "Create three expenses in aeroplane mode, close the app, restore the connection and check that they arrive.",
      quiz: {
        question: "Why save the data and the pending change in one transaction?",
        options: [
          "It is shorter",
          "So one isn't left without the other if the app closes",
          "SwiftUI requires it",
        ],
        answer: 1,
        why: "It is the outbox pattern you may already know from the backend.",
      },
      deep: [
        {
          title: "Three levels, choose one",
          blocks: [
            {
              terms: [
                [
                  "Read cache",
                  "You see the last thing downloaded. Simple, and enough for many apps.",
                ],
                ["Queued writes", "You can also create offline. Pending changes appear."],
                [
                  "Offline first",
                  "Everything happens locally and is synchronised. Conflicts appear.",
                ],
              ],
            },
            "Each level costs considerably more than the previous one. Before programming, ask what people need to do offline.",
          ],
        },
        {
          title: "The journey of a change",
          blocks: [
            {
              list: [
                "The person saves an expense.",
                "The expense and a pending change are written in **one** transaction.",
                "The list, which reads from the local database, updates at once.",
                "The sync engine sends the pending changes in order.",
                "The server confirms: the pending change is deleted and the new version is saved.",
              ],
            },
            "The interface doesn't wait for the network at any step. It is the outbox pattern you would use with Kafka so as not to lose events.",
          ],
        },
        {
          title: "The sync engine",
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
                await queue.markFailed(change.id)    // don't block the rest
            } catch {
                return                                // offline: it will be retried
            }
        }
    }
}`,
            },
            "Distinguishing between permanent and temporary failures is essential. Without it, an invalid expense blocks the queue forever. Assume `next()` doesn't return those already marked as failed.",
          ],
        },
        {
          title: "When to synchronise",
          blocks: [
            {
              list: [
                "On opening the app or returning to it.",
                "After saving a change.",
                "On regaining the connection, with `NWPathMonitor`.",
                "In the background, if the system allows it.",
              ],
            },
            "`NWPathMonitor` is a hint to retry, not a guarantee: there may be Wi-Fi without internet.",
          ],
        },
        {
          title: "Identifiers created on the phone",
          blocks: [
            "If the server sets the id, an offline expense has none and you can't edit it or relate it to anything. Generate a `UUID` on the device and have the server accept it.",
          ],
        },
        {
          title: "Deleting is a change too",
          blocks: [
            "If you delete the row locally, the server never finds out and the expense reappears. Mark `deletedAt`, synchronise and remove it afterwards. The server needs the same thing to tell your other devices.",
          ],
        },
        {
          title: "What the person sees",
          blocks: [
            "A discreet icon on what is pending, and a clear message if something has failed and needs attention. Don't show “offline” as an error if everything still works.",
          ],
        },
      ],
      solution: [
        "The test script and what each step proves:",
        {
          terms: [
            ["Aeroplane mode and 3 expenses", "They appear at once, marked as pending."],
            ["Close the app completely", "Pending changes are on disk, not in memory."],
            ["Open it offline", "The 3 expenses are still there."],
            ["Restore the connection", "They are sent in order and the mark disappears."],
            ["Look at the server", "There are exactly 3, not 6."],
            ["Cut the connection halfway", "On retrying, none is duplicated."],
          ],
        },
        "The last case is the one that fails most often. Cause it by adding a pause on the server after saving and before responding, and cut the connection there: the expense exists, but the app doesn't know. Only the idempotency key prevents the duplicate.",
      ],
    },
    {
      id: "conflictos",
      title: "Synchronising and resolving conflicts",
      summary: "There is a conflict when the same data changes in two places since the last sync. The rule for resolving it is a product decision. Compare them in the simulator in this lesson.",
      origin: [
        "As soon as the app works offline, two people can change the same data without knowing. You edit an expense in the metro while your partner edits it at home. When the connection returns there are two versions, and both look right.",
        "That is a **conflict**. To detect it you have to remember the **base version**, the last one both sides had in common: comparing against it tells you who changed what. Then you need a **rule** to decide. None is perfect. “Last one wins” is easy, but it loses changes; “merge by field” keeps more, but it doesn't solve two changes to the same piece of data.",
      ],
      goal: "Merge two changes field by field from the common version and recognise when you have to ask.",
      bridge: "It is JPA's optimistic locking with `@Version`, but the person may have been offline for days.",
      steps: [
        "Store the version the edit was based on.",
        "Send it with the change.",
        "Have the server respond 409 if it no longer matches.",
        "Choose: last write, merging by field or asking.",
        "Keep the local change until it is resolved.",
      ],
      example: "Compares three versions of a field: the common one, yours and the remote one. If only one side changed, that change wins. There is only a conflict if both changed, and to different values.",
      code: String.raw`enum Merge<Value: Equatable> {
    case value(Value)
    case conflict(local: Value, remote: Value)
}

func merge<V: Equatable>(base: V, local: V, remote: V) -> Merge<V> {
    if local == remote { return .value(local) }
    if local == base   { return .value(remote) }   // only changed elsewhere
    if remote == base  { return .value(local) }    // only changed here
    return .conflict(local: local, remote: remote)
}`,
      mistake: "Deciding by the device's clock. Clocks can be wrong: use server versions.",
      exercise: "Write tests for the four paths of `merge`.",
      quiz: {
        question: "What do you need to merge by field?",
        options: ["Just the two values", "The common base version", "The iPhone's time"],
        answer: 1,
        why: "Without the base you don't know who changed what.",
      },
      deep: [
        {
          title: "How it is detected",
          blocks: [
            "Each record carries a version that the server increases on every change. The app sends the version it edited. If it doesn't match the current one, someone changed something in between.",
            {
              code: String.raw`PUT /expenses/7B0A...
If-Match: "4"

412 Precondition Failed      (the current version is 5)`,
            },
            "With `ETag` and `If-Match` headers, the standard code is 412. Many APIs send the version in the body and respond 409. Both are valid if they are consistent.",
          ],
        },
        {
          title: "The strategies compared",
          blocks: [
            {
              terms: [
                [
                  "Last write wins",
                  "Very simple. It loses changes silently. Acceptable for preferences.",
                ],
                [
                  "Merging by field",
                  "Keeps changes to different fields. It needs the base version.",
                ],
                ["Asking", "Loses nothing, but interrupts. Keep it for what matters."],
                ["Operations", "You send “add 5”, not “it is 25”. Ideal for counters."],
                ["CRDT", "Structures that always converge. For collaborative editing; complex."],
              ],
            },
          ],
        },
        {
          title: "Why the base is needed",
          blocks: [
            "The phone says 25 and the server says 20. Who changed it? Without knowing that both started from 20, you can't tell. It is the same three-way merge Git does: your version, the other one and the common ancestor.",
            "In practice, store alongside the edited expense a copy of how it was at the last sync.",
          ],
        },
        {
          title: "Merging a complete object",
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
          title: "When fields depend on each other",
          blocks: [
            "Merging by field can create combinations nobody chose: one person's amount with another's currency. Group what belongs together and treat it as a single value: `Money(amount, currency)`.",
            "And decide what happens if one edits and another deletes. The most prudent option is usually to keep the edit: recovering something deleted is harder than deleting it again.",
          ],
        },
        {
          title: "It is a product decision",
          blocks: [
            "Your part is to explain the options with examples: “if two people change the amount, would you rather the last one wins or that we ask?”. The code comes afterwards.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`@Test func mergesTheFourPaths() {
    #expect(isValue(merge(base: 20, local: 20, remote: 30), 30))   // changed elsewhere
    #expect(isValue(merge(base: 20, local: 25, remote: 20), 25))   // changed here
    #expect(isValue(merge(base: 20, local: 25, remote: 25), 25))   // same change

    guard case .conflict(let local, let remote) =
        merge(base: 20, local: 25, remote: 30) else {
        Issue.record("There should have been a conflict")
        return
    }
    #expect(local == 25 && remote == 30)
}

func isValue(_ result: Merge<Int>, _ expected: Int) -> Bool {
    if case .value(let value) = result { return value == expected }
    return false
}`,
        },
        "The third case is often forgotten: if both reached the same value, there is nothing to ask. You could make `Merge` `Equatable` and compare directly; it would be shorter.",
      ],
    },
    {
      id: "reintentos",
      title: "Retries and idempotency",
      summary: "On mobile, responses get lost. Retry only what makes sense, with growing waits and operations that can be repeated without duplicating.",
      origin: [
        "You send an expense and the connection drops before you get the answer. Did it arrive? You can't know. If you don't repeat it, it may be lost; if you do, it may be duplicated. With a payment, that is money.",
        "An operation is **idempotent** if doing it twice leaves the same result as doing it once, like pressing the button for a lift you have already called. You get there by sending a unique **key** with each operation: if the server has already seen it, it returns the same result without repeating it. Between retries you wait longer each time, the **backoff**, so as not to crush a server that is already in trouble.",
      ],
      goal: "Decide which requests can be repeated and protect the rest with an idempotency key.",
      bridge: "It is what you would do with Resilience4j, with a client that can also run out of battery.",
      steps: [
        "Retry network failures, 429 and 503.",
        "Don't retry a 400 or a 422.",
        "Double the wait and add randomness.",
        "Limit the number of attempts.",
        "Send an idempotency key.",
      ],
      example: "Repeats an operation that failed for a temporary reason. The wait doubles on each attempt and includes a random part so that thousands of phones don't call again at the same time.",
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
            try await Task.sleep(for: .seconds(wait))   // respects cancellation
        }
    }
    return try await operation()
}`,
      mistake: "Everyone retrying at once after an outage. Without randomness, your own users bring the server down again.",
      exercise: "Make `POST /expenses` accept `Idempotency-Key` in Spring and test a double submission.",
      quiz: {
        question: "What shouldn't you retry unchanged?",
        options: ["A timeout", "A 503", "A 422"],
        answer: 2,
        why: "The data is invalid and will stay invalid.",
      },
      deep: [
        {
          title: "The lost response problem",
          blocks: [
            "You send an expense, the server saves it and the connection drops before the response arrives. To the app it has failed. If you simply retry, there will be two expenses. If you don't retry and it hadn't arrived, there is none. The app **cannot know** which of the two cases it is.",
          ],
        },
        {
          title: "What is safe to repeat",
          blocks: [
            {
              terms: [
                ["GET", "Yes: it only reads."],
                ["PUT", "Yes: “it must end up like this”."],
                ["DELETE", "Yes: deleting twice leaves the same result."],
                ["POST", "No, unless it has an idempotency key."],
                ["PATCH", "It depends: “amount = 25” yes, “add 5” no."],
              ],
            },
          ],
        },
        {
          title: "The idempotency key",
          blocks: [
            "The client generates an identifier **per operation**, not per attempt, and repeats it on each retry. The server remembers the keys and, if it already knows one, returns the saved response without repeating the work.",
            "Generate it when Save is pressed and keep it with the pending change. If you create it inside the sending function, each retry carries a different one and it is useless: it is the most common mistake.",
          ],
        },
        {
          title: "Waiting longer and longer, with randomness",
          blocks: [
            {
              terms: [
                ["Attempt 1", "Fails. Waits between 0.5 and 1 s."],
                ["Attempt 2", "Fails. Waits between 1 and 2 s."],
                ["Attempt 3", "Fails. The person is told."],
              ],
            },
            "If a server goes down and ten thousand apps retry exactly one second later, it goes down again. Randomness spreads those requests out. If the response includes `Retry-After`, respect that time.",
          ],
        },
        {
          title: "Classifying errors",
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
    return false        // when in doubt, don't repeat
}`,
            },
            "A 500 is doubtful: part of the work may have been done. Repeat it only if the operation is idempotent.",
          ],
        },
        {
          title: "Don't stack retries",
          blocks: [
            "If the HTTP client, the repository and the button all retry, three times three times three is 27 requests. Decide which layer does it and have the others just pass the error on.",
          ],
        },
      ],
      solution: [
        "In Spring, with a unique constraint as the real guarantee:",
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
        // Another simultaneous request with the same key won the race
        return repository.findByUserIdAndIdempotencyKey(user, key)
            .map(found -> ResponseEntity.ok(ExpenseResponse.from(found)))
            .orElseThrow(() -> e);
    }
}`,
        },
        "Checking before inserting isn't enough: two simultaneous requests may both find nothing. The database constraint is what prevents it. Test it by launching two `curl`s at once with the same key.",
      ],
    },
    {
      id: "token",
      title: "Refreshing the token just once",
      summary: "If several requests receive a 401 at once, only one should refresh. An actor stores the task in progress and the others wait for its result.",
      origin: [
        "For security, the access token expires soon, often within minutes. To avoid asking for the password each time, the server gives you a second one, the **refresh token**, which is used to get another.",
        "The problem comes when the app makes five requests at once with an expired token. All five get a **401** (“I don't know who you are”) and all five try to refresh it. Many servers invalidate the refresh token after use, so the first succeeds, the others fail and the person ends up signed out. The solution is for the first one to refresh and the rest to wait for that same result.",
      ],
      goal: "Refresh the token just once even if several requests fail, without closing the session because of a network drop.",
      bridge: "It is the Axios interceptor with a shared promise.",
      steps: [
        "Detect the 401 in a single place.",
        "Ask the actor for the new token.",
        "If a refresh is already under way, wait for that one.",
        "Repeat the request once.",
        "If the refresh fails, close the session.",
      ],
      example: "If several requests discover at once that the token has expired, only the first refreshes it. The others find the task in `current` and wait for the same result.",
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
      mistake: "Retrying without a limit after a 401. If the new token is also rejected, you enter a loop.",
      exercise: "Start 20 refreshes at once and check in a test that there is only one request.",
      quiz: {
        question: "Why store the task and not a boolean?",
        options: [
          "It takes up less space",
          "Actors don't support booleans",
          "The others can wait for its result",
        ],
        answer: 2,
        why: "They all receive the same token or the same error.",
      },
      deep: [
        {
          title: "Two tokens, two roles",
          blocks: [
            {
              terms: [
                [
                  "Access token",
                  "Lives for minutes. Travels in every request. If it leaks, it doesn't last long.",
                ],
                [
                  "Refresh token",
                  "Lives for days or weeks. Only used to request another access token.",
                ],
              ],
            },
            "Many servers **rotate** the refresh token: each use returns a new one and cancels the previous one. If two requests refresh at once with the same one, the second looks like theft and the server may close the session. That is why there must be a single refresh.",
          ],
        },
        {
          title: "Reading the actor slowly",
          blocks: [
            {
              terms: [
                ["if let current", "Is a refresh under way? I wait for that one."],
                ["let task = Task { … }", "There isn't: I start it."],
                ["current = task", "I record it **before** any `await`."],
                ["defer { current = nil }", "When it ends, well or badly, I forget it."],
                ["try await task.value", "They all receive the same result."],
              ],
            },
            "Between checking `current` and assigning it there is no `await`, so no other call can slip in. That detail is what makes it correct.",
          ],
        },
        {
          title: "The client that uses it",
          blocks: [
            {
              code: String.raw`func authorizedData(for request: URLRequest) async throws -> Data {
    let token = tokens.current
    do {
        return try await send(request, token: token)
    } catch APIError.unauthorized {
        // Perhaps another request already refreshed it while we were waiting
        let fresh = if let latest = tokens.current, latest != token {
            latest
        } else {
            try await refresher.refresh()
        }
        return try await send(request, token: fresh)   // a single retry
    }
}`,
            },
            "The intermediate check covers a subtle case: a slow request that left with the old token and receives its 401 when the refresh has already finished. Without it, you would refresh again needlessly.",
          ],
        },
        {
          title: "When to close the session",
          blocks: [
            {
              terms: [
                ["The refresh responds 401 or 400", "The token is no longer valid: sign out."],
                [
                  "The refresh fails because of the network",
                  "**Don't** sign out: it is a temporary problem.",
                ],
                ["The retry gives a 401 again", "Stop. Something doesn't add up; don't repeat."],
              ],
            },
            "Throwing people out for stepping into a lift is a very common and very annoying bug.",
          ],
        },
        {
          title: "Refreshing before it expires",
          blocks: [
            "If the server says when it expires, you can refresh a minute earlier and save yourself the 401. It is an improvement, not a replacement: the phone's clock may be wrong and the server can revoke the token at any time.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`actor CallCounter {
    private(set) var count = 0
    func next() -> Int { count += 1; return count }
}

@Test func twentyCallsOneRefresh() async throws {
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
        "The 100 ms give the twenty calls time to coincide. Add another test: if the refresh fails, the next call must be able to try again. That is what the `defer` guarantees.",
      ],
    },
    {
      id: "segundo-plano",
      title: "Background work and notifications",
      summary: "iOS suspends your app shortly after you leave it. You can ask for time or scheduled tasks, but the system decides when they run.",
      origin: [
        "On a computer, a minimised program keeps working. On an iPhone it doesn't: a few seconds after you leave, iOS **suspends** the app to save battery. It is still in memory, but frozen, and it can be closed without warning.",
        "To work off screen you have to ask permission. A **background task** is a request: iOS decides when to grant it, and it may not. A **push notification** goes the other way: your server hands it to Apple, and Apple takes it to the phone. The **device token** is that phone's address.",
      ],
      goal: "Choose the right API for a job and trigger its execution from the debugger.",
      bridge: "It isn't a Spring `@Scheduled`: it is a request, not a timetable.",
      steps: [
        "Declare the task in Info.plist and in the capabilities.",
        "Schedule the next run.",
        "Do little work and save early.",
        "Use a background `URLSession` for large files.",
        "Ask for notification permission when it is clear what it is for.",
      ],
      example: "Asks the system for a future update. The date is a minimum, not an appointment: iOS decides when. The comments show the code that runs when it grants that time.",
      code: String.raw`import BackgroundTasks

func scheduleRefresh() throws {
    let request = BGAppRefreshTaskRequest(identifier: "com.example.expenses.refresh")
    request.earliestBeginDate = Date(timeIntervalSinceNow: 60 * 60)
    try BGTaskScheduler.shared.submit(request)   // not before 1 h, no exact time
}

// In the scene:
// .backgroundTask(.appRefresh("com.example.expenses.refresh")) {
//     try? scheduleRefresh()
//     await syncEngine.syncPending()
// }`,
      mistake: "Depending on a silent notification for the data to be right. It can be delayed or never arrive: synchronise on opening too.",
      exercise: "Schedule an update and simulate it from the debugger following Apple's documentation.",
      quiz: {
        question: "earliestBeginDate set to one hour means:",
        options: ["It runs in one hour", "It won't run before one hour", "It runs every hour"],
        answer: 1,
        why: "It depends on usage, battery and other conditions.",
      },
      deep: [
        {
          title: "What happens to your app when you leave it",
          blocks: [
            {
              terms: [
                ["Active", "On screen and receiving touches."],
                ["Background", "A few seconds to finish."],
                ["Suspended", "In memory, but running nothing."],
                ["Terminated", "The system closed it to free memory. It doesn't warn you."],
              ],
            },
            "Practical consequence: save what matters on going to the background, not on closing. There may be no other moment.",
          ],
        },
        {
          title: "Choosing the tool",
          blocks: [
            {
              terms: [
                ["beginBackgroundTask", "Finish something short already started, such as saving."],
                ["BGAppRefreshTask", "A brief update, whenever the system wants."],
                ["BGProcessingTask", "Long work, usually at night and while charging."],
                [
                  "URLSession background",
                  "Uploads and downloads that continue even if the app closes.",
                ],
                ["Silent notification", "The server suggests there is something new."],
                ["Special modes", "Audio, location, calls. Only if that is what the app is about."],
              ],
            },
          ],
        },
        {
          title: "Why it doesn't run",
          blocks: [
            "The system learns when each app is used and shares out time according to battery, network and habit. An app opened daily gets more chances than a forgotten one. If someone closes it by swiping up, or turns off background refresh, it may never run.",
            "So the rule is: the background gets work done **ahead of time**, but the app must work just as well without it.",
          ],
        },
        {
          title: "Working against the clock",
          blocks: [
            "You have a few seconds. Work in small steps that are saved as you go, and respond to cancellation. With SwiftUI's `.backgroundTask`, if time runs out the task is cancelled, so `Task.checkCancellation()` lets you stop in time.",
          ],
        },
        {
          title: "Notifications",
          blocks: [
            {
              list: [
                "**Permission:** it can only be requested once with the system prompt. Explain the benefit first and ask after a related action.",
                "**Token:** it can change. Send it to the server on every launch.",
                "**Content:** it goes through Apple's servers and appears on the lock screen. Don't include sensitive data.",
                "**On tapping it:** open the right screen, using the same route as your deep links.",
              ],
            },
            "Local ones, such as a daily reminder, don't need a server: you schedule them with `UNUserNotificationCenter`.",
          ],
        },
      ],
      solution: [
        "With the app on a real iPhone, schedule the task and go to the background. Pause execution in Xcode and type in the console:",
        {
          code: "e -l objc -- (void)[[BGTaskScheduler sharedScheduler] _simulateLaunchForTaskWithIdentifier:@\"com.example.expenses.refresh\"]",
        },
        "Resume and it should run. To test that it ends properly when time runs out there is the `_simulateExpirationForTaskWithIdentifier` variant. They are private functions: use them only in the console, never in your code, because Apple would reject the app.",
        {
          list: [
            "Isn't the task submitted? Check that the identifier is in `BGTaskSchedulerPermittedIdentifiers`.",
            "Is it submitted but never arrives? That is normal without simulating it: it can take hours.",
          ],
        },
      ],
    },
    {
      id: "ui-tests",
      title: "Interface tests",
      summary: "`XCUITest` drives the app from outside, like a person. They are slow, so keep them for the journeys that can't fail.",
      origin: [
        "Normal tests check separate pieces. They can all pass and the save button may still do nothing, because nobody connected it.",
        "An **interface test** opens the real app and uses it like a person: it taps, types and looks at what appears. It is like Playwright or Cypress. It runs in another process, so it can't see your variables: it finds elements through their accessibility information. It is slow and more fragile, which is why it is kept for a few important journeys.",
      ],
      goal: "Automate a journey with fake data and without fixed waits.",
      bridge: "It is Playwright or Cypress for iOS.",
      steps: [
        "Choose 3-5 critical journeys.",
        "Launch with fake data through arguments.",
        "Locate by accessibility identifier.",
        "Wait for conditions, not seconds.",
        "Treat an unstable test as a bug to fix.",
      ],
      example: "A real journey: open the form, type a title, save and see the expense. Elements are found by a fixed identifier and each wait ends as soon as they appear.",
      code: String.raw`import XCTest

final class AddExpenseUITests: XCTestCase {
    @MainActor
    func testAddExpense() {
        let app = XCUIApplication()
        app.launchArguments = ["-useStubs"]   // your app must read it
        app.launch()

        app.buttons["add-expense"].tap()
        let title = app.textFields["expense-title"]
        XCTAssertTrue(title.waitForExistence(timeout: 3))
        title.tap()
        title.typeText("Coffee")
        app.buttons["save-expense"].tap()

        XCTAssertTrue(app.staticTexts["Coffee"].waitForExistence(timeout: 3))
    }
}`,
      mistake: "Adding `sleep(5)`. It makes the test suite longer and still fails when the machine is slow.",
      exercise: "Automate login, creation and deletion without a real server.",
      quiz: {
        question: "How many interface tests should you have?",
        options: ["A few, for critical journeys", "One per function", "None"],
        answer: 0,
        why: "Logic is better tested with unit tests, which are fast.",
      },
      deep: [
        {
          title: "Another process, another mindset",
          blocks: [
            "The test and the app run separately. The test can't read your model or call your functions: it only sees what a person using VoiceOver sees. Anything you want to change in the app must come in through the launch arguments.",
          ],
        },
        {
          title: "Preparing the app to be tested",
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
            "The `#if DEBUG` stops the test mode from reaching the App Store. Here you notice the value of having gathered the dependencies in one place.",
          ],
        },
        {
          title: "Finding elements",
          blocks: [
            {
              terms: [
                ["accessibilityIdentifier", "Stable and not read aloud. The best option."],
                ["Visible text", "Breaks when you translate or change a sentence."],
                ["Position", "`buttons.element(boundBy: 2)`: very fragile."],
              ],
            },
            "If you can't find an element, print `app.debugDescription`. You will see the complete tree just as the test sees it.",
          ],
        },
        {
          title: "Page objects",
          blocks: [
            "Group each screen's steps. If the form changes, you fix one place and not twenty tests:",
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
          title: "The unstable ones",
          blocks: [
            "A test that fails one time in twenty is worse than not having it: it teaches the team to ignore red. Usual causes: fixed waits, animations, data left behind by another test, a real network and system alerts.",
            "Take it off the main branch, open a task with an owner and fix it or delete it. Retrying until it passes only hides the problem, which is sometimes a real bug in the app.",
          ],
        },
        {
          title: "Which journeys to choose",
          blocks: [
            "Those that would lose money or trust if they broke: signing in, creating, paying, signing out. Validations and messages are better tested in the model, a hundred times faster.",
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
        app.launchArguments = ["-useStubs", "-signedOut"]   // your app must read them
        app.launch()

        let email = app.textFields["login-email"]
        XCTAssertTrue(email.waitForExistence(timeout: 3))
        email.tap(); email.typeText("test@example.com")
        app.secureTextFields["login-password"].tap()
        app.secureTextFields["login-password"].typeText("test-password")
        app.buttons["login-submit"].tap()

        let add = app.buttons["add-expense"]
        XCTAssertTrue(add.waitForExistence(timeout: 3))
        add.tap()
        let screen = AddExpenseScreen(app: app)
        screen.fill(title: "Coffee", amount: "2")
        screen.save()

        let row = app.staticTexts["Coffee"]
        XCTAssertTrue(row.waitForExistence(timeout: 3))
        row.swipeLeft()
        app.buttons["Delete"].tap()
        XCTAssertTrue(row.waitForNonExistence(timeout: 3))
    }
}`,
        },
        "The delete button's text depends on the language and on how you defined it: with `onDelete`, the system sets it. Fix the test's language in the scheme. If the keyboard doesn't appear in the simulator, turn off Connect Hardware Keyboard.",
      ],
    },
    {
      id: "snapshots",
      title: "Snapshot tests",
      summary: "They compare a view with a reference image and warn if it changes. They are usually done with the `swift-snapshot-testing` library.",
      origin: [
        "You change a margin in a shared component and another screen you haven't opened gets out of place. No logic test notices, because the logic is fine.",
        "A **snapshot test** saves an image of the view when it is right, the **reference**, and on every run compares it with a new one. If they differ, it fails and shows you where. It doesn't say whether the design is good, only whether it has changed. When the change is on purpose, you record a new reference.",
      ],
      goal: "Detect an unintended visual change with a few well-chosen, repeatable images.",
      bridge: "They are like Chromatic's or Percy's, not like Jest's text snapshots.",
      steps: [
        "Add the library only to the test target.",
        "Record the reference and check it by eye.",
        "Cover dark mode and large text.",
        "Fix the simulator and iOS version.",
        "Review each new image in the pull request.",
      ],
      example: "Draws the row with very large text and compares it with a previously approved image. It fixes the width and font size so that the result is always the same.",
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
      mistake: "Regenerating all the images when they fail without looking at them. The test stops protecting anything.",
      exercise: "Break a row's margin and check that the test detects it.",
      quiz: {
        question: "The test passes on your Mac and fails in CI. Likely cause?",
        options: ["A different simulator or iOS version", "The Swift language", "Memory is running low"],
        answer: 0,
        why: "Rendering changes slightly between versions.",
      },
      deep: [
        {
          title: "What they detect and what they don't",
          blocks: [
            {
              terms: [
                ["Yes", "Margins, cut-off text, colours, dark mode, text sizes."],
                [
                  "No",
                  "That the button does something, that the data is correct, that it is accessible.",
                ],
              ],
            },
            "They are a net against **unintended** visual changes. They don't say whether the design is good, only whether it is different.",
          ],
        },
        {
          title: "The working cycle",
          blocks: [
            {
              list: [
                "The first time, the test records the image and fails on purpose.",
                "You review the image and commit it to Git.",
                "From then on, it compares and fails if there are differences.",
                "If the change was intentional, you record again and it is reviewed in the pull request.",
              ],
            },
            "The last step is where they contribute most: the reviewer sees the before and after without running the app.",
          ],
        },
        {
          title: "Choosing the cases well",
          blocks: [
            "Combining 5 states, 2 themes, 3 text sizes and 4 devices gives 120 images per screen. Nobody will review them. Choose the ones that uncover problems:",
            {
              code: String.raw`final class ExpenseRowSnapshots: XCTestCase {
    @MainActor
    func testVariants() {
        check(name: "normal") { $0 }
        check(name: "dark") { $0.environment(\.colorScheme, .dark) }
        check(name: "large-text") {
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
          title: "Making them repeatable",
          blocks: [
            {
              list: [
                "Fixed data: `.fixture` with a constant date, id and amount. Never `.now`.",
                "The same simulator, iOS version and language locally and in CI.",
                "No animations or network images.",
                "A small tolerance (`precision`) for invisible differences.",
              ],
            },
            "A large tolerance makes everything pass, including a button that has disappeared.",
          ],
        },
        {
          title: "Are they worth it?",
          blocks: [
            "Above all in a design system: few components, used everywhere. On screens that change every week, maintenance can outweigh the benefit. The images also bloat the repository; some teams use Git LFS.",
          ],
        },
      ],
      solution: [
        "Fix the sample data and follow the steps:",
        {
          code: String.raw`extension Expense {
    static let fixture = Expense(
        id: UUID(uuidString: "00000000-0000-0000-0000-000000000001")!,  // tests only
        title: "Team dinner with a long title",
        amount: 184,
        category: .food,
        date: Date(timeIntervalSince1970: 1_767_225_600)
    )
}`,
        },
        {
          list: [
            "Run once to record and again to see green.",
            "Change `Spacer(minLength: 12)` to `Spacer(minLength: 40)`.",
            "Run it: it should fail and leave an image with the difference.",
            "Undo the change and check that it goes back to green.",
          ],
        },
        "If it doesn't fail when you change the margin, the text is probably too short to reach it: that is why the example uses a long title.",
      ],
    },
    {
      id: "legado",
      title: "Migrating old code",
      summary: "Improving a running app without stopping deliveries. You move forward in small, reversible steps, with the behaviour protected by tests.",
      origin: [
        "**Legacy** code is code that is still doing its job but that nobody dares touch, often because it has no tests. The temptation is to rewrite it all. It usually goes badly: it takes longer than planned and details nobody had written down are lost.",
        "The alternative is to replace it in parts, with the app working all along. First you write tests that describe what it does today, even if it is odd: **characterisation tests**. Then you look for a **seam**, a point where the old can be separated from the new, usually with a protocol. And you change one side at a time.",
      ],
      goal: "Change untested code in steps that can be released and reverted separately.",
      bridge: "It is the strangler pattern used to split a Spring monolith.",
      steps: [
        "Write tests for what it does today, even if it is odd.",
        "Open a seam: a protocol or a facade.",
        "Migrate one screen or module.",
        "Turn it on gradually.",
        "Delete the old part: without that you haven't finished.",
      ],
      example: "Three steps for replacing an old class without stopping the app. The protocol marks the boundary, the adapter keeps what already works and the new version comes in later through the same gap.",
      code: String.raw`// Step 1: a seam in front of the old code
protocol ExpenseLoading {
    func load() async throws -> [Expense]
}

// Step 2: an adapter that keeps the behaviour
struct LegacyExpenseLoader: ExpenseLoading {
    let manager: ExpenseManager     // old class with closures
    func load() async throws -> [Expense] {
        try await withCheckedThrowingContinuation { continuation in
            manager.fetch { continuation.resume(with: $0) }
        }
    }
}
// Step 3: new implementation, gradual activation and deletion`,
      mistake: "Proposing to rewrite everything. For months you deliver no value and lose rules nobody had documented.",
      exercise: "Turn on strict concurrency checking in a single module and fix its warnings.",
      quiz: {
        question: "What comes before refactoring?",
        options: ["Changing names", "Updating iOS", "Tests that pin down the current behaviour"],
        answer: 2,
        why: "Without them you don't know whether you have broken something.",
      },
      deep: [
        {
          title: "Old code is code that works",
          blocks: [
            "It is in production and pays salaries. The oddities you see may be oversights or answers to real problems nobody wrote down. Before criticising it, look at the Git history and ask. It is also the best way to win over the team.",
          ],
        },
        {
          title: "Characterisation tests",
          blocks: [
            "They don't check what the code should do, but what it does today. If you discover that it rounds wrongly, the test records it just like that. Fixing it is another decision, in another change.",
            {
              code: String.raw`@Test func currentDiscountBehaviour() {
    // Today a discount larger than the price gives a negative.
    // It looks like a mistake: to be confirmed with product.
    #expect(LegacyPricing.total(price: 10, discount: 15) == -5)
}`,
            },
          ],
        },
        {
          title: "Finding a seam",
          blocks: [
            "A seam is a point where you can change the behaviour without touching what surrounds it. If there isn't one, you create it with the smallest possible change:",
            {
              code: String.raw`// Before: impossible to test
final class ReportController {
    func load() { ExpenseManager.shared.fetch { /* ... */ } }
}

// After: same behaviour, now replaceable
final class ReportController {
    private let loader: any ExpenseLoading
    init(loader: any ExpenseLoading = LegacyExpenseLoader(manager: .shared)) {
        self.loader = loader
    }
}`,
            },
            "The default value means you don't have to touch the fifty places that already create the controller.",
          ],
        },
        {
          title: "A migration in five deliveries",
          blocks: [
            {
              list: [
                "Tests for what exists, and a seam.",
                "New implementation, unused.",
                "Activation with a flag for the team.",
                "Gradual rollout, comparing metrics.",
                "Deletion of the old part and the flag.",
              ],
            },
            "Each delivery can be released and reverted. If the project stops at the third, the app is still healthy.",
          ],
        },
        {
          title: "Separating refactoring from change",
          blocks: [
            "Don't mix moving code and changing what it does in one pull request. The reviewer won't be able to tell them apart. First, “nothing changes”. Then, the change, small and visible.",
          ],
        },
        {
          title: "How to ask for time for this",
          blocks: [
            "“The code is ugly” doesn't convince. “Every change to this screen takes four days, and two of the last three bugs came from here” does. Tie the improvement to work that is already planned and leave each area a little better than before.",
          ],
        },
      ],
      solution: [
        "In a package, each module can go at its own pace:",
        {
          code: String.raw`// Package.swift
.target(
    name: "ExpensesCore",
    swiftSettings: [.swiftLanguageMode(.v6)]     // errors: already migrated
),
.target(
    name: "Networking",
    swiftSettings: [
        .swiftLanguageMode(.v5),
        .enableExperimentalFeature("StrictConcurrency")   // warnings only
    ]
)`,
        },
        {
          list: [
            "Start with the module that has no dependencies, which is usually the domain.",
            "Turn on the warnings and group them by cause: they tend to repeat.",
            "Global variables with `var`: make them `let`, isolate them or remove them.",
            "Shared classes: turn them into a struct, into an actor, or isolate them.",
            "When no warnings are left, move up to mode 6.",
          ],
        },
        "In the app target, the equivalent setting is Strict Concurrency Checking. Avoid covering up warnings with `@unchecked Sendable`: if it is really necessary, explain in a comment what guarantees the safety.",
      ],
    },
    {
      id: "objc",
      title: "Reading Objective-C",
      summary: "You don't need to write it fluently, but you do need to follow a class, find a bug and call it from Swift.",
      origin: [
        "**Objective-C** dates from the 1980s. It was used by NeXT, the Steve Jobs company that Apple bought, and iPhone apps were made with it until Swift arrived in 2014. The `NS` prefix on so many types comes from there: NeXTSTEP.",
        "It is C with objects added, and its strange syntax has a reason: the square brackets send a **message** to an object. `[list addItem:x]` is the same as `list.addItem(x)`. Each class is split into two files, the `.h` (what it shows) and the `.m` (how it does it). You don't need to write it fluently, only read it and know how it talks to Swift.",
      ],
      goal: "Read an Objective-C class, point out its risks and propose its Swift equivalent.",
      bridge: "Square brackets are method calls: `[obj method:value]` is `obj.method(value)`.",
      steps: [
        "Tell the `.h` (what is public) from the `.m` (the implementation).",
        "Read messages from the inside out.",
        "Recognise `strong`, `weak` and `copy`.",
        "Look for `nullable` and `nonnull`.",
        "Use the bridging header to see it from Swift.",
      ],
      example: "A class's header and how it is used. Read each property's attributes: `weak` doesn't hold, `copy` stores its own copy and `nullable` becomes an optional when it reaches Swift.",
      code: String.raw`// ExpenseManager.h
NS_ASSUME_NONNULL_BEGIN
@interface ExpenseManager : NSObject
@property (nonatomic, weak, nullable) id<ExpenseManagerDelegate> delegate;
@property (nonatomic, copy) NSString *currency;
- (nullable Expense *)expenseWithIdentifier:(NSString *)identifier;
@end
NS_ASSUME_NONNULL_END

// Use in Objective-C:
//   Expense *item = [manager expenseWithIdentifier:@"42"];
// The same method from Swift:
//   let item = manager.expense(withIdentifier: "42")`,
      mistake: "Trusting an API without null annotations. Swift imports it as `!` and the app can crash.",
      exercise: "Read a small class from an open source library and explain what it does.",
      quiz: {
        question: "Sending a message to nil in Objective-C:",
        options: ["Does nothing and returns zero or nil", "Crashes the app", "Doesn't compile"],
        answer: 0,
        why: "That is why some bugs go by silently.",
      },
      deep: [
        {
          title: "Deciphering a line",
          blocks: [
            {
              code: "NSString *text = [formatter stringFromNumber:amount locale:locale];",
            },
            {
              terms: [
                ["NSString *text", "Variable `text`, a pointer to an `NSString` object."],
                ["[formatter …]", "A message is sent to the `formatter` object."],
                ["stringFromNumber:locale:", "The method's full name, with its two parts."],
                ["amount, locale", "The arguments, interleaved in the name."],
              ],
            },
            "In Swift it would be `formatter.string(from: amount, locale: locale)`. Swift's labels come precisely from here.",
          ],
        },
        {
          title: "Common symbols",
          blocks: [
            {
              terms: [
                ["@\"text\"", "An `NSString`. Without the at sign, it is C text."],
                ["@[a, b]", "An array."],
                ["@{@\"k\": v}", "A dictionary: the key first."],
                ["@42", "A number turned into an object."],
                ["- (void)", "Instance method."],
                ["+ (instancetype)", "Class method, like `static`."],
                ["^{ … }", "A block: Objective-C's closure."],
                ["#import", "Include a file, just once."],
              ],
            },
          ],
        },
        {
          title: "Memory and blocks",
          blocks: [
            "It uses ARC too, so the same cycles exist. The dance you will see is equivalent to `[weak self]` with `guard let self`:",
            {
              code: String.raw`__weak typeof(self) weakSelf = self;
self.onFinish = ^{
    __strong typeof(weakSelf) strongSelf = weakSelf;
    if (!strongSelf) { return; }
    [strongSelf reload];
};`,
            },
            "Using a `_name` variable inside a block also captures `self`, even though you can't see it. It is a classic leak.",
          ],
        },
        {
          title: "Behaviour traps",
          blocks: [
            {
              list: [
                "A message to `nil` doesn't fail: it returns zero or `nil`. An error can show up very far from its origin.",
                "`==` compares pointers. For content: `isEqualToString:`.",
                "Collections don't accept `nil`: inserting it crashes the app.",
                "`BOOL` uses `YES` and `NO`.",
                "`copy` on text properties stops someone passing a mutable text and changing it later.",
              ],
            },
          ],
        },
        {
          title: "Living alongside Swift",
          blocks: [
            {
              terms: [
                ["App-Bridging-Header.h", "Whatever you import here is visible from Swift."],
                ["App-Swift.h", "Generated: what Swift exposes to Objective-C."],
                ["@objc", "Marks something in Swift as visible."],
                ["NS_SWIFT_NAME", "Gives an old API a convenient name in Swift."],
              ],
            },
            "Swift structs, and enums with data, can't be seen from Objective-C. If an old screen needs them, create a small class to act as a bridge.",
          ],
        },
      ],
      solution: [
        "A solved example. What does this class do?",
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
            "It is a singleton: `dispatch_once` guarantees a single creation. In Swift, `static let shared`.",
            "It stores texts per user in memory, not on disk.",
            "Assigning `nil` with square brackets deletes the entry, just as in Swift.",
            "**Risk:** the dictionary isn't protected and `shared` invites use from several threads.",
            "**Migration:** an `actor` with the same contract.",
          ],
        },
        "Spotting the risk in the fourth point is worth more than translating the syntax. It is what is expected of you when reading old code.",
      ],
    },
  ],
  project: [
    "Measure launch and improve it with before and after data",
    "Let people create and edit expenses offline",
    "Resolve a conflict without losing data",
    "Automate the main journey with an interface test",
    "Migrate an old screen without changing its behaviour",
    "Refresh the token just once even if several requests fail",
  ],
  interview: [
    {
      question: "The list stutters. What do you do first?",
      answer: "I reproduce it on a real device in Release, and measure with Instruments. I look for work on the main thread or views that update too often. I change one thing and measure again.",
    },
    {
      question: "How do you design an app that works offline?",
      answer: "The interface always reads from the local database. Changes are saved along with a pending operation that is sent when the connection returns, with an identifier so as not to duplicate and a clear rule for conflicts.",
    },
    {
      question: "What is idempotency and why does it matter on mobile?",
      answer: "Repeating an operation gives the same result as doing it once. On mobile the response can be lost even though the server processed the request, so retrying must be safe.",
    },
    {
      question: "How would you migrate an app from UIKit to SwiftUI?",
      answer: "In parts: first tests on what exists, then new or isolated screens with UIHostingController, separating the logic. Without rewriting everything or stopping deliveries.",
    },
    {
      question: "Five requests receive a 401 at once. What do you do?",
      answer: "I centralise the refresh in an actor that stores the task in progress. They all wait for the same one and retry once. If it fails, I close the session.",
    },
  ],
};
