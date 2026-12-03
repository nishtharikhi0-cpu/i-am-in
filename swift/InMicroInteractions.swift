// In · micro-interactions, SwiftUI reference (iOS 17+)
// The same four moments the web prototype plays:
//   1. Home: the window blind slides up, the view settles, "Start planning" gets a moving gradient stroke
//   2. Home: the three destination cards fan out and lift as a finger passes over them
//   3. Explore: the tapped card grows into the airplane window; drag between places with parallax
//   4. Explore: "Add to the vote" → "Share in the group" → the CTA says what just happened
// Image names ("air_paris", "japan", "krabi", "vietnam", "cabin_window") are placeholders for the asset catalog.

import SwiftUI

// MARK: - Palette
extension Color {
    static let inInk = Color(red: 0.12, green: 0.12, blue: 0.12)
    static let inIndigo = Color(red: 0.145, green: 0.145, blue: 0.604)   // #25259A
    static let inPeri = Color(red: 0.557, green: 0.596, blue: 0.949)     // #8E98F2
    static let inOrange = Color(red: 0.91, green: 0.392, blue: 0.173)    // #E8642C
    static let inPeach = Color(red: 1.0, green: 0.698, blue: 0.478)      // #FFB27A
}

// MARK: 1 · Window with a blind that opens on appear
struct ShutterWindow: View {
    var image = "air_paris"
    @State private var open = false
    @State private var tug = false

    var body: some View {
        ZStack {
            Image(image).resizable().scaledToFill()
                .scaleEffect(open ? 1 : 1.16)
            // the blind
            GeometryReader { geo in
                LinearGradient(colors: [Color(white: 0.965), Color(white: 0.89)], startPoint: .top, endPoint: .bottom)
                    .overlay(alignment: .bottom) {
                        Capsule().fill(Color(white: 0.83)).frame(width: 26, height: 4).padding(.bottom, 12)
                    }
                    .offset(y: open ? -geo.size.height * 1.04 : (tug ? -geo.size.height * 0.07 : 0))
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: 40, style: .continuous))
        .overlay(Image("cabin_window").resizable().allowsHitTesting(false))
        .task {
            try? await Task.sleep(for: .milliseconds(600))
            withAnimation(.spring(response: 0.25, dampingFraction: 0.6)) { tug = true }        // grab the blind
            UIImpactFeedbackGenerator(style: .soft).impactOccurred()
            try? await Task.sleep(for: .milliseconds(180))
            withAnimation(.spring(response: 1.1, dampingFraction: 0.82)) { open = true }      // slide it up, settle
        }
    }
}

// MARK: 1b · CTA with a moving gradient stroke
struct GlowCTA: View {
    var title = "Start planning"
    var action: () -> Void = {}
    @State private var angle: Double = 0

    var body: some View {
        let ring = AngularGradient(colors: [.inIndigo, .inPeri, .inPeach, .inOrange, .inPeri, .inIndigo],
                                   center: .center, angle: .degrees(angle))
        Button(action: action) {
            Label(title, systemImage: "arrow.right").labelStyle(TrailingIcon())
                .font(.system(size: 14, weight: .medium))
                .foregroundStyle(.white)
                .padding(.horizontal, 16).frame(height: 36)
                .background(Capsule().fill(Color.inInk))
                .overlay(Capsule().strokeBorder(ring, lineWidth: 2))
                .background(Capsule().fill(ring).blur(radius: 10).opacity(0.45))
        }
        .buttonStyle(PressScale())
        .onAppear { withAnimation(.linear(duration: 2.6).repeatForever(autoreverses: false)) { angle = 360 } }
    }
}

struct TrailingIcon: LabelStyle {
    func makeBody(configuration: Configuration) -> some View { HStack(spacing: 6) { configuration.title; configuration.icon } }
}
struct PressScale: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.scaleEffect(configuration.isPressed ? 0.96 : 1)
            .animation(.spring(response: 0.25, dampingFraction: 0.7), value: configuration.isPressed)
    }
}

// MARK: 2 · Three destination cards: fan out, lift under the finger, say where they are
struct Destination: Identifiable, Hashable { let id: String; let image: String; let line: String }
let december: [Destination] = [
    .init(id: "Kyoto", image: "japan", line: "Kyoto · 6° and snowy temples"),
    .init(id: "Krabi", image: "krabi", line: "Krabi · 31° and long-tail boats"),
    .init(id: "Ha Long Bay", image: "vietnam", line: "Ha Long Bay · a night on the water"),
]

struct DestinationStack: View {
    var onOpen: (Destination) -> Void
    @State private var fanned = false
    @State private var hot: Destination?
    @Namespace private var ns

