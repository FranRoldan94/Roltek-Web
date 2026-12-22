import type { GuideImportTask, GuideReference } from "@/types/guide";

/** Reference page: what each Apple module offers. It does not count as progress. */
export const reference: GuideReference[] = [
  {
    id: "import-como-funciona",
    title: "How an import works",
    summary: "`import` gives you access to a **module**: a set of compiled code with its types and functions. It doesn't bring in a file or a single function, but everything public in the module.",
    parts: [
      {
        title: "How it differs from what you know",
        blocks: [
          {
            terms: [
              [
                "React",
                "`import { useState } from \"react\"` picks pieces from a file. In Swift you import the whole module and use its types directly.",
              ],
              [
                "Java",
                "`import java.util.List` shortens a name. In Swift, without the import, the type isn't available.",
              ],
              [
                "Your files",
                "**They aren't imported.** All the files of the same module can see each other. There is no `import \"./Expense\"`.",
              ],
            ],
          },
        ],
      },
      {
        title: "Worth knowing",
        blocks: [
          {
            list: [
              "It is written at the top and applies to that file. Put it in every file that uses the module.",
              "Apple's are already on the iPhone: importing them doesn't add their size to your app.",
              "A surplus import gives no error. Delete it: imports show what the file depends on.",
              "`import SwiftUI` also gives you access to much of Foundation. That is why a type sometimes works without its import. Even so, some projects require it to be written.",
            ],
          },
        ],
      },
      {
        title: "How to find out which one is missing",
        blocks: [
          "The typical message is `Cannot find 'Decimal' in scope`. It means Swift doesn't know that name in this file: an import is missing or there is a typo.",
          {
            list: [
              "Look up the type in Apple's documentation: each page states its **framework**, and that is the name of the import.",
              "In Xcode, use Option + click on a type that already works to see its documentation.",
              "If the type is yours, check which target the file belongs to.",
            ],
          },
        ],
      },
      {
        title: "Variants you will see",
        blocks: [
          {
            terms: [
              ["import Foundation", "The usual one."],
              ["import struct Foundation.Date", "Just one type. Uncommon."],
              [
                "@testable import Expenses",
                "In tests: also lets you use your app's `internal` code.",
              ],
              [
                "import ExpensesCore",
                "A module of yours or from a package. You will only see what is marked `public`.",
              ],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "import-sin-import",
    title: "What needs no import",
    summary: "The Swift standard library is always available, in any file.",
    parts: [
      {
        title: "What it includes",
        blocks: [
          {
            terms: [
              ["Int, Double, Bool, String", "The basic types."],
              [
                "Array, Dictionary, Set",
                "Collections, with `map`, `filter`, `reduce`, `sorted` and `prefix`.",
              ],
              ["Optional, Result", "Values that may be missing, and results with an error."],
              ["Equatable, Hashable, Identifiable", "Protocols for comparing and identifying."],
              ["Codable", "The protocol. What reads the JSON, `JSONDecoder`, is in Foundation."],
              ["Error, print, fatalError", "Errors and utilities."],
              ["Task, actor, AsyncStream", "Modern concurrency."],
            ],
          },
          {
            code: String.raw`// This file compiles without any import
let prices = [2, 31, 4]
let total = prices.reduce(0, +)
print("Total: \(total)")`,
          },
        ],
      },
      {
        title: "The trap",
        blocks: [
          "`Date`, `UUID`, `URL`, `Data` and `Decimal` look basic, but they are **not** here: they belong to Foundation.",
        ],
      },
    ],
  },
  {
    id: "import-foundation",
    title: "Foundation",
    summary: "The basics of almost any app: dates, money, text, files, JSON and networking. It knows nothing about screens.",
    parts: [
      {
        title: "What it brings",
        blocks: [
          {
            terms: [
              ["Decimal", "Money and exact quantities."],
              ["Date, Calendar", "An instant, and calculations with days and months."],
              ["UUID", "Unique identifiers."],
              ["URL, URLComponents", "Addresses and their parameters."],
              ["URLSession, URLRequest", "Network requests."],
              ["Data", "Bytes: what you receive from the network or read from a file."],
              ["JSONDecoder, JSONEncoder", "From JSON to your types and back."],
              ["UserDefaults, FileManager", "Small preferences and files."],
              ["Bundle", "The resources included in the app."],
              ["formatted()", "Dates and amounts written according to the region."],
              ["trimmingCharacters(in:)", "Removes spaces. `replacingOccurrences` lives here too."],
            ],
          },
          {
            code: String.raw`import Foundation

struct Expense: Identifiable, Codable {
    let id: UUID
    var title: String
    var amount: Decimal
    var date: Date
}

let coffee = Expense(id: UUID(), title: "Coffee", amount: 2, date: .now)
print(coffee.amount.formatted(.currency(code: "EUR")))`,
          },
        ],
      },
      {
        title: "When to use it",
        blocks: [
          "In models, networking and business rules. If a file doesn't draw anything, Foundation is usually enough. You use it from module 1.",
        ],
      },
    ],
  },
  {
    id: "import-swiftui",
    title: "SwiftUI",
    summary: "Everything needed to build screens and launch the app.",
    parts: [
      {
        title: "What it brings",
        blocks: [
          {
            terms: [
              ["View, App, Scene", "The pieces of the app."],
              ["Text, Image, Button, TextField", "Visible elements and controls."],
              ["VStack, HStack, List, Form", "Containers."],
              ["NavigationStack, TabView", "Navigation."],
              ["@State, @Binding, @Environment", "State and shared data."],
              ["Color, Font", "Style."],
              [".sheet, .task, .alert", "Modifiers for presenting and reacting."],
              ["withAnimation", "Animations."],
            ],
          },
          {
            code: String.raw`import SwiftUI

struct CounterView: View {
    @State private var count = 0

    var body: some View {
        Button("Pressed \(count) times") { count += 1 }
    }
}`,
          },
        ],
      },
      {
        title: "The trap",
        blocks: [
          "Don't put it in your models. If `Expense.swift` needs SwiftUI, there is probably something visual, such as a colour, that should be in the view.",
        ],
      },
    ],
  },
  {
    id: "import-observation",
    title: "Observation",
    summary: "Lets a class tell SwiftUI when its properties change.",
    parts: [
      {
        title: "What it brings",
        blocks: [
          {
            terms: [
              ["@Observable", "Makes a class observable."],
              ["@ObservationIgnored", "Excludes a property."],
              ["withObservationTracking", "Observing outside SwiftUI. Advanced use."],
            ],
          },
          {
            code: String.raw`import Observation

@MainActor @Observable
final class ExpensesModel {
    var titles: [String] = []
}`,
          },
          "If the file already imports SwiftUI, you don't need it. Import it only when you want a model that doesn't depend on the interface. It appears in module 2 and requires iOS 17.",
        ],
      },
    ],
  },
  {
    id: "import-testing",
    title: "Testing and XCTest",
    summary: "Apple's two testing tools. They go **only** in test targets.",
    parts: [
      {
        title: "What each one brings",
        blocks: [
          {
            terms: [
              ["Testing", "`@Test`, `@Suite`, `#expect` and `#require`. For new logic tests."],
              ["XCTest", "`XCTestCase` and `XCTAssertEqual`. Older code and performance."],
              ["XCUIApplication", "Interface tests: used by importing `XCTest`."],
            ],
          },
          {
            code: String.raw`import Testing
@testable import Expenses    // your app's name

@Test func suma() {
    #expect(2 + 2 == 4)
}`,
          },
        ],
      },
      {
        title: "The trap",
        blocks: [
          "`No such module 'Testing'` or `'XCTest'` usually means the test file is marked as part of the app. Change its target in the inspector.",
        ],
      },
    ],
  },
  {
    id: "import-swiftdata",
    title: "SwiftData",
    summary: "Stores your objects in a database on the device.",
    parts: [
      {
        title: "What it brings",
        blocks: [
          {
            terms: [
              ["@Model", "Turns a class into something that can be saved."],
              ["ModelContainer, ModelContext", "The database and the working session."],
              ["@Query", "Reads data and updates the view."],
              ["@Attribute, @Relationship", "Rules and relationships."],
            ],
          },
          {
            code: String.raw`import SwiftData

@Model
final class Note {
    var text: String
    init(text: String) { self.text = text }
}`,
          },
          "Requires iOS 17. Its predecessor is `import CoreData`, with `NSManagedObject` and `NSPersistentContainer`: you will see it in older apps. Both are in phase 2.",
        ],
      },
    ],
  },
  {
    id: "import-uikit",
    title: "UIKit",
    summary: "The interface system before SwiftUI, still very present in companies.",
    parts: [
      {
        title: "What it brings",
        blocks: [
          {
            terms: [
              ["UIViewController, UIView", "Screens and views."],
              ["UILabel, UIButton, UIStackView", "Elements and containers."],
              ["UICollectionView, UITableView", "Lists."],
              ["UIImage", "Images in memory."],
              ["UIApplication", "The running app."],
              ["UIImpactFeedbackGenerator", "A short vibration."],
            ],
          },
          {
            code: String.raw`import UIKit

final class HelloViewController: UIViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
    }
}`,
          },
        ],
      },
      {
        title: "When to use it",
        blocks: [
          "In a SwiftUI app, only for what SwiftUI doesn't cover. UIKit doesn't exist in a normal macOS program: a package that imports it can't be tested directly on the Mac.",
        ],
      },
    ],
  },
  {
    id: "import-oslog",
    title: "OSLog",
    summary: "Logs that tell you what your app is doing, even once it is in people's hands.",
    parts: [
      {
        title: "What it brings",
        blocks: [
          {
            terms: [
              ["Logger", "Write messages by level and category."],
              ["OSSignposter", "Measure how long an operation takes in Instruments."],
            ],
          },
          {
            code: String.raw`import OSLog

let logger = Logger(subsystem: "com.example.expenses", category: "network")
logger.info("Expenses loaded")`,
          },
          "Use it instead of `print` as soon as the app is serious. Don't log passwords or tokens.",
        ],
      },
    ],
  },
  {
    id: "import-security",
    title: "Security, CryptoKit and LocalAuthentication",
    summary: "Three modules for protecting data.",
    parts: [
      {
        title: "What each one brings",
        blocks: [
          {
            terms: [
              [
                "Security",
                "The Keychain: `SecItemAdd`, `SecItemCopyMatching` and `SecItemDelete`. For tokens. Module 4.",
              ],
              ["CryptoKit", "Digests and encryption: `SHA256`, `AES.GCM`."],
              ["LocalAuthentication", "`LAContext`: Face ID and Touch ID."],
            ],
          },
          {
            code: String.raw`import CryptoKit
import Foundation

let digest = SHA256.hash(data: Data("hello".utf8))
let text = digest.map { String(format: "%02x", $0) }.joined()`,
          },
        ],
      },
      {
        title: "The trap",
        blocks: [
          "To use Face ID you must explain the reason in Info.plist (`NSFaceIDUsageDescription`). If it is missing, the app may crash when it asks.",
        ],
      },
    ],
  },
  {
    id: "import-otros",
    title: "Others you will come across",
    summary: "There is no need to memorise them. Just know they exist and come back when you need them.",
    parts: [
      {
        title: "App features",
        blocks: [
          {
            terms: [
              ["Charts", "Charts: `Chart`, `BarMark`, `LineMark`."],
              ["PhotosUI", "Choosing photos: `PhotosPicker`."],
              ["MapKit", "Maps and place search."],
              ["CoreLocation", "Location. Asks for permission."],
              ["AVFoundation", "Camera, audio and video."],
              ["StoreKit", "Purchases and subscriptions."],
              ["WidgetKit", "Home Screen widgets."],
              ["AppIntents", "Actions for Siri and Shortcuts."],
            ],
          },
        ],
      },
      {
        title: "System",
        blocks: [
          {
            terms: [
              ["UserNotifications", "Permission and notifications."],
              ["BackgroundTasks", "Background work."],
              ["Network", "Connection status: `NWPathMonitor`."],
              ["MetricKit", "Performance data and crashes."],
              ["ImageIO", "Reading and shrinking images without loading them whole."],
            ],
          },
        ],
      },
      {
        title: "Older code",
        blocks: [
          {
            terms: [
              [
                "Combine",
                "`Publisher`, `@Published`, `ObservableObject`. Today `async/await` and `@Observable` are used more, but it abounds in existing apps.",
              ],
              ["Dispatch", "`DispatchQueue`. It usually comes with Foundation."],
              ["CoreData", "The database before SwiftData."],
            ],
          },
        ],
      },
      {
        title: "An example with Charts",
        blocks: [
          {
            code: String.raw`import Charts
import SwiftUI

struct MonthTotal: Identifiable {
    let month: String
    let total: Double
    var id: String { month }
}

struct TotalsChart: View {
    let data: [MonthTotal]
    var body: some View {
        Chart(data) { item in
            BarMark(x: .value("Mes", item.month),
                    y: .value("Total", item.total))
        }
    }
}`,
          },
        ],
      },
    ],
  },
];

/** Task picker at the top of the page. An empty module means no import is needed. */
export const importTasks: GuideImportTask[] = [
  {
    task: "Add up a list of numbers",
    module: "",
    why: "Nothing to import: numbers, lists and reduce belong to the standard library.",
  },
  {
    task: "Store an exact amount",
    module: "Foundation",
    why: "Decimal is in Foundation. It is what you need in the module 1 exercise.",
  },
  {
    task: "Create a screen",
    module: "SwiftUI",
    why: "View, Text, Button and the rest of the interface.",
  },
  {
    task: "Request data from an API",
    module: "Foundation",
    why: "URLSession and JSONDecoder. No external library is needed.",
  },
  {
    task: "Write a test",
    module: "Testing",
    why: "@Test and #expect. Only in the test target.",
  },
  {
    task: "Save expenses on the iPhone",
    module: "SwiftData",
    why: "@Model and @Query. Since iOS 17.",
  },
  {
    task: "Store a token",
    module: "Security",
    why: "The Keychain. Never in UserDefaults.",
  },
  {
    task: "Use my Expense type",
    module: "",
    why: "Nothing, if it is in the same module. Your app's files can see each other.",
  },
  {
    task: "Draw a chart",
    module: "Charts",
    why: "Chart and BarMark. Used together with SwiftUI.",
  },
];
