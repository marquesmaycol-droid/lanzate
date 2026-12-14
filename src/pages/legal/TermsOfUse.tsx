import { Scale, ShieldAlert, Wallet, Copyright } from 'lucide-react';
import LegalLayout, { LegalSectionLink } from './LegalLayout';
import { LEGAL_CONFIG } from '@shared/config/legal';

const SECTIONS: LegalSectionLink[] = [
  { id: 'aceptacion', label: '1. Aceptación y Elegibilidad (18+)' },
  { id: 'naturaleza', label: '2. Naturaleza del Servicio' },
  { id: 'cuentas', label: '3. Registro y Seguridad de Cuenta' },
  { id: 'anti-elusion', label: '4. Regla Estricta Anti-Elusión' },
  { id: 'escrow', label: '5. Pagos en Garantía (Escrow) y Entregas' },
  { id: 'propiedad', label: '6. Propiedad Intelectual y Licencias' },
  { id: 'conducta', label: '7. Uso Aceptable y Prohibiciones' },
  { id: 'suspension', label: '8. Suspensión y Terminación' },
  { id: 'responsabilidad', label: '9. Limitación de Responsabilidad' },
  { id: 'jurisdiccion', label: '10. Ley Aplicable y Controversias' },
];

export function TermsOfUseContent({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? 'space-y-2.5 text-justify [&_h2]:text-[10.5px] [&_h2]:font-bold [&_h2]:uppercase [&_h2]:tracking-tight [&_h2]:text-[#27272A] [&_h2_svg]:hidden [&_p]:text-[10px] [&_p]:leading-[1.38] [&_p]:text-[#52525B] [&_li]:text-[10px] [&_li]:leading-[1.38] [&_li]:text-[#52525B] [&_ul]:space-y-1'
          : 'space-y-8'
      }
    >
      {/* Destacado inicial (solo en vista completa) */}
      {!compact && (
      <section className="rounded-2xl bg-[#FDF2F7] border border-[#ED1E79]/20 p-5 space-y-2.5">
        <p className="text-xs font-black uppercase tracking-wider text-[#ED1E79] flex items-center gap-1.5">
          <Scale size={14} />
          <span>Resumen contractual clave</span>
        </p>
        <p className="text-xs sm:text-sm text-[#1E1E24] leading-relaxed">
          Al registrarte como <strong>Marca/Negocio</strong> o <strong>Creador de Contenido</strong>, aceptas que {LEGAL_CONFIG.brandName} actúa como plataforma tecnológica de intermediación y custodia de pagos en garantía (Escrow). No está permitido intercambiar datos de contacto externo antes de la verificación del pago ni eludir las comisiones o controles de la plataforma.
        </p>
      </section>
      )}

      {/* 1 */}
      <section id="aceptacion" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          1. Aceptación, Capacidad Legal y Mayoría de Edad
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Estos Términos y Condiciones constituyen un contrato vinculante entre tú (como persona natural o en representación válida de una empresa/negocio) y <strong>{LEGAL_CONFIG.operatorName}</strong> (RUC: {LEGAL_CONFIG.ruc}, {LEGAL_CONFIG.fiscalAddress}).
        </p>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Para usar la plataforma debes tener al menos <strong>{LEGAL_CONFIG.minAge} años</strong> y capacidad legal para celebrar contratos conforme al Código Civil peruano. Si actúas en nombre de una empresa o marca, declaras contar con facultades suficientes para obligarla económicamente.
        </p>
      </section>

      {/* 2 */}
      <section id="naturaleza" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          2. Naturaleza del Servicio (Marketplace B2B)
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          {LEGAL_CONFIG.brandName} facilita el contacto, emparejamiento algorítmico, gestión de briefs, envío de muestras y protección de pagos entre marcas anunciantes y creadores independientes de contenido UGC.
        </p>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          <strong>Ausencia de relación laboral:</strong> los creadores operan de manera autónoma e independiente; no existe relación de subordinación laboral, representación societaria ni sociedad entre {LEGAL_CONFIG.brandName} y los usuarios. Cada usuario es responsable de sus propias obligaciones tributarias ante la SUNAT por los ingresos o contrataciones que realice.
        </p>
      </section>

      {/* 3 */}
      <section id="cuentas" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          3. Registro, Veracidad y Seguridad de la Cuenta
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#3F3F46] leading-relaxed">
          <li>Debes proporcionar información real, exacta y actualizada (nombre, correo, WhatsApp, métricas y cuenta de cobro a tu nombre o titularidad autorizada).</li>
          <li>Está prohibido crear cuentas duplicadas para evadir restricciones, manipular postulaciones o suplantar a terceros.</li>
          <li>Eres único responsable de mantener la confidencialidad de tu contraseña y tu acceso con Google, así como de toda actividad realizada desde tu sesión.</li>
        </ul>
      </section>

      {/* 4 */}
      <section id="anti-elusion" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24] flex items-center gap-2">
          <ShieldAlert size={20} className="text-[#ED1E79]" />
          <span>4. Regla Estricta Anti-Elusión y Protección de Identidad</span>
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Para garantizar la seguridad financiera de ambas partes y proteger el trabajo de los creadores, el sistema mantiene oculta la identidad real del creador hasta la verificación del depósito en garantía. En consecuencia, queda estrictamente prohibido:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#3F3F46] leading-relaxed">
          <li>Incluir @usuarios, números de teléfono/WhatsApp, correos electrónicos, enlaces externos o menciones a redes sociales en la biografía pública, portafolio MP4, notas de brief o mensajes de postulación (pitch).</li>
          <li>Intentar contactar o contratar por fuera de la plataforma a un creador o marca conocida a través de {LEGAL_CONFIG.brandName} con el fin de eludir el proceso de Escrow.</li>
          <li>Solicitar o realizar pagos directos fuera de los canales autorizados de {LEGAL_CONFIG.brandName} durante una colaboración activa.</li>
        </ul>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          El incumplimiento de esta regla faculta a {LEGAL_CONFIG.brandName} a bloquear el contenido, suspender o cancelar definitivamente la cuenta infractora sin perjuicio de las acciones contractuales correspondientes.
        </p>
      </section>

      {/* 5 */}
      <section id="escrow" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24] flex items-center gap-2">
          <Wallet size={20} className="text-[#5C2483]" />
          <span>5. Pagos en Garantía (Escrow), Entregas, Cambios y Reembolsos</span>
        </h2>
        <div className="space-y-3 text-sm text-[#3F3F46] leading-relaxed">
          <p>
            <strong>5.1 Reserva en garantía:</strong> una vez que la marca selecciona a un creador o acepta una postulación, debe depositar el monto acordado a través del canal oficial informado en la plataforma ({LEGAL_CONFIG.escrowAccountDisplay}) y registrar el código de operación o comprobante verificable. {LEGAL_CONFIG.brandName} validará el abono antes de revelar la identidad real del creador y habilitar la producción.
          </p>
          <p>
            <strong>5.2 Entrega y rondas de ajuste:</strong> el creador entregará el borrador del video conforme al brief de la campaña. La marca podrá aprobar el entregable para liberar el pago o solicitar ajustes razonables sobre puntos objetivos del brief (se contempla hasta 1 a 2 rondas razonables de ajuste; cambios sustanciales del guion o regrabación total no prevista en el brief original requieren acuerdo adicional).
          </p>
          <p>
            <strong>5.3 Plazo de revisión y silencio de la marca:</strong> una vez enviado el borrador, la marca dispone de hasta <strong>{LEGAL_CONFIG.brandReviewDays} días hábiles</strong> para aprobarlo o solicitar ajustes justificados. Si transcurrido dicho plazo la marca no emite respuesta ni abre una controversia fundada, {LEGAL_CONFIG.brandName} podrá verificar la conformidad frente al brief y liberar el pago al creador.
          </p>
          <p>
            <strong>5.4 Cancelación y reembolsos:</strong> si el creador no entrega el material dentro del plazo pactado o incumple de forma grave los requisitos esenciales de la campaña, la marca podrá solicitar el reembolso del monto retenido o su reasignación a otro creador. Una vez aprobado y liberado el pago al creador (<code>released</code>), la operación es definitiva y no procede reembolso salvo mandato legal o error comprobado.
          </p>
          <p>
            <strong>5.5 Desembolso al creador:</strong> los pagos liberados se transfieren al método de cobro configurado por el creador (Yape, Plin o CCI), descontando las comisiones de servicio previamente informadas si aplicaran.
          </p>
        </div>
      </section>

      {/* 6 */}
      <section id="propiedad" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24] flex items-center gap-2">
          <Copyright size={20} className="text-[#5C2483]" />
          <span>6. Propiedad Intelectual y Licencias de Contenido</span>
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#3F3F46] leading-relaxed">
          <li>
            <strong>Contenido de portafolio:</strong> el creador conserva la titularidad de los videos de muestra que sube a su portafolio. Al subirlos, otorga a {LEGAL_CONFIG.brandName} una licencia no exclusiva, revocable y gratuita únicamente para alojarlos y exhibirlos dentro de la plataforma ante marcas evaluadoras. Queda prohibido a las marcas descargar o explotar comercialmente las muestras de portafolio sin contratación.
          </li>
          <li>
            <strong>Entregable final de campaña:</strong> hasta que la marca apruebe la entrega y se libere el pago, el creador mantiene todos los derechos sobre el borrador enviado (quedando prohibido a la marca publicar o pautar un borrador rechazado o no pagado). Una vez aprobado y liberado el pago, el creador cede/licencia a la marca el derecho de uso comercial del entregable para sus canales orgánicos y/o campañas publicitarias en Perú conforme a lo pactado en el brief.
          </li>
          <li>
            <strong>Propiedad de la plataforma:</strong> el software, diseño, marca, logotipos, código fuente y algoritmos de {LEGAL_CONFIG.brandName} son propiedad exclusiva de su titular y no pueden copiarse ni someterse a ingeniería inversa.
          </li>
        </ul>
      </section>

      {/* 7 */}
      <section id="conducta" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          7. Normas de Uso Aceptable y Contenido Prohibido
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Está prohibido subir contenido o solicitar campañas que involucren: material ilícito, fraude financiero, suplantación de identidad, desnudez o contenido sexual explícito, violencia, discursos de odio, infracción de derechos de autor de terceros, publicidad engañosa prohibida por Indecopi, o envío de comprobantes de pago adulterados.
        </p>
      </section>

      {/* 8 */}
      <section id="suspension" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          8. Suspensión, Baja Voluntaria y Terminación
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Puedes dejar de usar la plataforma y eliminar tu cuenta en cualquier momento desde tu panel (salvo obligaciones pendientes en colaboraciones activas en curso). {LEGAL_CONFIG.brandName} puede suspender temporal o definitivamente cualquier cuenta ante indicios razonables de fraude, falsificación de comprobantes, acoso, incumplimiento de la cláusula anti-elusión o vulneración de estos Términos.
        </p>
      </section>

      {/* 9 */}
      <section id="responsabilidad" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          9. Limitación de Responsabilidad e Indemnidad
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          {LEGAL_CONFIG.brandName} no garantiza un volumen mínimo de ventas, alcance viral ni resultados comerciales específicos derivados de los videos publicados por las marcas, ni se responsabiliza por declaraciones engañosas realizadas por usuarios respecto a sus productos, servicios o métricas. En la máxima medida permitida por la legislación peruana, nuestra responsabilidad agregada frente a cualquier usuario por reclamos vinculados a una colaboración específica no excederá el monto efectivamente retenido en garantía o la comisión percibida por dicha operación.
        </p>
      </section>

      {/* 10 */}
      <section id="jurisdiccion" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          10. Legislación Aplicable, Libro de Reclamaciones y Jurisdicción
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Estos Términos se rigen por las <strong>{LEGAL_CONFIG.jurisdiction}</strong>. Ante cualquier disconformidad sobre el servicio o la atención recibida, puedes registrar tu reclamo o queja en nuestro{' '}
          <a href="/libro-reclamaciones" className="text-[#5C2483] font-bold underline">
            Libro de Reclamaciones Virtual
          </a>{' '}
          o escribir a{' '}
          <a href={`mailto:${LEGAL_CONFIG.legalEmail}`} className="text-[#5C2483] font-bold underline">
            {LEGAL_CONFIG.legalEmail}
          </a>. Cualquier controversia no resuelta amigablemente se someterá a los jueces y tribunales competentes de Lima Metropolitana, sin perjuicio de las competencias administrativas de {LEGAL_CONFIG.indecopiAuthority}.
        </p>
      </section>
    </div>
  );
}

export default function TermsOfUse() {
  return (
    <LegalLayout
      badge="Condiciones del Servicio"
      title="Términos y Condiciones de Uso"
      subtitle={`Reglas contractuales que rigen el uso del marketplace B2B ${LEGAL_CONFIG.brandName}, el sistema de pago en garantía (Escrow), la protección de identidad y los derechos sobre el contenido en Perú.`}
      sections={SECTIONS}
    >
      <TermsOfUseContent />
    </LegalLayout>
  );
}
