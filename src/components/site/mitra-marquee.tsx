export type MitraItem = {
  name: string;
  logo: string;
  url: string;
};

export const STRATEGIC_PARTNERS: MitraItem[] = [
  {
    name: "Otoritas Jasa Keuangan",
    logo: "/prodi/mitra/ojk.png",
    url: "https://ojk.go.id",
  },
  {
    name: "Bank Indonesia",
    logo: "/prodi/mitra/bi.png",
    url: "https://bi.go.id",
  },
  {
    name: "Bursa Efek Indonesia",
    logo: "/prodi/mitra/idx.png",
    url: "https://idx.co.id",
  },
  {
    name: "Bank Syariah Indonesia",
    logo: "/prodi/mitra/bsi.svg",
    url: "https://bankbsi.co.id",
  },
  {
    name: "Bank Muamalat Indonesia",
    logo: "/prodi/mitra/muamalat.svg",
    url: "https://bankmuamalat.co.id",
  },
  {
    name: "BAZNAS",
    logo: "/prodi/mitra/baznas.svg",
    url: "https://baznasjabar.org",
  },
  {
    name: "Bank BJB Syariah",
    logo: "/prodi/mitra/bjbsyariah.png",
    url: "https://bjbsyariah.co.id",
  },
  {
    name: "Bank BTN Syariah",
    logo: "/prodi/mitra/btn.svg",
    url: "https://btn.co.id",
  },
  {
    name: "MNC Sekuritas",
    logo: "/prodi/mitra/mncsekuritas.png",
    url: "https://mncsekuritas.id",
  },
  {
    name: "Pegadaian Syariah",
    logo: "/prodi/mitra/pegadaian.png",
    url: "https://pegadaian.co.id",
  },
  {
    name: "BPRS HIK Parahyangan",
    logo: "/prodi/mitra/hik.png",
    url: "https://bprshikparahyangan.co.id",
  },
  {
    name: "Badan Wakaf Indonesia",
    logo: "/prodi/mitra/bwi.png",
    url: "https://bwi.go.id",
  },
];

function LogoRow({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {STRATEGIC_PARTNERS.map((p) => (
        <li key={p.name} className="shrink-0 px-6 sm:px-8">
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={hidden ? -1 : undefined}
            title={p.name}
            className="flex h-10 w-[120px] items-center justify-center opacity-80 transition-opacity hover:opacity-100 sm:h-11 sm:w-[140px]"
          >
            {/* Semua logo dimuat langsung (bukan lazy) dan ukurannya tetap,
                supaya strip tidak melompat saat logo baru selesai dimuat. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.logo}
              alt={hidden ? "" : p.name}
              width={140}
              height={44}
              decoding="async"
              className="max-h-full max-w-full object-contain dark:brightness-125"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function MitraMarquee() {
  return (
    <section className="border-t border-hairline/60 bg-[#FAF9F5] py-7 sm:py-9 dark:bg-[#0B171C]">
      <div className="mx-auto max-w-[1320px] px-4 text-center">
        <p className="text-[14px] font-bold uppercase tracking-[0.2em] text-label-2">
          Mitra &amp; jejaring industri
        </p>
      </div>

      <div className="group relative mt-5 w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        {/* Dua baris identik; animasi menggeser tepat satu baris (-50%) lalu mengulang tanpa sambungan. */}
        <div className="flex w-max animate-[marquee_40s_linear_infinite] [backface-visibility:hidden] [will-change:transform] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          <LogoRow />
          <LogoRow hidden />
        </div>
      </div>
    </section>
  );
}
