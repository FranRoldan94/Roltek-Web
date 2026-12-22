import type { GuideSection } from "@/types/guide";

export const phase4: GuideSection = {
  id: "phase-4",
  phase: 4,
  label: "Phase 4",
  short: "Towards senior",
  title: "Towards senior",
  intro: "Code stops being the only thing: you decide with incomplete information, reduce risks and help the team work better.",
  requires: "Having maintained an app with users and worked with other people.",
  ready: "You design a complete feature, defend its costs and roll it out with a plan for going back.",
  lessons: [
    {
      id: "diseno-sistemas",
      title: "Mobile system design",
      summary: "You design a complete feature: data, network, cache, states, failures and rollout. It is a common test in senior interviews.",
      origin: [
        "From a certain level on, the problem is no longer how to program a screen, but which pieces are needed and how they talk to each other. Senior interviews ask it openly (“design a chat”) to see how you think, not for you to hit on one solution.",
        "Mobile has conditions a server doesn't: the network drops, the battery runs out, the system closes you and old versions stay installed for years. A **requirement** is what must be met. A **trade-off** is what you lose by choosing an option. Explaining the trade-offs is the part that is valued most.",
      ],
      goal: "Turn a vague request into requirements, components, expected failures and explicit trade-offs.",
      bridge: "You know the server side. On mobile you add an unreliable network, battery, old versions and processes the system closes.",
      steps: [
        "Clarify requirements and what is left out.",
        "Draw the components and the data flow.",
        "Define the API, pagination and local model.",
        "Go deep into the hardest part: this is where your level shows.",
        "Close with failures, metrics and alternatives.",
      ],
      example: "A template so you don't leave any topic out. Go through the rows in order: the first clarify the problem and the last prove you have thought about releasing and maintaining it.",
      diagram: String.raw`Practice template

Requirements  What it does, for whom, what it doesn't do
Scale         Items per person, size, frequency
Interface     States: loading, empty, error, offline
Data          Source of truth, cache, expiry, migration
Network       Contract, cursor, retries, idempotency
Security      Secrets, personal data, logs
Quality       Tests, accessibility, performance budget
Rollout       Flag, percentage, metrics, way back
Trade-offs    What I sacrificed and when I would revisit it`,
      mistake: "Starting to draw without asking. What is assessed is whether you solve the right problem.",
      exercise: "Design a chat app between two people, with history and offline sending, and record yourself explaining it.",
      quiz: {
        question: "Paginating by cursor instead of page number avoids:",
        options: ["Using JSON", "Repeating or skipping items when new ones come in", "Having a cache"],
        answer: 1,
        why: "The cursor points to a stable position in the data.",
      },
      deep: [
        {
          title: "What is assessed",
          blocks: [
            "There is no right answer. They watch how you turn something vague into a plan: what you ask, what you prioritise, whether you see the risks and whether you explain what you sacrifice. A simple, well-defended design beats a sophisticated one you can't justify.",
          ],
        },
        {
          title: "The questions that change the design",
          blocks: [
            {
              terms: [
                [
                  "Who, and how much?",
                  "A hundred items per person or a hundred thousand: it changes the storage.",
                ],
                ["Offline?", "Reading, creating or editing: each level costs much more."],
                ["In real time?", "Seconds, minutes or on opening: socket, polling or reload."],
                [
                  "Which iOS versions?",
                  "It decides whether you can use modern SwiftUI or SwiftData.",
                ],
                ["Which data?", "If it is sensitive, encryption, logs and the cache change."],
                ["What is left out?", "Say it out loud and write it down."],
              ],
            },
          ],
        },
        {
          title: "A diagram that almost always works",
          blocks: [
            {
              diagram: String.raw`Screens ──► View models ──► Repository
                                    │        │
                             Local base   API / socket
                                    ▲        │
                                    └── Sync engine

The interface reads from the local database.
The network writes to the local database.`,
            },
            "Draw it first and adapt it. If the app doesn't need to work offline, remove the engine and say why. Simplifying on purpose is a good sign.",
          ],
        },
        {
          title: "Paginating well",
          blocks: [
            {
              terms: [
                [
                  "By page",
                  "`?page=3`. Easy, but if something new comes in, items are repeated or skipped.",
                ],
                [
                  "By cursor",
                  "`?after=abc`. Stable. It is the usual choice for lists that change.",
                ],
              ],
            },
            "In the app, request the next page before reaching the end, avoid repeated requests and remove duplicates by id.",
          ],
        },
        {
          title: "Choosing real time",
          blocks: [
            {
              terms: [
                ["Polling", "Asking every so often. Simple; it uses battery."],
                [
                  "WebSocket",
                  "A connection open in both directions. Chat. You have to reconnect and recover what was lost.",
                ],
                ["SSE", "Only from the server to the app. Simpler than a socket."],
                ["Push", "With the app closed. No delivery guarantee."],
              ],
            },
            "A typical combination: a socket with the app open, push with the app closed and, on returning, requesting whatever is missing since the last known message.",
          ],
        },
        {
          title: "How to lead the conversation",
          blocks: [
            "Think out loud. Propose and ask: “I would start here; are you more interested in another part?”. If they question something, don't get defensive: explore the alternative. Keep the end for failures, metrics and what you would leave for a second version.",
          ],
        },
      ],
      solution: [
        "A summarised solution for the chat:",
        {
          terms: [
            [
              "Scope",
              "One to one, text, history, offline. Out: groups, calls and end-to-end encryption.",
            ],
            [
              "Model",
              "`Message(id, conversationID, text, sentAt, serverSequence?, status)`. The phone creates the id.",
            ],
            [
              "Sending",
              "It is saved as “sending”, shown at once and goes out through the pending queue.",
            ],
            ["Receiving", "WebSocket. On reconnecting: “give me everything after sequence 1042”."],
            [
              "Order",
              "By the server's sequence, not the phone's clock. Unsent ones go at the end.",
            ],
            ["Duplicates", "Discarded by id."],
            [
              "List",
              "The last 50 are loaded and earlier ones requested by cursor. No jumps when inserting above.",
            ],
            ["Failures", "Retry with a wait, a “not sent” state and a button to try again."],
            ["Metrics", "Percentage delivered, time to deliver and crash-free sessions."],
            ["Trade-off", "Old history can't be searched offline: it saves space and complexity."],
          ],
        },
        "When you listen to your recording, check three things: whether you asked before drawing, whether you mentioned any cost and whether you explained what happens when the connection drops halfway through sending.",
      ],
    },
    {
      id: "modular-escala",
      title: "Modularising at scale",
      summary: "With several teams, feature modules make it possible to work, test and build separately. The hard part is stopping them from knowing about each other.",
      origin: [
        "With three people, an app in a single block works. With thirty, everyone touches the same files, building takes minutes and nobody knows who is responsible for each part.",
        "**Modularising** is splitting the app into pieces with a clear boundary, each with its team. The hard part isn't cutting, but deciding who can use whom. A **dependency graph** is that drawing: arrows from each module to the ones it needs. If the arrows form a circle, it doesn't build. The module's **interface** is the little it shows to the rest.",
      ],
      goal: "Break a cycle between two features with an interface module.",
      bridge: "The same principles as microservices or Gradle modules, without the cost of the network.",
      steps: [
        "Draw the current dependency graph.",
        "Separate by feature, not by type of file.",
        "Publish small interfaces.",
        "Join everything in the app, which is the one that knows the implementations.",
        "Measure the build before and after.",
      ],
      example: "A map of modules: each arrow means “imports”. The two features don't know each other; both depend on a small interface, so they can be built and changed separately.",
      diagram: String.raw`App  (joins everything)
 ├── ExpensesFeature ──► ExpensesInterface
 ├── ProfileFeature  ──► ExpensesInterface
 ├── DesignSystem
 └── Networking ───────► Core

Rules
- A Feature never imports another Feature: it uses its Interface
- Core imports nobody
- Each module has a team responsible for it
- One sample app per Feature, to work quickly`,
      mistake: "Splitting into fifty modules without measuring. Too many modules also slow down the build, and launch too if they are dynamic.",
      exercise: "Draw the graph of an app you know and mark the cycles.",
      quiz: {
        question: "ProfileFeature needs to open an expense. What does it import?",
        options: ["ExpensesInterface", "ExpensesFeature", "Networking"],
        answer: 0,
        why: "It depends on the contract, and the app provides the implementation.",
      },
      deep: [
        {
          title: "What hurts when the app grows",
          blocks: [
            {
              list: [
                "A small change rebuilds everything.",
                "Two teams block each other in the same files.",
                "Nobody knows who is responsible for something.",
                "Touching payments breaks the profile.",
              ],
            },
            "Modularising tackles those specific problems. If you don't have them, wait.",
          ],
        },
        {
          title: "The interface module",
          blocks: [
            "The central trick is separating the contract from the implementation. The rest depend on the contract, which is small and changes little:",
            {
              code: String.raw`// ExpensesInterface: very small
public protocol ExpensesRouting {
    @MainActor func expenseDetail(id: UUID) -> AnyView
}

// ProfileFeature: only knows the interface
import ExpensesInterface
struct RecentView: View {
    let expenses: any ExpensesRouting
    let lastID: UUID
    var body: some View {
        NavigationLink("Latest expense") { expenses.expenseDetail(id: lastID) }
    }
}

// The app: joins the two parts
struct ExpensesRouter: ExpensesRouting {
    func expenseDetail(id: UUID) -> AnyView { AnyView(ExpenseDetail(id: id)) }
}`,
            },
            "Here `AnyView` is reasonable: it hides the type at the boundary and is used once per screen. Also, if the inside of `ExpensesFeature` changes, `ProfileFeature` isn't rebuilt.",
          ],
        },
        {
          title: "By feature, not by layer",
          blocks: [
            {
              terms: [
                [
                  "By layer",
                  "`Views`, `ViewModels`, `Services`. Each change touches every module.",
                ],
                ["By feature", "`Expenses`, `Profile`. A change usually touches one."],
              ],
            },
            "It is the same reason for splitting microservices by domain and not by technical layer.",
          ],
        },
        {
          title: "What goes in the centre",
          blocks: [
            "The modules everyone uses are the most dangerous: each change affects everybody. Keep `Core` and `DesignSystem` small, stable and with someone responsible. If you aren't sure whether something is shared, leave it in its feature. Duplicating twenty lines is cheaper than the wrong dependency.",
          ],
        },
        {
          title: "Static or dynamic",
          blocks: [
            {
              terms: [
                ["Static", "The code is built into the app. Faster launch."],
                [
                  "Dynamic",
                  "A separate library, loaded at start-up. Useful for sharing with extensions.",
                ],
              ],
            },
            "Local packages are usually linked statically. Many dynamic frameworks can make launch longer: measure it.",
          ],
        },
        {
          title: "Tools",
          blocks: [
            "SPM goes a very long way. With dozens of modules and people, Tuist generates the projects and avoids conflicts in the `.xcodeproj`, and Bazel shares builds between machines. Each one adds maintenance: it needs somebody to take charge of it.",
          ],
        },
      ],
      solution: [
        "A graph with a common problem:",
        {
          diagram: String.raw`ExpensesFeature ──► ProfileFeature     (shows the person's name)
ProfileFeature  ──► ExpensesFeature    (shows the latest expense)
        ▲__________________│   cycle: SPM won't build it

Solution
ExpensesFeature ──► ProfileInterface
ProfileFeature  ──► ExpensesInterface
App             ──► everything`,
        },
        "If everything lives in a single target, the cycle exists all the same, but nobody warns you. To find it, choose a folder and look for which types it uses from the others. Warning signs: arrows in both directions, a module everyone points to that changes every week, and a feature that imports five.",
      ],
    },
    {
      id: "compilacion",
      title: "Builds and budgets",
      summary: "The team's waiting time and the app's performance get worse little by little. A budget sets a limit and warns when it is exceeded.",
      origin: [
        "If building takes five minutes and you do it thirty times a day, you lose a couple of hours, and your concentration with them. The same goes for the app's size or its launch: they get a little worse each week and nobody notices until it is serious.",
        "A **clean** build starts from zero; an **incremental** one only redoes what changed, and it is the one you live with every day. A **budget** is a limit agreed in advance (“it launches in under a second”) that is measured automatically. If a change exceeds it, you talk before accepting it, not months later.",
      ],
      goal: "Measure what slows down the build and set a limit the team respects.",
      bridge: "It is the web's bundle size budget, applied to launch, memory and builds.",
      steps: [
        "Measure clean and incremental builds.",
        "Look at the Build With Timing Summary report.",
        "Set a limit for launch and size.",
        "Check it in CI.",
        "Assign someone responsible for each limit.",
      ],
      example: "Four limits, with what happens when they are exceeded. The figures are an example. What makes the table useful is the last column and the final line, which sets how it is measured.",
      diagram: String.raw`Sample budget (adjust it with your measurements)

Metric                     Limit       If exceeded
Cold launch, p90           1.5 s       Reviewed before release
Download size              60 MB       Warning in the pull request
Incremental build          20 s        Task in the next cycle
Pull request tests         10 min      Split up or trimmed

Measured on: reference device, Release, 10 repetitions`,
      mistake: "Using the average. It hides whoever has the worst time: look at percentiles, such as p90 or p99.",
      exercise: "Measure ten cold launches of your app and calculate the median and p90.",
      quiz: {
        question: "A p90 of 1.5 s means:",
        options: ["The average is 1.5 s", "90% of cases take 1.5 s or less", "90% take longer"],
        answer: 1,
        why: "The remaining 10% take longer, and it is worth knowing who they are.",
      },
      deep: [
        {
          title: "The invisible cost",
          blocks: [
            "Do the sum with your team: 10 people, 40 builds a day and 30 extra seconds are more than 3 hours a day. Also, beyond a certain time people switch windows and lose their thread. With numbers like these it is easy to justify an improvement.",
          ],
        },
        {
          title: "Clean and incremental",
          blocks: [
            {
              terms: [
                ["Clean", "From scratch. It matters in CI and when switching branches."],
                ["Incremental", "After touching one file. It is the one you suffer all day."],
              ],
            },
            "Improving one doesn't always improve the other. Splitting into modules mainly helps the incremental one.",
          ],
        },
        {
          title: "Finding what is slow",
          blocks: [
            {
              code: String.raw`# Other Swift Flags setting, for investigating only
-Xfrontend -warn-long-expression-type-checking=200
-Xfrontend -warn-long-function-bodies=200`,
            },
            "Xcode will warn about anything that takes more than 200 ms to type-check. It is usually a long expression mixing literals and operators. Splitting it or annotating a type fixes it:",
            {
              code: String.raw`// Slow: the compiler tries many combinations
let total = items.map { $0.price * 1.21 + 2 }.reduce(0) { $0 + $1 / 100 }

// Fast: you tell it the type
let prices: [Double] = items.map { item in item.price * 1.21 + 2 }
let total: Double = prices.reduce(0) { sum, price in sum + price / 100 }`,
            },
          ],
        },
        {
          title: "Budgets that are met",
          blocks: [
            {
              list: [
                "**Measurable** automatically.",
                "**With headroom** over the current value, so it doesn't fail because of noise.",
                "**With an agreed consequence**: warn, block or open a task.",
                "**With someone responsible.**",
              ],
            },
            "A limit that is ignored the first time ceases to exist. Better two that are respected than ten in a document.",
          ],
        },
        {
          title: "Percentiles, with an example",
          blocks: [
            "Ten launches in seconds: 0.8 · 0.8 · 0.9 · 0.9 · 0.9 · 1.0 · 1.0 · 1.1 · 1.4 · 4.2. The average is 1.3 and describes nobody. The median is 0.95: the normal case. The p90 is 1.4. And that 4.2 is a real person who may uninstall the app.",
            "With little data, high percentiles vary a lot. For p99 you need hundreds or thousands of production measurements.",
          ],
        },
        {
          title: "App size",
          blocks: [
            "Uncompressed images, languages and libraries take up space. In App Store Connect you can see the real size per device. It matters most where data is expensive or storage is scarce.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`func percentile(_ values: [Double], _ p: Double) -> Double? {
    guard !values.isEmpty, (0...100).contains(p) else { return nil }
    let sorted = values.sorted()
    let rank = Int((p / 100 * Double(sorted.count)).rounded(.up))
    return sorted[max(rank, 1) - 1]
}

let launches = [0.9, 1.0, 0.8, 4.2, 0.9, 1.1, 0.8, 1.4, 0.9, 1.0]
percentile(launches, 50)   // 0.9
percentile(launches, 90)   // 1.4`,
        },
        "This method always picks a real value from the list, which is why it gives 0.9 where the interpolated median gave 0.95. Both are valid: always use the same one so you can compare. Between launches, close the app completely; if you open it straight away, you will measure warm launches, which are faster.",
      ],
    },
    {
      id: "despliegue",
      title: "Flags and gradual rollout",
      summary: "A mobile version can't be withdrawn from the phones that already have it. That is why you release little by little and can turn features off from the server. Try it in the simulator in this lesson.",
      origin: [
        "On the web, if you publish a bug, you go back to the previous version in minutes. Not on iOS: the new version goes through Apple's review, each person updates when they like and you can't take away the one they already have installed.",
        "Two precautions come out of that. A **phased release** hands the version to a percentage each day, so that a bug affects few people. A **feature flag** is a switch that lives on your server: the code travels switched off inside the app and you turn it on or off without publishing anything. The first slows the rollout; the second stops the damage.",
      ],
      goal: "Turn on a feature by percentages and turn it off without releasing another version.",
      bridge: "On the web you go back in minutes. Here you depend on a new version and on people installing it.",
      steps: [
        "Put risky things behind a flag.",
        "Define a safe value for when there is no connection.",
        "Turn on phased release in App Store Connect.",
        "Watch the metrics before continuing.",
        "Remove the flag when it is no longer needed.",
      ],
      example: "A flag that comes from the server. If it is missing or the response is old, it is `false`, which is the safe option. The last line chooses the implementation at a single point in the app.",
      code: String.raw`struct FeatureFlags: Codable, Sendable {
    var newSync = false          // safe default value

    private enum CodingKeys: String, CodingKey { case newSync }

    init() {}
    init(from decoder: any Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        newSync = try values.decodeIfPresent(Bool.self, forKey: .newSync) ?? false
    }
}

let engine: any SyncEngine = flags.newSync ? NewSyncEngine() : LegacySyncEngine()`,
      mistake: "Believing that pausing the release fixes those who already updated. It only stops new automatic updates: you need the flag or a fix.",
      exercise: "Write the rollback plan for your next feature.",
      quiz: {
        question: "The App Store's phased release lasts, without pauses:",
        options: ["1 day", "7 days", "30 days"],
        answer: 1,
        why: "It goes from 1% to 100% of people with automatic updates. Anyone can update by hand sooner.",
      },
      deep: [
        {
          title: "Releasing isn't activating",
          blocks: [
            "They are two different decisions. **Releasing** puts the code on the phones. **Activating** makes the feature get used. Separating them lets you ship half-finished code without anyone seeing it, and turn it off without going through review.",
          ],
        },
        {
          title: "Two controls that complement each other",
          blocks: [
            {
              terms: [
                [
                  "Phased release",
                  "Controls the **version**. Apple manages it: 1, 2, 5, 10, 20, 50 and 100% over seven days.",
                ],
                [
                  "Feature flag",
                  "Controls the **feature**. You manage it, by person, country or version.",
                ],
              ],
            },
            "The phased release can be paused for up to 30 days in total. Pausing doesn't withdraw the version, and anyone can update by hand in the meantime.",
          ],
        },
        {
          title: "Distributing in a stable way",
          blocks: [
            "If you decide at random on each launch, the feature will appear and disappear. Calculate a fixed number per person:",
            {
              code: String.raw`import CryptoKit

func isEnabled(flag: String, userID: String, percentage: Int) -> Bool {
    let digest = SHA256.hash(data: Data("\(flag):\(userID)".utf8))
    let bucket = digest.prefix(4).reduce(UInt32(0)) { $0 << 8 | UInt32($1) } % 100
    return bucket < UInt32(percentage)
}`,
            },
            "Including the flag's name stops the same people from always being the first to get everything. Don't use Swift's `hashValue`: it changes on each run. Better still, do the calculation on the server.",
          ],
        },
        {
          title: "When there is no response",
          blocks: [
            {
              list: [
                "Use the last known value, stored locally.",
                "If there never was one, the safe value written in the code.",
                "Don't block launch waiting for the flags.",
                "Don't change a feature halfway through a session: apply it at the next launch, unless it is an emergency switch-off.",
              ],
            },
          ],
        },
        {
          title: "Flag debt",
          blocks: [
            "Ten active flags are 1,024 combinations, and you have tested almost none of them. Give each one someone responsible and a removal date, and create the deletion task the same day as the flag.",
          ],
        },
        {
          title: "The last resort",
          blocks: [
            "A forced update blocks old versions. It is very annoying and leaves out anyone who can't update iOS. Have the mechanism ready before you need it, because versions already released without it won't be able to obey.",
          ],
        },
      ],
      solution: [
        "A one-page plan for the new sync:",
        {
          terms: [
            [
              "Flag",
              "`newSync`, off by default. Responsible: you. Planned removal: 6 weeks after 100%.",
            ],
            ["Phases", "Team → 1% → 10% → 50% → 100%, with at least two days between phases."],
            ["Signals", "Sync errors, duplicate expenses and crash-free sessions."],
            ["Threshold", "Stop if errors exceed 1% or a single lost expense appears."],
            [
              "Rollback",
              "Turn off the flag. The old engine must be able to read what the new one wrote.",
            ],
            ["Proof", "Turn on, create data, turn off and check that it is still there."],
            ["Notice", "A message prepared for support."],
          ],
        },
        "The fifth line is the one almost nobody thinks of: if the data format changes, turning off the flag isn't enough to go back. Write in a way that is compatible with both during the transition.",
      ],
    },
    {
      id: "metricas",
      title: "Metrics that help you decide",
      summary: "A few measures tell you whether the app works and whether the feature is useful. Each should have a threshold and someone responsible.",
      origin: [
        "“People complain that it is slow” doesn't say how many people, or how slow, or whether the last change fixed it. Without a number, everyone on the team defends their impression.",
        "A **metric** is that number, always measured the same way. The average misleads: if nine people wait one second and one waits thirty, the average says four and describes nobody. That is why **percentiles** are used: the p95 is the time that isn't exceeded 95% of the time. A good metric is tied to a decision: if it drops below this, we do that.",
      ],
      goal: "Define a metric with its threshold and the decision that will be taken if it is exceeded.",
      bridge: "They are the backend's SLIs and SLOs, measured on phones you don't control.",
      steps: [
        "Start with the question, not the event.",
        "Measure crash-free sessions and hangs.",
        "Measure whether the main task gets completed.",
        "Break it down by app version and iOS version.",
        "Collect the minimum and respect privacy.",
      ],
      example: "A receiver for the reports iOS prepares. The first bring usage metrics and the second, diagnostics of crashes and hangs. Both are sent to your server to be analysed.",
      code: String.raw`import MetricKit

final class MetricsReceiver: NSObject, MXMetricManagerSubscriber {
    func start() { MXMetricManager.shared.add(self) }

    func didReceive(_ payloads: [MXMetricPayload]) {
        for payload in payloads { upload(payload.jsonRepresentation()) }
    }
    func didReceive(_ payloads: [MXDiagnosticPayload]) {
        for payload in payloads { upload(payload.jsonRepresentation()) }
    }
    private func upload(_ data: Data) { /* send to your server */ }
}`,
      mistake: "Celebrating that the number of taps goes up. People may be tapping more because they can't find what they are looking for.",
      exercise: "Define for your app one health metric, one usage metric and its threshold.",
      quiz: {
        question: "Which metric best leads to an action?",
        options: ["Total downloads", "Expenses saved without error, by version", "Screen taps"],
        answer: 1,
        why: "If it drops in one version, you know where to look.",
      },
      deep: [
        {
          title: "Starting with the decision",
          blocks: [
            "Before measuring something, complete this sentence: “If this number falls below X, we will do Y”. If you can't finish it, don't measure it yet. A dashboard with forty charts nobody looks at informs nobody.",
          ],
        },
        {
          title: "Three families",
          blocks: [
            {
              terms: [
                ["Health", "Does it work? Crash-free sessions, hangs, network errors, launch."],
                ["Usage", "Is it useful? Tasks completed, people who come back."],
                ["Business", "Is it worth it? Subscriptions, cancellations, support cost."],
              ],
            },
            "Always combine one you want to raise with another that mustn't get worse. You can increase sign-ups by removing the confirmation, and send errors soaring at the same time.",
          ],
        },
        {
          title: "Reading a percentage carefully",
          blocks: [
            "“99.5% crash-free sessions” sounds good. With 200,000 sessions a day, that is 1,000 crashes a day. Also look at how many different people it affects and whether it is concentrated in one model or version.",
            {
              diagram: String.raw`Version   Sessions   Crash-free
2.3       180.000    99,8 %
2.4        20,000    97.0%    ◄── here
Total     200,000    99.5%    (the average hides it)`,
            },
          ],
        },
        {
          title: "A healthy event log",
          blocks: [
            {
              code: String.raw`enum AnalyticsEvent {
    case expenseSaved(source: Source, offline: Bool)
    case syncFailed(code: Int)

    enum Source: String { case manual, receipt }

    var name: String {
        switch self {
        case .expenseSaved: "expense_saved"
        case .syncFailed: "sync_failed"
        }
    }
}

protocol Analytics: Sendable {
    func track(_ event: AnalyticsEvent)
}`,
            },
            "With an enum there are no misspelled names or made-up properties, and in tests you can check what is sent. Don't send expense titles or free text: they usually contain personal data.",
          ],
        },
        {
          title: "What Apple gives you",
          blocks: [
            "MetricKit delivers aggregated performance reports and diagnostics of crashes and hangs. Xcode Organizer shows something similar without writing code, only from those who agree to share data. For funnels and usage you need your own solution.",
          ],
        },
        {
          title: "Privacy",
          blocks: [
            {
              list: [
                "Collect the minimum and define how long it is kept.",
                "If you track people across other companies' apps or websites, you need App Tracking Transparency permission.",
                "In the European Union, some analytics require consent: confirm it with whoever handles legal matters.",
                "Reflect what you collect in the App Store labels.",
              ],
            },
          ],
        },
      ],
      solution: [
        {
          terms: [
            ["Health", "Expenses saved without error ÷ attempts to save, by version."],
            [
              "Threshold",
              "Below 99% for one hour with at least 200 attempts: whoever is on call is alerted.",
            ],
            ["Usage", "People who record an expense at least 3 days a week."],
            [
              "Usage threshold",
              "If it drops by more than 10% between versions, the change is reviewed before the rollout continues.",
            ],
          ],
        },
        "The minimum number of attempts avoids absurd alarms: with 5 attempts, a single failure is already 80%. And the usage metric isn't “people who open the app”, because opening it without recording anything doesn't show that it is useful to them.",
      ],
    },
    {
      id: "incidencias",
      title: "Handling incidents",
      summary: "First you reduce the damage and then you look for the cause. At the end you write down what happened and what will change, without looking for someone to blame.",
      origin: [
        "Sooner or later, something breaks for many people at once. At that moment there are nerves, several people touching things and nobody who knows what has already been tried. Having a method agreed beforehand avoids making it worse.",
        "An **incident** is a serious problem in progress. **Mitigating** is stopping the damage even if you don't know the cause: turning a feature off, for example. **Fixing** comes later, calmly. The **postmortem** is the document written at the end: what happened and what changes so it doesn't happen again, without looking for someone to blame.",
      ],
      goal: "Reduce the damage before looking for the cause and write an analysis with verifiable actions.",
      bridge: "The basics are those of any production system. On mobile, prepare the levers beforehand, because there is no immediate way back.",
      steps: [
        "Confirm who is affected and since when.",
        "Mitigate: flag, pause or server change.",
        "Report at fixed intervals.",
        "Fix it with a test that reproduces it.",
        "Write the analysis within a few days.",
      ],
      example: "The outline of a post-incident analysis. The first rows tell what happened; the useful ones are the last two: what limited the damage and what will change, with someone responsible.",
      diagram: String.raw`Incident analysis

Summary       What happened, in two sentences
Impact        People, duration, data affected
Timeline      Start, detection, mitigation, solution
Cause         What allowed it (technical and process)
What helped   What limited the damage
Actions       Task, person responsible and date

Rule: describe decisions with the information available
at that moment. Never name someone to blame.`,
      mistake: "Looking for the cause while the bug keeps affecting more people. Mitigate first.",
      exercise: "Write the analysis of a real failure you have experienced on the web or backend.",
      quiz: {
        question: "A bug crashes the app when a feature behind a flag is opened. First of all:",
        options: ["Debug locally", "Write the analysis", "Turn off the flag"],
        answer: 2,
        why: "It reduces the damage in minutes and gives you time to investigate.",
      },
      deep: [
        {
          title: "The first three questions",
          blocks: [
            {
              list: [
                "Who is affected, and how much? Everyone, one version, one country.",
                "Is it getting worse?",
                "Is there a risk to data or money?",
              ],
            },
            "That decides the severity. You don't need to know the cause to start acting.",
          ],
        },
        {
          title: "An app's levers",
          blocks: [
            {
              terms: [
                ["Turn off the flag", "Minutes. The best one, if you prepared it."],
                ["Change the server", "Minutes. Return something the broken version understands."],
                ["Pause the phases", "Minutes. Stops it reaching more people."],
                ["Release a fix", "Hours to days. There is expedited review, for serious cases."],
                [
                  "Go back to the previous version",
                  "It doesn't exist as such: you have to release a new one with the old code.",
                ],
              ],
            },
            "The second is often forgotten. Knowing the backend, or having whoever runs it close by, is a real advantage in these situations.",
          ],
        },
        {
          title: "Sharing out roles",
          blocks: [
            {
              terms: [
                ["Coordinates", "Decides and keeps order. Doesn't program."],
                ["Investigates", "Looks for the cause and tries solutions."],
                ["Communicates", "Informs support and the company."],
              ],
            },
            "In small teams, one person takes on several, but it is worth saying out loud who is coordinating. Note each action with its time: it will help you with the analysis.",
          ],
        },
        {
          title: "Communicating well",
          blocks: [
            {
              diagram: String.raw`14:20  New expenses aren't being saved in version 2.4.
       It affects around 10% of active people.
       No data already saved is being lost.
       We have paused the rollout and are turning the feature off.
       Next update at 14:50, whether or not there is news.`,
            },
            "What is happening, to whom, what is being done and when you will write again. No hypotheses presented as facts.",
          ],
        },
        {
          title: "Finding the cause without blame",
          blocks: [
            "“Somebody made a mistake” is never the final cause. Ask why it was possible and why it wasn't detected sooner. People always make mistakes; the system must allow for it.",
            {
              diagram: String.raw`Why did the app crash?           A field arrived empty
Why did it arrive empty?         The backend made it optional
Why couldn't the app handle it?  Nobody knew about the change
Why did nobody know?             API changes aren't announced
Action                           Contract test in the backend's CI`,
            },
          ],
        },
        {
          title: "Actions that get done",
          blocks: [
            "Three actions with someone responsible and a date are worth more than fifteen intentions. “Be more careful” isn't an action. A test, an alarm or an automatic limit is.",
          ],
        },
      ],
      solution: [
        "A complete example. Invented data:",
        {
          diagram: String.raw`Summary     On 12 March, 8% of people couldn't sign in
            for 50 minutes.
Impact      About 1,900 people. No data loss.

Timeline
10:05       Backend 3.8 is deployed
10:18       Support receives the first messages
10:31       Confirmed: it fails in app 2.1 and earlier
10:55       Back to backend 3.7. Recovered

Cause       A field used by old versions was renamed.
            The tests only covered the app's latest version.
Helped      Being able to revert the backend in minutes.
Missing     An alarm: support detected it, not us.

Actions
1. Contract tests with JSON from the last 3 versions      (Ana, 20 Mar)
2. Alarm if login drops below 95%                         (Luis, 18 Mar)
3. Guide to removing API fields                           (you, 27 Mar)`,
        },
        "When you write yours, check that nobody is singled out for blame, that the cause explains why the failure was **possible** and that some action would have prevented the problem or shortened it.",
      ],
    },
    {
      id: "revision",
      title: "Reviewing code",
      summary: "Reviewing is for reducing risks and sharing knowledge, not for imposing tastes. A tool does the mechanical part.",
      origin: [
        "Whoever writes some code sees what they meant to do, not always what they did. Someone else reads it without that prior idea and finds what is missing. Along the way, two people know that code instead of one.",
        "The review is done on a **pull request**: the proposed change, with its explanation, before joining it to the rest. The usual failing is to stay with names and spacing, which a tool can check, and not ask what matters: does it solve the problem?, what happens if the network fails? A **blocking** comment prevents the change from being merged; the rest are suggestions, and it helps to say which is which.",
      ],
      goal: "In a review, separate what blocks from what is a preference, and propose a way forward.",
      bridge: "The same as in your current projects, with new questions: memory, main thread, offline and accessibility.",
      steps: [
        "Read the aim of the change first.",
        "Look at design and behaviour before style.",
        "Distinguish what blocks from what is optional.",
        "Explain why and propose a way forward.",
        "Respond soon: waiting has a cost too.",
      ],
      example: "Questions that look for bugs the compiler can't see. The comment at the end is a model: it says whether it blocks, explains the effect on the person and proposes a way forward.",
      diagram: String.raw`Questions for an iOS change

- What happens offline, with an expired session or on cancelling?
- Who owns this state? Are there copies?
- Could self be held longer than it should?
- Is there heavy work on the main actor?
- Does it work with VoiceOver and large text?
- Does it break old versions or saved data?
- Which test would fail if this broke?

A useful comment:
“Blocks: if the view disappears while loading, this shows
an error. Shall we handle cancellation separately, as in ExpensesModel?”`,
      mistake: "Leaving thirty style comments and missing a data loss.",
      exercise: "Review an open pull request in a public project and write only three important comments.",
      quiz: {
        question: "What should block the merge?",
        options: ["A name that could be better", "A long line", "A possible data loss"],
        answer: 2,
        why: "The rest can be a suggestion or an automatic rule.",
      },
      deep: [
        {
          title: "The order of a good review",
          blocks: [
            {
              list: [
                "Read the description. What problem does it solve?",
                "Look at the whole: is it the right approach?",
                "Follow the main journey.",
                "Look for edge cases.",
                "Read the tests: would they fail if it broke?",
                "Lastly, names and details.",
              ],
            },
            "If the approach doesn't convince you, say so before commenting on forty lines that may disappear. And preferably in a conversation.",
          ],
        },
        {
          title: "Labelling importance",
          blocks: [
            {
              terms: [
                ["Blocks", "A bug, a risk to data or security. It must be resolved."],
                ["Suggestion", "It would be better. The author decides."],
                ["Question", "I don't understand it. Perhaps the code needs a comment."],
                ["Good", "Something worth highlighting."],
              ],
            },
            "Without labels, everything seems mandatory and the conversation drags on needlessly.",
          ],
        },
        {
          title: "Writing comments that help",
          blocks: [
            {
              terms: [
                ["Not very useful", "“This is wrong.”"],
                [
                  "Better",
                  "“If the request is cancelled, it enters the `catch` and shows an error when going back. Shall we separate `CancellationError`?”",
                ],
              ],
            },
            "Describe the consequence and propose a way forward. Talk about the code, not the person. Ask genuine questions: sometimes there is a reason you can't see.",
          ],
        },
        {
          title: "An example to train your eye",
          blocks: [
            {
              code: String.raw`struct ProfileView: View {
    @State var user: User
    @State private var image: UIImage?

    var body: some View {
        VStack {
            if let image { Image(uiImage: image) }
            Text(user.name).font(.system(size: 17))
        }
        .onAppear {
            Task {
                let data = try! Data(contentsOf: user.avatarURL)
                image = UIImage(data: data)
            }
        }
    }
}`,
            },
            {
              list: [
                "**Blocks:** `try!` crashes the app offline.",
                "**Blocks:** `Data(contentsOf:)` with a remote URL blocks the thread; here, presumably the main one.",
                "**Blocks:** `@State var user` copies the initial value and doesn't follow the parent's changes. It should be `let`.",
                "**Suggestion:** `.task` instead of `onAppear` with `Task`, so that it is cancelled.",
                "**Suggestion:** the image is decompressed at full size.",
                "**Suggestion:** the fixed size doesn't respect the text setting, and the image needs handling for VoiceOver.",
              ],
            },
          ],
        },
        {
          title: "Making it easy to review your work",
          blocks: [
            {
              list: [
                "Small changes: below about 300 lines they are reviewed much better.",
                "A description with the reason, screenshots and how to test it.",
                "Review the whole diff yourself first.",
                "Reply to every comment, even if it is just “done”.",
                "If you disagree, explain your reason. After two rounds, talk.",
              ],
            },
          ],
        },
        {
          title: "What a machine should do",
          blocks: [
            "Formatting, the order of `import`s and style rules go to SwiftFormat or SwiftLint. If the team argues about the same thing twice, turn it into an automatic rule. AI reviews also help find oversights, but the decision and the responsibility still belong to the team.",
          ],
        },
      ],
      solution: [
        "To choose only three comments, ask yourself these questions in order:",
        {
          list: [
            "Could it lose data, crash or leak information?",
            "Does it fail in a realistic case: offline, empty list, two quick taps?",
            "Will it be hard to change later: a public API, a stored format?",
          ],
        },
        "If nothing fits, perhaps the change is fine. Approving with “I checked the offline case and it works” contributes too. Before posting comments on someone else's project, read its contribution guide and earlier conversations; for practice, it is enough to write them privately and compare them afterwards with what other people said.",
      ],
    },
    {
      id: "decisiones",
      title: "Decisions in writing",
      summary: "A short document records the context, options and cost of a decision. It lets you discuss it before programming and understand it a year later.",
      origin: [
        "A year later, someone asks why that database was chosen. Whoever decided it is no longer there, and the team argues it all over again or keeps something nobody understands.",
        "An **ADR** (architecture decision record) is a page that keeps that: what the problem was, which options were looked at, which one was chosen and what was lost with it. It is written when the decision is made and isn't edited later: if you change your mind, you write another that replaces it. An **RFC** is similar, but comes earlier: a proposal for the team to comment on.",
      ],
      goal: "Write a short record explaining what was ruled out and when it should be revisited.",
      bridge: "ADRs work just the same on the backend. On mobile, also state minimum versions and the rollout plan.",
      steps: [
        "Describe the problem without naming the solution.",
        "Compare at least two options, plus doing nothing.",
        "Say what you are sacrificing.",
        "Ask those affected for objections.",
        "Set which piece of data would change the decision.",
      ],
      example: "A complete decision record in eight lines. Notice that it includes what counts against it and, in the last line, the specific figure that would force a rethink.",
      diagram: String.raw`ADR 007: store expenses locally with SwiftData

Status          Accepted
Context         30% of sessions start offline (example)
Options         SwiftData, Core Data, SQLite with a library
Decision        SwiftData, behind the ExpenseStore protocol
For             Less code, fits with SwiftUI
Against         Less control in complex migrations
Risk            Failed migration: prior backup and test with real data
Revisit if      A common query takes more than 100 ms`,
      mistake: "Writing the document once it is already programmed. By then you aren't asking for opinions, you are justifying it.",
      exercise: "Write an ADR for a decision you have already taken in your app.",
      quiz: {
        question: "What makes an ADR most useful?",
        options: ["Its length", "The alternatives and the accepted cost", "The logo"],
        answer: 1,
        why: "It is what nobody remembers months later.",
      },
      deep: [
        {
          title: "ADR or RFC",
          blocks: [
            {
              terms: [
                ["RFC", "Before deciding. A proposal to receive objections."],
                ["ADR", "Afterwards. A short record of what was decided and why."],
              ],
            },
            "Not everything deserves a document. Use it if the decision is expensive to undo, affects other teams or has already been discussed more than once.",
          ],
        },
        {
          title: "One-way and two-way doors",
          blocks: [
            {
              terms: [
                ["Reversible", "An icon library, a module's name. Decide quickly."],
                [
                  "Hard to reverse",
                  "The format stored on thousands of phones, a public API, the minimum iOS version. Take your time.",
                ],
              ],
            },
            "Many teams do it the other way round: they debate names for a week and choose the database in a corridor.",
          ],
        },
        {
          title: "Comparing honestly",
          blocks: [
            "Set the criteria **before** scoring. If you choose them afterwards, your favourite will always win. Include the option of doing nothing: sometimes it is the right one.",
            {
              diagram: String.raw`Criterion              SwiftData       Core Data       SQLite + library
Fit with SwiftUI       Very good       Acceptable      Acceptable
Control over queries   Limited         Good            Full
Team experience        Low             Medium          Low
Minimum version        iOS 17          Any             Any
External dependency    No              No              Yes`,
            },
            "These are sample ratings: they must come from your team and a trial, not from an article.",
          ],
        },
        {
          title: "Writing so that people disagree",
          blocks: [
            "A good document can be attacked. Put what you propose at the top, say which part you have doubts about and ask something specific: “Has anyone migrated data with SwiftData in production?”. “What do you think?” usually gets silence.",
          ],
        },
        {
          title: "Closing the decision",
          blocks: [
            {
              list: [
                "Set a deadline for comments.",
                "Name who decides if there is no agreement.",
                "Note the important objections, including those ruled out.",
                "Communicate the result.",
              ],
            },
            "Don't seek unanimity: it is enough that nobody sees serious harm. Afterwards, the team supports it even if it wasn't everyone's favourite.",
          ],
        },
        {
          title: "Keeping them alive",
          blocks: [
            "Store them in the repository, numbered. When something changes, don't edit the old one: write another and mark the previous one as superseded. That preserves the history of how people were thinking.",
          ],
        },
      ],
      solution: [
        {
          diagram: String.raw`ADR 003: the app requires iOS 18 or later

Status        Accepted, 10 January
Context       New project, one person, no users yet.
              We want to use @Observable and SwiftData.
Options       iOS 16: wider reach, without those APIs
              iOS 17: includes them, with a less mature SwiftData
              iOS 18: fewer special cases to maintain
Decision      iOS 18
For           Less code and less testing per version
Against       Anyone with an iPhone that can't update is left out
Ruled out     iOS 16: it would force us to use ObservableObject
Revisit if    More than 10% of installation attempts
              come from earlier versions`,
        },
        "It is an example: adapt the reasons to what you thought. If while writing yours you discover that you don't remember why you chose it, the exercise has already worked. Write it with today's information, without pretending you knew it then.",
      ],
    },
    {
      id: "ambiguedad",
      title: "Leading ambiguous work",
      summary: "You are given a problem, not a task. Your job is to clarify it, split it into useful deliveries and flag risks early.",
      origin: [
        "At the start, tasks arrive ready-made: “add this button”. With more responsibility they arrive like this: “people are abandoning sign-up, look into it”. Nobody knows the solution, and sometimes not even the problem.",
        "That is **ambiguous** work, and turning it into something concrete is a good part of senior work. You start by separating what is **known** from what is **assumed**, and checking first the assumption that would do most harm if it were false. A **spike** is a short, limited experiment to answer a single question. Its result is the answer, not the code.",
      ],
      goal: "Split a project into deliveries that are useful in themselves and tackle the riskiest doubt first.",
      bridge: "It doesn't depend on the technology: you can practise it now in your current job.",
      steps: [
        "Write down what problem it solves and how it will be measured.",
        "List what you don't know.",
        "Resolve the riskiest doubt first with a short trial.",
        "Split it into deliveries that contribute something on their own.",
        "Estimate with ranges and say when they change.",
      ],
      example: "How a vague sentence becomes work. First questions, then a short trial of the riskiest part and, finally, three deliveries that are each useful separately.",
      diagram: String.raw`Request: “The app has to work offline”

Questions     Read or also edit? How long offline?
Biggest risk  Conflicts between devices
Short trial   2 days: merge changes from two iPhones

Deliveries
1. See the latest expenses offline
2. Create expenses offline
3. Edit and resolve conflicts

Estimate      4-7 weeks; adjusted after the short trial`,
      mistake: "Giving an exact date on the first day. Give a range, say what it depends on and when you will narrow it down.",
      exercise: "Split a feature from your job into three deliveries that can be released separately.",
      quiz: {
        question: "Where do you start?",
        options: ["With the doubt that could sink the plan", "With the easiest part", "With the icons"],
        answer: 0,
        why: "Better to find out in two days than in two months.",
      },
      deep: [
        {
          title: "From the request to the problem",
          blocks: [
            "“We want notifications” is a solution. Ask what should change: that people come back?, that they don't forget to record expenses? Perhaps a widget solves it better. It isn't arguing for the sake of it: it is avoiding building very well something that wasn't needed.",
            {
              list: [
                "Who suffers from it today and how do we know?",
                "What happens if we do nothing?",
                "How will we know it has worked?",
                "Is there a real date or a desired one?",
              ],
            },
          ],
        },
        {
          title: "Sorting what you don't know",
          blocks: [
            {
              terms: [
                ["I can find out", "Read code, look at data, ask. Do it now."],
                ["It has to be tried", "A short trial with a time limit."],
                ["Somebody has to decide", "Prepare options and a recommendation."],
                ["Nobody knows yet", "Design so that you can change your mind."],
              ],
            },
          ],
        },
        {
          title: "Short trials with an end",
          blocks: [
            "A technical trial answers **one** question in a set time: “Can we merge changes from two iPhones without losing data? Two days”. When it ends you have an answer and code to throw away. If you don't throw it away, it becomes production without tests.",
          ],
        },
        {
          title: "Slicing vertically",
          blocks: [
            {
              terms: [
                [
                  "Horizontally",
                  "First the database, then the API, then the screen. Nothing useful until the end.",
                ],
                [
                  "Vertically",
                  "A minimal feature that goes through every layer. Useful from the first delivery.",
                ],
              ],
            },
            "Slicing vertically uncovers integration problems early and lets you stop at any moment with something that works.",
          ],
        },
        {
          title: "Estimating honestly",
          blocks: [
            "Give a range and say what widens it: “Between 3 and 6 weeks. The difference depends on how we resolve conflicts; I'll know on Thursday”. Also count what gets forgotten: review, accessibility, error cases, rollout and meetings.",
            "If they ask for a firm date, offer to adjust the scope: “By the 15th I can have offline reading; editing, later”.",
          ],
        },
        {
          title: "Flagging early",
          blocks: [
            "A delay communicated three weeks ahead allows people to reorganise. The same delay communicated the day before is a crisis. A short report is enough: what is finished, what comes next, what worries me and what I need.",
          ],
        },
      ],
      solution: [
        "An example with “attach the photo of the receipt”:",
        {
          terms: [
            [
              "Delivery 1",
              "Choose a photo and see it in the expense, on the device only. Already useful for checking receipts.",
            ],
            [
              "Delivery 2",
              "Upload it to the server in the background and see it on other devices.",
            ],
            ["Delivery 3", "Read the amount automatically and suggest it."],
          ],
        },
        {
          terms: [
            [
              "Riskiest doubt",
              "Does the reading get it right with real, crumpled receipts? A one-day trial with 30 photos **before** promising the third.",
            ],
            ["Left out", "PDFs and several receipts per expense."],
            ["How it is measured", "Percentage of expenses with a receipt after 30 days."],
          ],
        },
        "Check your split like this: if the project were cancelled after each delivery, would what was released still make sense? If the first is “create the tables”, it is sliced horizontally.",
      ],
    },
    {
      id: "mentoria",
      title: "Mentoring and influence",
      summary: "A senior multiplies other people's work: they teach, unblock and improve the way of working, without needing to be the boss.",
      origin: [
        "One person, however good, writes a limited amount of code. If they help five colleagues decide better, their effect multiplies. That is why senior roles aren't measured only by what you program.",
        "**Mentoring** is helping someone grow. There is a noticeable difference between solving their problem and asking them the questions that lead them to solve it. **Influence** is getting a team to change something without the authority to order it: with examples, data and listening to objections first.",
      ],
      goal: "Help someone solve a problem with questions, without taking the keyboard from them.",
      bridge: "If you come from React or Spring, that experience already helps an iOS team understand the web and backend teams.",
      steps: [
        "Ask what they have tried before answering.",
        "Program together and leave the keyboard to the other person.",
        "Delegate a problem with context, not a list of steps.",
        "Recognise other people's work in public.",
        "Turn a repeated question into a guide or tool.",
      ],
      example: "A four-topic outline for supporting another person. Almost everything is their questions, not your answers, and they choose the next step.",
      diagram: String.raw`Outline of a conversation

Progress    What has gone well since last time?
Blockers    Where did you get stuck? What have you tried?
Topic       A specific one: code, design or career
Agreement   A next step, chosen by the other person

A sign that it works: they need your help less each time
for the same kind of problem.`,
      mistake: "Solving it yourself because it is quicker. You save time once and the same question comes back.",
      exercise: "Explain a concept from module 4 to someone else and note what you couldn't clear up.",
      quiz: {
        question: "Which answer teaches the most?",
        options: [
          "Asking what they expect to happen and looking at the difference together",
          "Handing over the solved code",
          "Telling them to read the documentation",
        ],
        answer: 0,
        why: "It teaches them to find the next answer on their own.",
      },
      deep: [
        {
          title: "Three different roles",
          blocks: [
            {
              terms: [
                ["Mentor", "Shares experience: “I did it like this, and this happened to me”."],
                ["Coach", "Asks questions so that they find their own answer."],
                ["Sponsor", "Opens doors for them: puts them forward for a project or a talk."],
              ],
            },
            "The third is the one that changes careers most and is practised least.",
          ],
        },
        {
          title: "Adjusting the help",
          blocks: [
            {
              terms: [
                ["Has never done it", "Show them: do it yourself while explaining."],
                ["Has seen it", "Do it together, with the keyboard in their hands."],
                ["Does it with doubts", "Let them do it; review afterwards."],
                ["Has mastered it", "Delegate the whole problem and keep your hands off."],
              ],
            },
            "The level is **per task**, not per person. An expert in backend can be a beginner in SwiftUI.",
          ],
        },
        {
          title: "Questions that unblock",
          blocks: [
            {
              list: [
                "What did you expect to happen and what happened?",
                "What is the last thing that worked?",
                "What have you already ruled out?",
                "What would the smallest test be?",
                "If you had to bet, what would you say it is?",
              ],
            },
            "Wait for the answer. Ten seconds of silence feel endless, but they are usually when the other person is thinking.",
          ],
        },
        {
          title: "Giving a difficult opinion",
          blocks: [
            "State the fact, describe the effect and ask. In private and soon: “In yesterday's review you answered ‘obvious’ to Marta. After that, there were no more questions from Marta. How did you see it?”. No labels such as “you're abrupt”, which only invite people to defend themselves.",
            "Recognition works just as specifically: “Your test for the offline case prevented a bug” is worth more than “good job”.",
          ],
        },
        {
          title: "Influencing without being in charge",
          blocks: [
            {
              list: [
                "First do what you propose, on a small scale, and show the result.",
                "Talk privately beforehand with whoever will be most affected.",
                "Acknowledge whose idea it was.",
                "Choose few battles.",
                "Do what you say: that is where trust comes from.",
              ],
            },
          ],
        },
        {
          title: "Multiplying your time",
          blocks: [
            "An answer in a chat helps one person. The same answer in a guide, a test or a template helps everyone who comes later. The third time you answer the same thing, turn it into something permanent.",
            "And ask for mentoring yourself. A senior isn't someone who no longer has doubts, but someone who knows how to resolve them and doesn't mind showing them.",
          ],
        },
      ],
      solution: [
        "An outline for explaining retain cycles:",
        {
          list: [
            "**Question:** “What do you think happens to an object when you close the screen?”. That tells you where you are starting from.",
            "**Image:** two people holding hands, each waiting for the other to let go.",
            "**Test:** the module 4 simulator, predicting before pressing.",
            "**Code:** have the other person cause the cycle, see that `deinit` doesn't run and fix it.",
            "**Check:** “Explain it to me as if I didn't know it”.",
          ],
        },
        "The questions you couldn't answer are your study list. If you got stuck on “why does `Task` sometimes not create a cycle?”, go back to Captures in closures. Teaching is the most reliable exam of whether you have understood something.",
      ],
    },
  ],
  project: [
    "Write the technical design of a real feature",
    "Defend it in front of other people and gather objections",
    "Release with a gradual rollout and a rollback plan",
    "Define two metrics and their alarm threshold",
    "Write a blameless incident analysis",
    "Support someone until they deliver without your help",
    "Improve a process that saves the team time",
  ],
  interview: [
    {
      question: "Design a social network's feed for iOS.",
      answer: "I clarify scope, users, offline mode and versions. I propose an API with cursor pagination, a local database as the source of truth, an image cache and error states. Then I talk about performance, metrics, rollout and what I leave out.",
    },
    {
      question: "A new version increases crashes. What do you do?",
      answer: "First I limit the damage: I pause the rollout and turn off the feature with its flag. I tell people, look for the cause, release a fix and write an analysis with specific actions.",
    },
    {
      question: "When would you not modularise?",
      answer: "With a small team, fast builds and boundaries that are still changing. The cost of setting up and maintaining modules would outweigh the benefit.",
    },
    {
      question: "You disagree with the team's decision.",
      answer: "I explain the risk with data and an alternative, and ask what I'm not seeing. If something else is decided, I support it, it is recorded in writing and we agree when to revisit it.",
    },
    {
      question: "How do you know you are senior?",
      answer: "I can take an ambiguous problem all the way to production, explain what I sacrifice, anticipate failures and get others to work better. It doesn't depend only on years of experience or on knowing more APIs.",
    },
  ],
};
