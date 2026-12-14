import { useState, FormEvent } from 'react';
import { BookOpen, CheckCircle2, Printer, AlertCircle } from 'lucide-react';
import LegalLayout, { LegalSectionLink } from './LegalLayout';
import LegalDocumentModal from '@shared/ui/LegalDocumentModal';
import { LEGAL_CONFIG } from '@shared/config/legal';

const SECTIONS: LegalSectionLink[] = [
  { id: 'proveedor', label: '1. Datos del Proveedor' },
  { id: 'formulario', label: '2. Hoja de Reclamación Virtual' },
  { id: 'plazos', label: '3. Definiciones y Plazos Legales' },
];

interface ClaimReceipt {
  claimCode: string;
  createdAt: string;
  fullName: string;
  documentType: string;
  documentNumber: string;
  email: string;
  phone: string;
  claimType: 'reclamo' | 'queja';
  serviceDescription: string;
  amountClaimed?: number;
  detail: string;
  consumerRequest: string;
}

export default function ClaimsBook() {
  const [fullName, setFullName] = useState('');
  const [documentType, setDocumentType] = useState<'DNI' | 'CE' | 'RUC' | 'Pasaporte'>('DNI');
  const [documentNumber, setDocumentNumber] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [claimType, setClaimType] = useState<'reclamo' | 'queja'>('reclamo');
  const [serviceDescription, setServiceDescription] = useState('Intermediación / Escrow en plataforma web');
  const [amountClaimed, setAmountClaimed] = useState('');
  const [detail, setDetail] = useState('');
  const [consumerRequest, setConsumerRequest] = useState('');
  const [confirmedTruth, setConfirmedTruth] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ClaimReceipt | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!confirmedTruth) {
      setError('Marca la confirmación de veracidad y autorización de notificación por correo.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/legal/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          documentType,
          documentNumber: documentNumber.trim(),
          address: address.trim(),
          phone: phone.trim(),
          email: email.trim(),
          isMinor,
          guardianName: isMinor ? guardianName.trim() : undefined,
          claimType,
          serviceDescription: serviceDescription.trim(),
          amountClaimed: amountClaimed ? Number(amountClaimed) : undefined,
          detail: detail.trim(),
          consumerRequest: consumerRequest.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success || !json.data) {
        setError(json?.error || 'No se pudo registrar tu hoja de reclamación.');
        return;
      }
      setReceipt(json.data);
    } catch {
      setError('Error de conexión al registrar la hoja de reclamación.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LegalLayout
      badge="D.S. N° 011-2011-PCM · INDECOPI"
      title="Libro de Reclamaciones Virtual"
      subtitle={`Conforme al Código de Protección y Defensa del Consumidor (Ley N° 29571), ponemos a tu disposición nuestra hoja de reclamación virtual.`}
      sections={SECTIONS}
    >
      <section id="proveedor" className="scroll-mt-28 rounded-2xl bg-[#FAFAFC] border border-[#E5E7EB] p-5 space-y-2">
        <h2 className="text-sm font-black text-[#1E1E24] flex items-center gap-2 uppercase tracking-wider">
          <BookOpen size={16} className="text-[#5C2483]" />
          <span>1. Identificación del Proveedor</span>
        </h2>
        <div className="grid sm:grid-cols-2 gap-2 text-xs text-[#3F3F46]">
          <p><strong>Razón social / Titular:</strong> {LEGAL_CONFIG.operatorName}</p>
          <p><strong>RUC:</strong> {LEGAL_CONFIG.ruc}</p>
          <p><strong>Domicilio:</strong> {LEGAL_CONFIG.fiscalAddress}</p>
          <p><strong>Correo de atención:</strong> {LEGAL_CONFIG.legalEmail}</p>
        </div>
      </section>

      <section id="formulario" className="scroll-mt-28 space-y-5">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          2. Hoja de Reclamación Virtual
        </h2>

        {receipt ? (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-emerald-800">
                <CheckCircle2 size={24} />
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider">Hoja registrada correctamente</p>
                  <h3 className="text-xl font-black text-[#1E1E24]">{receipt.claimCode}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E5E7EB] text-xs font-bold text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer print:hidden"
              >
                <Printer size={14} />
                <span>Imprimir / Guardar PDF</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-200 p-4 grid sm:grid-cols-2 gap-3 text-xs text-[#3F3F46]">
              <p><strong>Fecha y hora:</strong> {new Date(receipt.createdAt).toLocaleString('es-PE')}</p>
              <p><strong>Tipo:</strong> {receipt.claimType === 'reclamo' ? 'Reclamo' : 'Queja'}</p>
              <p><strong>Consumidor:</strong> {receipt.fullName}</p>
              <p><strong>Documento:</strong> {receipt.documentType} {receipt.documentNumber}</p>
              <p><strong>Correo:</strong> {receipt.email}</p>
              <p><strong>Teléfono:</strong> {receipt.phone}</p>
              <p className="sm:col-span-2"><strong>Servicio:</strong> {receipt.serviceDescription}</p>
              <p className="sm:col-span-2"><strong>Detalle:</strong> {receipt.detail}</p>
              <p className="sm:col-span-2"><strong>Pedido:</strong> {receipt.consumerRequest}</p>
            </div>

            <p className="text-xs text-[#3F3F46] leading-relaxed">
              Guarda este código (<strong>{receipt.claimCode}</strong>). Recibirás respuesta fundamentada al correo <strong>{receipt.email}</strong> en un plazo máximo de <strong>{LEGAL_CONFIG.claimResponseBusinessDays} días hábiles improrrogables</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="claim-name" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Nombre completo / Razón social *
                </label>
                <input
                  id="claim-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej. María Pérez Quispe"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                />
              </div>

              <div className="grid grid-cols-[110px_1fr] gap-2">
                <div>
                  <label htmlFor="claim-doc-type" className="block text-xs font-bold text-[#1E1E24] mb-1">
                    Doc. *
                  </label>
                  <select
                    id="claim-doc-type"
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                  >
                    <option value="DNI">DNI</option>
                    <option value="CE">CE</option>
                    <option value="RUC">RUC</option>
                    <option value="Pasaporte">Pasaporte</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="claim-doc-num" className="block text-xs font-bold text-[#1E1E24] mb-1">
                    Número de documento *
                  </label>
                  <input
                    id="claim-doc-num"
                    required
                    value={documentNumber}
                    onChange={(e) => setDocumentNumber(e.target.value)}
                    placeholder="8 a 11 dígitos"
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="claim-email" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Correo electrónico *
                </label>
                <input
                  id="claim-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                />
              </div>

              <div>
                <label htmlFor="claim-phone" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Teléfono / WhatsApp *
                </label>
                <input
                  id="claim-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="999 888 777"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="claim-address" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Domicilio *
                </label>
                <input
                  id="claim-address"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Distrito, provincia y departamento"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="claim-minor"
                type="checkbox"
                checked={isMinor}
                onChange={(e) => setIsMinor(e.target.checked)}
                className="w-4 h-4 accent-[#5C2483] cursor-pointer"
              />
              <label htmlFor="claim-minor" className="text-xs font-semibold text-[#52525B] cursor-pointer">
                El reclamante es menor de edad (requiere nombre de padre/madre o apoderado)
              </label>
            </div>

            {isMinor && (
              <div>
                <label htmlFor="claim-guardian" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Nombre completo del padre, madre o representante *
                </label>
                <input
                  id="claim-guardian"
                  required={isMinor}
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                />
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#F1F1F4]">
              <div>
                <span className="block text-xs font-bold text-[#1E1E24] mb-1.5">Tipo de registro *</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setClaimType('reclamo')}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-bold cursor-pointer ${
                      claimType === 'reclamo'
                        ? 'bg-[#5C2483] text-white border-[#5C2483]'
                        : 'bg-white text-[#52525B] border-[#E5E7EB]'
                    }`}
                  >
                    Reclamo (Servicio)
                  </button>
                  <button
                    type="button"
                    onClick={() => setClaimType('queja')}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-bold cursor-pointer ${
                      claimType === 'queja'
                        ? 'bg-[#5C2483] text-white border-[#5C2483]'
                        : 'bg-white text-[#52525B] border-[#E5E7EB]'
                    }`}
                  >
                    Queja (Atención)
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="claim-amount" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Monto reclamado en S/ (opcional)
                </label>
                <input
                  id="claim-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={amountClaimed}
                  onChange={(e) => setAmountClaimed(e.target.value)}
                  placeholder="Ej. 250.00"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="claim-service" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Descripción del servicio contratado *
                </label>
                <input
                  id="claim-service"
                  required
                  value={serviceDescription}
                  onChange={(e) => setServiceDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="claim-detail" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Detalle del {claimType} *
                </label>
                <textarea
                  id="claim-detail"
                  required
                  rows={4}
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  placeholder="Describe los hechos, fecha y campaña/colaboración involucrada..."
                  className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="claim-request" className="block text-xs font-bold text-[#1E1E24] mb-1">
                  Pedido concreto del consumidor *
                </label>
                <textarea
                  id="claim-request"
                  required
                  rows={2}
                  value={consumerRequest}
                  onChange={(e) => setConsumerRequest(e.target.value)}
                  placeholder="Indica qué solución solicitas (ej. verificación de pago, devolución, aclaración)..."
                  className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-sm focus:outline-none focus:border-[#5C2483]"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFC] p-3.5">
              <label htmlFor="claim-truth" className="flex items-start gap-2.5 cursor-pointer text-[11px] sm:text-xs text-[#3F3F46]">
                <input
                  id="claim-truth"
                  type="checkbox"
                  checked={confirmedTruth}
                  onChange={(e) => setConfirmedTruth(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#5C2483] cursor-pointer"
                />
                <span>
                  Declaro que la información consignada es veraz y autorizo que {LEGAL_CONFIG.brandName} me notifique la respuesta al correo electrónico indicado conforme a la{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setPrivacyModalOpen(true);
                    }}
                    className="font-bold text-[#5C2483] underline cursor-pointer"
                  >
                    Política de Privacidad
                  </button>.
                </span>
              </label>
            </div>

            <LegalDocumentModal
              isOpen={privacyModalOpen}
              initialDoc="privacy"
              onClose={() => setPrivacyModalOpen(false)}
              onAccept={() => setConfirmedTruth(true)}
            />

            {error && (
              <div role="alert" className="flex items-center gap-2 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3">
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-7 py-3 rounded-full bg-[#5C2483] hover:bg-[#4A1C6B] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Registrando hoja...' : 'Enviar Hoja de Reclamación'}
            </button>
          </form>
        )}
      </section>

      <section id="plazos" className="scroll-mt-28 space-y-2 text-xs sm:text-sm text-[#52525B] leading-relaxed border-t border-[#E5E7EB] pt-6">
        <h2 className="text-base font-black text-[#1E1E24]">3. Definiciones y Plazos Legales (Indecopi)</h2>
        <p>
          <strong>RECLAMO:</strong> Disconformidad relacionada a los productos o servicios prestados.<br />
          <strong>QUEJA:</strong> Disconformidad no relacionada a los productos o servicios; o, malestar o descontento respecto a la atención al público.
        </p>
        <p>
          La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante el INDECOPI. El proveedor debe dar respuesta al reclamo o queja en un plazo no mayor a quince (15) días hábiles improrrogables.
        </p>
      </section>
    </LegalLayout>
  );
}
