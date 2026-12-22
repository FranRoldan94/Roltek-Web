import type { GuideImportTask, GuideReference } from "@/types/guide";

/** Reference page: what each Apple module offers. It does not count as progress. */
export const reference: GuideReference[] = [
  {
    id: "import-como-funciona",
    title: "Cómo funciona un import",
    summary: "`import` te da acceso a un **módulo**: un conjunto de código compilado con sus tipos y funciones. No trae un archivo ni una función suelta, sino todo lo público del módulo.",
    parts: [
      {
        title: "Las diferencias con lo que conoces",
        blocks: [
          {
            terms: [
              [
                "React",
                "`import { useState } from \"react\"` elige piezas de un archivo. En Swift importas el módulo entero y usas sus tipos directamente.",
              ],
              [
                "Java",
                "`import java.util.List` acorta un nombre. En Swift, sin el import, el tipo no está disponible.",
              ],
              [
                "Tus archivos",
                "**No se importan.** Todos los archivos del mismo módulo se ven entre sí. No existe `import \"./Expense\"`.",
              ],
            ],
          },
        ],
      },
      {
        title: "Lo que conviene saber",
        blocks: [
          {
            list: [
              "Se escribe al principio y vale para ese archivo. Ponlo en cada archivo que use el módulo.",
              "Los de Apple ya están en el iPhone: importarlos no añade su tamaño a tu app.",
              "Un import que sobra no da error. Bórralo: indica de qué depende el archivo.",
              "`import SwiftUI` también te da acceso a mucho de Foundation. Por eso a veces un tipo funciona sin su import. Aun así, algunos proyectos exigen escribirlo.",
            ],
          },
        ],
      },
      {
        title: "Cómo averiguar cuál falta",
        blocks: [
          "El aviso típico es `Cannot find 'Decimal' in scope`. Significa que Swift no conoce ese nombre en este archivo: falta un import o hay una errata.",
          {
            list: [
              "Busca el tipo en la documentación de Apple: cada página indica su **framework**, y ese es el nombre del import.",
              "En Xcode, usa Option + clic sobre un tipo que ya funcione para ver su documentación.",
              "Si el tipo es tuyo, revisa a qué target pertenece el archivo.",
            ],
          },
        ],
      },
      {
        title: "Variantes que verás",
        blocks: [
          {
            terms: [
              ["import Foundation", "Lo normal."],
              ["import struct Foundation.Date", "Solo un tipo. Poco habitual."],
              [
                "@testable import Gastos",
                "En tests: permite usar también lo `internal` de tu app.",
              ],
              [
                "import ExpensesCore",
                "Un módulo tuyo o de un paquete. Solo verás lo marcado como `public`.",
              ],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "import-sin-import",
    title: "Lo que no necesita import",
    summary: "La librería estándar de Swift está siempre disponible, en cualquier archivo.",
    parts: [
      {
        title: "Qué incluye",
        blocks: [
          {
            terms: [
              ["Int, Double, Bool, String", "Los tipos básicos."],
              [
                "Array, Dictionary, Set",
                "Colecciones, con `map`, `filter`, `reduce`, `sorted` y `prefix`.",
              ],
              ["Optional, Result", "Valores que pueden faltar y resultados con error."],
              ["Equatable, Hashable, Identifiable", "Protocolos para comparar e identificar."],
              ["Codable", "El protocolo. Quien lee el JSON, `JSONDecoder`, está en Foundation."],
              ["Error, print, fatalError", "Errores y utilidades."],
              ["Task, actor, AsyncStream", "La concurrencia moderna."],
            ],
          },
          {
            code: String.raw`// Este archivo compila sin ningún import
let prices = [2, 31, 4]
let total = prices.reduce(0, +)
print("Total: \(total)")`,
          },
        ],
      },
      {
        title: "La trampa",
        blocks: [
          "`Date`, `UUID`, `URL`, `Data` y `Decimal` parecen básicos, pero **no** están aquí: son de Foundation.",
        ],
      },
    ],
  },
  {
    id: "import-foundation",
    title: "Foundation",
    summary: "Lo básico de casi cualquier app: fechas, dinero, texto, archivos, JSON y red. No sabe nada de pantallas.",
    parts: [
      {
        title: "Qué trae",
        blocks: [
          {
            terms: [
              ["Decimal", "Dinero y cantidades exactas."],
              ["Date, Calendar", "Un instante y las cuentas con días y meses."],
              ["UUID", "Identificadores únicos."],
              ["URL, URLComponents", "Direcciones y sus parámetros."],
              ["URLSession, URLRequest", "Peticiones de red."],
              ["Data", "Bytes: lo que recibes de la red o lees de un archivo."],
              ["JSONDecoder, JSONEncoder", "De JSON a tus tipos y al revés."],
              ["UserDefaults, FileManager", "Preferencias pequeñas y archivos."],
              ["Bundle", "Los recursos incluidos en la app."],
              ["formatted()", "Fechas e importes escritos según la región."],
              [
                "trimmingCharacters(in:)",
                "Quitar espacios. `replacingOccurrences` también vive aquí.",
              ],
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

let coffee = Expense(id: UUID(), title: "Café", amount: 2, date: .now)
print(coffee.amount.formatted(.currency(code: "EUR")))`,
          },
        ],
      },
      {
        title: "Cuándo usarlo",
        blocks: [
          "En modelos, red y reglas de negocio. Si un archivo no dibuja nada, Foundation suele bastar. Lo usas desde el módulo 1.",
        ],
      },
    ],
  },
  {
    id: "import-swiftui",
    title: "SwiftUI",
    summary: "Todo lo necesario para construir pantallas y arrancar la app.",
    parts: [
      {
        title: "Qué trae",
        blocks: [
          {
            terms: [
              ["View, App, Scene", "Las piezas de la app."],
              ["Text, Image, Button, TextField", "Elementos visibles y controles."],
              ["VStack, HStack, List, Form", "Contenedores."],
              ["NavigationStack, TabView", "Navegación."],
              ["@State, @Binding, @Environment", "Estado y datos compartidos."],
              ["Color, Font", "Estilo."],
              [".sheet, .task, .alert", "Modificadores para presentar y reaccionar."],
              ["withAnimation", "Animaciones."],
            ],
          },
          {
            code: String.raw`import SwiftUI

struct CounterView: View {
    @State private var count = 0

    var body: some View {
        Button("Pulsado \(count) veces") { count += 1 }
    }
}`,
          },
        ],
      },
      {
        title: "La trampa",
        blocks: [
          "No lo pongas en tus modelos. Si `Expense.swift` necesita SwiftUI, seguramente hay algo visual, como un color, que debería estar en la vista.",
        ],
      },
    ],
  },
  {
    id: "import-observation",
    title: "Observation",
    summary: "Permite que una clase avise a SwiftUI cuando cambian sus propiedades.",
    parts: [
      {
        title: "Qué trae",
        blocks: [
          {
            terms: [
              ["@Observable", "Hace observable una clase."],
              ["@ObservationIgnored", "Excluye una propiedad."],
              ["withObservationTracking", "Observar fuera de SwiftUI. Uso avanzado."],
            ],
          },
          {
            code: String.raw`import Observation

@MainActor @Observable
final class ExpensesModel {
    var titles: [String] = []
}`,
          },
          "Si el archivo ya importa SwiftUI, no lo necesitas. Impórtalo solo cuando quieras un modelo que no dependa de la interfaz. Aparece en el módulo 2 y requiere iOS 17.",
        ],
      },
    ],
  },
  {
    id: "import-testing",
    title: "Testing y XCTest",
    summary: "Las dos herramientas de pruebas de Apple. Van **solo** en los targets de tests.",
    parts: [
      {
        title: "Qué trae cada una",
        blocks: [
          {
            terms: [
              [
                "Testing",
                "`@Test`, `@Suite`, `#expect` y `#require`. Para tests nuevos de lógica.",
              ],
              ["XCTest", "`XCTestCase` y `XCTAssertEqual`. Código anterior y rendimiento."],
              ["XCUIApplication", "Tests de interfaz: se usan importando `XCTest`."],
            ],
          },
          {
            code: String.raw`import Testing
@testable import Gastos      // el nombre de tu app

@Test func suma() {
    #expect(2 + 2 == 4)
}`,
          },
        ],
      },
      {
        title: "La trampa",
        blocks: [
          "`No such module 'Testing'` o `'XCTest'` suele indicar que el archivo de tests está marcado como parte de la app. Cámbialo de target en el inspector.",
        ],
      },
    ],
  },
  {
    id: "import-swiftdata",
    title: "SwiftData",
    summary: "Guarda tus objetos en una base de datos en el dispositivo.",
    parts: [
      {
        title: "Qué trae",
        blocks: [
          {
            terms: [
              ["@Model", "Convierte una clase en algo que se puede guardar."],
              ["ModelContainer, ModelContext", "La base de datos y la sesión de trabajo."],
              ["@Query", "Lee datos y actualiza la vista."],
              ["@Attribute, @Relationship", "Reglas y relaciones."],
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
          "Requiere iOS 17. Su antecesor es `import CoreData`, con `NSManagedObject` y `NSPersistentContainer`: lo verás en apps con años. Los dos están en la fase 2.",
        ],
      },
    ],
  },
  {
    id: "import-uikit",
    title: "UIKit",
    summary: "El sistema de interfaz anterior a SwiftUI, todavía muy presente en las empresas.",
    parts: [
      {
        title: "Qué trae",
        blocks: [
          {
            terms: [
              ["UIViewController, UIView", "Pantallas y vistas."],
              ["UILabel, UIButton, UIStackView", "Elementos y contenedores."],
              ["UICollectionView, UITableView", "Listas."],
              ["UIImage", "Imágenes en memoria."],
              ["UIApplication", "La app en ejecución."],
              ["UIImpactFeedbackGenerator", "Vibración breve."],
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
        title: "Cuándo usarlo",
        blocks: [
          "En una app de SwiftUI, solo para lo que SwiftUI no cubra. UIKit no existe en un programa normal de macOS: un paquete que lo importe no podrá probarse directamente en el Mac.",
        ],
      },
    ],
  },
  {
    id: "import-oslog",
    title: "OSLog",
    summary: "Registros para saber qué hace tu app, también cuando ya está en manos de la gente.",
    parts: [
      {
        title: "Qué trae",
        blocks: [
          {
            terms: [
              ["Logger", "Escribir mensajes por niveles y categorías."],
              ["OSSignposter", "Medir cuánto dura una operación en Instruments."],
            ],
          },
          {
            code: String.raw`import OSLog

let logger = Logger(subsystem: "com.ejemplo.gastos", category: "red")
logger.info("Se han cargado los gastos")`,
          },
          "Úsalo en lugar de `print` en cuanto la app sea seria. No registres contraseñas ni tokens.",
        ],
      },
    ],
  },
  {
    id: "import-security",
    title: "Security, CryptoKit y LocalAuthentication",
    summary: "Tres módulos para proteger datos.",
    parts: [
      {
        title: "Qué trae cada uno",
        blocks: [
          {
            terms: [
              [
                "Security",
                "El Keychain: `SecItemAdd`, `SecItemCopyMatching` y `SecItemDelete`. Para tokens. Módulo 4.",
              ],
              ["CryptoKit", "Resúmenes y cifrado: `SHA256`, `AES.GCM`."],
              ["LocalAuthentication", "`LAContext`: Face ID y Touch ID."],
            ],
          },
          {
            code: String.raw`import CryptoKit
import Foundation

let digest = SHA256.hash(data: Data("hola".utf8))
let text = digest.map { String(format: "%02x", $0) }.joined()`,
          },
        ],
      },
      {
        title: "La trampa",
        blocks: [
          "Para usar Face ID debes explicar el motivo en Info.plist (`NSFaceIDUsageDescription`). Si falta, la app puede cerrarse al pedirlo.",
        ],
      },
    ],
  },
  {
    id: "import-otros",
    title: "Otros que te encontrarás",
    summary: "No hace falta memorizarlos. Quédate con que existen y vuelve cuando los necesites.",
    parts: [
      {
        title: "Funciones de la app",
        blocks: [
          {
            terms: [
              ["Charts", "Gráficos: `Chart`, `BarMark`, `LineMark`."],
              ["PhotosUI", "Elegir fotos: `PhotosPicker`."],
              ["MapKit", "Mapas y búsqueda de lugares."],
              ["CoreLocation", "Ubicación. Pide permiso."],
              ["AVFoundation", "Cámara, audio y vídeo."],
              ["StoreKit", "Compras y suscripciones."],
              ["WidgetKit", "Widgets de la pantalla de inicio."],
              ["AppIntents", "Acciones para Siri y Atajos."],
            ],
          },
        ],
      },
      {
        title: "Sistema",
        blocks: [
          {
            terms: [
              ["UserNotifications", "Permiso y notificaciones."],
              ["BackgroundTasks", "Trabajo en segundo plano."],
              ["Network", "Estado de la conexión: `NWPathMonitor`."],
              ["MetricKit", "Datos de rendimiento y cierres."],
              ["ImageIO", "Leer y reducir imágenes sin cargarlas enteras."],
            ],
          },
        ],
      },
      {
        title: "Código anterior",
        blocks: [
          {
            terms: [
              [
                "Combine",
                "`Publisher`, `@Published`, `ObservableObject`. Hoy se usa más `async/await` y `@Observable`, pero abunda en apps existentes.",
              ],
              ["Dispatch", "`DispatchQueue`. Normalmente llega con Foundation."],
              ["CoreData", "La base de datos anterior a SwiftData."],
            ],
          },
        ],
      },
      {
        title: "Un ejemplo con Charts",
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
    task: "Sumar una lista de números",
    module: "",
    why: "Nada que importar: los números, las listas y reduce son de la librería estándar.",
  },
  {
    task: "Guardar un importe exacto",
    module: "Foundation",
    why: "Decimal está en Foundation. Es lo que necesitas en el ejercicio del módulo 1.",
  },
  {
    task: "Crear una pantalla",
    module: "SwiftUI",
    why: "View, Text, Button y el resto de la interfaz.",
  },
  {
    task: "Pedir datos a una API",
    module: "Foundation",
    why: "URLSession y JSONDecoder. No hace falta ninguna librería externa.",
  },
  {
    task: "Escribir un test",
    module: "Testing",
    why: "@Test y #expect. Solo en el target de tests.",
  },
  {
    task: "Guardar gastos en el iPhone",
    module: "SwiftData",
    why: "@Model y @Query. Desde iOS 17.",
  },
  {
    task: "Guardar un token",
    module: "Security",
    why: "El Keychain. Nunca en UserDefaults.",
  },
  {
    task: "Usar mi tipo Expense",
    module: "",
    why: "Nada, si está en el mismo módulo. Los archivos de tu app se ven entre sí.",
  },
  {
    task: "Dibujar un gráfico",
    module: "Charts",
    why: "Chart y BarMark. Se usa junto con SwiftUI.",
  },
];
