// halaman tentang kami
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  MapPin,
  MessageCircle,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { WA_NUMBER } from '../lib/config'

const ABOUT_INFO = {
  brandName: 'Gesut2 Screen Printing',
  tagline: 'Solusi Sablon Kemasan Plastik Custom dengan Pratinjau 3D Interaktif',
  descriptionParagraphs: [
    'kami merupakan penyedia sablon plastik yang berlokasi di kota metro, Lampung. ',
    'Kami berkomitmen untuk membantu UMKM dan bisnis lokal dalam mencetak kemasan plastik custom berkualitas tinggi dengan desain yang dapat dipersonalisasi.',
    'Dengan mengutamakan kualitas dan pelayanan terbaik, kami siap mewujudkan visi Anda dalam bentuk kemasan plastik yang unik dan menarik.',
  ],
  highlights: [
    {
      icon: Layers,
      title: 'Pratinjau 3D Langsung',
      desc: 'Putar dan lihat hasil desain kemasan dari tampak depan maupun belakang sebelum dicetak.',
    },
    {
      icon: Truck,
      title: 'Hasil Sablon Tajam & Rapi',
      desc: 'Menggunakan tinta berkualitas tinggi yang menempel kuat dan tidak mudah luntur pada permukaan plastik.',
    },
    {
      icon: Truck,
      title: 'Fleksibel Satuan & Per Bal/pack',
      desc: 'Tersedia opsi pemesanan eceran per pcs maupun paket grosir per bal/pack dengan harga lebih hemat.',
    },
  ],
  operatingHours: [
    { days: 'Senin – Jumat', hours: '08.00 – 17.00 WIB', isOpen: true },
    { days: 'Sabtu - Minggu', hours: '09.00 – 15.00 WIB', isOpen: true },
    
  ],
  location: {
    placeName: 'Workshop Gesut2 Screen Printing',
    address: 'Jl. Klp. Gading, Ganjarasri, Kec. Metro Bar., Kota Metro, Lampung 34121',
    /** Tautan tombol "Buka di Google Maps" */
    googleMapsLink: 'https://maps.app.goo.gl/BRfezPj9fQUE3mN78',
    /**
     * URL iframe Google Maps Embed.
     * Cara ganti: Buka lokasi di Google Maps -> Klik Bagikan (Share) -> Sematkan Peta (Embed a map) -> Salin isi src="..."
     */
    embedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d712.7554928694187!2d105.2929245698364!3d-5.129741899999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e40b95c46f7eb21%3A0xeca90570b660a930!2sV7CV%2B4CG%2C%20Jl.%20Klp.%20Gading%2C%20Ganjarasri%2C%20Kec.%20Metro%20Bar.%2C%20Kota%20Metro%2C%20Lampung%2034121!5e1!3m2!1sid!2sid!4v1793372215710!5m2!1sid!2sid',
  },
}

export function About() {
  const waHref = WA_NUMBER
    ? `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('Halo Admin, saya ingin bertanya mengenai pemesanan sablon plastik.')}`
    : null

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-10">
      {/* Hero Banner Tentang Kami */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-[#0052a3] to-[#003d7a] px-6 py-12 text-white shadow-md md:px-12">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-secondary/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-accent/20 blur-2xl" />

        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-secondary backdrop-blur-xs">
            Tentang Kami
          </span>
          <h1 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">{ABOUT_INFO.brandName}</h1>
          <p className="mt-2 text-base font-medium text-blue-100 md:text-lg">{ABOUT_INFO.tagline}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/desain"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-primary shadow-sm transition hover:bg-blue-50"
            >
              Mulai Desain Sekarang <ArrowRight size={16} />
            </Link>
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                <MessageCircle size={16} /> Hubungi WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Deskripsi Usaha & Keunggulan */}
      <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl bg-card p-6 shadow-xs border border-gray-100 md:p-8">
          <h2 className="text-xl font-bold text-gray-900">Profil & Deskripsi Usaha</h2>
          <div className="mt-1 h-1 w-12 rounded-full bg-primary" />
          <div className="mt-5 space-y-4 text-sm leading-relaxed text-gray-600 md:text-base">
            {ABOUT_INFO.descriptionParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-6 grid gap-3 border-t border-gray-100 pt-5 sm:grid-cols-2">
            {[
              'Tersedia Plastik HD, PP, & Standing Pouch',
              'Bebas Atur Posisi Logo & Teks 2 Sisi',
              'Estimasi Harga Transparan & Otomatis',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-gray-700">
                <CheckCircle2 size={16} className="shrink-0 text-primary" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Kartu Keunggulan */}
        <div className="flex flex-col gap-3">
          {ABOUT_INFO.highlights.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-card p-5 shadow-xs transition hover:border-primary/30 hover:shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon size={22} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{item.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Jam Operasional & Alamat Lokasi (Maps) */}
      <section className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* Kartu Jam Operasional & Info Alamat */}
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-gray-100 bg-card p-6 shadow-xs md:p-8">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Clock size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Jam Operasional</h2>
                <p className="text-xs text-gray-500">Waktu layanan produksi & konsultasi pesanan</p>
              </div>
            </div>

            <ul className="mt-5 divide-y divide-gray-100 rounded-xl border border-gray-100 bg-gray-50/70 px-4">
              {ABOUT_INFO.operatingHours.map((item) => (
                <li key={item.days} className="flex items-center justify-between gap-3 py-3.5 text-sm">
                  <span className="font-medium text-gray-800">{item.days}</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      item.isOpen ? 'bg-blue-50 text-primary' : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {item.hours}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Info Alamat Tertulis */}
          <div className="rounded-xl border border-primary/15 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
              <MapPin size={20} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <h3 className="text-sm font-bold text-gray-900">{ABOUT_INFO.location.placeName}</h3>
                <p className="mt-1 text-sm text-gray-600">{ABOUT_INFO.location.address}</p>
                <a
                  href={ABOUT_INFO.location.googleMapsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  Buka di Google Maps <ExternalLink size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Kartu Peta Lokasi (Google Maps) */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-card shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-primary" />
              <h2 className="font-bold text-gray-900">Peta Lokasi Workshop</h2>
            </div>
            {/* <a
              href={ABOUT_INFO.location.googleMapsLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
            >
              Petunjuk Arah <ExternalLink size={12} />
            </a> */}
          </div>
          <div className="relative min-h-[320px] flex-1 bg-gray-100">
            <iframe
              title="Lokasi Workshop di Google Maps"
              src={ABOUT_INFO.location.embedUrl}
              className="h-full min-h-[320px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </div>
  )
}

