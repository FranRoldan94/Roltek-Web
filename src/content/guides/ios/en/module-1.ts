import type { GuideSection } from "@/types/guide";

export const module1: GuideSection = {
  id: "module-1",
  phase: 1,
  label: "Module 1",
  short: "Swift",
  title: "Think in Swift",
  intro: "You build the core of an expenses app, with no interface. By the end you will have a package with models, calculations and tests.",
  requires: "Knowing how to program in another language. A Mac with Xcode.",
  ready: "You write a model with its tests without copying code, and explain when to use a struct and when a class.",
  lessons: [
    {
      id: "xcode",
      title: "Xcode and your first launch",
      summary: "Xcode brings together an editor, compiler, simulator and debugger. A `target` is a product that gets compiled, a `scheme` says what to run, and signing proves to your iPhone who made the app.",
      origin: [
        "An iPhone doesn't run text: it runs an app that has been compiled, signed and packaged. Apple puts everything that turns text into that app inside **Xcode**, so it is the unavoidable way in. It plays the part of your editor, Vite or Maven, and the browser tools, all together.",
        "Three words you will always see. The **project** is the folder with your files. A **target** is each thing built from them: the app, its tests. A **scheme** is the recipe behind the ▶ button: which target to build and how to run it.",
      ],
      goal: "Install your app on an iPhone, stop it at a line and read a variable's value in the console.",
      bridge: "A target is like a Maven module with its own artifact. With Expo, EAS did almost all of this for you.",
      steps: [
        "Create a project: iOS, App, with a SwiftUI interface.",
        "In Signing & Capabilities, choose your team with your Apple ID.",
        "Connect the iPhone and turn on Developer Mode in Settings, Privacy & Security.",
        "Choose the iPhone as the destination and press Cmd+R.",
        "Set a breakpoint by clicking the line number and run again.",
      ],
      example: "The smallest possible app. `@main` marks where it starts, `App` describes the application and `WindowGroup` creates its window. The only thing you see on screen is the `Text`.",
      code: String.raw`import SwiftUI

@main
struct GastosApp: App {
    var body: some Scene {
        WindowGroup {
            Text("Hello, iPhone")
        }
    }
}`,
      mistake: "Testing only in the simulator. Performance, the keyboard and the network behave differently on a real phone.",
      exercise: "Change the text, run it on the iPhone and make your first commit.",
      quiz: {
        question: "What does a scheme control?",
        options: [
          "What gets built and run, and with which configuration",
          "The colour of the app",
          "The installed Swift version",
        ],
        answer: 0,
        why: "The scheme ties together targets, actions (run, test, archive) and configuration.",
      },
      deep: [
        {
          title: "What happens when you press Cmd+R",
          blocks: [
            "Xcode doesn't “open” your code: it turns it into an `.app` bundle and installs it. Knowing which step fails saves you hours.",
            {
              list: [
                "**Compile:** each Swift file becomes machine code for the target architecture. Type errors appear here.",
                "**Link:** your code is joined with the libraries and the executable is created.",
                "**Copy resources:** images, texts and `Info.plist` go into the bundle.",
                "**Sign:** the bundle is sealed with your certificate.",
                "**Install and launch:** it is copied to the device and the debugger attaches.",
              ],
            },
          ],
        },
        {
          title: "The four pieces people mix up",
          blocks: [
            {
              terms: [
                [
                  "Project",
                  "A container for files and settings. It is the `.xcodeproj` you see in the folder.",
                ],
                [
                  "Target",
                  "A recipe for creating a product: the app, its tests or a widget. A file can belong to several targets or to none.",
                ],
                [
                  "Scheme",
                  "Which targets to build, and with which configuration, when you run, test or archive.",
                ],
                [
                  "Configuration",
                  "Debug keeps debugging information and optimises little. Release optimises and is what people receive.",
                ],
              ],
            },
            "If Xcode says it can't find a type that does exist, check in the inspector which target that file belongs to. It is one of the first causes worth ruling out.",
          ],
        },
        {
          title: "Signing, without the mystery",
          blocks: [
            "iOS only runs signed code. Three things are involved: your certificate (who you are), the app identifier (which app it is, for example `com.yourname.expenses`) and the provisioning profile (which devices and permissions it allows). With automatic signing, Xcode manages all three.",
            "With a free account you can test on your iPhone, but the signature expires after a few days and you have to reinstall. For TestFlight and the App Store you need the paid programme.",
          ],
        },
        {
          title: "Debug better than with print",
          blocks: [
            "Stop the app at a breakpoint and use the console. You can inspect values without adding code or recompiling.",
            {
              code: String.raw`po expense          // description of the object
p expense.amount    // value with its type
bt                  // how we got here`,
            },
            "Right-click the breakpoint to give it a condition, such as `amount < 0`. That way it only stops in the case you are looking for.",
          ],
        },
      ],
      solution: [
        "Change the text in `Text`, press Cmd+R with the iPhone selected and save the change in Git:",
        {
          code: String.raw`git add .
git commit -m "First run on iPhone"`,
        },
        "If the iPhone doesn't appear, check in this order: that it is unlocked, that you have agreed to trust the Mac, that Developer Mode is on, and that its iOS version is not lower than the project's minimum.",
      ],
    },
    {
      id: "tipos",
      title: "Constants, variables and types",
      summary: "`let` creates a value that can't be reassigned and `var` one that can. Swift infers the type, but it is fixed at compile time and there are no implicit numeric conversions.",
      origin: [
        "Many bugs come from a value that changed when nobody expected it, or from text where there should have been a number. Swift was introduced in 2014 with the idea of catching those mistakes while compiling, before the app reaches anyone.",
        "That is why it makes you decide two things when you store a value. First, whether it can change: `let` is a closed box and `var` an open one. Second, its **type**: what kind of data fits inside. You rarely write it, because Swift works it out from the initial value; that is called **inference**.",
      ],
      goal: "Choose between `Int`, `Double` and `Decimal`, and fix a type error without guessing.",
      bridge: "Swift's `let` is like JavaScript's `const` or Java's `final`. Careful: JavaScript's `let` is like Swift's `var`.",
      steps: [
        "Write everything with `let`.",
        "Switch to `var` only when the compiler asks for it.",
        "Annotate the type if the inferred one isn't what you want.",
        "Convert explicitly: `Double(integer)`.",
        "Use `Decimal` for money and create it from text.",
      ],
      example: "Works out the cost of two coffees. Swift infers the type of each value but won't mix `Int` and `Decimal`, which is why `Decimal(units)` appears. Look at the last line: raising `units` afterwards does not recalculate `total`.",
      code: String.raw`import Foundation

let title = "Coffee"          // String
var units = 2                 // Int
let price = Decimal(string: "1.35") ?? 0
let total = price * Decimal(units)

units += 1
print("\(title): \(total)")   // total doesn't change: 2.70`,
      mistake: "Using `Double` for money. Binary decimals can't represent 0.1 exactly, and the errors add up.",
      exercise: "Calculate the total for 3 coffees and 2 sandwiches with `Decimal`.",
      quiz: {
        question: "What is the equivalent of JavaScript's const?",
        options: ["let", "var", "static"],
        answer: 0,
        why: "let prevents the value from being reassigned.",
      },
      deep: [
        {
          title: "Why Swift insists on let",
          blocks: [
            "A value that doesn't change is one less problem: you don't have to find out who modified it or worry about two tasks touching it at once. That is why the compiler warns you when you use `var` without needing it.",
            "`let` protects different things depending on the type. With a struct, it freezes the whole value. With a class, it only freezes the reference: you can't point to another object, but you can change its properties.",
            {
              code: String.raw`struct Point { var x = 0 }
final class Box { var x = 0 }

let point = Point()
// point.x = 5      // doesn't compile: the whole value is constant

let box = Box()
box.x = 5           // compiles: the reference doesn't change`,
            },
          ],
        },
        {
          title: "Inference happens at compile time",
          blocks: [
            "Writing `let units = 2` doesn't create a dynamically typed variable, as in JavaScript. The compiler decides `Int` and it never changes. Annotating the type helps when the default inference isn't the one you want.",
            {
              code: String.raw`let a = 2            // Int
let b = 2.0          // Double
let c: Decimal = 2   // Decimal, because of the annotation
let d: [String] = [] // required: an empty array gives no clues`,
            },
          ],
        },
        {
          title: "Why numbers don't mix",
          blocks: [
            "`Int + Double` doesn't compile. Java would convert silently, and JavaScript has just one usual number type. Swift makes you decide because the conversion can lose information.",
            {
              code: String.raw`let units = 3
let weight = 1.5
let total = Double(units) * weight   // 4.5

Int(4.9)            // 4: it truncates, it doesn't round
Int((4.9).rounded()) // 5`,
            },
            "Another difference from Java: if an `Int` exceeds its maximum, Swift stops the app instead of wrapping round to a negative number. A visible failure is better than corrupt data.",
          ],
        },
        {
          title: "Money, in depth",
          blocks: [
            "`Double` stores fractions in binary, and 0.1 has no exact representation. `Decimal` works in base 10, like `BigDecimal` in Java.",
            {
              code: String.raw`0.1 + 0.2 == 0.3                      // false with Double

let x = Decimal(string: "0.1")!      // in an example; not in production
let y = Decimal(string: "0.2")!
x + y == Decimal(string: "0.3")!     // true`,
            },
            "Watch out for `let p: Decimal = 3.133`: the literal goes through `Double` first and can carry the error along. Integers don't have that problem. For decimals, create the value from text.",
            "Another common option is to store cents in an `Int`. It is simple and exact, but you must remember the unit everywhere, and some currencies don't have two decimals.",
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
        "Here `3` and `2` work without converting because they are literals, and the compiler can create them as `Decimal`. If they came from an `Int` variable, you would have to write `Decimal(units)`.",
      ],
    },
    {
      id: "funciones",
      title: "Functions and labels",
      summary: "Parameters can have an external label, read at the call site, and an internal name. The result reads almost like a sentence.",
      origin: [
        "In many languages, a call like `transfer(50, 3, true)` doesn't say what each value is: you have to open the function to find out. Objective-C, Apple's previous language, already named each piece of data in the call, and Swift inherited that habit.",
        "A **parameter** is the data the function expects. A **label** is the name written by whoever calls it. They can differ: in `func send(to person: String)`, outside it reads `send(to: \"Ana\")` and inside you use `person`. The aim is for the call to read like a sentence.",
      ],
      goal: "Write a function that reads like a sentence when called and rules out invalid cases with `guard`.",
      bridge: "They replace the options object you would pass in JavaScript. There are also default values, which in Java you would solve with overloading.",
      steps: [
        "Write `func name(label internal: Type) -> Result`.",
        "Use `_` when the label adds nothing.",
        "Add default values to whatever is optional.",
        "Use `guard` to leave early if something isn't valid.",
      ],
      example: "A function that adds up amounts and subtracts a discount. Compare the declaration with the two calls: `of` and `applying` are what the caller reads, and the discount can be left out because it has a default value.",
      code: String.raw`func total(of amounts: [Decimal], applying discount: Decimal = 0) -> Decimal {
    guard !amounts.isEmpty else { return 0 }
    let sum = amounts.reduce(0, +)
    return sum - discount
}

let a = total(of: [10, 5])
let b = total(of: [10, 5], applying: 3)`,
      mistake: "Nesting several `if`s. With `guard`, the main path stays unindented and the invalid cases sit at the top.",
      exercise: "Write `average(of:)` and decide what it returns for an empty list.",
      quiz: {
        question: "What does guard do?",
        options: [
          "Repeats a block",
          "Catches errors",
          "Requires a condition and, if it fails, forces an exit",
        ],
        answer: 2,
        why: "The else of a guard must leave the scope: return, throw, continue or break.",
      },
      deep: [
        {
          title: "Two names for each parameter",
          blocks: [
            "Swift separates what the caller reads from what the implementer uses. The external label explains the call and the internal name explains the body.",
            {
              terms: [
                [
                  "func move(from origin: Int, to end: Int)",
                  "Labels `from` and `to`; inside you use `origin` and `end`.",
                ],
                [
                  "move(from: 1, to: 5)",
                  "The call reads like a sentence. Labels are required and must be in order.",
                ],
                ["func square(_ n: Int)", "The underscore removes the label: `square(4)`."],
                [
                  "func greet(name: String)",
                  "One name serves both purposes: `greet(name: \"Ana\")`.",
                ],
              ],
            },
            "Labels are part of the name: `total(of:)` and `total(in:)` are two different functions and can coexist.",
          ],
        },
        {
          title: "guard: the happy path, unindented",
          blocks: [
            "Compare the two versions. The second makes the entry conditions clear and keeps what matters at the main level.",
            {
              code: String.raw`// Nested
func pay(_ amount: Decimal, from account: Account?) -> Bool {
    if let account {
        if amount > 0 {
            return account.withdraw(amount)
        }
    }
    return false
}

// With guard
func pay(_ amount: Decimal, from account: Account?) -> Bool {
    guard let account else { return false }
    guard amount > 0 else { return false }
    return account.withdraw(amount)
}`,
            },
            "What you unwrap with `guard let` stays available in the rest of the function. With `if let` it only exists inside its braces.",
          ],
        },
        {
          title: "Parameters are constants",
          blocks: [
            "You can't reassign a parameter. If you need to modify the caller's value, there is `inout`, and the call makes it visible with `&`.",
            {
              code: String.raw`func applyDiscount(_ discount: Decimal, to price: inout Decimal) {
    price -= discount
}

var price: Decimal = 20
applyDiscount(5, to: &price)   // price is 15`,
            },
            "Use it sparingly. Returning a new value is usually clearer and easier to test.",
          ],
        },
        {
          title: "Functions as values",
          blocks: [
            "A function has a type, just as in JavaScript. `(Int, Int) -> Int` is the type of any function that takes two integers and returns another. That is why you can write `reduce(0, +)`: the `+` operator is a function.",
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
        "Returning `nil` is better than `0`: an average of zero euros is a real figure, while “there are no expenses” is something else. The type makes the caller decide what to show.",
      ],
    },
    {
      id: "opcionales",
      title: "Optionals",
      summary: "`String?` means there is a text or there is nothing (`nil`). The compiler makes you deal with the absence before using the value.",
      origin: [
        "Sometimes a piece of data doesn't exist: a note nobody wrote, a search with no results. Many languages represent that with `null` and let any variable hold it. If you forget to check, the app fails while running: it is Java's `NullPointerException` or JavaScript's “undefined is not a function”.",
        "Swift starts from the opposite side: a normal variable always has a value. If it may be missing, you say so with a `?` in the type. Picture a box that might be empty: `String?` is the box, not the text. **Unwrapping** is opening it to look, and the compiler won't let you use the contents without doing so. **`nil`** is the name for “empty”.",
      ],
      goal: "Handle a value that may be missing with `if let`, `guard let` or `??`, without using `!`.",
      bridge: "Like `string | null` with strict TypeScript, or Java's `Optional<T>`, but built into the language.",
      steps: [
        "Declare as optional only what can really be missing.",
        "Use `if let` to act when it exists.",
        "Use `guard let` if you can't continue without it.",
        "Use `??` to give a default value.",
        "Chain with `?.`: if anything is `nil`, everything is `nil`.",
      ],
      example: "Two ways of handling a text that may be missing. In the function, `guard let` leaves early if there is no name. Below, `?.` and `??` return 0 when the note doesn't exist.",
      code: String.raw`func greeting(for name: String?) -> String {
    guard let name, !name.isEmpty else {
        return "Hello"
    }
    return "Hello, \(name)"
}

let note: String? = nil
let length = note?.count ?? 0   // 0`,
      mistake: "Writing `value!`. If it is `nil`, the app crashes. Keep it for what would be a programming mistake.",
      exercise: "Convert a text to `Decimal` and return `nil` if it is negative.",
      quiz: {
        question: "What is the type of note?.count if note is a String?",
        options: ["Int?", "Int", "String?"],
        answer: 0,
        why: "Chaining always returns an optional.",
      },
      deep: [
        {
          title: "What an optional really is",
          blocks: [
            "It isn't a special value like `null`. It is an enum with two cases, and `String?` is a short way of writing `Optional<String>`.",
            {
              code: String.raw`enum Optional<Wrapped> {      // simplified version
    case none
    case some(Wrapped)
}`,
            },
            "That is why `String` and `String?` are different types: one is the value, the other a box that may be empty. In Java, any reference can be `null` without the signature saying so.",
          ],
        },
        {
          title: "Five ways to open the box",
          blocks: [
            {
              terms: [
                ["if let note { }", "Do something only if there is a value."],
                ["guard let note else { return }", "You can't continue without a value."],
                ["note ?? \"No note\"", "There is a reasonable substitute."],
                ["note?.count", "Asks the value something, and the result is still optional."],
                ["note!", "I'm sure. If I'm wrong, the app crashes."],
              ],
            },
            "To choose, ask yourself what should happen when it is missing. The answer is about the product, not the syntax.",
          ],
        },
        {
          title: "map and flatMap on optionals",
          blocks: [
            "They transform the content without opening the box by hand. `map` applies a normal function, and `flatMap` is for when that function also returns an optional.",
            {
              code: String.raw`let text: String? = "42"

let length = text.map { $0.count }      // Int?  -> 2
let number = text.flatMap { Int($0) }   // Int?  -> 42
let nested = text.map { Int($0) }       // Int?? -> double box`,
            },
            "If you see a type with `??` in a warning, you almost always wanted `flatMap`.",
          ],
        },
        {
          title: "The trap of ??",
          blocks: [
            "A default value can hide an error. `Decimal(string: input) ?? 0` turns “I don't understand” into “zero euros”, and the expense is saved wrongly without anyone noticing. Use it when the substitute is correct, not to make the code compile.",
          ],
        },
        {
          title: "When ! is acceptable",
          blocks: [
            "In tests, or with a value you write yourself that can't fail, such as a fixed URL. Even then, leave the reason in writing:",
            {
              code: String.raw`guard let url = URL(string: "https://api.example.com") else {
    preconditionFailure("The fixed API URL is not valid")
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
        "The important detail: `Decimal(string: \"12abc\")` can return 12, because it reads as far as it understands. That is why the characters are checked first. This version doesn't accept thousands separators; in a real app, use a `TextField` with a numeric format.",
      ],
    },
    {
      id: "struct-class",
      title: "Struct versus class",
      summary: "A `struct` has value semantics: assigning it gives you an independent copy. A `class` has reference semantics: several variables point to the same object. Try it in the simulator in this lesson.",
      origin: [
        "When you write `var b = a`, the language has to decide what that means. It can give you a photocopy, which you change without affecting the original. Or it can give you another name for the same sheet of paper, and then whatever you write is seen by both.",
        "Swift lets you choose when you create the type. A **struct** behaves like the photocopy: it is a **value type**. A **class** behaves like the shared sheet: it is a **reference type**. A **reference** is just that, a path to an object that lives in memory. Having two paths doesn't create two objects.",
        "In most apps, data (an expense, a person) is a struct, because nobody wants it to change by surprise. What is shared on purpose, such as a signed-in session, is a class.",
      ],
      goal: "Predict whether changing one variable affects another, and justify which of the two types to use.",
      bridge: "In Java and JavaScript objects are references. In Swift the usual choice is to start with `struct`, and `Array`, `String` and SwiftUI views are structs too.",
      steps: [
        "Start with `struct`.",
        "Move to `class` if you need shared identity or a life cycle.",
        "Mark methods that change a struct with `mutating`.",
        "Mark the class as `final` if nobody is going to inherit from it.",
        "Compare content with `==` and identity with `===`.",
      ],
      example: "The app's main model, written as a struct. `mutating` announces that `rename` changes the value itself. The protocols on the first line let you use it in lists, compare it, save it and pass it between tasks.",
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

// If you use it from the app and it lives in a package,
// mark the type, its properties and init as public.`,
      mistake: "Believing that copying a large array is always expensive. Collections share storage until a copy is modified (copy-on-write).",
      exercise: "Write the same test with struct and class, and predict the result before running it.",
      quiz: {
        question: "When would you choose a class?",
        options: ["An amount with its currency", "A session shared by several screens", "A coordinate"],
        answer: 1,
        why: "The session has identity: everyone must see the same object.",
      },
      deep: [
        {
          title: "Copy or reference: the mental model",
          blocks: [
            "A struct is like a document you photocopy: each person writes on their own copy. A class is like a shared document in the cloud: everyone sees the same changes.",
            {
              code: String.raw`struct CopyExpense { var amount: Int }
final class SharedExpense {
    var amount: Int
    init(amount: Int) { self.amount = amount }
}

let a = CopyExpense(amount: 10)
var b = a
b.amount = 50        // a.amount is still 10

let c = SharedExpense(amount: 10)
let d = c
d.amount = 50        // c.amount is also 50`,
            },
            "The struct gets a free `init` with its properties. The class makes you write it. Notice too that `d` is a `let` and yet its content changes.",
          ],
        },
        {
          title: "The bug structs prevent",
          blocks: [
            "Imagine passing an expense to the edit screen. With a class, every keystroke modifies the expense in the list, and cancelling can't undo it. With a struct, you edit a copy and only save it when you confirm. It is the same reason you don't mutate state in React.",
          ],
        },
        {
          title: "Isn't all that copying expensive?",
          blocks: [
            "Small structs are copied very quickly. And `Array`, `Dictionary` and `String` use copy-on-write: assigning only shares the storage, and the real copy happens when someone modifies it while the storage is shared.",
            {
              code: String.raw`var first = Array(repeating: 0, count: 1_000_000)
var second = first    // fast: they share memory
second[0] = 1         // the copy happens here, just once
second[1] = 2         // no need to copy any more`,
            },
            "Your own structs don't get copy-on-write automatically, but they do benefit from it through the arrays and strings they contain.",
          ],
        },
        {
          title: "Equality and identity",
          blocks: [
            {
              terms: [
                [
                  "a == b",
                  "Do they have the same content? Requires `Equatable`. For a struct, Swift generates it if all its properties are.",
                ],
                ["c === d", "Are they the same object? Only for classes."],
              ],
            },
            "In Java, `==` compares references and `equals` compares content. Here it is the other way round: `==` is the content.",
          ],
        },
        {
          title: "When a class is the right choice",
          blocks: [
            {
              list: [
                "There is **one** shared thing: the session, a cache, a connection.",
                "You need to run something when it goes away, with `deinit`.",
                "SwiftUI must observe changes with `@Observable`, which only works on classes.",
                "You inherit from UIKit or another library that requires it.",
              ],
            },
            "**In an interview:** “I start with a struct because it avoids changes at a distance and makes concurrency easier. I use a class when identity matters.” Add an example of your own: that is what convinces.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`// What does it print?
var x = CopyExpense(amount: 1)
var list = [x]
x.amount = 9
print(list[0].amount)        // 1: the array stored a copy

let y = SharedExpense(amount: 1)
let shared = [y]
y.amount = 9
print(shared[0].amount)      // 9: the array stores the reference`,
        },
        "If you got the first case wrong, repeat the idea out loud: putting a struct in an array copies it too.",
      ],
    },
    {
      id: "enums",
      title: "Enums with data",
      summary: "An `enum` lists every possible option, and each case can carry its own data. `switch` makes you cover them all.",
      origin: [
        "Imagine storing the result of a load in three variables: `isLoading`, `error` and `data`. Nothing stops them from contradicting each other, such as loading and failed at once. Those impossible states are a constant source of bugs.",
        "An **enum** is a closed list of possibilities where only one is true. Each possibility is a **case**. What sets Swift's apart is that each case can carry its own data, called **associated values**: “failed” carries the error; “loaded” carries the list.",
      ],
      goal: "Represent states with associated data so that impossible combinations don't compile.",
      bridge: "They are TypeScript's discriminated unions, or Java's `sealed interface` with records.",
      steps: [
        "List the cases that exclude one another.",
        "Add data only to the case that needs it.",
        "Go through them with `switch`, avoiding `default`.",
        "Use `String` as the raw value if it has to travel in JSON.",
        "Add `CaseIterable` to show them in a picker.",
      ],
      example: "Two enums with different uses. `ExpenseCategory` is a closed list that can be saved as text. `Payment` carries its own data in one of its cases, and the `switch` extracts it.",
      code: String.raw`enum ExpenseCategory: String, Codable, CaseIterable, Sendable {
    case food, transport, home, leisure
}

enum Payment {
    case cash
    case card(lastDigits: String)
}

func label(for payment: Payment) -> String {
    switch payment {
    case .cash: "Cash"
    case .card(let digits): "Card \(digits)"
    }
}`,
      mistake: "Adding `default` out of habit. When you add a new case, the compiler no longer tells you what is missing. Also avoid calling it `Category`: it can clash with a system name.",
      exercise: "Model a filter with `.all` and `.category(ExpenseCategory)`.",
      quiz: {
        question: "What do you gain by not adding default?",
        options: ["The compiler points out new cases you haven't handled", "Speed", "Less memory"],
        answer: 0,
        why: "Exhaustiveness turns an oversight into a compile error.",
      },
      deep: [
        {
          title: "Making the wrong thing impossible",
          blocks: [
            "A good model can't represent absurd situations. Compare these two ways of describing a payment:",
            {
              code: String.raw`// Allows meaningless combinations
struct PaymentA {
    var isCash: Bool
    var cardDigits: String?     // cash with a card?
}

// Only allows what exists
enum PaymentB {
    case cash
    case card(lastDigits: String)
}`,
            },
            "`PaymentA` admits four combinations and only two are valid. Every function would have to check. With `PaymentB`, the compiler guarantees it.",
          ],
        },
        {
          title: "Raw values and associated values",
          blocks: [
            {
              terms: [
                [
                  "enum Category: String",
                  "**Raw value:** a fixed text per case, always the same. Useful for JSON and read with `rawValue`.",
                ],
                [
                  "case card(lastDigits: String)",
                  "**Associated value:** data that changes each time. Read with `switch` or `if case`.",
                ],
              ],
            },
            {
              code: String.raw`let category = ExpenseCategory(rawValue: "food")   // ExpenseCategory?
let unknown = ExpenseCategory(rawValue: "xyz")     // nil`,
            },
            "The `init` returns an optional because the text may not match any case.",
          ],
        },
        {
          title: "Reading a single case",
          blocks: [
            "When you only care about one, `switch` is too much:",
            {
              code: String.raw`if case .card(let digits) = payment {
    print("Card \(digits)")
}

let hasCard = payments.contains {
    if case .card = $0 { true } else { false }
}`,
            },
          ],
        },
        {
          title: "Enums have behaviour too",
          blocks: [
            "They can have computed properties and methods. That way, whatever depends on the case stays next to it:",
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
            "If you add `.health`, this `switch` stops compiling until you decide its symbol. That error is a help.",
          ],
        },
        {
          title: "The danger that comes from the API",
          blocks: [
            "If the server adds a new category, apps already installed don't know it and decoding the whole list fails. Protect yourself with a fallback case:",
            {
              code: String.raw`enum SafeCategory: String, Codable {
    case food, transport, other

    init(from decoder: any Decoder) throws {
        let text = try decoder.singleValueContainer().decode(String.self)
        self = SafeCategory(rawValue: text) ?? .other
    }
}`,
            },
            "Bear in mind that if you later save that expense, you will send `other` and lose the original value.",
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
        "`ExpenseCategory?` would also work, with `nil` meaning “all”. The enum is easier to understand and has room to grow, for example with `.month(Date)`.",
      ],
    },
    {
      id: "closures",
      title: "Collections and closures",
      summary: "A closure is an unnamed function that can be stored or passed around. `filter`, `map` and `reduce` transform collections with them.",
      origin: [
        "Many tasks are “go through this list and do something with each element”. The walk is always the same; what changes is that “something”. If you can pass a piece of code as if it were data, you write the walk only once.",
        "That piece of code without a name is a **closure**. It is JavaScript's arrow function or Java's lambda. The name comes from the fact that it “encloses” the surrounding variables it uses and takes them along; later you will see that this affects memory. `$0` is a shortcut for “the first value I receive”.",
      ],
      goal: "Filter, sort and add up a list, and read a closure shortened with `$0` without hesitating.",
      bridge: "They are JavaScript's arrow functions or Java's lambdas. `$0` is the first argument.",
      steps: [
        "Write the long form with parameters.",
        "Shorten it to `$0` if it is still clear.",
        "Filter before transforming.",
        "Use `Dictionary(grouping:by:)` to group.",
        "If the closure is stored for later, it will be `@escaping`: in module 4 you will see why that matters.",
      ],
      example: "Two operations on a list of expenses. The first filters by month, keeps the amounts and adds them up: read it from top to bottom. The second splits the expenses into groups by category.",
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
      mistake: "Accessing `array[0]` without checking. An index that doesn't exist crashes the app: use `first`.",
      exercise: "Return the 3 highest expenses with `sorted` and `prefix`.",
      quiz: {
        question: "What does [1, 2, 3].filter { $0 > 1 } return?",
        options: ["[false, true, true]", "[2, 3]", "2"],
        answer: 1,
        why: "filter keeps the elements that meet the condition.",
      },
      deep: [
        {
          title: "From the long form to the short one",
          blocks: [
            "All these lines do the same thing. Swift removes whatever it can infer:",
            {
              code: String.raw`expenses.filter({ (expense: Expense) -> Bool in return expense.amount > 10 })
expenses.filter({ expense in expense.amount > 10 })
expenses.filter { expense in expense.amount > 10 }
expenses.filter { $0.amount > 10 }`,
            },
            "`in` separates the parameters from the body, like `=>` in JavaScript. If the closure is the last argument, it can go outside the parentheses. Use `$0` on one line; if there are several, give it a name.",
          ],
        },
        {
          title: "Reading a chain step by step",
          blocks: [
            {
              terms: [
                [
                  ".filter { … }",
                  "Of all the expenses, this month's remain. It is still `[Expense]`.",
                ],
                [
                  ".map(\\.amount)",
                  "From each expense, its amount: `[Decimal]`. `\\.amount` is a key path, a reference to the property.",
                ],
                [".reduce(0, +)", "Starts at 0 and adds one by one. The result is a `Decimal`."],
              ],
            },
            "To debug a chain, store each step in a constant and look at its value.",
          ],
        },
        {
          title: "The other useful transformations",
          blocks: [
            {
              code: String.raw`["1", "x", "3"].compactMap { Int($0) }    // [1, 3]: drops the nils
[[1, 2], [3]].flatMap { $0 }              // [1, 2, 3]: flattens
expenses.contains { $0.amount > 100 }     // stops when it finds one
expenses.first { $0.title == "Dinner" }   // optional
expenses.sorted { $0.date > $1.date }     // from newest to oldest`,
            },
          ],
        },
        {
          title: "Capturing: the part that causes trouble",
          blocks: [
            "A closure can use outside variables, and it captures the variable, not a copy of its value:",
            {
              code: String.raw`var count = 0
let add = { count += 1 }
add(); add()
print(count)                       // 2

var price = 10
let show = { [price] in print(price) }   // copies the current value
price = 99
show()                             // 10`,
            },
            "The brackets are the capture list. In module 4 you will use them with `[weak self]` to avoid memory leaks.",
          ],
        },
        {
          title: "@escaping: now or later?",
          blocks: [
            "The closure in `filter` runs and finishes before `filter` returns its result. A button's action, on the other hand, is kept for later: it escapes the function. Swift makes you mark it with `@escaping` because whatever it captures will live longer.",
          ],
        },
        {
          title: "The cost of chains",
          blocks: [
            "Each `filter` or `map` creates a new array. With hundreds of elements it doesn't matter. With hundreds of thousands, `expenses.lazy` avoids the intermediate ones. Measure before complicating things.",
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
        "`prefix(3)` doesn't fail if there are fewer than three. It returns an `ArraySlice`, a window onto the original array, which is why it is converted with `Array`. `sorted` returns a new array; `sort` modifies the current one and needs `var`.",
      ],
    },
    {
      id: "protocolos",
      title: "Protocols and extensions",
      summary: "A `protocol` defines what a type can do. An `extension` adds behaviour to a type, even one that isn't yours.",
      origin: [
        "Your screen needs expenses, but it doesn't care whether they come from the internet, a file or a test. If you tie it to one specific class, it will only work with that one. You need a way to ask for “something that can give me expenses”.",
        "A **protocol** is that request in writing: a list of what a type must be able to do, without saying how. It is Java's interface. A type **conforms** to the protocol when it meets the list. An **extension** adds functions to a type that already exists, even one of Apple's, without touching its code.",
      ],
      goal: "Replace a real dependency with a fake one without touching the code that uses it.",
      bridge: "A protocol is like a Java interface. In addition, you can make an existing type conform to it later.",
      steps: [
        "Define the protocol from what its user needs.",
        "Keep it small.",
        "Make your types conform in an extension.",
        "Receive the protocol in the `init`: it is dependency injection without a framework.",
      ],
      example: "`Report` needs expenses but doesn't know where they come from: it only asks for something that conforms to `ExpenseStore`. Today it is a list in memory and tomorrow it can be a database, without touching `Report`.",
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
      mistake: "Creating a protocol for every type, as sometimes happens in Spring. Do it when there is a real boundary, such as network, disk or clock.",
      exercise: "Create a second, empty `ExpenseStore` and try `Report` with both.",
      quiz: {
        question: "In Spring you would use @Autowired. What about here, to begin with?",
        options: [
          "A global singleton",
          "Pass the dependency through the init",
          "A Swift @Inject annotation",
        ],
        answer: 1,
        why: "The init keeps dependencies in plain sight and makes testing easier.",
      },
      deep: [
        {
          title: "Programming against a capability",
          blocks: [
            "`Report` doesn't need to know whether expenses come from memory, disk or network. It only needs someone to provide them. That “someone” is the protocol.",
            {
              terms: [
                ["protocol ExpenseStore", "The contract: what can be asked for."],
                ["struct MemoryStore: ExpenseStore", "One way of fulfilling it."],
                ["let store: any ExpenseStore", "`Report` accepts any implementation."],
                [
                  "Report(store: MemoryStore(items: []))",
                  "Whoever creates the report chooses which.",
                ],
              ],
            },
            "It is the dependency inversion you already use in Spring, except that here you connect the pieces yourself.",
          ],
        },
        {
          title: "Default implementation",
          blocks: [
            "A protocol extension gives code to everyone who conforms, like the `default` methods of Java interfaces:",
            {
              code: String.raw`extension ExpenseStore {
    var isEmpty: Bool { all().isEmpty }
}

MemoryStore(items: []).isEmpty    // true, without writing it in MemoryStore`,
            },
          ],
        },
        {
          title: "An interview trap",
          blocks: [
            "What is only in the extension is decided by the type you look through. What is in the protocol is decided by the real object.",
            {
              code: String.raw`protocol Greeter { func hello() -> String }
extension Greeter {
    func hello() -> String { "hello" }
    func bye() -> String { "goodbye" }    // not in the protocol
}
struct Pirate: Greeter {
    func hello() -> String { "ahoy!" }
    func bye() -> String { "to sea!" }
}

let greeter: any Greeter = Pirate()
greeter.hello()   // "ahoy!"
greeter.bye()     // "goodbye"`,
            },
            "If you want each type to be able to customise a method, declare it in the protocol too.",
          ],
        },
        {
          title: "Composition over inheritance",
          blocks: [
            "A struct doesn't inherit, but it can conform to several protocols. `Expense` is `Identifiable` (it has an `id`), `Hashable` (it works in sets and navigation) and `Codable` (it travels in JSON). Each one adds a specific capability.",
            "The compiler generates many of them if the properties conform too.",
          ],
        },
        {
          title: "When should you create one?",
          blocks: [
            {
              list: [
                "**Yes:** there are two real implementations, or a real one and another for tests.",
                "**Yes:** it marks the boundary with something external, such as network, disk or clock.",
                "**No:** there is only one implementation and it won't be replaced.",
                "**No:** to copy every method of a class “just in case”.",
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
Report(store: MemoryStore(items: [coffee])).count  // 1`,
        },
        "`Report` hasn't changed in either case. That is the proof that the separation works.",
      ],
    },
    {
      id: "genericos",
      title: "Generics",
      summary: "They let you write code for many types without losing the compiler's checks. Constraints state what the type must satisfy.",
      origin: [
        "You want a function that returns the first element of a list. It works the same for text, numbers or expenses, but without another tool you would have to copy it for each type, or accept “anything” and lose the compiler's help.",
        "A **generic** leaves a gap for the type. In `func first<T>(...)`, `T` is that gap, and it is filled in on each use. You already use them without noticing: `[Expense]` is a generic list filled with `Expense`. A **constraint**, such as `T: Comparable`, limits which types can go in the gap.",
      ],
      goal: "Write a function that works for several types and choose the minimum constraint it needs.",
      bridge: "They are like `<T extends X>` in TypeScript or Java, but Swift keeps the type information at runtime.",
      steps: [
        "Write the concrete version first.",
        "If it comes up again, replace the type with `T`.",
        "Add only the constraints you use.",
        "Read `some P` as a concrete type that isn't named, and `any P` as a box holding any type that conforms to P.",
      ],
      example: "`largest` finds the greatest element of any list. `T` is the type of the elements and `V` the value they are compared by, which must be orderable. The comment shows how to call it.",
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
      mistake: "Starting with the generic version. With a single use, it only adds noise.",
      exercise: "Write `unique` to remove duplicates. Which constraint does the element need?",
      quiz: {
        question: "What does some View mean?",
        options: [
          "Any view, and it can change each time",
          "One concrete view type that isn't named",
          "An optional view",
        ],
        answer: 1,
        why: "some hides a single concrete type; any admits several.",
      },
      deep: [
        {
          title: "The problem they solve",
          blocks: [
            "You want a function that returns the first and last elements. Without generics, you repeat the code for each type or lose information by using `Any`.",
            {
              code: String.raw`func ends<T>(of items: [T]) -> (first: T, last: T)? {
    guard let first = items.first, let last = items.last else { return nil }
    return (first, last)
}

ends(of: [1, 2, 3])        // T is Int
ends(of: ["a", "b"])       // T is String`,
            },
            "`T` is decided at each call, at compile time. The result keeps its exact type and you don't need to convert anything.",
          ],
        },
        {
          title: "Constraints are permissions",
          blocks: [
            "Without constraints you know nothing about `T`: you can't even compare it. Each constraint lets you do something more.",
            {
              terms: [
                ["<T>", "Store, move and return."],
                ["<T: Equatable>", "Also compare with `==`."],
                ["<T: Comparable>", "Also sort with `<`."],
                ["<T: Hashable>", "Also use it in a `Set` or as a key."],
              ],
            },
            "Ask only for the one you use. The fewer you require, the more types can benefit from the function.",
          ],
        },
        {
          title: "some and any, clear at last",
          blocks: [
            {
              code: String.raw`func a(_ store: some ExpenseStore) { }  // one concrete type per call
func b(_ store: any ExpenseStore) { }   // a box with any type

let mixed: [any ExpenseStore] = [MemoryStore(items: []), EmptyStore()]`,
            },
            "With `some`, the compiler knows the real type even though you don't write it, and can optimise. With `any`, the type is discovered at runtime: it lets you mix types, at a small cost.",
            "Rule of thumb: start with `some` in parameters. Use `any` if you store the dependency in a property without complicating the type, or if you mix implementations.",
          ],
        },
        {
          title: "Generic types you already use",
          blocks: [
            "`Array<Element>`, `Dictionary<Key, Value>`, `Optional<Wrapped>` and `Result<Success, Failure>` are generic. `[Expense]` is just the short form of `Array<Expense>`.",
            "Protocols use `associatedtype` for the same purpose. In `Collection`, for example, `Element` depends on each collection.",
          ],
        },
        {
          title: "How it differs from Java",
          blocks: [
            "Java erases generics at compile time: at runtime, `List<String>` is just `List`. Swift keeps the type, so you can ask for `T.self`. That is why `decode([Expense].self, from: data)` knows what to build without Jackson's `TypeReference`.",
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
        "You need `Hashable` to use a `Set`. `insert` returns whether the element was new, and that decides whether it passes the filter. `Array(Set(items))` is shorter but loses the order.",
      ],
    },
    {
      id: "errores",
      title: "Errors",
      summary: "A function that can fail is marked with `throws`. Whoever calls it must write `try` and handle the error or pass it on.",
      origin: [
        "Reading a file or calling a server can go wrong even when your code is right. In some languages a function can fail with no warning anywhere, and you find out once it has failed.",
        "In Swift, a function that can fail says so with **`throws`**, and whoever calls it must write **`try`**. That way the code itself shows every point that can break. **Throwing** an error means interrupting the function and returning the problem instead of the result. **Catching** it with `catch` means deciding what to do about it.",
      ],
      goal: "Define your errors, throw them and show a different message for each one.",
      bridge: "It is similar to Java's checked exceptions, because the failure appears in the signature.",
      steps: [
        "Create an `enum` that conforms to `Error`.",
        "Throw with `throw`.",
        "Call with `try` inside `do`.",
        "Catch the specific cases first and then the general one.",
        "Translate the error into a useful text when it reaches the interface.",
      ],
      example: "A full journey: the possible errors are defined, the function throws them and the `do/catch` responds to each one. The last `catch` picks up any error you hadn't foreseen.",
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
    print("Enter a title")
} catch {
    print("Check the data: \(error)")
}`,
      mistake: "Using `try?` everywhere. It turns the failure into `nil` and you lose the reason.",
      exercise: "Add `titleTooLong(max: Int)` and show the limit in the message.",
      quiz: {
        question: "A call written with try? fails. What happens?",
        options: ["The call is retried", "The app crashes", "The result is nil"],
        answer: 2,
        why: "try? turns the error into nil. The variant that crashes the app is try!.",
      },
      deep: [
        {
          title: "The error is part of the signature",
          blocks: [
            "`throws` warns that the function may not finish well, and `try` marks the exact point in the call where that can happen. Reading the code, you see every possible exit.",
            {
              terms: [
                ["throw", "Leaves the function with an error."],
                ["try", "This can fail; if it does, the error goes up."],
                ["do { } catch { }", "I'll deal with it here."],
                ["try?", "Turn the failure into `nil`."],
                ["try!", "If it fails, crash the app."],
              ],
            },
          ],
        },
        {
          title: "Pass on or handle",
          blocks: [
            "Handle the error where you can do something useful. The layers in between usually just let it through:",
            {
              code: String.raw`func saveExpense(title: String, amount: Decimal) throws {
    try validate(title: title, amount: amount)   // if it fails, it goes up
    try store.save(title, amount)
}

func saveTapped() {                              // the interface decides
    do {
        try saveExpense(title: title, amount: amount)
        message = nil
    } catch let error as ExpenseError {
        message = text(for: error)
    } catch {
        message = "Could not save. Please try again."
    }
}`,
            },
            "The last unconditional `catch` is necessary: Swift doesn't know you have already covered every possible error.",
          ],
        },
        {
          title: "Optional, error or crash?",
          blocks: [
            {
              terms: [
                [
                  "Optional",
                  "Absence is normal and there is nothing to explain: looking for an expense that doesn't exist.",
                ],
                ["throws", "It can fail for several reasons and the caller must tell them apart."],
                [
                  "precondition",
                  "It only happens if there is a programming error. Better to stop than to carry on with corrupt data.",
                ],
              ],
            },
          ],
        },
        {
          title: "Separating the error from the message",
          blocks: [
            "The error describes what happened; the text depends on the language and the screen. A complete `switch` makes you think about each case:",
            {
              code: String.raw`func text(for error: ExpenseError) -> String {
    switch error {
    case .emptyTitle: "Enter a title."
    case .invalidAmount: "The amount must be greater than zero."
    }
}`,
            },
          ],
        },
        {
          title: "defer and typed errors",
          blocks: [
            "`defer` runs something on the way out, whether it went well or badly. It does the job of `finally`, but is written next to whatever it closes.",
            {
              code: String.raw`isSaving = true
defer { isSaving = false }
try saveExpense(title: title, amount: amount)`,
            },
            "Since Swift 6 you can also specify the type with `throws(ExpenseError)`. It is useful in small, closed modules. In an API that will grow, plain `throws` lets you add errors without breaking its users.",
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

// In text(for:):
// case .titleTooLong(let max): "Use at most \(max) characters."`,
        },
        "The limit travels inside the error, so the message can't contradict the validation. `title.count` counts visible characters: an emoji counts as one.",
      ],
    },
    {
      id: "testing",
      title: "Swift Testing",
      summary: "It is the modern testing framework. You mark functions with `@Test` and check with `#expect`.",
      origin: [
        "Checking by hand that everything still works is slow and easy to forget. A test is code that uses your code and warns you if the result isn't the expected one. You repeat it in seconds after each change.",
        "For years, Apple platforms used **XCTest**, and you will find it in almost every project. In 2024 came **Swift Testing**, shorter and clearer, which is the one we use here. **`@Test`** marks a function as a test. **`#expect`** is the check: you write what should be true and, if it isn't, it shows you the real values.",
      ],
      goal: "Test a rule with several cases and limits, using fixed dates and data.",
      bridge: "It is similar to JUnit 5 or Jest. `#require` stops the test if something essential is missing.",
      steps: [
        "Import `Testing`, and your module with `@testable`.",
        "Prepare the data, run and check.",
        "Fix the dates: don't depend on today.",
        "Use arguments to test several cases.",
        "Run with Cmd+U.",
      ],
      example: "Two tests of the previous validation. The first checks that an empty title throws the exact error. The second runs once for each value in `arguments`: zero and minus one.",
      code: String.raw`import Testing
import Foundation
@testable import ExpensesCore

@Test func rejectsEmptyTitle() {
    #expect(throws: ExpenseError.emptyTitle) {
        try validate(title: "", amount: 5)
    }
}

@Test(arguments: [Decimal(0), Decimal(-1)])
func rechazaImporte(_ amount: Decimal) {
    #expect(throws: ExpenseError.invalidAmount) {
        try validate(title: "Coffee", amount: amount)
    }
}`,
      mistake: "Testing only the happy path. Most bugs hide at the limits (empty, zero, change of month).",
      exercise: "Test the monthly total with expenses from 31 January and 1 February.",
      quiz: {
        question: "When do you use #require instead of #expect?",
        options: ["Always", "Only in interface tests", "When there is no point in continuing if it fails"],
        answer: 2,
        why: "#expect records the failure and continues; #require throws and ends the test.",
      },
      deep: [
        {
          title: "What deserves a test",
          blocks: [
            "Test decisions: calculations, rules, limits and conversions. Don't test that Swift can add or that SwiftUI draws a text. A good question is: if someone breaks this, will I find out?",
          ],
        },
        {
          title: "Anatomy of a test",
          blocks: [
            {
              code: String.raw`@Test("The total ignores other months")
func totalIgnoresOtherMonths() throws {
    // Arrange
    let january = try date(2026, 1, 31)
    let february = try date(2026, 2, 1)
    let items = [expense(10, on: january), expense(5, on: february)]

    // Act
    let result = total(items, inSameMonthAs: january, calendar: calendar)

    // Assert
    #expect(result == 10)
}`,
            },
            "The name states the rule, not the method. If it fails in CI, you will know what broke without opening the code.",
          ],
        },
        {
          title: "Swift Testing versus XCTest",
          blocks: [
            {
              terms: [
                ["@Test", "Replaces the class and the `test` prefix."],
                [
                  "#expect(a == b)",
                  "A single macro for everything. When it fails, it shows both values.",
                ],
                ["try #require(x)", "Unwraps an optional or stops the test."],
                ["@Suite struct", "Groups tests. A new instance is created for each one."],
              ],
            },
            "Tests run in parallel by default. If two of them share a file or a global variable, they will fail now and then. XCTest is still needed for interface and performance tests.",
          ],
        },
        {
          title: "Dates: the classic source of strange failures",
          blocks: [
            "A test with `Date()` can pass today and fail on the 1st. And the same instant can be 31 January in Madrid and 1 February in Tokyo. Fix the date, the calendar and the time zone:",
            {
              code: String.raw`let calendar: Calendar = {
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = TimeZone(secondsFromGMT: 0)!   // acceptable in a test
    return calendar
}()

func date(_ year: Int, _ month: Int, _ day: Int) throws -> Date {
    let parts = DateComponents(year: year, month: month, day: day, hour: 12)
    return try #require(calendar.date(from: parts))
}`,
            },
            "That is why `total` receives the calendar as a parameter. When something is hard to test, it usually points to a hidden dependency.",
          ],
        },
        {
          title: "The working cycle",
          blocks: [
            {
              list: [
                "Write the test and check that it **fails**. If it passes first time, it may not be testing anything.",
                "Write the minimum to make it pass.",
                "Clean up the code with the test green.",
                "When you find a real bug, reproduce it with a test first.",
              ],
            },
          ],
        },
      ],
      solution: [
        "With the `calendar` and `date` functions above, all that is missing is a convenient way to create expenses:",
        {
          code: String.raw`func expense(_ amount: Decimal, on date: Date) -> Expense {
    Expense(id: UUID(), title: "Test", amount: amount,
            category: .food, date: date)
}

@Test func separatesJanuaryFromFebruary() throws {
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
        "The second test is the one most people forget: comparing only the month number would mix different years.",
      ],
    },
  ],
  project: [
    "Create a Swift package called ExpensesCore",
    "Model Expense and ExpenseCategory",
    "Write filters by category and a total per month",
    "Define ExpenseError and validate title and amount",
    "Get 8-10 tests passing",
    "Check that no ! is forcing an optional",
  ],
  interview: [],
};
