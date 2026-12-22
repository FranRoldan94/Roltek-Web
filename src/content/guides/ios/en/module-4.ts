import type { GuideSection } from "@/types/guide";

export const module4: GuideSection = {
  id: "module-4",
  phase: 1,
  label: "Module 4",
  short: "Memory",
  title: "Memory and session",
  intro: "You finish the app with a secure login and understand why memory leaks, a common question in iOS interviews.",
  requires: "The app connected to an API from module 3.",
  ready: "You find a leak with the memory debugger and explain why the token doesn't go in `UserDefaults`.",
  lessons: [
    {
      id: "arc",
      title: "ARC",
      summary: "Swift counts the strong references to each object of a class. When they reach zero, it releases the object at once and runs `deinit`.",
      origin: [
        "Every object of a class takes up memory. Someone has to give that memory back when the object is no longer needed; otherwise the app grows until iOS closes it. In Java and JavaScript, a collector comes round now and then and cleans up. Apple wanted to avoid those pauses on a phone.",
        "At first, people did it by hand: `retain` to say “I am using it” and `release` to say “not any more”. Forgetting one left memory taken; one too many crashed the app. Since 2011 the compiler writes those calls for you. That is **ARC**, automatic reference counting.",
        "It works with one counter per object. Each variable or property that stores it adds one: it is a **strong reference**, someone saying “I need it”. When the variable changes or goes away, it subtracts one. At zero nobody needs it, and it is deleted. **`deinit`** is the code that runs just before it is deleted.",
      ],
      goal: "Follow the references to an object and say on which line it is released.",
      bridge: "It isn't Java's or JavaScript's garbage collector. ARC doesn't look for cycles: if two objects hold each other, nobody releases them.",
      steps: [
        "Add a `deinit` with a `print`.",
        "Create the object and store it in an optional variable.",
        "Assign it to another variable: there are two references.",
        "Set both to `nil`.",
        "Check that the message appears on the second one.",
      ],
      example: "Follow the number in the comments: it is the count of strong references to the same object. When `a` is set to nil it is still alive because `b` holds it. On reaching zero, `deinit` runs.",
      code: String.raw`final class Session {
    init()   { print("created") }
    deinit   { print("released") }
}

var a: Session? = Session()   // 1 strong reference
var b = a                     // 2
a = nil                       // 1: still alive
b = nil                       // 0: prints "released"`,
      mistake: "Thinking ARC applies to structs. It counts references to class objects, although a struct can contain one.",
      exercise: "Predict when the message is printed if you add the object to an array.",
      quiz: {
        question: "When is an object released?",
        options: ["When no strong references remain", "When the collector runs", "When the app closes"],
        answer: 0,
        why: "It happens immediately and predictably.",
      },
      deep: [
        {
          title: "Counting instead of collecting",
          blocks: [
            "Each object of a class carries a counter of strong references. The compiler inserts the code that adds when someone stores it and subtracts when they let go. On reaching zero, the object disappears at that very moment.",
            {
              terms: [
                [
                  "Java, JavaScript",
                  "A collector looks now and then for what can no longer be reached. You don't know when.",
                ],
                [
                  "Swift",
                  "Released exactly when the last reference is dropped. No pauses, but cycles aren't detected.",
                ],
              ],
            },
          ],
        },
        {
          title: "What counts and what doesn't",
          blocks: [
            {
              terms: [
                ["let a = Session()", "Adds: a strong variable."],
                ["array.append(a)", "Adds: the array stores it."],
                ["{ a.save() }", "Adds for as long as the closure exists."],
                ["weak var b = a", "Doesn't add."],
                [
                  "A struct",
                  "It has no counter of its own, but adds if it contains a class reference.",
                ],
              ],
            },
          ],
        },
        {
          title: "Following the count step by step",
          blocks: [
            {
              code: String.raw`final class Session { deinit { print("released") } }

func example() {
    let first = Session()      // count: 1
    var list = [first]         // count: 2
    list.removeAll()           // count: 1
    print("end of the function")
}                              // count: 0 -> "released"`,
            },
            "A local variable drops its reference when it ends. In optimised builds that can happen even earlier, after its last use, so don't depend on the exact moment.",
          ],
        },
        {
          title: "What deinit is for",
          blocks: [
            "To let go of what ARC doesn't know about: cancelling a task, closing a file, removing an observer. You don't need to set properties to `nil`: they are dropped on their own.",
            "It doesn't exist in normal structs, because they have neither identity nor a counter.",
          ],
        },
        {
          title: "Why it matters in an app",
          blocks: [
            "iOS doesn't have a server's memory. If your app uses too much, the system closes it without warning, and to the person it is just another crash. A screen that leaks each time it opens looks harmless until someone opens it fifty times.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`var session: Session? = Session()     // count: 1
var list: [Session] = []
if let session { list.append(session) }   // settled count: 2

session = nil                         // count: 1, prints nothing
print("still alive")
list.removeAll()                      // count: 0 -> "released"`,
        },
        "The console order is “still alive” and then “released”. If you expected the opposite, remember: `nil` doesn't destroy the object, it only drops a reference.",
      ],
    },
    {
      id: "ciclos",
      title: "Retain cycles, weak and unowned",
      summary: "There is a cycle when A holds B and B holds A. You break it by making one reference not count. Try it in the simulator in this lesson.",
      origin: [
        "ARC deletes an object when its counter reaches zero. That method has a blind spot. Picture two people holding hands who will only leave once the other lets go: neither ever leaves. The same happens with objects: if A stores B and B stores A, both counters stay at 1 even if nobody else uses them.",
        "That is a **retain cycle**, and memory that stays taken without being used is a **leak**. It gives no error: the app just uses more and more.",
        "You fix it by deciding who the owner is. The owner stores the other with a strong reference. The other points back with a **weak** one: it can find its owner, but it doesn't count as someone who needs it. If the owner is deleted, that reference becomes `nil` by itself. **`unowned`** is similar, but it doesn't become `nil`: if you are wrong, the app crashes.",
      ],
      goal: "Recognise two objects that hold each other and choose between `weak` and `unowned`.",
      bridge: "In Java, a parent and child that point to each other cause no trouble. Here you have to decide who the owner is.",
      steps: [
        "Draw who points to whom.",
        "Decide who the owner is: its reference is strong.",
        "Make the back reference `weak`.",
        "Use `unowned` only if the other one always lives at least as long.",
        "Check with `deinit`.",
      ],
      example: "Two objects that point to each other. `Owner` holds `Card`, but the way back is `weak` and doesn't count. So when `owner` is dropped, the object is released and `card.owner` becomes nil.",
      code: String.raw`final class Owner {
    var card: Card?
    deinit { print("Owner released") }
}

final class Card {
    weak var owner: Owner?      // breaks the cycle
    deinit { print("Card released") }
}

var owner: Owner? = Owner()
let card = Card()
owner?.card = card
card.owner = owner
owner = nil                    // Owner is released; card.owner is nil`,
      mistake: "Putting `weak` on everything. An object nobody holds strongly disappears too soon.",
      exercise: "Remove `weak`, check that `deinit` doesn't run and put it back.",
      quiz: {
        question: "The key difference between weak and unowned:",
        options: [
          "weak is newer",
          "weak becomes nil; unowned crashes if the object no longer exists",
          "unowned holds the object",
        ],
        answer: 1,
        why: "That is why weak is optional, and the safe choice when in doubt.",
      },
      deep: [
        {
          title: "How it forms",
          blocks: [
            "Two people hold hands and each promises not to let go until the other does. Nobody holds the pair from outside, but neither lets go.",
            {
              terms: [
                ["owner → card", "Strong: the person owns the card."],
                ["card → owner", "Strong too: here is the mistake."],
                ["owner = nil", "The card's reference remains: count 1."],
                ["card = nil", "The person's reference remains: count 1."],
              ],
            },
            "Both are still in memory and you no longer have any variable to reach them. It is exactly what the simulator shows.",
          ],
        },
        {
          title: "Deciding who owns whom",
          blocks: [
            "Don't memorise “add weak”. Ask: if A disappears, does it make sense for B to go on existing? The one that gives the other its meaning is the owner and keeps the strong reference. The way back is `weak`.",
            {
              list: [
                "A screen owns its model; the model doesn't own the screen.",
                "A parent owns its children; the child knows its parent through `weak`.",
                "Whoever delegates doesn't own its delegate.",
              ],
            },
          ],
        },
        {
          title: "weak and unowned, precisely",
          blocks: [
            {
              terms: [
                [
                  "weak var owner: Owner?",
                  "Becomes `nil` on its own when the object is released. Always an optional `var`.",
                ],
                [
                  "unowned let owner: Owner",
                  "Not optional. If you access it when the object no longer exists, the app crashes.",
                ],
              ],
            },
            "`unowned` expresses a guarantee: “the other one lives at least as long as I do”. If that guarantee depends on nobody changing the code, use `weak`.",
          ],
        },
        {
          title: "The classic case: delegates",
          blocks: [
            {
              code: String.raw`protocol DownloadDelegate: AnyObject {      // classes only
    func downloadDidFinish()
}

final class Downloader {
    weak var delegate: (any DownloadDelegate)?
}`,
            },
            "`AnyObject` limits the protocol to classes. It is necessary because `weak` makes no sense with a struct. UIKit is full of this pattern, and forgetting `weak` in a delegate of your own is a typical leak.",
          ],
        },
        {
          title: "It doesn't happen with structs",
          blocks: [
            "A struct is copied, so it can't form a cycle by itself. It is another reason for your data to be structs and to keep classes for models and services.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`final class Card {
    var owner: Owner?          // without weak
    deinit { print("Card released") }
}

var owner: Owner? = Owner()
var card: Card? = Card()
owner?.card = card
card?.owner = owner

owner = nil
card = nil
// Nothing is printed: leak

// With “weak var owner: Owner?” it prints:
// Owner released
// Card released`,
        },
        "With `weak`, `owner = nil` leaves `Owner` without strong references and it is released, dropping its card. The card stays alive because of the `card` variable, until the next line. Use a console project: in a playground, the environment itself can hold objects.",
      ],
    },
    {
      id: "capturas",
      title: "Captures in closures",
      summary: "A closure holds the objects it uses. If the object stores that closure, a cycle forms.",
      origin: [
        "A closure is code that will run later. To be able to do so, it stores the surrounding variables it uses. That is called **capturing**, and if what it captures is an object, it counts as one more strong reference.",
        "The problem appears when an object stores a closure that uses the object itself: the object holds the closure and the closure holds the object. It is the cycle from the previous lesson, only harder to see. The **capture list**, `[weak self]`, tells the closure to point to `self` without holding it. **`self`** is the object itself, like `this`.",
      ],
      goal: "Decide whether a closure needs `[weak self]` according to who stores it.",
      bridge: "In React, an old closure gives you stale data. Here it can also stop memory from being released.",
      steps: [
        "Ask whether the closure is stored.",
        "If `self` stores it and it uses `self`, there is a cycle.",
        "Write `[weak self]`.",
        "Recover `self` with `guard let self`.",
        "Don't add it to closures that run straight away, such as `map`.",
      ],
      example: "The object stores a closure that uses the object itself. Without `[weak self]` they would hold each other. The `guard` inside leaves without doing anything if the object no longer exists.",
      code: String.raw`final class Downloader {
    var onFinish: (() -> Void)?
    private(set) var isDone = false

    func start() {
        onFinish = { [weak self] in
            guard let self else { return }
            isDone = true
        }
    }
    deinit { print("Downloader released") }
}`,
      mistake: "Believing every `Task` creates a cycle. It holds `self` until it finishes, and it is only permanent if it never ends or the cycle stays stored.",
      exercise: "Create a `Task` with an infinite loop that uses `self` and manage to make it releasable.",
      quiz: {
        question: "Where is [weak self] needed?",
        options: ["array.map { ... }", "A closure that self stores and that uses self", "In all of them"],
        answer: 1,
        why: "map runs the closure and lets it go, so there is no cycle.",
      },
      deep: [
        {
          title: "A closure is an object that stores things",
          blocks: [
            "When a closure uses `self`, it needs it to still exist when it runs, so it holds it strongly. The problem comes if `self` in turn stores that closure:",
            {
              terms: [
                ["self → onFinish", "The object stores the closure."],
                ["onFinish → self", "The closure stores the object."],
                ["Result", "A cycle, even though you only see one class."],
              ],
            },
          ],
        },
        {
          title: "Deciding with two questions",
          blocks: [
            {
              list: [
                "Is the closure **stored** beyond the call? If not, there is no problem: `map`, `filter`, `withAnimation`.",
                "Is it stored, directly or indirectly, by **the same object** it captures? If so, there is a cycle.",
              ],
            },
            "In SwiftUI views you don't use `[weak self]`: they are structs and `weak` doesn't apply. There is no cycle in `Button { model.save() }` either, because the model doesn't store the button.",
          ],
        },
        {
          title: "The ways of writing it",
          blocks: [
            {
              code: String.raw`// Ignore if it no longer exists
onFinish = { [weak self] in self?.reload() }

// Several lines: recover it once
onFinish = { [weak self] in
    guard let self else { return }
    isDone = true
    reload()
}

// Capture only what is needed: sometimes the best option
onFinish = { [service] in service.log("done") }`,
            },
            "The third avoids the problem at its root: if you don't use `self`, you don't capture it.",
          ],
        },
        {
          title: "Tasks: temporary or forever",
          blocks: [
            {
              terms: [
                [
                  "Task { await load() }",
                  "Holds `self` until it finishes. It is usually correct: it doesn't last long.",
                ],
                ["An endless loop", "Holds it forever. Here you do need `weak` and cancelling."],
                [
                  "for await x in stream",
                  "The same as a loop: it lasts as long as the sequence does.",
                ],
              ],
            },
            "Putting `[weak self]` in every task isn't safer: it can stop a save from completing because the screen was closed.",
          ],
        },
        {
          title: "The trap of the guard with a loop",
          blocks: [
            {
              code: String.raw`Task { [weak self] in
    guard let self else { return }   // strong for the WHOLE task
    while !Task.isCancelled {
        refresh()
        try? await Task.sleep(for: .seconds(5))
    }
}`,
            },
            "`weak` was written, but the `guard` makes it strong and the loop never ends. It leaks all the same. The solution is to recover `self` only for an instant on each pass.",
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

    private func refresh() { print("refreshing") }

    deinit {
        task?.cancel()
        print("Poller released")
    }
}`,
        },
        "`self?.refresh()` holds the object only during that call, not while it sleeps. If it no longer exists, it returns `nil` and the loop ends. In SwiftUI, a `.task` with the loop is usually even simpler.",
      ],
    },
    {
      id: "memory-graph",
      title: "Debugging leaks in Xcode",
      summary: "The Memory Graph shows the live objects and who holds them. Instruments lets you see memory over time.",
      origin: [
        "A leak breaks nothing in plain sight. The app works, only it takes up more each time, and after a while iOS closes it. Reading the code in search of cycles is slow, because a cycle usually runs through several files.",
        "Xcode can freeze the app and draw every live object and who holds each one. That drawing is the **memory graph**: dots (objects) joined by arrows (references). If you close a screen and its object is still there, you follow the arrows backwards until you find who hasn't let go of it.",
      ],
      goal: "Find in Xcode who is keeping alive an object that should have been released.",
      bridge: "It plays the part of Chrome's Memory tab or a Java heap dump.",
      steps: [
        "Run the app, then open and close the screen five times.",
        "Press Debug Memory Graph in the debug bar.",
        "Look for your class: is there one or five?",
        "Select one and follow the arrows that hold it.",
        "Fix it and repeat the same test.",
      ],
      example: "A trick to suspect a leak before opening any tools: print on creation and on release. If the minus sign doesn't appear when you leave the screen, something is still holding it.",
      code: String.raw`// Quick help during development:
final class DetailModel {
    init() { print("DetailModel +") }
    deinit { print("DetailModel -") }
}
// After going in and out five times you should see
// as many "-" as "+", except for intentional caches.`,
      mistake: "Looking only for leaks marked in purple. An object held by a cache that is never emptied is also a problem, even though it is reachable.",
      exercise: "Document the cycle you caused with a before and an after screenshot.",
      quiz: {
        question: "You close a screen five times and there are five live models. That means:",
        options: ["It is normal", "Something is still holding them", "Memory is running low"],
        answer: 1,
        why: "Follow the chain of references until you find who holds them.",
      },
      deep: [
        {
          title: "Two similar problems",
          blocks: [
            {
              terms: [
                [
                  "Leak",
                  "Nobody can reach the object, yet it is still alive. It is a cycle. Xcode usually flags it.",
                ],
                [
                  "Abandoned memory",
                  "Someone holds it needlessly, such as an unbounded cache. No tool can know it is surplus.",
                ],
              ],
            },
            "That is why the absence of warnings isn't enough. You have to compare how many objects there are with how many you expected.",
          ],
        },
        {
          title: "The repetition method",
          blocks: [
            {
              list: [
                "Take the app to a starting point.",
                "Do a round trip: open and close the detail.",
                "Repeat it five times.",
                "See how many `DetailModel`s there are. You expect zero, or one if something keeps it on purpose.",
                "If there are five, one is left behind on each visit.",
              ],
            },
            "Repetition is the key: a single one may be a legitimate cache; five is a pattern.",
          ],
        },
        {
          title: "Reading the graph",
          blocks: [
            {
              terms: [
                ["Left panel", "Classes and number of instances. Filter by your module's name."],
                ["Centre", "The chosen object and who holds it. Read it towards the left."],
                ["Thick line", "A strong reference. Weak ones look lighter."],
                [
                  "Right panel",
                  "Where it was created, if you turn on Malloc Stack Logging in the scheme.",
                ],
              ],
            },
            "Follow the chain until you find a reference that shouldn't exist. It is usually a closure, a timer, a delegate without `weak` or a singleton.",
          ],
        },
        {
          title: "Instruments to see the evolution",
          blocks: [
            "In Allocations, press Mark Generation after each repetition. Each mark shows what was created and is still alive. If they all grow equally, you have pinned down the leak.",
            "The total memory in Xcode's panel is misleading: the system keeps space just in case. Not going down instantly doesn't prove a leak.",
          ],
        },
        {
          title: "An automatic test",
          blocks: [
            "You can protect what you fixed with a test that checks that the object is released:",
            {
              code: String.raw`@MainActor
@Test func theModelIsReleased() async {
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
        "A template for documenting it, also useful as interview material:",
        {
          terms: [
            [
              "Symptom",
              "After opening and closing the detail five times, there are 5 `DetailModel`s.",
            ],
            ["Chain", "`DetailModel` → `onFinish` → closure context → `DetailModel`."],
            ["Cause", "The stored closure used `self` strongly."],
            ["Fix", "`[weak self]` in the capture."],
            ["Proof", "0 instances after repeating it, and a test that protects it."],
          ],
        },
        "Telling a real case, with its chain and its proof, is worth more in an interview than reciting the definition of a retain cycle.",
      ],
    },
    {
      id: "mainactor",
      title: "MainActor and Sendable",
      summary: "The interface is updated on the main actor. `Sendable` marks the values that can cross between tasks without the risk of data races.",
      origin: [
        "A phone does several things at once, spread across **threads**. If two threads change the same data at the same time, the result is unpredictable: that is a **data race**. These bugs show up one time in a thousand, and almost never when you are looking. Besides, the screen can only be touched from one thread, the main one.",
        "An **actor** is like a service desk: it attends to one visitor at a time who wants to touch its data. **`MainActor`** is the desk for the interface. **`Sendable`** is the label on data that can move from one thread to another safely. With Swift 6, the compiler checks all this before running.",
      ],
      goal: "Say which actor a line runs on, and move heavy work off the main one.",
      bridge: "JavaScript has a single thread for your code. Java lets you share and make mistakes; Swift 6 detects many races at compile time.",
      steps: [
        "Mark interface models with `@MainActor`.",
        "Pass immutable structs between tasks.",
        "Use an `actor` for shared state outside the interface.",
        "Look at the default isolation setting: recent Xcode projects usually use MainActor.",
        "Read the warning before silencing it.",
      ],
      example: "A cache several tasks can use at once. The `actor` serves requests one at a time, with no hand-written locks. That is why `await` is needed from outside.",
      code: String.raw`actor ImageCache {
    private var storage: [URL: Data] = [:]

    func data(for url: URL) -> Data? { storage[url] }
    func insert(_ data: Data, for url: URL) { storage[url] = data }
}

let cache = ImageCache()
let image = await cache.data(for: url)   // serialised access`,
      mistake: "Using `@unchecked Sendable` to remove the warning. You promise the compiler a safety nobody checks.",
      exercise: "Turn a cache written as a class into an `actor` and see which calls need `await`.",
      quiz: {
        question: "What does an actor protect?",
        options: ["The interface", "Data on disk", "Its mutable state against simultaneous access"],
        answer: 2,
        why: "Only one task at a time accesses its state. But after an internal await, it may have changed.",
      },
      deep: [
        {
          title: "What a data race is",
          blocks: [
            "Two threads touch the same variable at once and at least one writes. The result depends on chance: it works a thousand times and fails once, with no way to reproduce it. In Java you avoided it with `synchronized`; in Swift, the compiler helps you avoid it.",
            {
              terms: [
                [
                  "Actor",
                  "An object that serves, one at a time, whoever wants to touch its state.",
                ],
                ["@MainActor", "A single, global actor tied to the main thread: the interface's."],
                ["Sendable", "A label: this type can pass between actors safely."],
                ["nonisolated", "This doesn't belong to any actor."],
              ],
            },
          ],
        },
        {
          title: "What is Sendable, and why",
          blocks: [
            {
              list: [
                "**Structs and enums** with `Sendable` contents: yes, because they are copied. In public types you must declare it.",
                "**Actors:** yes, they protect themselves.",
                "**Final classes** with everything `let` and `Sendable` contents: they can be, by declaring it.",
                "**Classes with `var`:** no, unless they are isolated to an actor.",
              ],
            },
            "The advantage of modelling with structs shows up again: your data can already travel.",
          ],
        },
        {
          title: "Reading the most common error",
          blocks: [
            "“Sending 'x' risks causing data races” means you are passing something unsafe to another task while you may still be using it. In order of preference:",
            {
              list: [
                "Turn the type into an immutable struct.",
                "Isolate the class with `@MainActor` if it belongs to the interface.",
                "Turn it into an `actor` if it is shared state.",
                "Pass only the data needed, not the whole object.",
              ],
            },
          ],
        },
        {
          title: "Default isolation",
          blocks: [
            "New projects in recent Xcode versions usually isolate to `MainActor` everything that doesn't say otherwise. It is reasonable: most of an app is interface, and you start without accidental concurrency. Check it in Build Settings, under Default Actor Isolation.",
            "Swift packages don't turn it on by default. That is why the same code can compile in the app and give warnings in `ExpensesCore`.",
          ],
        },
        {
          title: "Actors allow re-entry",
          blocks: [
            "This cache has a subtle bug. Two calls for the same URL can download twice, because during the `await` the actor serves others:",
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
            "Storing the task in progress solves it: the second call waits for the first. What is recorded **before** the `await` is already visible to the others.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// Before: any thread can touch the dictionary
final class UnsafeCache {
    var storage: [URL: Data] = [:]
}

// After
actor SafeCache {
    private var storage: [URL: Data] = [:]
    func value(for url: URL) -> Data? { storage[url] }
    func store(_ data: Data, for url: URL) { storage[url] = data }
}

let cache = SafeCache()
await cache.store(data, for: url)          // from outside: await
let saved = await cache.value(for: url)    // from outside: await`,
        },
        "Inside the actor you don't need `await` to use `storage`: it is already your turn. From outside you always do, because you may have to wait. And don't make mutable properties public: methods with a clear purpose are better.",
      ],
    },
    {
      id: "keychain",
      title: "Keychain",
      summary: "It is the system's encrypted store for secrets. `UserDefaults` is for preferences and isn't meant for storing tokens.",
      origin: [
        "When you sign in, the server gives you a **token**: a key that proves who you are without asking for the password again. Whoever gets hold of it can pretend to be you. `UserDefaults`, the usual place for preferences, leaves it in a file with no special protection.",
        "Apple offers an encrypted store for secrets, the **Keychain**, which was born on the Mac and is where the system keeps passwords. Its interface is old and written in C, which is why it looks so different from the rest: you fill in a dictionary with what you want and get back a numeric code. The usual approach is to wrap it once in a type of your own.",
      ],
      goal: "Save, read and delete a token in the Keychain, and handle the error code it returns.",
      bridge: "`UserDefaults` is like AsyncStorage, and Keychain like `expo-secure-store`, which uses it underneath on iOS.",
      steps: [
        "Identify the data with a service and an account.",
        "Delete the previous value and save the new one.",
        "Always check the `OSStatus`.",
        "Choose when it is accessible.",
        "Delete it on sign-out.",
      ],
      example: "Saves, reads and deletes a single token. The three operations share `base`, which identifies the data. The API is old and returns a numeric code: you must always check it.",
      code: String.raw`import Foundation
import Security

struct KeychainError: Error { let status: OSStatus }

struct TokenStore {
    private var base: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: "com.example.expenses",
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
      mistake: "Assuming that uninstalling the app clears the Keychain. The data may still be there on reinstalling, so always validate the token.",
      exercise: "Add a protocol for `TokenStore` and an in-memory version for the tests.",
      quiz: {
        question: "Where do you store the list's sort order?",
        options: ["Keychain", "In the token", "UserDefaults"],
        answer: 2,
        why: "It isn't a secret: it is a preference.",
      },
      deep: [
        {
          title: "What to store in each place",
          blocks: [
            {
              terms: [
                ["Keychain", "Small secrets: tokens, keys, passwords."],
                ["UserDefaults", "Preferences: list order, last filter."],
                [
                  "Files or SwiftData",
                  "Content: expenses, images. iOS encrypts these too with the device lock.",
                ],
                ["Memory", "What doesn't need to survive closing the app."],
              ],
            },
            "`UserDefaults` is a preferences file with no encryption of its own for secrets. It can end up in backups and be read by someone with access to the device.",
          ],
        },
        {
          title: "An old API, understood",
          blocks: [
            "Keychain uses dictionaries because its API is C. It is like a table with rows, and each dictionary is a query:",
            {
              terms: [
                ["kSecClass", "The type of row: here, a generic password."],
                ["kSecAttrService", "Whose it is: usually the app's identifier."],
                ["kSecAttrAccount", "Which data: `token`, `refresh`."],
                ["kSecValueData", "The secret, as `Data`."],
                ["kSecReturnData", "On reading: return the content to me."],
              ],
            },
            "Service and account form the unique key. If you add the same one twice, you get `errSecDuplicateItem`. That is why the example deletes before saving.",
          ],
        },
        {
          title: "The codes you will see",
          blocks: [
            {
              terms: [
                ["errSecSuccess", "All good."],
                [
                  "errSecItemNotFound",
                  "It doesn't exist. On reading or deleting, that is usually normal.",
                ],
                ["errSecDuplicateItem", "There was one already: update or delete it first."],
                [
                  "errSecInteractionNotAllowed",
                  "The iPhone is locked and your access option doesn't allow it.",
                ],
              ],
            },
            "`SecCopyErrorMessageString(status, nil)` translates the number into a text for debugging.",
          ],
        },
        {
          title: "When it can be read",
          blocks: [
            {
              terms: [
                ["WhenUnlocked", "Only with the iPhone unlocked. A good default option."],
                [
                  "AfterFirstUnlock",
                  "After the first unlock. Necessary if you work in the background.",
                ],
                ["…ThisDeviceOnly", "Doesn't move to another device when a backup is restored."],
              ],
            },
          ],
        },
        {
          title: "Real limits",
          blocks: [
            "It protects against other apps and whoever finds the locked iPhone. It doesn't protect against your own code if it logs the token, nor does it guarantee anything on a compromised device. Use short-lived tokens and let the server revoke them.",
            "The data can survive uninstalling the app. If you don't want to inherit an old session, store a marker in `UserDefaults`, which is deleted. If it isn't there at launch, clear the Keychain.",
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

extension TokenStore: TokenStoring {}      // already fulfils the three methods

final class MemoryTokenStore: TokenStoring {
    private(set) var token: String?
    init(token: String? = nil) { self.token = token }

    func load() -> String? { token }
    func save(_ token: String) throws { self.token = token }
    func delete() throws { token = nil }
}`,
        },
        "The in-memory version is a class because it must keep changes when shared. With a struct, everyone would have their own copy and the methods would have to be `mutating`.",
      ],
    },
    {
      id: "sesion",
      title: "Session flow",
      summary: "The app is checking, signed out or signed in. The root draws one thing or another according to that single state.",
      origin: [
        "The app has to remember who you are from one use to the next, show the sign-in screen if it doesn't know, and react if permission expires. If each screen checks on its own, one of them will forget.",
        "The **session** is that single piece of data: someone is in, or nobody is. It is kept in one object that decides what you see when the app opens. You will notice a third state, “checking”: the moment when the stored token is being read. Without it, the sign-in screen flashes for an instant even if you were already in.",
      ],
      goal: "Restore the session at launch, close it on a 401 and always show the right screen.",
      bridge: "It is React's route guard, but you don't redirect: the state changes and the view tree changes.",
      steps: [
        "Model the states with an enum.",
        "At launch, look for the token.",
        "After login, save the token and change the state.",
        "On a 401, delete the token and go back to the login.",
        "Keep this logic in one place.",
      ],
      example: "A model with three states: checking, signed out and signed in. Each function updates the Keychain first and then the state, and the app's root decides which screen to show with a `switch`.",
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

// At the root:
// switch session.state { case .checking: ProgressView() ... }`,
      mistake: "Opening the login on top of the app with a sheet. Private screens stay alive underneath, with data from the previous session.",
      exercise: "Make a 401 on any request close the session exactly once.",
      quiz: {
        question: "What should happen on a 401?",
        options: [
          "Show a generic error and carry on",
          "Clear the session and go back to the login",
          "Retry endlessly",
        ],
        answer: 1,
        why: "The credential is no longer valid. Later on you can add token renewal.",
      },
      deep: [
        {
          title: "The session as a state machine",
          blocks: [
            "There are few states and few ways of moving between them. Drawing it before programming prevents almost every bug:",
            {
              terms: [
                ["checking → signedIn", "There was a saved token."],
                ["checking → signedOut", "There wasn't one."],
                ["signedOut → signedIn", "Successful login."],
                ["signedIn → signedOut", "Voluntary sign-out, 401 or deleted account."],
              ],
            },
            "`checking` exists so as not to flash the login at someone who already has a session.",
          ],
        },
        {
          title: "The root decides",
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
            "On moving to `signedOut`, SwiftUI removes `MainView` with all its state. No data from the previous person is left in memory, provided the models live inside that branch.",
          ],
        },
        {
          title: "The full login",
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
        guard !isLoading else { return }          // prevents a double tap
        isLoading = true; message = nil
        defer { isLoading = false }
        do {
            let token = try await auth.login(email: email, password: password)
            try session.signIn(token: token)
            password = ""
        } catch APIError.unauthorized {
            message = "The email or password is incorrect."
        } catch {
            message = "Could not sign in. Please try again."
        }
    }
}`,
            },
            "Don't say which of the two is wrong: it would reveal which emails have an account. On the fields, use `.textContentType(.username)` and `.password` so that autofill works.",
          ],
        },
        {
          title: "Having a token isn't having a session",
          blocks: [
            "The saved token may have expired. There is no need to validate it at launch: go in, and if the first request returns 401, close the session. That way the app opens quickly and works offline.",
          ],
        },
        {
          title: "What to clear on leaving",
          blocks: [
            {
              list: [
                "The Keychain token.",
                "That person's local data.",
                "Caches of private images.",
                "The notification registration on the server.",
                "The token on the server, if it can be revoked.",
              ],
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// In SessionModel
func handleUnauthorized() {
    guard state == .signedIn else { return }   // the others do nothing
    signOut()
}

// A shared wrapper for the models' calls
func authorized<T>(_ operation: () async throws -> T) async throws -> T {
    do {
        return try await operation()
    } catch APIError.unauthorized {
        handleUnauthorized()
        throw APIError.unauthorized
    }
}`,
        },
        "Since `SessionModel` is on `@MainActor`, calls come in one at a time. The first changes the state and the following ones leave at the `guard`. Without an actor, five 401 responses could close the session five times.",
      ],
    },
    {
      id: "tests-sesion",
      title: "Session tests",
      summary: "You test the transitions: what happens on entering, on failing and on expiring. Inject network and store so as not to touch the real Keychain.",
      origin: [
        "Signing in is the app's front door: if it fails, nothing else matters. And its delicate cases, such as an expired token or a network that drops halfway, are hard to cause by hand.",
        "With doubles you cause them at will. There are two pieces to replace here: the server and the Keychain. You test the **behaviour**, what someone would notice from outside (“if the password is wrong, no token is stored”), and not the internal steps, which can change without anything breaking.",
      ],
      goal: "Test sign-in, failure and session expiry without a real network or Keychain.",
      bridge: "Like testing a Spring service with its two repositories mocked.",
      steps: [
        "Extract the `TokenStoring` protocol.",
        "Inject it into `SessionModel`.",
        "Create the in-memory version.",
        "Test each transition separately.",
        "Also check that the token has been deleted.",
      ],
      example: "A store that keeps the token in a variable replaces the Keychain. The test signs in, signs out and checks two things: that the token has been deleted and that the state is right.",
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

// Change SessionModel to receive: init(store: any TokenStoring)
@MainActor
@Test func signingOutDeletesTheToken() throws {
    let store = MemoryTokenStore()
    let session = SessionModel(store: store)
    try session.signIn(token: "abc")

    session.signOut()

    #expect(store.token == nil)
    #expect(session.state == .signedOut)
}`,
      mistake: "Checking which methods are called instead of the result. The test breaks on refactoring even though everything works.",
      exercise: "Test that a failed login leaves no token saved.",
      quiz: {
        question: "Which check is more useful?",
        options: [
          "That no token is left and the state is signedOut",
          "That delete was called once",
          "That the method is short",
        ],
        answer: 0,
        why: "Check what can be observed, not the internal steps.",
      },
      deep: [
        {
          title: "Test transitions, not methods",
          blocks: [
            "Turn the table of states into tests. Each row has an initial state, an event and a result. If a row has no test, you know exactly what isn't covered.",
            {
              terms: [
                ["Launch with a token", "`signedIn`"],
                ["Launch without a token", "`signedOut`"],
                ["Successful login", "`signedIn` and token saved"],
                ["Failed login", "`signedOut` and nothing saved"],
                ["401 with a session", "`signedOut` and token deleted"],
                ["401 without a session", "No changes"],
              ],
            },
          ],
        },
        {
          title: "Preparing the model so it can be tested",
          blocks: [
            "The first version created `TokenStore()` internally, so a test would touch the real Keychain. With the dependency in the `init`, the test decides:",
            {
              code: String.raw`@MainActor @Observable
final class SessionModel {
    enum State { case checking, signedOut, signedIn }
    private(set) var state: State = .checking
    private let store: any TokenStoring

    init(store: any TokenStoring = TokenStore()) { self.store = store }
    // restore, signIn and signOut don't change
}`,
            },
            "The default value keeps the app convenient: `SessionModel()` still works.",
          ],
        },
        {
          title: "Grouping with a suite",
          blocks: [
            {
              code: String.raw`@MainActor
@Suite("Session")
struct SessionTests {
    let store = MemoryTokenStore(token: "abc")

    @Test func restoresTheSession() {
        let session = SessionModel(store: store)
        session.restore()
        #expect(session.state == .signedIn)
    }

    @Test func signingOutDeletesTheToken() {
        let session = SessionModel(store: store)
        session.restore()
        session.signOut()
        #expect(session.state == .signedOut)
        #expect(store.token == nil)
    }
}`,
            },
            "Swift Testing creates an instance of the suite for each test, so each one receives a new `store`. There is no order and nothing left over from the previous one.",
          ],
        },
        {
          title: "Testing that saving fails",
          blocks: [
            "What if the Keychain rejects the token? A store that always throws an error shows you:",
            {
              code: String.raw`struct BrokenStore: TokenStoring {
    struct Failure: Error {}
    func load() -> String? { nil }
    func save(_ token: String) throws { throw Failure() }
    func delete() throws {}
}

@MainActor
@Test func noSessionIfSavingFails() {
    let session = SessionModel(store: BrokenStore())
    #expect(throws: BrokenStore.Failure.self) {
        try session.signIn(token: "abc")
    }
    #expect(session.state != .signedIn)
}`,
            },
            "It works because `signIn` saves first and changes the state afterwards. If someone swaps the two lines, this test catches it.",
          ],
        },
        {
          title: "What you have achieved with phase 1",
          blocks: [
            "You have state, networking, memory and security covered by tests that run in seconds. It is the kind of project you can show in an interview and defend line by line.",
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
@Test func failedLoginSavesNoToken() async {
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
        "The last check looks minor, but it catches a real bug: a button left loading forever after an error.",
      ],
    },
  ],
  project: [
    "Cause a retain cycle and fix it",
    "Save the token in the Keychain",
    "Restore the session at launch",
    "Close the session on receiving a 401",
    "Test successful, failed and expired login",
    "Write the README and record a short video",
  ],
  interview: [
    {
      question: "When do you choose a struct and when a class?",
      answer: "Struct by default, for data with value semantics. Class when I need shared identity, a life cycle with deinit, or inheritance. With a struct I avoid unexpected changes from elsewhere.",
    },
    {
      question: "What is a retain cycle and when do you use weak?",
      answer: "Two or more objects hold each other with strong references and never reach zero. I use weak on the reference that doesn't express ownership, such as a delegate or a self captured by a closure it stores itself.",
    },
    {
      question: "How do @State, @Binding and @Observable differ?",
      answer: "@State stores data owned by the view. @Binding gives read and write access to someone else's data. @Observable lets SwiftUI track a class's properties.",
    },
    {
      question: "What happens to .task when the view disappears?",
      answer: "SwiftUI cancels the task. Cancellation is cooperative: URLSession respects it and my code must check for it. I don't show it as an error.",
    },
    {
      question: "Why do you put the API client behind a protocol?",
      answer: "So that the model depends on what it needs and not on the network. That way I can replace it in tests and previews and try out each failure.",
    },
    {
      question: "Why do you store the token in the Keychain?",
      answer: "Because it is a secret. Keychain encrypts it and controls when it is accessible; UserDefaults is for preferences. I delete it on sign-out and validate it, because it can survive a reinstall.",
    },
  ],
};
