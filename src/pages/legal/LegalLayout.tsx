import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, FileText, BookOpen, Mail, Calendar } from 'lucide-react';
import AppHeader from '@widgets/navigation/AppHeader';
import Footer from '@widgets/footer/Footer';
import { LEGAL_CONFIG } from '@shared/config/legal';

export interface LegalSectionLink {
  id: string;
  label: string;
}

interface LegalLayoutProps {
  badge: string;
  title: string;
  subtitle: string;
  sections: LegalSectionLink[];
  children: ReactNode;
}

export default function LegalLayout({
  badge,
  title,
  subtitle,
  sections,
  children,
}: LegalLayoutProps) {
  const { pathname } = useLocation();

  const navItems = [
    { to: '/privacidad', label: 'Política de Privacidad', icon: ShieldCheck },
    { to: '/terminos', label: 'Términos de Uso', icon: FileText },
    { to: '/libro-reclamaciones', label: 'Libro de Reclamaciones', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#1E1E24] flex flex-col">
      <AppHeader
        breadcrumbs={[
          { label: 'Inicio', to: '/' },
          { label: title },
        ]}
      />

      {/* Top legal center switcher */}
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5EFFA] text-[#5C2483] text-[11px] font-extrabold uppercase tracking-wider">
              <ShieldCheck size={13} />
              <span>{badge}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#71717A]">
              <Calendar size={12} />
              <span>Última actualización: {LEGAL_CONFIG.lastUpdatedDisplay} · Versión {LEGAL_CONFIG.legalVersion}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#1E1E24] mb-2">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-[#52525B] max-w-3xl leading-relaxed mb-5">
            {subtitle}
          </p>

          <nav aria-label="Documentos legales" className="flex flex-wrap gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-[#1E1E24] text-white border-[#1E1E24]'
                      : 'bg-white text-[#52525B] border-[#E5E7EB] hover:border-[#5C2483]/40 hover:text-[#1E1E24]'
                  }`}
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main content + Sticky TOC */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
        <aside className="hidden lg:block sticky top-24 bg-white border border-[#E5E7EB] rounded-2xl p-4 space-y-3">
          <p className="text-[11px] font-black uppercase tracking-wider text-[#71717A]">
            Contenido de esta página
          </p>
          <ul className="space-y-1">
            {sections.map((sec) => (
              <li key={sec.id}>
                <a
                  href={`#${sec.id}`}
                  className="block text-xs font-semibold text-[#52525B] hover:text-[#5C2483] hover:bg-[#F5EFFA]/60 px-2.5 py-1.5 rounded-lg transition-colors"
                >
                  {sec.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-[#F1F1F4] space-y-1.5 text-[11px] text-[#52525B]">
            <p className="font-extrabold text-[#1E1E24]">Canal oficial ARCO / Legal</p>
            <a
              href={`mailto:${LEGAL_CONFIG.privacyEmail}`}
              className="inline-flex items-center gap-1.5 text-[#5C2483] font-bold hover:underline break-all"
            >
              <Mail size={12} />
              <span>{LEGAL_CONFIG.privacyEmail}</span>
            </a>
          </div>
        </aside>

        <article className="bg-white border border-[#E5E7EB] rounded-3xl p-5 sm:p-8 space-y-8 shadow-xs">
          {children}
        </article>
      </main>

      <Footer />
    </div>
  );
}
