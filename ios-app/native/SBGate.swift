
// ===== Scroll Biblia: blocking through Shortcuts (App Intents, no paid entitlement needed) =====
// Settings come from the web app through Capacitor Preferences (UserDefaults keys "CapacitorStorage.*").

enum SBGate {
    static let d = UserDefaults.standard
    static func json(_ k: String) -> [String: Any] {
        guard let s = d.string(forKey: "CapacitorStorage." + k), let data = s.data(using: .utf8),
              let o = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return [:] }
        return o
    }
    static func save(_ k: String, _ o: [String: Any]) {
        if let data = try? JSONSerialization.data(withJSONObject: o), let s = String(data: data, encoding: .utf8) {
            d.set(s, forKey: "CapacitorStorage." + k)
        }
    }
    static func num(_ o: [String: Any], _ k: String) -> Double { (o[k] as? NSNumber)?.doubleValue ?? 0 }
    static func watched(_ cfg: [String: Any], _ app: String) -> Bool {
        let apps = cfg["apps"] as? [String] ?? []
        return apps.contains { $0 == app || $0.hasPrefix(app) }
    }
    static func dayKey(_ t: Double) -> String {
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX")
        return f.string(from: Date(timeIntervalSince1970: t))
    }
    static func name(_ a: String) -> String { ["ig": "Instagram", "tt": "TikTok", "yt": "YouTube", "fb": "Facebook"][a] ?? a }
    static func notify(after: Double, _ title: String, _ body: String) {
        let c = UNUserNotificationCenter.current()
        c.removePendingNotificationRequests(withIdentifiers: ["sbtime"])
        guard after > 1 else { return }
        let n = UNMutableNotificationContent(); n.title = title; n.body = body; n.sound = .default
        c.add(UNNotificationRequest(identifier: "sbtime", content: n, trigger: UNTimeIntervalNotificationTrigger(timeInterval: after, repeats: false)))
    }
    static func block(_ st: inout [String: Any], _ app: String, _ now: Double) {
        st["pending"] = ["app": app, "t": now]
        let k = dayKey(now)
        st["sn"] = ((st["sd"] as? String) == k ? num(st, "sn") : 0) + 1
        st["sd"] = k
        st["total"] = num(st, "total") + 1
    }
    /// true = must read first (the Shortcut then opens Scroll Biblia)
    static func opened(_ app: String) -> Bool {
        let cfg = json("gateCfg"); var st = json("gateState"); let now = Date().timeIntervalSince1970
        guard watched(cfg, app) else { return false }
        if num(cfg, "hard") / 1000 > now { block(&st, app, now); save("gateState", st); return true }
        guard (cfg["on"] as? Bool) == true else { return false }
        let unl = (Double(d.string(forKey: "CapacitorStorage.gateUnlock") ?? "") ?? 0) / 1000
        if unl > now {
            notify(after: unl - now, "Timpul s-a terminat", "Deblocarea pentru \(name(app)) a expirat. La următoarea deschidere citești din nou.")
            return false
        }
        let free = num(cfg, "free") * 60, reset = num(cfg, "freeReset")
        var ws = num(st, "ws"), used = num(st, "used")
        let expired = reset >= 1440 ? dayKey(ws) != dayKey(now) : now - ws >= max(reset, 1) * 60
        if ws == 0 || expired { ws = now; used = 0 }
        st["ws"] = ws; st["used"] = used
        if used < free {
            var ses = st["ses"] as? [String: Any] ?? [:]; ses[app] = now; st["ses"] = ses
            notify(after: free - used, "Minutele libere s-au terminat", "La următoarea deschidere a \(name(app)) citești versetele.")
            save("gateState", st); return false
        }
        block(&st, app, now); save("gateState", st); return true
    }
    static func closed(_ app: String) {
        var st = json("gateState"); let now = Date().timeIntervalSince1970
        var ses = st["ses"] as? [String: Any] ?? [:]
        if let s = (ses[app] as? NSNumber)?.doubleValue {
            let e = min(max(0, now - s), 4 * 3600)
            st["used"] = num(st, "used") + e
            ses[app] = nil; st["ses"] = ses
            save("gateState", st)
        }
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["sbtime"])
    }
}

@available(iOS 16.0, *)
enum SBApp: String, AppEnum {
    case ig, tt, yt, fb
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Aplicație"
    static var caseDisplayRepresentations: [SBApp: DisplayRepresentation] = [.ig: "Instagram", .tt: "TikTok", .yt: "YouTube", .fb: "Facebook"]
}

@available(iOS 16.0, *)
struct SBOpenedIntent: AppIntent {
    static var title: LocalizedStringResource = "Aplicație deschisă"
    static var description = IntentDescription("Verifică blocarea. Rezultatul e Adevărat când trebuie să citești versetele înainte.")
    @Parameter(title: "Aplicația") var app: SBApp
    static var parameterSummary: some ParameterSummary { Summary("\(\.$app) s-a deschis") }
    func perform() async throws -> some IntentResult & ReturnsValue<Bool> {
        return .result(value: SBGate.opened(app.rawValue))
    }
}

@available(iOS 16.0, *)
struct SBClosedIntent: AppIntent {
    static var title: LocalizedStringResource = "Aplicație închisă"
    static var description = IntentDescription("Oprește numărarea minutelor libere.")
    @Parameter(title: "Aplicația") var app: SBApp
    static var parameterSummary: some ParameterSummary { Summary("\(\.$app) s-a închis") }
    func perform() async throws -> some IntentResult {
        SBGate.closed(app.rawValue)
        return .result()
    }
}
