import SwiftUI
import WebKit

@main
struct QuickQuizApp: App {
    var body: some Scene {
        WindowGroup {
            QuizView()
                .background(Color(uiColor: .systemBackground))
        }
    }
}

struct QuizView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> QuizController {
        QuizController()
    }

    func updateUIViewController(_ controller: QuizController, context: Context) {}
}

final class QuizController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private let web = WKWebView(frame: .zero, configuration: WKWebViewConfiguration())

    override func viewDidLoad() {
        super.viewDidLoad()
        web.navigationDelegate = self
        web.uiDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        let area = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.leadingAnchor.constraint(equalTo: area.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: area.trailingAnchor),
            web.topAnchor.constraint(equalTo: area.topAnchor),
            web.bottomAnchor.constraint(equalTo: area.bottomAnchor)
        ])
        guard let entry = Bundle.main.url(forResource: "index", withExtension: "html",
                                          subdirectory: "Quiz") else {
            showFailure()
            return
        }
        // Only bundled files are needed. Block remote requests, including subresources.
        // WebKit content filters do not support regex alternation.
        let rules = """
        [
          {"trigger":{"url-filter":"^https?://"},"action":{"type":"block"}},
          {"trigger":{"url-filter":"^wss?://"},"action":{"type":"block"}}
        ]
        """
        WKContentRuleListStore.default().compileContentRuleList(
            forIdentifier: "LocalQuiz", encodedContentRuleList: rules
        ) { [weak self] list, _ in
            guard let self else { return }
            guard let list else { self.showFailure(); return }
            self.web.configuration.userContentController.add(list)
            self.web.loadFileURL(entry, allowingReadAccessTo: entry.deletingLastPathComponent())
        }
    }

    #if targetEnvironment(simulator)
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard ProcessInfo.processInfo.arguments.contains("--check-quiz") else { return }
        let ready = """
        document.querySelector('h1')?.textContent === '計算クイズ' &&
        document.querySelectorAll('.subjects button').length === 3 &&
        document.querySelector('.scene img')?.naturalWidth > 0 &&
        document.querySelector('.dock .action')?.offsetHeight >= 44
        """
        webView.evaluateJavaScript(ready) { value, _ in
            guard value as? Bool == true else { return }
            let marker = FileManager.default.temporaryDirectory.appendingPathComponent("quiz-ready")
            try? Data("ready".utf8).write(to: marker)
        }
    }
    #endif

    private func showFailure() {
        let label = UILabel()
        label.text = "教材を開けませんでした。"
        label.textAlignment = .center
        label.frame = view.bounds
        label.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(label)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.isFileURL == true ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard presentedViewController == nil, view.window != nil else {
            completionHandler(false)
            return
        }
        let alert = UIAlertController(title: "Quick Quiz", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "続ける", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "終了する", style: .destructive) { _ in completionHandler(true) })
        present(alert, animated: true)
    }
}
