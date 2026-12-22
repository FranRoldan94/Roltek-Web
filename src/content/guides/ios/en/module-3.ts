import type { GuideSection } from "@/types/guide";

export const module3: GuideSection = {
  id: "module-3",
  phase: 1,
  label: "Module 3",
  short: "Networking",
  title: "Connect your API",
  intro: "Your app talks to a backend; the examples use Spring Boot. You learn to navigate, request data without blocking the screen and handle each failure.",
  requires: "The app from module 2 and a backend of your own, or a public test API.",
  ready: "Your screen responds well with data, empty, with a 500 error and with no connection.",
  lessons: [
    {
      id: "navegacion",
      title: "NavigationStack",
      summary: "Navigation is a stack of values. You add a value to go forward and remove it to go back.",
      origin: [
        "A phone only fits one screen at a time, so they are placed on top of each other: you open a detail and it sits over the list; you go back and it is removed. It is a **stack**, like a pile of plates: you only add and remove at the top.",
        "At first, each SwiftUI link carried its destination inside, and it was hard to open a screen from code, for example when someone taps a notification. Since iOS 16, **`NavigationStack`** keeps the stack as a list of data, the **path**. Navigating means adding or removing elements of that list.",
      ],
      goal: "Open a detail, return to the start and navigate from code by changing a single piece of data.",
      bridge: "It is like React Navigation or Expo Router, but the route is typed data, not text.",
      steps: [
        "Wrap the root screen in a `NavigationStack`.",
        "Use `NavigationLink(value:)` in each row.",
        "Declare the destination with `navigationDestination`.",
        "Store `path` if you need to navigate from code.",
        "Empty `path` to return to the start.",
      ],
      example: "A list that opens a detail. Each link carries an expense as its value and `navigationDestination` says which screen matches that type. `path` is the stack: emptying it returns to the start.",
      code: String.raw`struct RootView: View {
    let items: [Expense]
    @State private var path: [Expense] = []

    var body: some View {
        NavigationStack(path: $path) {
            List(items) { expense in
                NavigationLink(expense.title, value: expense)
            }
            .navigationTitle("Expenses")
            .navigationDestination(for: Expense.self) { expense in
                Text(expense.title)
            }
        }
    }
}`,
      mistake: "Putting `navigationDestination` inside each row of the list. Place it outside, at screen level.",
      exercise: "After creating an expense, open its detail from code.",
      quiz: {
        question: "How do you go back to the root?",
        options: ["By creating another RootView", "By emptying path", "With window.history"],
        answer: 1,
        why: "The stack mirrors the array: with no elements, only the root remains.",
      },
      deep: [
        {
          title: "The stack is an array",
          blocks: [
            "Forget the idea of “going to a screen”. You have an array, and the visible screen is its last element. Changing the array is navigating.",
            {
              terms: [
                ["path = []", "You are at the root."],
                ["path.append(coffee)", "You enter the coffee's detail."],
                ["path.removeLast()", "You go back."],
                ["path = []", "You return to the start from any depth."],
              ],
            },
            "When the person swipes back, SwiftUI removes the element for you. The array always tells the truth.",
          ],
        },
        {
          title: "Link and destination are separate",
          blocks: [
            "`NavigationLink(value:)` says **which** value is added. `navigationDestination(for:)` says **how** a value of that type is shown. The row doesn't need to know the detail screen, and you can open the same detail from a notification.",
            "The value must be `Hashable`. If you navigate and nothing happens, check that there is a destination for that exact type inside the same `NavigationStack`.",
          ],
        },
        {
          title: "Several destinations with an enum",
          blocks: [
            "A real app has more than one type of screen. An enum brings them together and the `switch` makes you handle them all:",
            {
              code: String.raw`enum Route: Hashable {
    case detail(Expense.ID)
    case category(ExpenseCategory)
    case settings
}

@State private var path: [Route] = []

.navigationDestination(for: Route.self) { route in
    switch route {
    case .detail(let id): ExpenseDetail(id: id)
    case .category(let category): CategoryView(category: category)
    case .settings: SettingsView()
    }
}`,
            },
          ],
        },
        {
          title: "Do I pass the whole expense or its id?",
          blocks: [
            "With the whole object, the detail shows a snapshot of the moment you navigated. If it is edited later, it can become outdated. With the `id`, the detail always looks up the current version in the model. For data that changes, use the id.",
          ],
        },
        {
          title: "Stack, sheet or tab",
          blocks: [
            {
              terms: [
                ["NavigationStack", "Going deeper into something: list, detail, more detail."],
                ["sheet", "A separate task that is completed or cancelled."],
                ["TabView", "Main areas at the same level. Each one with its own stack."],
                ["fullScreenCover", "Something that demands full attention, such as a camera."],
              ],
            },
          ],
        },
        {
          title: "Deep links",
          blocks: [
            "Since the route is data, opening the app at a specific expense means turning a URL into an array:",
            {
              code: String.raw`.onOpenURL { url in
    // expenses://expense/7B0A3C6E-...
    guard url.host() == "expense",
          let id = UUID(uuidString: url.lastPathComponent) else { return }
    path = [.detail(id)]
}`,
            },
            "Treat the URL as untrusted data: anyone can open it with whatever they like.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct ExpensesScreen: View {
    let model: ExpensesModel
    @State private var path: [Expense.ID] = []
    @State private var showAdd = false

    var body: some View {
        NavigationStack(path: $path) {
            List(model.items) { NavigationLink($0.title, value: $0.id) }
                .toolbar { Button("Add") { showAdd = true } }
                .navigationDestination(for: Expense.ID.self) { id in
                    if let expense = model.items.first(where: { $0.id == id }) {
                        Text(expense.title)
                    } else {
                        ContentUnavailableView("This expense no longer exists", systemImage: "trash")
                    }
                }
        }
        .sheet(isPresented: $showAdd) {
            AddExpenseView { draft in
                let newID = model.add(draft)   // returns the created id
                path = [newID]
            }
        }
    }
}`,
        },
        "Looking up by id makes you decide what to show if someone deleted the expense. With the whole object, that case would have gone unnoticed.",
      ],
    },
    {
      id: "codable",
      title: "Codable",
      summary: "Converts Swift types to JSON and back. If every field is `Codable`, the compiler writes the code.",
      origin: [
        "The server sends you text in **JSON** format. Your code needs objects with types. Someone has to translate, and doing it by hand, field by field, is dull and easy to break.",
        "Since 2017, Swift does it for you. **`Codable`** is a promise: this type knows how to become data and come back. **Decoding** is going from JSON to your type; **encoding** is the reverse. If your property names match those in the JSON, you write nothing else. If they don't, you pair them up with `CodingKeys`.",
      ],
      goal: "Convert JSON with dates and different names into your types, and find the field that fails.",
      bridge: "It does Jackson's job in Spring. And unlike a TypeScript interface, it does validate at runtime.",
      steps: [
        "Copy real JSON from your API.",
        "Create a struct with the same names.",
        "Use `CodingKeys` if any of them changes.",
        "Make optional only what can be missing.",
        "Configure the date strategy.",
      ],
      example: "The JSON uses `spent_at` and Swift `spentAt`; `CodingKeys` translates the names. The last three lines turn the received data into a list of objects, with dates in ISO 8601 format.",
      code: String.raw`struct ExpenseDTO: Codable, Sendable {
    let id: UUID
    let title: String
    let amount: Decimal
    let spentAt: Date

    enum CodingKeys: String, CodingKey {
        case id, title, amount
        case spentAt = "spent_at"
    }
}

let decoder = JSONDecoder()
decoder.dateDecodingStrategy = .iso8601
let items = try decoder.decode([ExpenseDTO].self, from: data)`,
      mistake: "Dates. Spring can send fractions of a second, and `.iso8601` may reject them. Agree on a format in the backend or use your own strategy.",
      exercise: "Remove a field from the JSON and read the whole `DecodingError`.",
      quiz: {
        question: "A non-optional field is missing from the JSON:",
        options: ["It becomes nil", "decode throws an error", "It is left empty"],
        answer: 1,
        why: "Codable checks the structure and throws DecodingError.",
      },
      deep: [
        {
          title: "What the compiler generates",
          blocks: [
            "When you write `Codable`, Swift creates three things: the list of keys, an `init(from:)` that reads each field and an `encode(to:)` that writes them. If you only receive data, `Decodable` is enough.",
            {
              terms: [
                ["let title: String", "The key must exist and contain a text."],
                [
                  "let note: String?",
                  "It can be missing or `null`; in both cases it becomes `nil`.",
                ],
                [
                  "var tags: [String] = []",
                  "Careful: the default value is **not** used when decoding. If the key is missing, it fails.",
                ],
              ],
            },
            "The third case surprises almost everyone. To tolerate absence, make it optional or write the `init` by hand with `decodeIfPresent`.",
          ],
        },
        {
          title: "Reading a DecodingError",
          blocks: [
            "The error says exactly what failed and where. Don't reduce it to “wrong format”:",
            {
              code: String.raw`do {
    return try decoder.decode([ExpenseDTO].self, from: data)
} catch let DecodingError.keyNotFound(key, context) {
    print("Missing “\(key.stringValue)” in \(context.codingPath.map(\.stringValue))")
    throw APIError.badResponse
} catch let DecodingError.typeMismatch(type, context) {
    print("Expected \(type) in \(context.codingPath.map(\.stringValue))")
    throw APIError.badResponse
}`,
            },
            "`codingPath` is the path inside the JSON. An index such as “Index 3” points to the fourth element of the list.",
          ],
        },
        {
          title: "DTO and model: two different types",
          blocks: [
            "The DTO copies the shape of the JSON. The model has the shape that suits your app. Separating them lets the backend change a name without touching your screens.",
            {
              code: String.raw`extension Expense {
    init(_ dto: ExpenseDTO) {
        self.init(id: dto.id, title: dto.title, amount: dto.amount,
                  category: ExpenseCategory(rawValue: dto.category ?? "") ?? .leisure,
                  date: dto.spentAt)
    }
}`,
            },
            "In this example the DTO would have a `category: String?`. If the JSON and the model are identical and you control both, you can start with a single type and split them when it hurts.",
          ],
        },
        {
          title: "Dates and names",
          blocks: [
            {
              terms: [
                [".iso8601", "`2026-12-21T09:30:00Z`. It may reject fractions of a second."],
                [".secondsSince1970", "A number. Make sure it isn't milliseconds, as in Java."],
                [".custom { }", "When the format doesn't fit any of the above."],
                [
                  "keyDecodingStrategy",
                  "`.convertFromSnakeCase` avoids `CodingKeys`, but turns `image_url` into `imageUrl`, not `imageURL`.",
                ],
              ],
            },
            "In Spring you can ask Jackson for ISO text instead of numbers by disabling `WRITE_DATES_AS_TIMESTAMPS`.",
          ],
        },
        {
          title: "Don't let one broken element bring down the list",
          blocks: [
            "If one expense out of a hundred is malformed, the whole decoding fails. Whether to discard it or show an error depends on the product: in a social network, discard it; in a bank, don't hide that a transaction is missing.",
          ],
        },
      ],
      solution: [
        "When you remove `amount` from the second element, the full error looks like this:",
        {
          code: String.raw`keyNotFound(
  CodingKeys(stringValue: "amount"),
  Context(
    codingPath: [Index 1],
    debugDescription: "No value associated with key amount"
  )
)`,
        },
        {
          list: [
            "`keyNotFound`: the key is missing. If it came with another type, it would be `typeMismatch`.",
            "`amount`: which key.",
            "`Index 1`: in the second element, because counting starts at zero.",
          ],
        },
        "Keep that broken JSON as a test case: it is exactly the failure that will come from production one day.",
      ],
    },
    {
      id: "backend",
      title: "The contract with Spring Boot",
      summary: "Before writing the client, settle which routes, fields, codes and errors exist. A clear contract prevents most integration bugs.",
      origin: [
        "The app and the server are two different programs, often from different teams, that only know each other through the messages they exchange. If one changes a name without warning, the other stops working. And an app that is already installed can't be fixed on the spot.",
        "The **contract** is the agreement about those messages: paths, fields, format of dates and amounts, and what happens when something fails. A **DTO** (data transfer object) is the type that represents the message exactly as it travels. It is kept apart from your model so that a server change doesn't spread through the whole app.",
      ],
      goal: "Write the contract for a route: fields, response codes and error format.",
      bridge: "If you come from the backend, this is home ground. What is new is that you don't control when the app gets updated: there will be old versions calling your API.",
      steps: [
        "Define `POST /login`, and `GET`, `POST` and `DELETE` for `/expenses`.",
        "Return DTOs, never JPA entities.",
        "Use 401 without a session, 422 for invalid data and 204 on deletion.",
        "Test with curl before opening Xcode.",
        "Add fields without breaking the existing ones.",
      ],
      example: "This isn't code: it is the conversation between the app and the server. Above, what is requested and with which credential. Below, the response code and the exact shape of the data the app expects.",
      code: String.raw`GET /expenses
Authorization: Bearer <token>

200 OK
[
  {
    "id": "7B0A3C6E-61F4-4D0B-9F0B-2E5C2B6C1A11",
    "title": "Coffee",
    "amount": 1.35,
    "spent_at": "2026-12-21T09:30:00Z"
  }
]`,
      mistake: "Renaming a field in production. Installed apps don't update all at once and would stop working.",
      exercise: "Document the five error cases your app must understand.",
      quiz: {
        question: "Which change is safest with apps already installed?",
        options: ["Renaming amount", "Changing amount to text", "Adding a new optional field"],
        answer: 2,
        why: "Old clients ignore fields they don't know.",
      },
      deep: [
        {
          title: "The client you can't update",
          blocks: [
            "On the web you deploy and everyone has the new version. On mobile, some people will stay on old versions for months. Your API must serve all of them at once.",
            {
              terms: [
                ["Adding a field", "Safe: whoever doesn't know it ignores it."],
                ["Adding a value to an enum", "Dangerous if the client has no fallback case."],
                ["Removing or renaming", "Breaks old versions."],
                ["Making a parameter required", "Breaks whoever doesn't send it."],
              ],
            },
          ],
        },
        {
          title: "A minimal controller",
          blocks: [
            {
              code: String.raw`@RestController
@RequestMapping("/expenses")
class ExpenseController {
    private final ExpenseService service;

    ExpenseController(ExpenseService service) { this.service = service; }

    @GetMapping
    List<ExpenseResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return service.findAll(jwt.getSubject());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ExpenseResponse create(@AuthenticationPrincipal Jwt jwt,
                           @Valid @RequestBody CreateExpense body) {
        return service.create(jwt.getSubject(), body);
    }
}`,
            },
            "Identity comes from the token, never from a `userId` the app sends. Otherwise, changing a number would reveal someone else's expenses.",
          ],
        },
        {
          title: "Errors an app can understand",
          blocks: [
            "An HTTP code gives the family. A stable `code` field gives the case. The text is for debugging, not for display:",
            {
              code: String.raw`HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "title": "Invalid data",
  "status": 422,
  "code": "AMOUNT_NOT_POSITIVE",
  "field": "amount"
}`,
            },
            "Spring includes `ProblemDetail`, which generates this format and accepts custom fields. By default, validation with `@Valid` answers 400: if you want 422, configure it in a `@RestControllerAdvice`.",
          ],
        },
        {
          title: "Lists that grow",
          blocks: [
            "Returning everything works with 50 expenses, not with 50,000. Allow for a cursor from the start, even if you return a single page at first:",
            {
              code: String.raw`GET /expenses?limit=50&cursor=eyJ...

{ "items": [ ... ], "next_cursor": "eyJ..." }`,
            },
            "An array at the root can't take new fields later. An object with `items` can. If you use this shape, create a page DTO in Swift instead of decoding an array.",
          ],
        },
        {
          title: "Thinking about mobile networks",
          blocks: [
            {
              list: [
                "A request can arrive twice: accept a client-generated id when creating.",
                "A response can get lost: deleting something already deleted should also answer 204.",
                "Every trip costs: return the created expense so the list doesn't have to be requested again.",
              ],
            },
          ],
        },
      ],
      solution: [
        {
          terms: [
            ["No connection", "There is no response. Show what is saved and offer a retry."],
            ["401", "Session expired. Go back to the login without losing the draft."],
            ["404", "The expense no longer exists. Remove it from the list and say so."],
            ["422", "Invalid data. Point out the field given by `field`."],
            ["500 or 503", "Server failure. A general message and a retry with a wait."],
          ],
        },
        "Notice that the table describes what the app does, not just what the code means. If two cases lead to the same action, treat them alike.",
      ],
    },
    {
      id: "async",
      title: "async/await",
      summary: "An `async` function can suspend while it waits, without blocking the thread. `await` marks where that can happen.",
      origin: [
        "Asking for data over the internet takes time. If the app stood waiting, the screen would freeze. This used to be solved by passing a function for “when it finishes”; with several requests in a row, the code ended up nested and hard to follow.",
        "Since 2021, Swift has **`async`/`await`**, like JavaScript. `async` marks a function that may take time. `await` marks the point where it may **suspend**: it steps aside, lets the phone do other things and carries on where it was when the answer arrives. It reads from top to bottom, like normal code.",
      ],
      goal: "Request data in parallel when the requests don't depend on each other, and in sequence when they do.",
      bridge: "The syntax is JavaScript's, but Swift can run work on several threads, and you can't call an async function without awaiting it.",
      steps: [
        "Mark the function with `async throws`.",
        "Call it with `try await`.",
        "From a button, open a `Task`.",
        "Use `async let` for two independent requests.",
        "After each `await`, assume the state may have changed.",
      ],
      example: "Two requests that don't depend on each other. `async let` starts both at once and `await` waits for the two. The button below shows how to enter asynchronous code from a normal action.",
      code: String.raw`func loadDashboard() async throws -> ([Expense], User) {
    async let expenses = service.list()
    async let user = service.profile()
    return try await (expenses, user)   // in parallel
}

Button("Refresh") {
    Task { await model.load() }
}`,
      mistake: "Waiting in sequence for things that don't depend on each other. Two one-second requests take two seconds instead of one.",
      exercise: "Simulate two loads with `Task.sleep(for: .seconds(1))` and time both versions.",
      quiz: {
        question: "Does await block the interface?",
        options: ["Yes", "Only in the simulator", "No, it suspends the function and frees the thread"],
        answer: 2,
        why: "What blocks is heavy computation on the main actor.",
      },
      deep: [
        {
          title: "What await really does",
          blocks: [
            "On reaching `await`, the function can pause and hand the thread back to the system to do something else. When the result arrives, it continues. It isn't “standing and waiting”: it is “let me know when it's ready”.",
            {
              terms: [
                ["async", "This function can suspend."],
                ["await", "It can happen here. It is a warning for the reader."],
                ["Task { }", "A bridge from normal code, such as a button's action."],
                ["async let", "Start now; I'll wait later."],
              ],
            },
          ],
        },
        {
          title: "Differences from JavaScript",
          blocks: [
            {
              list: [
                "Calling an `async` function doesn't return a promise: the compiler requires `await` or `async let`.",
                "There isn't a single event loop. Work can be spread over several threads.",
                "Tasks can be cancelled, and child tasks are cancelled with their parent.",
              ],
            },
          ],
        },
        {
          title: "In sequence or in parallel",
          blocks: [
            {
              code: String.raw`// In sequence: 1 s + 1 s
let expenses = try await service.list()
let user = try await service.profile()

// In parallel: 1 s
async let expenses = service.list()
async let user = service.profile()
let result = try await (expenses, user)`,
            },
            "Use sequence when the second needs the result of the first. With `async let`, if you leave the function without awaiting a task, it is cancelled and waited for: no tasks are left loose.",
          ],
        },
        {
          title: "The state can change during the wait",
          blocks: [
            "Seconds can pass between the line before an `await` and the one after. The person may have changed the filter or signed out:",
            {
              code: String.raw`func search(_ text: String) async {
    query = text
    let found = (try? await service.search(text)) ?? []
    guard query == text else { return }   // something else is being searched
    results = found
}`,
            },
            "Without the `guard`, a slow response can overwrite a more recent one. It is the same race as in React with a `fetch` inside `useEffect`.",
          ],
        },
        {
          title: "Suspending doesn't prevent blocking",
          blocks: [
            "`async` doesn't magically send work to another thread. If you decode 20 MB on the main actor, the interface freezes even though the function is `async`. Heavy work must leave that actor; in Swift 6.2 and later you can mark the function with `@concurrent`:",
            {
              code: String.raw`@concurrent
nonisolated func decode(_ data: Data) async throws -> [ExpenseDTO] {
    try JSONDecoder().decode([ExpenseDTO].self, from: data)
}`,
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`func slow(_ name: String) async throws -> String {
    try await Task.sleep(for: .seconds(1))
    return name
}

let clock = ContinuousClock()

let serial = try await clock.measure {
    _ = try await slow("expenses")
    _ = try await slow("profile")
}

let parallel = try await clock.measure {
    async let a = slow("expenses")
    async let b = slow("profile")
    _ = try await (a, b)
}

print(serial, parallel)   // about 2 s and 1 s`,
        },
        "`Task.sleep` suspends without occupying a thread. `Thread.sleep`, on the other hand, blocks it: don't use it in asynchronous code.",
      ],
    },
    {
      id: "urlsession",
      title: "URLSession",
      summary: "It is the system's HTTP client. It returns the data and the response, and it is up to you to check the status code.",
      origin: [
        "To talk to a server you need something that opens the connection, sends the request and collects the response. On the web it is `fetch`; on iOS it is **`URLSession`**, which comes with the system.",
        "A request (`URLRequest`) has an address, a method, headers and sometimes a body. The response brings two pieces: the raw **data** and the **HTTP response**, with its code. 200 means fine; 404, it doesn't exist; 500, the server failed. Just like `fetch`, a 500 doesn't throw an error: there was a response, even if a bad one, and it is up to you to look at it.",
      ],
      goal: "Make a request, check its code and tell a server failure from a network one.",
      bridge: "Like `fetch`: a 404 or a 500 doesn't throw an error on its own.",
      steps: [
        "Build the URL from a base.",
        "Set the method, headers and body.",
        "Call `data(for:)`.",
        "Check the status code.",
        "Decode only if it went well.",
      ],
      example: "A function for sending any request. `URLSession` doesn't consider a 404 or a 500 an error, so the `switch` turns each code into data or into an error of your own.",
      code: String.raw`enum APIError: Error, Equatable {
    case unauthorized, server(Int), badResponse
}

func send(_ request: URLRequest) async throws -> Data {
    let (data, response) = try await URLSession.shared.data(for: request)
    guard let http = response as? HTTPURLResponse else {
        throw APIError.badResponse
    }
    switch http.statusCode {
    case 200..<300: return data
    case 401: throw APIError.unauthorized
    default: throw APIError.server(http.statusCode)
    }
}`,
      mistake: "Decoding without looking at the status. A 500 ends up looking like a JSON error.",
      exercise: "Add a 15-second timeout and try it with a slow route.",
      quiz: {
        question: "URLSession receives a 500. What does it do?",
        options: ["Throws an error", "Returns the response as normal", "Retries"],
        answer: 1,
        why: "It only throws for transport failures, such as having no connection.",
      },
      deep: [
        {
          title: "Two kinds of failure",
          blocks: [
            {
              terms: [
                [
                  "Transport",
                  "There was no response: no network, timeout, invalid certificate. `URLSession` throws `URLError`.",
                ],
                [
                  "HTTP",
                  "There was a response, but it says 401 or 500. Nothing is thrown: you check it.",
                ],
                ["Content", "A 200 with a body you didn't expect. It fails on decoding."],
              ],
            },
            "Your code must tell the three apart, because the person needs different messages.",
          ],
        },
        {
          title: "Building the request",
          blocks: [
            {
              code: String.raw`func makeRequest(_ path: String, method: String = "GET",
                 body: (any Encodable)? = nil) throws -> URLRequest {
    var request = URLRequest(url: baseURL.appending(path: path))
    request.httpMethod = method
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    if let token = tokenProvider() {
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    }
    if let body {
        request.httpBody = try encoder.encode(body)
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    }
    return request
}`,
            },
            "Everything goes through one place: base, headers, authentication. It is your Axios interceptor. Add query parameters with `URLComponents` or `appending(queryItems:)`, never by joining strings, so they are encoded properly.",
          ],
        },
        {
          title: "shared or your own session",
          blocks: [
            "`URLSession.shared` is fine to start with. Create your own when you want to adjust timeouts, cache or common headers. Do it once and reuse it: one session per request wastes connections.",
            {
              code: String.raw`let configuration = URLSessionConfiguration.default
configuration.timeoutIntervalForRequest = 15
configuration.waitsForConnectivity = false
let session = URLSession(configuration: configuration)`,
            },
          ],
        },
        {
          title: "Translating into your app's errors",
          blocks: [
            "The interface shouldn't know about `URLError`. Convert failures at the boundary:",
            {
              code: String.raw`do {
    return try await session.data(for: request)
} catch let error as URLError {
    switch error.code {
    case .cancelled: throw CancellationError()
    case .notConnectedToInternet, .networkConnectionLost: throw AppError.offline
    case .timedOut: throw AppError.timeout
    default: throw AppError.network
    }
}`,
            },
            "That way, cancellation is treated the same wherever it comes from.",
          ],
        },
        {
          title: "Basic security",
          blocks: [
            {
              list: [
                "Always HTTPS outside development.",
                "Don't log authorization headers or bodies with personal data.",
                "Don't put secret keys in the app: they can be extracted. They must live on your server.",
              ],
            },
          ],
        },
      ],
      solution: [
        {
          code: String.raw`var request = URLRequest(url: baseURL.appending(path: "slow"))
request.timeoutInterval = 15

do {
    _ = try await URLSession.shared.data(for: request)
} catch let error as URLError where error.code == .timedOut {
    print("The server is taking too long")
}

// In Spring, only for the test:
// @GetMapping("/slow")
// String slow() throws InterruptedException {
//     Thread.sleep(20_000); return "ok";
// }`,
        },
        "The timeout counts inactivity, not total duration: if data keeps arriving, it restarts. To limit the total there is `timeoutIntervalForResource` in the configuration.",
      ],
    },
    {
      id: "cliente",
      title: "Service and injection",
      summary: "The screen depends on a protocol, not on the network. You can swap the real server for a fake one in tests and previews.",
      origin: [
        "If each screen builds its own requests, the server address and the token end up repeated across the app. And you can't test a screen without a running server.",
        "You gather it all in one type, the **service** or client, and the screens ask it “give me the expenses”. **Injecting** that service means handing it to the screen from outside, instead of letting the screen create it. It is what Spring does with the constructor, except that here you pass it yourself. That way, in a test you hand it a fake one.",
      ],
      goal: "Swap the real server for a fake one from the `init`, without modifying the screen.",
      bridge: "It is `ExpenseService` with its implementation in Spring, and the fake version plays the part of a Mockito mock.",
      steps: [
        "Define what the screen needs.",
        "Implement it with `URLSession`.",
        "Create a fake version.",
        "Pass it through the model's `init`.",
        "Choose the real implementation in a single place, at launch.",
      ],
      example: "The protocol says what is needed: a list of expenses. `StubService` fulfils it with a prepared response. The comments show how what you pass to the model changes between the app and the tests.",
      code: String.raw`protocol ExpenseService: Sendable {
    func list() async throws -> [Expense]
}

struct StubService: ExpenseService {
    let result: Result<[Expense], APIError>
    func list() async throws -> [Expense] {
        try result.get()
    }
}

// In the app:       ExpensesModel(service: APIClient(baseURL: url))
// In the tests:     ExpensesModel(service: StubService(result: .success([])))`,
      mistake: "Calling `URLSession.shared` from the view. It mixes interface and networking, and can't be tested.",
      exercise: "Make one preview per state using `StubService`.",
      quiz: {
        question: "What do you gain with the protocol?",
        options: ["Testing and previewing without a server", "Faster requests", "Fewer files"],
        answer: 0,
        why: "You separate what you need from how it is obtained.",
      },
      deep: [
        {
          title: "Three pieces and one direction",
          blocks: [
            {
              terms: [
                [
                  "ExpenseService",
                  "The protocol. It says what the app needs, in the app's own language: `list()`, not `get(\"/expenses\")`.",
                ],
                ["APIClient", "The implementation with HTTP, JSON and tokens."],
                ["ExpensesModel", "Uses the protocol. It doesn't know a network exists."],
              ],
            },
            "Dependencies point to the protocol. If tomorrow the data comes from disk, the model doesn't change.",
          ],
        },
        {
          title: "The real implementation",
          blocks: [
            {
              code: String.raw`struct APIClient: ExpenseService {
    let baseURL: URL

    func list() async throws -> [Expense] {
        let request = URLRequest(url: baseURL.appending(path: "expenses"))
        let data = try await send(request)
        return try Self.makeDecoder()
            .decode([ExpenseDTO].self, from: data)
            .map(Expense.init)
    }

    private static func makeDecoder() -> JSONDecoder {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        return decoder
    }
}`,
            },
            "It reuses the `send` function from the previous concept. The DTO doesn't leave here: from outside only `Expense` is visible.",
          ],
        },
        {
          title: "Stub, fake or spy",
          blocks: [
            {
              terms: [
                ["Stub", "Returns a fixed response. It is the one you will use most."],
                ["Fake", "A simple version that works, such as an in-memory repository."],
                ["Spy", "Records how it was called, so you can check it later."],
              ],
            },
            "Swift has no direct equivalent of Mockito, because the language doesn't allow classes to be created on the fly as the JVM does. You write them by hand, and if the protocol is small they are five lines.",
          ],
        },
        {
          title: "Protocols of the right size",
          blocks: [
            "An `APIService` with forty methods forces every stub to implement them all. Create one per need: `ExpenseService`, `SessionService`. `APIClient` can conform to several.",
          ],
        },
        {
          title: "Where you decide which one to use",
          blocks: [
            "In a single place, when the app launches. If `APIClient()` appears scattered around the screens, you won't be able to replace it. A `static let shared` used internally has the same problem: it is a dependency the `init` doesn't admit to.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct SlowService: ExpenseService {
    func list() async throws -> [Expense] {
        try await Task.sleep(for: .seconds(3600))
        return []
    }
}

#Preview("Loading") {
    ExpensesScreen(model: ExpensesModel(service: SlowService()))
}
#Preview("Empty") {
    ExpensesScreen(model: ExpensesModel(service: StubService(result: .success([]))))
}
#Preview("Error") {
    ExpensesScreen(model: ExpensesModel(
        service: StubService(result: .failure(.server(500)))))
}
#Preview("With data") {
    ExpensesScreen(model: ExpensesModel(
        service: StubService(result: .success([.sample]))))
}`,
        },
        "With these four previews you can check in seconds screens that would be hard to trigger in the real app, such as the 500 error.",
      ],
    },
    {
      id: "estados",
      title: "The four loading states",
      summary: "A remote screen can be loading, empty, failed or showing data. An enum makes it impossible to be in two at once. Try it in the simulator in this lesson.",
      origin: [
        "While you ask for data, four things can happen: it hasn't arrived yet, it has arrived, it has arrived but there is none, or something failed. Many apps only design the second one, and the person ends up looking at a blank screen without knowing what is going on.",
        "We call the situation the screen is in at each moment its **phase**. Since there can only be one, it fits an enum: `.loading`, `.loaded`, `.empty` and `.failed`. The view does a `switch` and draws the matching one, and the compiler makes you think about all four.",
      ],
      goal: "Model a screen's loading with an enum and offer a way out in each case.",
      bridge: "It replaces separate `isLoading`, `error` and `data`, which allow absurd combinations.",
      steps: [
        "Declare the `Phase` enum.",
        "Draw each case with `switch`.",
        "Offer a retry on error.",
        "Explain what to do when it is empty.",
        "Don't treat cancellation as an error.",
      ],
      example: "The model of a remote screen. `Phase` gathers the four possible situations and `load` moves from one to another. Notice that cancelling isn't treated as an error.",
      code: String.raw`@MainActor @Observable
