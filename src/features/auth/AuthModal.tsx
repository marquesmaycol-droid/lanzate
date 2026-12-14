import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { UserRole, useAppStore } from '@entities/store';
import BrandLogo from '@shared/ui/BrandLogo';
import UnifiedLoginPanel from '@features/auth/UnifiedLoginPanel';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterCreator: () => void;
  onRegisterPyme: () => void;
  setRole: (role: UserRole) => void;
}

export default function AuthModal({
  isOpen,
  onClose,
  onRegisterCreator,
  onRegisterPyme,
  setRole,
}: AuthModalProps) {
  const navigate = useNavigate();
  const storeRole = useAppStore((s) => s.role);
  const businessAccount = useAppStore((s) => s.businessAccount);
  const creatorAccount = useAppStore((s) => s.creatorAccount);

  useEffect(() => {
    if (!isOpen) return;
    if (businessAccount) {
      onClose();
      navigate('/negocio', { replace: true });
      return;
    }
    if (creatorAccount) {
      onClose();
      navigate('/creador', { replace: true });
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, businessAccount, creatorAccount, navigate, onClose]);

  return (
    <AnimatePresence>
      {isOpen && !businessAccount && !creatorAccount && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] bg-black/55 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            className="bg-white rounded-[28px] max-w-md w-full max-h-[92vh] overflow-y-auto my-auto shadow-2xl border border-[#E5E7EB] p-5 sm:p-7 space-y-4"
          >
            <div className="flex items-center justify-between">
              <BrandLogo size="sm" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="w-10 h-10 md:w-9 md:h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#52525B] hover:text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>

            <div>
              <h2 id="auth-modal-title" className="text-xl sm:text-2xl font-black text-[#1E1E24] tracking-tight mb-0.5">
                Inicia sesión en tu cuenta
              </h2>
              <p className="text-xs text-[#52525B]">
                Selecciona tu tipo de cuenta para entrar directamente a tu panel.
              </p>
            </div>

            <UnifiedLoginPanel
              initialRole={storeRole}
              oauthIntent="auth-modal"
              onSuccess={(targetPath) => {
                onClose();
                navigate(targetPath, { replace: true });
              }}
              onRequestRegister={(selectedRole) => {
                setRole(selectedRole);
                onClose();
                if (selectedRole === 'entrepreneur') onRegisterPyme();
                else onRegisterCreator();
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
