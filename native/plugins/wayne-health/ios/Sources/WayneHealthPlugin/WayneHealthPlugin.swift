import Foundation
import Capacitor
import HealthKit

@objc(WayneHealthPlugin)
public class WayneHealthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WayneHealthPlugin"
    public let jsName = "WayneHealth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "availability", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestAccess", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readSteps", returnType: CAPPluginReturnPromise)
    ]
    private let store = HKHealthStore()
    private let steps = HKQuantityType.quantityType(forIdentifier: .stepCount)

    private func result(_ status: String) -> [String: Any] {
        ["provider": "healthkit", "status": status]
    }

    @objc func availability(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(), steps != nil else {
            call.resolve(result("unavailable")); return
        }
        // HealthKit never reveals whether read access was denied.
        call.resolve(result("read-unknown"))
    }

    @objc func requestAccess(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(), let steps = steps else {
            call.resolve(result("unavailable")); return
        }
        store.requestAuthorization(toShare: [], read: [steps]) { [weak self] success, error in
            guard let self = self else { return }
            // Success means the authorization interaction completed only.
            call.resolve(self.result(success && error == nil ? "read-unknown" : "error"))
        }
    }

    @objc func readSteps(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(), let steps = steps else {
            call.resolve(result("unavailable")); return
        }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone.current
        let now = Date()
        let today = calendar.startOfDay(for: now)
        guard let start = calendar.date(byAdding: .day, value: -6, to: today) else {
            call.resolve(result("error")); return
        }
        let formatter = DateFormatter()
        formatter.calendar = calendar
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = calendar.timeZone
        formatter.dateFormat = "yyyy-MM-dd"

        let predicate = HKQuery.predicateForSamples(withStart: start, end: now, options: [])
        var interval = DateComponents()
        interval.calendar = calendar
        interval.timeZone = calendar.timeZone
        interval.day = 1
        let query = HKStatisticsCollectionQuery(quantityType: steps,
            quantitySamplePredicate: predicate, options: .cumulativeSum,
            anchorDate: today, intervalComponents: interval)
        query.initialResultsHandler = { [weak self] query, collection, error in
            guard let self = self else { return }
            defer { self.store.stop(query) }
            guard error == nil, let collection = collection else {
                call.resolve(self.result("error")); return
            }
            var days: [[String: Any]] = []
            for offset in 0...6 {
                guard let date = calendar.date(byAdding: .day, value: offset, to: start) else { continue }
                let raw = collection.statistics(for: date)?.sumQuantity()?.doubleValue(for: .count())
                var value: Any = NSNull()
                if let raw = raw, raw.isFinite, raw >= 0, raw <= 1_000_000 {
                    value = Int(raw.rounded())
                }
                days.append(["date": formatter.string(from: date), "steps": value])
            }
            var result = self.result("ok")
            result["days"] = days
            result["timeZone"] = calendar.timeZone.identifier
            call.resolve(result)
        }
        store.execute(query)
    }
}
