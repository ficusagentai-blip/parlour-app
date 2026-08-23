import Link from "next/link";

export default function Home() {
  const services = [
    { name: "Haircut", note: "Price depends on hair type", price: "From ₹250" },
    { name: "Hair Spa", note: "60 min", price: "₹600" },
    { name: "Facial (Basic)", note: "45 min", price: "₹480" },
    { name: "Facial (Deluxe)", note: "60 min", price: "₹900" },
    { name: "Waxing — Full Arms", note: "30 min", price: "₹200" },
    { name: "Waxing — Full Legs", note: "30 min", price: "₹250" },
    { name: "Threading (Eyebrows)", note: "10 min", price: "₹40" },
  ];

  const testimonials = [
    {
      quote:
        "Booked in two minutes, seen on time, out in forty-five. That never happens anywhere else.",
      name: "Priya, Regular Client",
    },
    {
      quote:
        "My stylist actually listened before touching a single strand. First salon that's happened at.",
      name: "Rohan, Hair Client",
    },
    {
      quote:
        "The facial room is spotless, and no one tried to upsell me a single product. Rare and appreciated.",
      name: "Ananya, Skin Client",
    },
  ];

  return (
    <main className="min-h-screen bg-paper text-ink pb-20 md:pb-0">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-paper/90 backdrop-blur border-b border-line">
        <nav className="flex items-center justify-between px-6 md:px-12 py-5 max-w-6xl mx-auto">
          <span className="font-serif italic text-xl">Samartha</span>
          <div className="hidden md:flex gap-8 text-xs uppercase tracking-widest2 text-muted">
            <a href="#about" className="hover:text-ink transition-colors">About</a>
            <a href="#menu" className="hover:text-ink transition-colors">Services</a>
            <a href="#reviews" className="hover:text-ink transition-colors">Reviews</a>
            <a href="#contact" className="hover:text-ink transition-colors">Contact</a>
          </div>
          <Link
            href="/book"
            className="bg-ink text-paper px-5 py-2.5 text-xs uppercase tracking-widest2 hover:opacity-90 transition-opacity rounded-sm"
          >
            Book Appointment
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="pt-40 md:pt-48 pb-20 px-6 md:px-12 max-w-6xl mx-auto grid md:grid-cols-[1.15fr_.85fr] gap-12 items-end">
        <div>
          <p className="text-xs uppercase tracking-widest2 text-muted mb-3">
            Unisex Salon &amp; Spa — Maharashtra
          </p>
          <h1 className="font-serif text-5xl md:text-7xl leading-[1.03]">
            Beauty,
            <br />
            <em className="italic">redefined</em> — quietly.
          </h1>
        </div>
        <div className="border-t border-line pt-6">
          <p className="text-sm text-muted max-w-xs">
            No noise, no rush. Just precise cuts, honest skincare, and a chair
            you&apos;ll want to come back to.
          </p>
          <div className="flex gap-6 items-center mt-6">
            <Link
              href="/book"
              className="bg-ink text-paper px-7 py-3.5 text-xs uppercase tracking-widest2 hover:opacity-90 transition-opacity rounded-sm"
            >
              Book Appointment
            </Link>
            <a
              href="#menu"
              className="text-xs uppercase tracking-widest2 border-b border-ink pb-1"
            >
              View Menu
            </a>
          </div>
        </div>
      </section>

      {/* Strip */}
      <div className="border-t border-b border-line py-3 overflow-hidden">
        <p className="font-serif italic text-sm text-muted text-center whitespace-nowrap">
          Hair &amp; Styling · Skin &amp; Facials · Waxing &amp; Threading · Bridal Packages · Hair Spa
        </p>
      </div>

      {/* About */}
      <section id="about" className="bg-ink text-paper px-6 md:px-12 py-24">
        <div className="max-w-6xl mx-auto grid md:grid-cols-[.9fr_1.1fr] gap-16 items-center">
          <div>
            <p className="text-xs uppercase tracking-widest2 text-muted mb-3">
              Our Story
            </p>
            <h2 className="font-serif italic text-3xl md:text-4xl leading-snug">
              &quot;A salon should feel like a decision you don&apos;t regret —
              every single time.&quot;
            </h2>
          </div>
          <div>
            <p className="text-sm text-white/70 max-w-md">
              Samartha Parlour was built on one idea: consistency. Every
              stylist trained to the same standard, every product chosen for
              what it does — not how it&apos;s marketed, every visit run on
              time. No overselling, no guesswork — just work you can trust
              with your face and your calendar.
            </p>
            <div className="grid grid-cols-2 gap-8 mt-10">
              {[
                ["12+", "Years Combined Experience"],
                ["4.8", "Average Client Rating"],
                ["100%", "Hygiene-First Protocol"],
                ["1", "Standard, For Everyone"],
              ].map(([num, label]) => (
                <div key={label} className="border-t border-white/20 pt-4">
                  <p className="font-serif text-3xl">{num}</p>
                  <p className="text-xs text-white/50 mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Menu preview */}
      <section id="menu" className="px-6 md:px-12 py-24">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap justify-between items-end gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-widest2 text-muted mb-2">
                Services
              </p>
              <h2 className="font-serif text-4xl md:text-5xl">The Menu</h2>
            </div>
            <p className="text-sm text-muted max-w-xs">
              Prices are per session. Duration depends on hair length &amp;
              skin type — your stylist will confirm before starting.
            </p>
          </div>

          <div className="border border-line rounded p-8 md:p-14">
            <p className="font-serif italic text-2xl text-center mb-10">
              Samartha Parlour
            </p>
            <div className="grid md:grid-cols-2 gap-x-14 gap-y-1">
              {services.map((s) => (
                <div
                  key={s.name}
                  className="flex items-baseline gap-3 py-3 border-b border-dotted border-line"
                >
                  <div>
                    <span className="text-sm">{s.name}</span>
                    <span className="block text-xs text-muted mt-0.5">
                      {s.note}
                    </span>
                  </div>
                  <span className="flex-1 border-b border-dotted border-line relative -top-1" />
                  <span className="font-serif text-sm whitespace-nowrap">
                    {s.price}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link
                href="/book"
                className="inline-block bg-ink text-paper px-7 py-3.5 text-xs uppercase tracking-widest2 hover:opacity-90 transition-opacity rounded-sm"
              >
                See Full Menu &amp; Book →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="bg-[#F7F7F5] px-6 md:px-12 py-24">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs uppercase tracking-widest2 text-muted mb-2">
            Client Words
          </p>
          <h2 className="font-serif text-4xl md:text-5xl mb-12">Reviews</h2>
          <div className="grid md:grid-cols-3 gap-px bg-line border border-line">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-paper p-8">
                <p className="font-serif italic text-lg leading-relaxed">
                  &quot;{t.quote}&quot;
                </p>
                <p className="text-xs uppercase tracking-widest2 text-muted mt-6">
                  — {t.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer / Contact */}
      <footer id="contact" className="bg-ink text-paper px-6 md:px-12 py-20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-12 pb-14 border-b border-white/15">
          <div>
            <span className="font-serif italic text-xl">Samartha</span>
            <p className="text-sm text-white/60 mt-4 max-w-xs">
              A unisex salon &amp; spa built around one idea — consistency,
              every single visit.
            </p>
            <a
              href="https://wa.me/918291436430"
              className="inline-block mt-4 border border-white/30 px-5 py-2.5 text-xs uppercase tracking-widest2 hover:border-white/60 transition-colors rounded-sm"
            >
              Chat on WhatsApp →
            </a>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest2 text-muted mb-4">
              Visit Us
            </p>
            <p className="text-sm text-white/70 mb-3">
              Room No. 504, A-Wing, Pocket No. 4,
              <br />
              MHADA Colony, Khoni Pada,
              <br />
              Maharashtra, India
            </p>
            <a href="tel:+918291436430" className="text-sm text-white/70">
              +91 82914 36430
            </a>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest2 text-muted mb-4">
              Hours
            </p>
            <p className="text-sm text-white/70 mb-2">
              Mon – Sat · 10:00 AM – 8:00 PM
            </p>
            <p className="text-sm text-white/70">
              Sunday · 11:00 AM – 6:00 PM
            </p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between gap-3 text-xs text-white/40 pt-6">
          <span>© 2026 Samartha Parlour. All rights reserved.</span>
          <span>Built with care in Maharashtra.</span>
        </div>
      </footer>

      {/* Mobile sticky book */}
      <Link
        href="/book"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-ink text-paper text-center py-4 text-xs uppercase tracking-widest2"
      >
        Book Now →
      </Link>
    </main>
  );
}