final class ExpensesModel {
    enum Phase { case loading, empty, failed(String), loaded([Expense]) }

    private(set) var phase: Phase = .loading
    private let service: any ExpenseService
    init(service: any ExpenseService) { self.service = service }

    func load() async {
        phase = .loading
        do {
            let items = try await service.list()
            phase = items.isEmpty ? .empty : .loaded(items)
        } catch is CancellationError {
            return
        } catch let error as URLError where error.code == .cancelled {
            return
        } catch {
            phase = .failed("The expenses could not be loaded.")
        }
    }
}`,
      mistake: "Showing `error.localizedDescription` as it is. Log the technical detail and tell the person what they can do.",
      exercise: "When refreshing, keep the previous data instead of going back to the loading screen.",
      quiz: {
        question: "Why an enum and not three variables?",
        options: ["It prevents impossible combinations", "It takes up less space", "SwiftUI requires it"],
        answer: 0,
        why: "You can't be loading and failing at the same time.",
      },
      deep: [
        {
          title: "Counting the combinations",
          blocks: [
            "With `isLoading: Bool`, `error: String?` and `items: [Expense]` there are eight combinations depending on whether each is present. What do you draw if it is loading, there is an error and there is data? Each screen will solve it in its own way.",
            "The enum has four cases, and each carries only what it needs. You can't read an error message unless you are in `.failed`.",
          ],
        },
        {
          title: "The view is a switch",
          blocks: [
            {
              code: String.raw`struct ExpensesScreen: View {
    let model: ExpensesModel

    var body: some View {
        Group {
            switch model.phase {
            case .loading:
                ProgressView("Loading expenses")
            case .empty:
                ContentUnavailableView("No expenses yet",
                    systemImage: "tray",
                    description: Text("Add the first one with the + button."))
            case .failed(let message):
                ContentUnavailableView {
                    Label("Something went wrong", systemImage: "wifi.exclamationmark")
                } description: {
                    Text(message)
                } actions: {
                    Button("Retry") { Task { await model.load() } }
                }
            case .loaded(let items):
                List(items) { ExpenseRow(expense: $0) }
            }
        }
        .task { await model.load() }
    }
}`,
            },
            "`.task` goes on the `Group`, not inside a case. If it were on `ProgressView`, it would disappear on changing phase and the load would be cancelled.",
          ],
        },
        {
          title: "A message that helps",
          blocks: [
            {
              terms: [
                ["What happened", "“There is no connection”, not “Error -1009”."],
                ["What they can do", "Retry, check the network or wait."],
                ["What hasn't been lost", "“Your expense is saved on this iPhone”."],
              ],
            },
          ],
        },
        {
          title: "Avoiding the flicker",
          blocks: [
            "If loading takes 100 ms, an indicator that appears and disappears annoys more than it helps. You can delay it a little or show the previous content while the new one arrives. The latter is almost always best.",
          ],
        },
        {
          title: "Simultaneous loads",
          blocks: [
            "If someone presses Retry several times, there will be several loads and the last to arrive will win, not the last requested. Disable the button while loading, or store the task and cancel the previous one.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`@MainActor @Observable
