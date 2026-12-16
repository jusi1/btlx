import SwiftUI

/// btl Tools – iPhone-/iPad-App
/// Zeigt die btl Planungstools (Startseite + alle verlinkten Tools) offline an.
/// Die Web-Dateien liegen im Ordner "docs" des Repos und werden beim Bauen
/// unverändert in die App kopiert.
@main
struct BTLToolsApp: App {
    var body: some Scene {
        WindowGroup {
            ToolsWebView()
                .ignoresSafeArea(.container, edges: .bottom)
                .background(Color.white)
        }
    }
}
