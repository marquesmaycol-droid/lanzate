import { Lock, EyeOff, Globe, Trash2, Shield, CheckCircle2 } from 'lucide-react';
import LegalLayout, { LegalSectionLink } from './LegalLayout';
import { LEGAL_CONFIG } from '@shared/config/legal';

const SECTIONS: LegalSectionLink[] = [
  { id: 'resumen', label: 'Resumen en 60 segundos' },
  { id: 'responsable', label: '1. Titular y Marco Legal' },
  { id: 'datos', label: '2. Datos que Recopilamos' },
  { id: 'incognito', label: '3. Privacidad por Diseño (Modo Incógnito)' },
  { id: 'finalidades', label: '4. Finalidades y Base Legal' },
  { id: 'proveedores', label: '5. Destinatarios y Transferencia Internacional' },
  { id: 'almacenamiento', label: '6. Almacenamiento Local y Rastreo' },
  { id: 'conservacion', label: '7. Plazos y Eliminación de Datos' },
  { id: 'arco', label: '8. Tus Derechos ARCO' },
  { id: 'menores', label: '9. Menores de Edad y Seguridad' },
];

export function PrivacyPolicyContent({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? 'space-y-2.5 text-justify [&_h2]:text-[10.5px] [&_h2]:font-bold [&_h2]:uppercase [&_h2]:tracking-tight [&_h2]:text-[#27272A] [&_h3]:text-[10px] [&_h3]:font-bold [&_p]:text-[10px] [&_p]:leading-[1.38] [&_p]:text-[#52525B] [&_li]:text-[10px] [&_li]:leading-[1.38] [&_li]:text-[#52525B] [&_ul]:space-y-1'
          : 'space-y-8'
      }
    >
      {/* Resumen estilo Meta / Tinder (solo en vista completa) */}
      {!compact && (
      <section
        id="resumen"
        className="scroll-mt-28 rounded-2xl bg-[#F5EFFA] border border-[#5C2483]/15 p-5 space-y-4"
      >
        <h2 className="text-base font-black text-[#5C2483] flex items-center gap-2">
          <Shield size={18} />
          <span>Lo esencial en 60 segundos</span>
        </h2>
        <div className="grid sm:grid-cols-2 gap-2.5 text-xs text-[#1E1E24]">
          <div className="bg-white/90 rounded-xl p-3.5 border border-[#5C2483]/10 space-y-1">
            <p className="font-extrabold flex items-center gap-1.5">
              <EyeOff size={14} className="text-[#5C2483]" />
              <span>Identidad incógnito para creadores</span>
            </p>
            <p className="text-[#52525B] leading-relaxed">
              Tu nombre real, @usuario, WhatsApp, correo, foto nítida y datos de cobro (Yape/Plin/CCI) permanecen ocultos frente a marcas hasta que Lánzate verifica un pago en garantía (Escrow).
            </p>
          </div>
          <div className="bg-white/90 rounded-xl p-3.5 border border-[#5C2483]/10 space-y-1">
            <p className="font-extrabold flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-600" />
              <span>Cero venta de datos ni píxeles de anuncios</span>
            </p>
            <p className="text-[#52525B] leading-relaxed">
              No vendemos tu información ni insertamos rastreadores publicitarios de terceros (Meta Pixel o Google Ads) en la plataforma.
            </p>
          </div>
          <div className="bg-white/90 rounded-xl p-3.5 border border-[#5C2483]/10 space-y-1">
            <p className="font-extrabold flex items-center gap-1.5">
              <Globe size={14} className="text-[#ED1E79]" />
              <span>Transferencia internacional informada</span>
            </p>
            <p className="text-[#52525B] leading-relaxed">
              Usamos infraestructura en la nube de Supabase, Vercel y Google para alojar datos, videos y acceso OAuth bajo cifrado TLS.
            </p>
          </div>
          <div className="bg-white/90 rounded-xl p-3.5 border border-[#5C2483]/10 space-y-1">
            <p className="font-extrabold flex items-center gap-1.5">
              <Trash2 size={14} className="text-rose-600" />
              <span>Control total y eliminación directa</span>
            </p>
            <p className="text-[#52525B] leading-relaxed">
              Puedes editar tu perfil, eliminar videos (borrado inmediato de Storage) o eliminar tu cuenta completa desde tu portal o escribiendo a{' '}
              <strong>{LEGAL_CONFIG.privacyEmail}</strong>.
            </p>
          </div>
        </div>
      </section>
      )}

      {/* 1 */}
      <section id="responsable" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          1. Titular del Banco de Datos y Marco Legal
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          El titular responsable del tratamiento de los datos personales recopilados en esta plataforma es{' '}
          <strong>{LEGAL_CONFIG.operatorName}</strong> (RUC: {LEGAL_CONFIG.ruc}), con domicilio en{' '}
          <strong>{LEGAL_CONFIG.fiscalAddress}</strong>, correo de privacidad{' '}
          <a href={`mailto:${LEGAL_CONFIG.privacyEmail}`} className="text-[#5C2483] font-bold underline">
            {LEGAL_CONFIG.privacyEmail}
          </a>{' '}
          y canal de atención directa por WhatsApp {LEGAL_CONFIG.supportWhatsappDisplay}.
        </p>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          El tratamiento se rige por la <strong>Ley N° 29733</strong> (Ley de Protección de Datos Personales del Perú), su Reglamento aprobado por <strong>D.S. N° 003-2013-JUS</strong> (y disposiciones del D.S. N° 016-2024-JUS), así como las normas complementarias emitidas por la {LEGAL_CONFIG.anpdAuthority}.
        </p>
      </section>

      {/* 2 */}
      <section id="datos" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          2. Categorías de Datos que Recopilamos
        </h2>
        <div className="space-y-3 text-sm text-[#3F3F46] leading-relaxed">
          <div className="rounded-2xl border border-[#E5E7EB] p-4 space-y-1.5">
            <h3 className="font-extrabold text-[#1E1E24]">a) Datos de Creadores de Contenido</h3>
            <p>
              Nombre completo, nombre de usuario (@handle), correo electrónico, número de WhatsApp, contraseña cifrada (hash <code>scrypt</code> con sal aleatoria), ciudad/región, especialidad o nicho, plataformas, rango de seguidores, tarifas, biografía corta, enlace privado de red social, fotografía de perfil, <strong>videos de portafolio MP4/WebM (que incluyen imagen del rostro y voz)</strong> y datos de cobro (<strong>método Yape, Plin o CCI de 20 dígitos</strong>).
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] p-4 space-y-1.5">
            <h3 className="font-extrabold text-[#1E1E24]">b) Datos de Marcas / Negocios</h3>
            <p>
              Nombre de la marca o negocio, cuenta social comercial, correo electrónico de contacto, número de WhatsApp, contraseña cifrada, rubro, región de campaña, objetivo comercial, presupuesto estimado y notas del brief de campaña.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] p-4 space-y-1.5">
            <h3 className="font-extrabold text-[#1E1E24]">c) Datos de Colaboraciones, Escrow y Reclamaciones</h3>
            <p>
              Notas de postulación (pitch), enlaces a entregables borrador, comentarios de revisión, <strong>códigos de operación o comprobantes de pago en garantía</strong> (<code>payment_reference</code>, <code>payment_proof_url</code>), fecha de verificación, registro de aceptación de términos y, cuando corresponda, datos ingresados en el Libro de Reclamaciones (documento de identidad, domicilio, detalle del reclamo/queja).
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] p-4 space-y-1.5">
            <h3 className="font-extrabold text-[#1E1E24]">d) Autenticación con Google (OAuth) y Datos Técnicos</h3>
            <p>
              Si eliges iniciar sesión con Google, recibimos únicamente tu nombre, correo electrónico verificado y token temporal de sesión de Google/Supabase Auth. No accedemos a tus contactos, archivos de Drive ni correos privados.
            </p>
          </div>
        </div>
      </section>

      {/* 3 */}
      <section id="incognito" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          3. Privacidad por Diseño: Modo Incógnito y Anti-Fuga
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          {LEGAL_CONFIG.brandName} implementa controles técnicos automáticos de privacidad por diseño:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#3F3F46] leading-relaxed">
          <li>
            <strong>Visibilidad restringida previa al pago:</strong> antes de existir una colaboración con pago en garantía verificado, las marcas solo ven tu alias anónimo (ej. <code>Creador #XXXX</code>), ciudad, especialidad, tarifas, biografía filtrada, foto difuminada y muestras de video alojadas dentro de la plataforma.
          </li>
          <li>
            <strong>Revelación progresiva tras Escrow verificado:</strong> únicamente cuando una marca deposita el monto acordado y el equipo de {LEGAL_CONFIG.brandName} verifica el comprobante, se desbloquea para esa marca específica tu nombre, @handle, enlace social y foto nítida.
          </li>
          <li>
            <strong>Datos estrictamente privados:</strong> tu número de WhatsApp, correo electrónico y datos de cobro (Yape, Plin o CCI) <strong>nunca</strong> se muestran públicamente a otras marcas ni creadores en el marketplace.
          </li>
        </ul>
      </section>

      {/* 4 */}
      <section id="finalidades" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          4. Finalidades del Tratamiento y Base Legal
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#3F3F46] leading-relaxed">
          <li><strong>Ejecución de la relación contractual y precontractual:</strong> crear tu cuenta, ejecutar el motor de emparejamiento entre marcas y creadores, gestionar postulaciones, validar pagos en garantía (Escrow), coordinar entregas y realizar desembolsos a creadores.</li>
          <li><strong>Consentimiento expreso (Art. 13.5 Ley N° 29733):</strong> exhibir tu portafolio de videos MP4/WebM e imagen dentro de la plataforma para fines de selección comercial y enviarte notificaciones operativas sobre campañas compatibles vía WhatsApp o correo.</li>
          <li><strong>Seguridad, prevención de fraude y anti-elusión:</strong> detectar cuentas duplicadas, bloquear filtraciones accidentales de teléfonos o enlaces antes del pago, verificar autenticidad de comprobantes y proteger la integridad del marketplace.</li>
          <li><strong>Cumplimiento de obligaciones legales:</strong> atender solicitudes de derechos ARCO, gestionar hojas del Libro de Reclamaciones (Indecopi) y responder requerimientos válidos de autoridades competentes.</li>
        </ul>
      </section>

      {/* 5 */}
      <section id="proveedores" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          5. Destinatarios y Transferencia Internacional de Datos (Art. 15)
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Para operar el servicio en la nube, tus datos personales son alojados o procesados por encargados de tratamiento ubicados fuera del Perú (principalmente Estados Unidos y la Unión Europea), constituyendo flujo transfronterizo de datos informado bajo el artículo 15 de la Ley N° 29733:
        </p>
        {compact ? (
          <p>
            Encargados y ubicación: (i) Supabase Inc. (EE. UU. / Cloud): base de datos PostgreSQL, autenticación Google OAuth, recuperación de clave y Storage de fotos/videos; (ii) Vercel Inc. (EE. UU. / CDN Global): alojamiento web y APIs serverless HTTPS/TLS; (iii) Google LLC (EE. UU. / Global): autenticación OAuth 2.0 y Google Fonts; (iv) Canales operativos (Telegram / Webhook interno): alertas operativas internas sin contraseñas ni cuentas bancarias completas.
          </p>
        ) : (
        <div className="overflow-x-auto border border-[#E5E7EB] rounded-2xl">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F7F7F9] text-[#52525B] uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Proveedor / Encargado</th>
                <th className="px-4 py-3">Finalidad técnica</th>
                <th className="px-4 py-3">Ubicación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-[#3F3F46]">
              <tr>
                <td className="px-4 py-3 font-bold text-[#1E1E24]">Supabase Inc.</td>
                <td className="px-4 py-3">Base de datos PostgreSQL, autenticación Google OAuth, recuperación de clave y Storage de fotos/videos.</td>
                <td className="px-4 py-3">EE. UU. / Cloud</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-[#1E1E24]">Vercel Inc.</td>
                <td className="px-4 py-3">Alojamiento de la aplicación web y ejecución de APIs serverless sobre HTTPS/TLS.</td>
                <td className="px-4 py-3">EE. UU. / Red Global CDN</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-[#1E1E24]">Google LLC</td>
                <td className="px-4 py-3">Inicio de sesión OAuth 2.0 (cuando el usuario lo elige) y carga de tipografías web (Google Fonts).</td>
                <td className="px-4 py-3">EE. UU. / Global</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-[#1E1E24]">Canales operativos (Telegram / Webhook interno)</td>
                <td className="px-4 py-3">Alertas internas al equipo {LEGAL_CONFIG.brandName} ante nuevos registros o reclamos para seguimiento operativo (sin contraseñas ni cuentas bancarias completas).</td>
                <td className="px-4 py-3">Global (según proveedor configurado)</td>
              </tr>
            </tbody>
          </table>
        </div>
        )}
      </section>

      {/* 6 */}
      <section id="almacenamiento" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          6. Almacenamiento Local del Navegador y Ausencia de Rastreadores Publicitarios
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Actualmente {LEGAL_CONFIG.brandName} <strong>no utiliza cookies publicitarias ni píxeles de seguimiento de terceros</strong> (como Meta Pixel, TikTok Pixel o Google Analytics). Utilizamos exclusivamente almacenamiento técnico del navegador (<code>localStorage</code> y <code>sessionStorage</code>) estrictamente necesario para:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#3F3F46]">
          <li>Mantener tu sesión autenticada y el estado de transición OAuth.</li>
          <li>Conservar temporalmente borradores del asistente de campaña o favoritos locales.</li>
        </ul>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Al cerrar sesión mediante el botón <strong>Salir</strong>, la plataforma limpia tus credenciales y datos de sesión almacenados localmente. Si en el futuro incorporamos cookies analíticas no esenciales, implementaremos un banner de consentimiento previo antes de activarlas.
        </p>
      </section>

      {/* 7 */}
      <section id="conservacion" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          7. Conservación y Eliminación de Datos
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Conservamos tus datos mientras mantengas una cuenta activa en {LEGAL_CONFIG.brandName} o mientras existan colaboraciones y pagos en garantía en curso. Cuando eliminas un video o reemplazas tu foto de perfil, nuestro sistema elimina automáticamente los archivos anteriores de nuestro almacenamiento en la nube.
        </p>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Cuando solicitas la eliminación de tu cuenta desde tu Portal o por correo ARCO, suprimimos tu perfil, credenciales y archivos multimedia; únicamente podremos conservar de forma bloqueada y disociada los registros de transacciones financieras o reclamaciones exigidos por normativa tributaria o de defensa del consumidor durante el plazo legal aplicable.
        </p>
      </section>

      {/* 8 */}
      <section id="arco" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          8. Derechos ARCO y Cómo Ejercerlos
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Conforme a la Ley N° 29733, puedes ejercer en cualquier momento tus derechos de <strong>Acceso</strong>, <strong>Rectificación</strong>, <strong>Cancelación/Supresión</strong> y <strong>Oposición</strong>, así como revocar tu consentimiento:
        </p>
        <div className="rounded-2xl bg-[#FAFAFC] border border-[#E5E7EB] p-4 space-y-2 text-sm text-[#3F3F46]">
          <p>
            <strong>1. Autoservicio inmediato:</strong> desde tu{' '}
            <a href="/creador" className="text-[#5C2483] font-bold underline">Panel de Creador</a> o{' '}
            <a href="/negocio" className="text-[#ED1E79] font-bold underline">Panel de Marca</a> puedes actualizar tu información, borrar tus videos o ejecutar la opción <strong>"Eliminar mi cuenta y datos"</strong>.
          </p>
          <p>
            <strong>2. Canal directo ARCO:</strong> envía una solicitud a{' '}
            <a href={`mailto:${LEGAL_CONFIG.privacyEmail}`} className="text-[#5C2483] font-bold underline">
              {LEGAL_CONFIG.privacyEmail}
            </a>{' '}
            indicando tu nombre, correo registrado, derecho que deseas ejercer y una copia simple de tu documento de identidad para validar tu titularidad. Atenderemos tu solicitud dentro de los plazos legales vigentes en Perú (8 a 20 días hábiles según el derecho ejercido).
          </p>
          <p>
            <strong>3. Autoridad de control:</strong> si consideras que tu derecho no ha sido atendido conforme a ley, puedes acudir ante la {LEGAL_CONFIG.anpdAuthority}.
          </p>
        </div>
      </section>

      {/* 9 */}
      <section id="menores" className="scroll-mt-28 space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-[#1E1E24]">
          9. Menores de Edad, Seguridad y Modificaciones
        </h2>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          {LEGAL_CONFIG.brandName} está dirigido exclusivamente a personas mayores de <strong>{LEGAL_CONFIG.minAge} años</strong> con capacidad legal para contratar. Si detectamos una cuenta registrada por un menor de edad, procederemos a su bloqueo y eliminación inmediata.
        </p>
        <p className="text-sm text-[#3F3F46] leading-relaxed">
          Aplicamos medidas técnicas de seguridad como cifrado en tránsito (HTTPS/TLS), almacenamiento de contraseñas mediante función criptográfica <code>scrypt</code> con sal aleatoria, tokens firmados JWT, control estricto de propiedad en endpoints y políticas de aislamiento en base de datos. Cualquier modificación sustancial a esta Política será publicada en esta misma URL indicando la nueva fecha y versión.
        </p>
        <div className="flex items-center gap-2 text-xs text-[#52525B] pt-2">
          <Lock size={14} className="text-[#5C2483]" />
          <span>Vigencia desde: {LEGAL_CONFIG.lastUpdatedDisplay} · Versión {LEGAL_CONFIG.legalVersion}</span>
        </div>
      </section>
    </div>
  );
}

export default function PrivacyPolicy() {
  return (
    <LegalLayout
      badge="Centro de Privacidad"
      title="Política de Privacidad"
      subtitle={`Cómo ${LEGAL_CONFIG.brandName} recopila, protege, utiliza y elimina tus datos personales conforme a la Ley N° 29733 (Perú) y estándares internacionales de privacidad por diseño.`}
      sections={SECTIONS}
    >
      <PrivacyPolicyContent />
    </LegalLayout>
  );
}