final class ExpensesModel {
    private(set) var phase: Phase = .loading
    private(set) var refreshError: String?

    func load() async {
        let previous = phase
        let hasContent = if case .loaded = previous { true } else { false }
        if !hasContent { phase = .loading }
        refreshError = nil

        do {
            let items = try await service.list()
            phase = items.isEmpty ? .empty : .loaded(items)
        } catch is CancellationError {
            phase = previous
        } catch {
            if hasContent {
                refreshError = "Could not refresh."
            } else {
                phase = .failed("The expenses could not be loaded.")
            }
        }
    }
    // Phase, service and init, as in the summary
}`,
        },
        "`refreshError` is shown as a discreet notice above the list. The person still sees their expenses, which is what they wanted.",
      ],
    },
    {
      id: "task",
      title: ".task and cancellation",
      summary: "`.task` starts asynchronous work when the view appears and cancels it when it disappears. Cancellation is cooperative: the code must respond to it.",
      origin: [
        "A screen asks for data when it opens. If the person leaves before it arrives, that work is no longer useful, and it spends battery and data. In React you control it with `useEffect` and its cleanup function.",
        "A **task** (`Task`) is asynchronous work in progress. The **`.task`** modifier creates one when the view appears and **cancels** it when it disappears. Cancelling isn't pulling the plug: it is giving notice. The task sees the notice and stops at the next point where it checks; `URLSession` already does that for you.",
      ],
      goal: "Start a load tied to the view and stop an old response from overwriting the new one.",
      bridge: "It is `useEffect` with an `AbortController` already set up. With `.task(id:)` it restarts when a value changes.",
      steps: [
        "Load with `.task`, not with `onAppear`.",
        "Use `.task(id:)` if it depends on a filter.",
        "Add `.refreshable` for pull to refresh.",
        "In long loops, call `Task.checkCancellation()`.",
        "Remember that a loose `Task { }` isn't cancelled when you leave.",
      ],
      example: "A search field that waits until you stop typing. Each time `query` changes, SwiftUI cancels the previous task and starts another; the 300 ms pause avoids one request per letter.",
      code: String.raw`List(results) { ExpenseRow(expense: $0) }
    .task(id: query) {
        do {
            try await Task.sleep(for: .milliseconds(300))
            results = try await service.search(query)
        } catch {
            // cancelled or failed: handle it according to the case
        }
    }
    .refreshable { await model.load() }`,
      mistake: "Assuming it runs only once. If the view disappears and comes back, the task starts again.",
      exercise: "Type quickly in a search field and check how many requests reach the server.",
      quiz: {
        question: "The view disappears during the request:",
        options: ["It always carries on to the end", "The app crashes", "The .task is cancelled"],
        answer: 2,
        why: "SwiftUI requests the cancellation, and URLSession respects it.",
      },
      deep: [
        {
          title: "The task belongs to the view",
          blocks: [
            "With `.task`, the life of the work is tied to that of the view. If it goes, SwiftUI asks for cancellation. You avoid updating a screen that no longer exists and spending data for nothing.",
            {
              terms: [
                [".onAppear { Task { } }", "The task is left loose: nobody cancels it."],
                [".task { }", "Starts on appearing and is cancelled on disappearing."],
                [".task(id: x) { }", "Also cancels and restarts when `x` changes."],
              ],
            },
          ],
        },
        {
          title: "Cancelling is asking, not killing",
          blocks: [
            "Cancellation only raises a flag. The code must look at it. `URLSession` and `Task.sleep` do so and throw an error. A loop of yours won't unless you write it:",
            {
              code: String.raw`for expense in thousands {
    try Task.checkCancellation()   // throws CancellationError
    process(expense)
}