    var body: some View {
        ZStack(alignment: .bottom) {
            ForEach(Array(december.enumerated()), id: \.element) { i, d in
                let x = CGFloat(i - 1) * (fanned ? 38 : 24)
                Image(d.image).resizable().scaledToFill()
                    .frame(width: 54, height: 72).clipShape(RoundedRectangle(cornerRadius: 13, style: .continuous))
                    .overlay(RoundedRectangle(cornerRadius: 13, style: .continuous).stroke(.white, lineWidth: 2.5))
                    .shadow(color: .black.opacity(hot == d ? 0.4 : 0.15), radius: hot == d ? 14 : 8, y: 8)
                    .matchedGeometryEffect(id: d.id, in: ns)       // pairs with the Explore window for the open transition
                    .scaleEffect(hot == d ? 1.14 : 1)
                    .offset(x: x, y: hot == d ? -18 : 0)
                    .zIndex(hot == d ? 9 : Double(i))
            }
        }
        .frame(width: 140, height: 90)
        .overlay(alignment: .topTrailing) {
            if let hot {
                Text(hot.line).font(.system(size: 12, weight: .medium)).foregroundStyle(.white)
                    .padding(.horizontal, 10).padding(.vertical, 7)
                    .background(Capsule().fill(Color.inInk))
                    .offset(y: -40).transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .contentShape(Rectangle())
        // a finger sliding across scrubs through the three cards
        .gesture(DragGesture(minimumDistance: 0)
            .onChanged { v in
                let i = min(2, max(0, Int((v.location.x / 140) * 3)))
                withAnimation(.spring(response: 0.4, dampingFraction: 0.78)) { fanned = true; hot = december[i] }
                UISelectionFeedbackGenerator().selectionChanged()
            }
            .onEnded { _ in if let hot { onOpen(hot) } })
        .onHover { inside in withAnimation(.spring) { fanned = inside; if !inside { hot = nil } } }
    }
}

// MARK: 3 · Explore: places inside the airplane window, drag between them with parallax
struct ExploreWindows: View {
    var places: [Destination] = december
    @State private var current: Destination.ID? = "Kyoto"

    var body: some View {
        ScrollView(.horizontal) {
            LazyHStack(spacing: 24) {
                ForEach(places) { p in
                    Image(p.image).resizable().scaledToFill()
                        .frame(width: 240, height: 330)
                        .scrollTransition(axis: .horizontal) { img, phase in        // the view moves slower than the window
                            img.offset(x: phase.value * -34).scaleEffect(1 + abs(phase.value) * 0.06)
                        }
                        .clipShape(RoundedRectangle(cornerRadius: 72, style: .continuous))
                        .overlay(Image("cabin_window").resizable().allowsHitTesting(false))
                        .overlay { Text(p.id).font(.system(size: 26, weight: .semibold)).foregroundStyle(.white) }
                        .scrollTransition { win, phase in                          // the side windows shrink and dim
                            win.scaleEffect(phase.isIdentity ? 1 : 0.9).opacity(phase.isIdentity ? 1 : 0.55)
                        }
                        .id(p.id)
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.viewAligned)
        .scrollPosition(id: $current)
        .contentMargins(.horizontal, 75, for: .scrollContent)
        .scrollIndicators(.hidden)
        .sensoryFeedback(.selection, trigger: current)
    }
}

// MARK: 4 · Add to the vote → share in the group
struct AddToVoteCTA: View {
    var place: String
    var onShared: () -> Void
    enum Step { case idle, added, sharing, shared }
    @State private var step: Step = .idle
    @State private var showSheet = false
    @State private var progress: CGFloat = 0

    var body: some View {
        Button {
            guard step == .idle else { return }
            withAnimation(.spring(response: 0.38, dampingFraction: 0.8)) { step = .added }
            UINotificationFeedbackGenerator().notificationOccurred(.success)
            Task { try? await Task.sleep(for: .milliseconds(450)); showSheet = true }
        } label: {
            ZStack {
                switch step {
                case .idle: Text("Add \(place) to the vote")
                case .added: Label("\(place) added to the vote", systemImage: "checkmark.circle.fill")
                case .sharing: Text("Sharing in College gang…")
                case .shared: Label("Shared in College gang", systemImage: "checkmark.circle.fill")
                }
            }
            .transition(.push(from: .bottom))
            .font(.system(size: 15, weight: .semibold)).foregroundStyle(.white)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(Capsule().fill(Color.inInk))
            .overlay(alignment: .bottomLeading) {
                if step == .sharing {
                    LinearGradient(colors: [.inPeri, .inPeach], startPoint: .leading, endPoint: .trailing)
                        .frame(height: 3).scaleEffect(x: progress, anchor: .leading)
                }
            }
            .clipShape(Capsule())
        }
        .buttonStyle(PressScale())
        .confirmationDialog("Added", isPresented: $showSheet) {
            Button("Share in the group") { share() }
            Button("Keep exploring") { withAnimation(.spring) { step = .idle } }
        }
    }

    private func share() {
        withAnimation(.spring(response: 0.38, dampingFraction: 0.8)) { step = .sharing }
        withAnimation(.easeInOut(duration: 1.0)) { progress = 1 }
        Task {
            try? await Task.sleep(for: .milliseconds(1150))
            withAnimation(.spring(response: 0.38, dampingFraction: 0.8)) { step = .shared }
            UINotificationFeedbackGenerator().notificationOccurred(.success)
            try? await Task.sleep(for: .milliseconds(1000))
            onShared()
        }
    }
}

#Preview("Home pieces") {
    VStack(spacing: 32) {
        HStack { ShutterWindow().frame(width: 148, height: 200); GlowCTA() }
        DestinationStack { _ in }
    }.padding()
}
#Preview("Explore") {
    VStack { ExploreWindows().frame(height: 380); AddToVoteCTA(place: "Kyoto") {} .padding() }
}