if Task.isCancelled { return }     // to leave without throwing`,
            },
            "It is safer than interrupting a thread by force: you can always leave the data in good order before going.",
          ],
        },
        {
          title: "Debounce in three lines",
          blocks: [
            "The search example combines two ideas. Each letter changes `query`; `.task(id: query)` cancels the previous task and starts another; and the task begins by sleeping 300 ms. Only the one from the last pause survives.",
            "You don't need any library or to store a timer.",
          ],
        },
        {
          title: "When not to use .task",
          blocks: [
            {
              list: [
                "**Actions by the person:** saving an expense goes in a `Task` from the button. You don't want it cancelled because they left the screen.",
                "**Work that must finish:** an important upload should belong to the model or a service, not to the view.",
              ],
            },
          ],
        },
        {
          title: "Why does the load repeat?",
          blocks: [
            "When you enter a detail and come back, the list reappears and `.task` runs again. Decide whether that suits you. If not, check in the model whether the data is still recent, instead of using a boolean in the view.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`struct SearchView: View {
    let service: any SearchService    // protocol with search(_:)
    @State private var query = ""
    @State private var results: [Expense] = []

    var body: some View {
        List(results) { ExpenseRow(expense: $0) }
            .searchable(text: $query)
            .task(id: query) {
                guard !query.isEmpty else { results = []; return }
                do {
                    try await Task.sleep(for: .milliseconds(300))
                    results = try await service.search(query)
                } catch is CancellationError {
                    // another letter has been typed: do nothing
                } catch {
                    results = []      // in the real app, show the failure
                }
            }
    }
}`,
        },
        "Typing “rent” quickly should produce a single request. Remove the pause and four will arrive, even though the first three are cancelled: the server may have received them already. If your client doesn't translate `URLError.cancelled`, catch it as well.",
      ],
    },
    {
      id: "local",
      title: "iPhone and local server",
      summary: "In the simulator, `localhost` is your Mac. On the iPhone, it is the phone itself. In addition, iOS restricts unencrypted HTTP through App Transport Security.",
      origin: [
        "While you develop, your server runs on your computer. On the web you type `localhost` and it works, because the browser is on that same machine. An iPhone is another device: to it, `localhost` is itself.",
        "You need your computer's **IP address** on the home network, something like `192.168.1.20`, and both must be on the same Wi-Fi. On top of that, iOS requires encrypted connections (HTTPS). That rule is called **App Transport Security**, and you have to declare an exception to develop locally.",
      ],
      goal: "Connect a real iPhone to a server on your network and diagnose why it doesn't respond.",
      bridge: "With Expo it is the same old problem: you need an address the phone can reach.",
      steps: [
        "Connect the iPhone and the server to the same Wi-Fi.",
        "Use the Mac's local name, such as `my-mac.local`, or the computer's IP address.",
        "Open that URL in Safari on the iPhone to rule out the firewall.",
        "Allow the local network in the development configuration.",
        "Accept the local network permission on the iPhone.",
      ],
      example: "Configuration, not code. The first key allows unencrypted HTTP within your local network. The second is the text the person will see when iOS asks permission to use that network.",
      code: String.raw`<!-- Info.plist, development only -->
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsLocalNetworking</key>
    <true/>
</dict>
<key>NSLocalNetworkUsageDescription</key>
<string>Connects to the development server.</string>`,
      mistake: "Turning on `NSAllowsArbitraryLoads` and publishing like that. It disables the protection for any server.",
      exercise: "Read the base URL from the configuration, with one value for Debug and another for Release.",
      quiz: {
        question: "It works in the simulator but not on the iPhone. First suspect?",
        options: ["The URL uses localhost", "Codable", "The Swift version"],
        answer: 0,
        why: "On the phone, localhost points to the phone itself.",
      },
      deep: [
        {
          title: "Who localhost is",
          blocks: [
            "`localhost` means “this very device”. The simulator shares your Mac's network, so both are the same. The iPhone is another device: there is no Spring listening there.",
            {
              terms: [
                ["Simulator", "`http://localhost:8080`"],
                ["iPhone, server on the Mac", "`http://mac-name.local:8080`"],
                ["iPhone, server on Windows", "`http://PC-IP:8080`, for example 192.168.1.40"],
                ["Away from home", "A test server with HTTPS"],
              ],
            },
            "If the backend is on a Windows PC and Xcode on the Mac, use the third row, for the simulator too.",
          ],
        },
        {
          title: "Finding the address",
          blocks: [
            {
              code: String.raw`# On Windows (PowerShell): look for “IPv4 Address”
ipconfig

# On the Mac: local name
scutil --get LocalHostName

# From the Mac, check that it responds
curl -i http://192.168.1.40:8080/expenses`,
            },
            "A 401 in that test is a good sign: the server responds and only the token is missing.",
          ],
        },
        {
          title: "Diagnosis in order",
          blocks: [
            {
              list: [
                "Does it respond from the server's own computer? If not, it is Spring.",
                "Does it respond in Safari on the iPhone? If not, it is the network or the firewall.",
                "Safari yes but your app no? It is the local network permission or App Transport Security.",
                "Does the app connect and fail afterwards? Then it is your code.",
              ],
            },
            "On Windows, the firewall usually asks the first time you start Java. Allow it only on private networks. On some company or hotel Wi-Fi networks, devices can't see each other.",
          ],
        },
        {
          title: "App Transport Security",
          blocks: [
            "iOS requires HTTPS by default. `NSAllowsLocalNetworking` opens an exception limited to your local network. Don't confuse it with `NSAllowsArbitraryLoads`, which turns it off for everything.",
            "The local network permission is something else: it is the prompt the person sees. If it was declined, it can be changed in Settings, among your app's permissions.",
          ],
        },
        {
          title: "The convenient alternative",
          blocks: [
            "A test environment on the internet with HTTPS avoids all of the above and is closer to production. Keep the local server for working on the backend and use the test one for the iPhone.",
          ],
        },
      ],
      solution: [
        "Create two configuration files and assign them to Debug and Release in the project's Info tab:",
        {
          code: String.raw`// Debug.xcconfig
API_HOST = 192.168.1.40:8080
API_SCHEME = http

// Release.xcconfig
API_HOST = api.example.com
API_SCHEME = https

// Info.plist: keys APIHost = $(API_HOST) and APIScheme = $(API_SCHEME)

enum AppConfig {
    static let baseURL: URL = {
        guard let host = Bundle.main.object(forInfoDictionaryKey: "APIHost") as? String,
              let scheme = Bundle.main.object(forInfoDictionaryKey: "APIScheme") as? String,
              let url = URL(string: "\(scheme)://\(host)") else {
            preconditionFailure("The API configuration is missing")
        }
        return url
    }()
}`,
        },
        "Scheme and host are separate because in an `.xcconfig` the two slashes `//` start a comment and would cut off the URL. Anything you put here can be read in the installed app: no secret keys.",
      ],
    },
    {
      id: "tests-red",
      title: "Tests without a network",
      summary: "You test the model with the fake service: fast, repeatable and without a server. Decoding is tested with fixed JSON.",
      origin: [
        "A test that calls a real server fails if the Wi-Fi drops, if someone changes the data or if the server is slow. When it fails, you don't know whether the problem is yours.",
        "The solution is to replace the server with a double that answers whatever you decide. A **double** (stub or mock) is an object that takes the place of the real one during the test. It works because the screen asks for a protocol and not a specific class: it can't tell one from the other. That also lets you cause a 500 error whenever you want.",
      ],
      goal: "Test a screen's data, empty and error cases without starting any server.",
      bridge: "Like a unit test with Mockito, without starting the Spring context.",
      steps: [
        "Create the model with `StubService`.",
        "Call `await model.load()`.",
        "Check the resulting phase.",
        "Repeat with empty, 401 and 500.",
        "Test the decoding with a JSON text.",
      ],
      example: "Checks that an empty list leads to the empty phase. The fake service responds instantly, so the test needs no server and no waiting.",
      code: String.raw`@MainActor
@Test func noExpensesShowsEmpty() async {
    let model = ExpensesModel(service: StubService(result: .success([])))

    await model.load()

    guard case .empty = model.phase else {
        Issue.record("Expected .empty")
        return
    }
}`,
      mistake: "Calling the real API in unit tests. They will fail for reasons that have nothing to do with your code.",
      exercise: "Test that after a failure, a successful second attempt shows the data.",
      quiz: {
        question: "What should make a unit test fail?",
        options: ["The Wi-Fi going down", "An incorrect change in your logic", "The server being slow"],
        answer: 1,
        why: "Isolate what you test so you can trust the result.",
      },
      deep: [
        {
          title: "What to test in each layer",
          blocks: [
            {
              terms: [
                ["Decoding", "Fixed JSON turns into the right objects."],
                ["Model", "Given a result, the phase is the right one."],
                ["Client", "It sends the correct method, path and headers."],
                [
                  "Everything together",
                  "One or two interface tests. They are slow; a few are enough.",
                ],
              ],
            },
          ],
        },
        {
          title: "Testing the decoding",
          blocks: [
            {
              code: String.raw`@Test func decodesAnExpense() throws {
    let json = """
    [{"id":"7B0A3C6E-61F4-4D0B-9F0B-2E5C2B6C1A11",
      "title":"Coffee","amount":1.35,"spent_at":"2026-12-21T09:30:00Z"}]
    """
    let decoder = JSONDecoder()
    decoder.dateDecodingStrategy = .iso8601

    let items = try decoder.decode([ExpenseDTO].self, from: Data(json.utf8))

    #expect(items.count == 1)
    #expect(items.first?.title == "Coffee")
}`,
            },
            "Copy the JSON from a real response. If you make it up, you test what you think the server sends, not what it sends.",
          ],
        },
        {
          title: "Several failures, a single test",
          blocks: [
            {
              code: String.raw`@MainActor
@Test(arguments: [APIError.unauthorized, .server(500), .badResponse])
func cualquierFalloMuestraError(_ error: APIError) async {
    let model = ExpensesModel(service: StubService(result: .failure(error)))
    await model.load()
    guard case .failed = model.phase else {
        Issue.record("Unexpected phase: \(model.phase)")
        return
    }
}`,
            },
            "Each argument appears as a separate case in Xcode, so you will know which one failed.",
          ],
        },
        {
          title: "Testing the client without the internet",
          blocks: [
            "`URLProtocol` intercepts a session's requests and answers whatever you say. It is useful for checking that `Authorization` is sent or that a 401 is translated properly. It is more laborious: leave it until the model's tests are solid.",
          ],
        },
        {
          title: "Waiting without sleeping",
          blocks: [
            "If a test needs `Task.sleep` to “give it time”, it is fragile. Make the function `async` and wait for it with `await`, as here. If the model starts a `Task` internally, expose a method that can be awaited and let the button create the task.",
          ],
        },
      ],
      solution: [
        {
          code: String.raw`actor SequenceService: ExpenseService {
    private var results: [Result<[Expense], APIError>]
    init(_ results: [Result<[Expense], APIError>]) { self.results = results }

    func list() async throws -> [Expense] {
        try results.removeFirst().get()
    }
}

@MainActor
@Test func retryingAfterAFailureShowsTheData() async {
    let service = SequenceService([.failure(.server(500)), .success([.sample])])
    let model = ExpensesModel(service: service)

    await model.load()
    guard case .failed = model.phase else {
        Issue.record("The first attempt should have failed")
        return
    }

    await model.load()
    guard case .loaded(let items) = model.phase else {
        Issue.record("The second attempt should have loaded")
        return
    }
    #expect(items.count == 1)
}`,
        },
        "It is an actor because it holds state that changes between calls and the protocol requires `Sendable`. If the model called more times than expected, `removeFirst` would crash the test: that is a check too.",
      ],
    },
  ],
  project: [
    "Create POST /login and GET, POST and DELETE for /expenses",
    "Create the service and its fake version",
    "Show loading, empty, error and data",
    "Add the detail with navigation",
    "Allow retrying with the server switched off",
    "Test the decoding and two errors",
  ],
  interview: [],
};
