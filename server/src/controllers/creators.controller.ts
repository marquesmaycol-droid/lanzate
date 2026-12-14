import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { leadsRepository, sanitizeCreatorPublic, sanitizeCreatorUnlockedForBrand } from '../repositories/leads.repository.js';
import { collaborationsRepository } from '../repositories/collaborations.repository.js';
import { notificationService } from '../services/notification.service.js';
import { hashPassword } from '../lib/password.js';
import { validateAntiContactText } from '../lib/privacy.js';
import { getJwtSecret } from '../lib/secrets.js';

const STORAGE_BUCKET = 'creator-portfolios';
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const MAX_VIDEO_BYTES = 10 * 1024 * 1024;
const MAX_POSTER_BYTES = 512 * 1024;
const MAX_PORTFOLIO_VIDEOS = 2;
const LOCAL_MEDIA_DIR = path.join(os.tmpdir(), 'lanzate-creator-media');

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

function getOwnershipError(req: AuthRequest, id: string): { status: number; error: string } | null {
  if (!req.user) {
    return { status: 401, error: 'Inicia sesión como creador para continuar.' };
  }
  if (req.user.role !== 'influencer' || req.user.id !== id) {
    return { status: 403, error: 'No tienes permiso para modificar este perfil.' };
  }
  return null;
}

function isSingleSafeMediaUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/api/creators/media/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeMediaUrl(url: string): boolean {
  if (!url) return true;
  const hashIdx = url.indexOf('#');
  if (hashIdx === -1) {
    return isSingleSafeMediaUrl(url);
  }
  const base = url.slice(0, hashIdx);
  if (!isSingleSafeMediaUrl(base)) return false;
  const params = new URLSearchParams(url.slice(hashIdx + 1));
  const poster = params.get('p')?.trim();
  if (poster && !isSingleSafeMediaUrl(poster)) return false;
  return true;
}

function expandMediaAndPosterUrls(rawUrls: Array<string | undefined | null>): string[] {
  const out: string[] = [];
  for (const raw of rawUrls) {
    const clean = typeof raw === 'string' ? raw.trim() : '';
    if (!clean) continue;
    const hashIdx = clean.indexOf('#');
    if (hashIdx === -1) {
      out.push(clean);
      continue;
    }
    const base = clean.slice(0, hashIdx).trim();
    if (base) out.push(base);
    const params = new URLSearchParams(clean.slice(hashIdx + 1));
    const poster = params.get('p')?.trim();
    if (poster) out.push(poster);
  }
  return Array.from(new Set(out));
}

async function deleteCreatorStorageFiles(creatorId: string, rawUrls: string[]): Promise<void> {
  const candidates = expandMediaAndPosterUrls(rawUrls);
  if (candidates.length === 0) return;

  const supaUrl = (process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || '').replace(
    /\/+$/,
    ''
  );
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const publicPrefix = supaUrl ? `${supaUrl}/storage/v1/object/public/${STORAGE_BUCKET}/` : '';

  const tasks: Promise<unknown>[] = [];

  for (const url of candidates) {
    if (url.startsWith('/api/creators/media/')) {
      const encodedName = url.slice('/api/creators/media/'.length).split('?')[0];
      const safeFile = path.basename(decodeURIComponent(encodedName));
      if (safeFile && safeFile.startsWith(`${creatorId}-`)) {
        const fullPath = path.resolve(LOCAL_MEDIA_DIR, safeFile);
        if (fullPath.startsWith(path.resolve(LOCAL_MEDIA_DIR)) && fs.existsSync(fullPath)) {
          tasks.push(fs.promises.unlink(fullPath).catch(() => undefined));
        }
      }
      continue;
    }

    if (publicPrefix && serviceKey && url.startsWith(publicPrefix)) {
      const objectPath = decodeURIComponent(url.slice(publicPrefix.length).split('?')[0]);
      if (objectPath.startsWith(`${creatorId}/`) && !objectPath.includes('..')) {
        tasks.push(
          fetch(`${supaUrl}/storage/v1/object/${STORAGE_BUCKET}/${objectPath}`, {
            method: 'DELETE',
            headers: {
              apikey: serviceKey,
              Authorization: `Bearer ${serviceKey}`,
            },
          }).catch(() => undefined)
        );
      }
    }
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }
}

export async function getUnlockedCreatorIdsForRequest(req: Request): Promise<Set<string>> {
  const unlocked = new Set<string>();
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return unlocked;

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as {
      id?: string;
      role?: string;
      email?: string;
      whatsapp?: string;
    };
    if (decoded?.role !== 'entrepreneur') return unlocked;

    const campaigns = await leadsRepository.lookupBusinessCampaigns({
      campaignId: decoded.id,
      whatsapp: decoded.whatsapp,
      email: decoded.email,
    });
    const ids = campaigns.map((c: any) => c.id).filter(Boolean);
    if (ids.length === 0) return unlocked;

    const collabs = await collaborationsRepository.listByCampaignIds(ids);
    collabs.forEach((col) => {
      if (col.escrowStatus === 'verified' || col.escrowStatus === 'released') {
        unlocked.add(col.creatorId);
      }
    });
  } catch {
    // Ignore invalid/expired token on optional public read routes
  }
  return unlocked;
}

export const listCreators = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [data, unlockedIds] = await Promise.all([
      leadsRepository.listCreators(),
      getUnlockedCreatorIdsForRequest(req),
    ]);
    res.json({
      success: true,
      data: data.map((c: any) =>
        unlockedIds.has(c.id) ? sanitizeCreatorUnlockedForBrand(c) : sanitizeCreatorPublic(c)
      ),
    });
  } catch (err) {
    next(err);
  }
};

export const getCreatorById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [profile, unlockedIds] = await Promise.all([
      leadsRepository.getCreatorById(req.params.id),
      getUnlockedCreatorIdsForRequest(req),
    ]);
    if (!profile) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado' });
    }
    const payload = unlockedIds.has(profile.id)
      ? sanitizeCreatorUnlockedForBrand(profile)
      : sanitizeCreatorPublic(profile);
    res.json({ success: true, data: payload });
  } catch (err) {
    next(err);
  }
};

export const registerCreator = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = req.body?.creator ?? req.body;

    if (!payload || typeof payload !== 'object' || !payload.name || !payload.handle) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere al menos nombre y usuario del creador.',
      });
    }

    const phoneDigits = String(payload.whatsapp || '').replace(/\D/g, '');
    if (phoneDigits.length < 9) {
      return res.status(400).json({
        success: false,
        error: 'Ingresa un número de WhatsApp válido (9 dígitos).',
      });
    }

    const normalizedEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Ingresa un correo electrónico válido.',
      });
    }

    const rawPassword = typeof payload.password === 'string' ? payload.password.trim() : '';
    if (rawPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Crea una contraseña de al menos 6 caracteres para proteger tu cuenta.',
      });
    }

    if (payload.acceptedTerms !== true || payload.acceptedPrivacy !== true) {
      return res.status(400).json({
        success: false,
        error: 'Debes aceptar los Términos y Condiciones y la Política de Privacidad para registrarte.',
      });
    }

    const existing = await leadsRepository.findDuplicateCreator({
      handle: payload.handle,
      whatsapp: payload.whatsapp,
      email: normalizedEmail,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        code: 'DUPLICATE_CREATOR',
        error: 'Ya existe una cuenta registrada con ese @usuario, WhatsApp o correo.',
        data: sanitizeCreatorPublic(existing),
      });
    }

    const { password: _plain, acceptedTerms: _at, acceptedPrivacy: _ap, legalVersion, ...restPayload } = payload;
    const nowIso = new Date().toISOString();
    const saved = await leadsRepository.saveCreator({
      ...restPayload,
      email: normalizedEmail,
      password_hash: hashPassword(rawPassword),
      acceptedTermsAt: nowIso,
      acceptedPrivacyAt: nowIso,
      legalVersion: typeof legalVersion === 'string' && legalVersion.trim() ? legalVersion.trim() : '2026-12-14-v1',
    });
    notificationService.notifyNewCreator(saved);

    const token = jwt.sign(
      { id: saved.id, role: 'influencer', email: saved.email },
      getJwtSecret(),
      { expiresIn: '14d' }
    );

    res.status(201).json({ success: true, data: saved, token });
  } catch (err) {
    next(err);
  }
};

export const updateCreator = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const payload = req.body?.creator ?? req.body;
    const id = req.params.id;
    if (!id || !payload) {
      return res.status(400).json({ success: false, error: 'Datos inválidos para actualizar.' });
    }

    const authErr = getOwnershipError(req, id);
    if (authErr) {
      return res.status(authErr.status).json({ success: false, error: authErr.error });
    }

    const existing = await leadsRepository.getCreatorById(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado.' });
    }

    if (payload.bio !== undefined) {
      const bioText = String(payload.bio || '').trim();
      if (bioText.length > 240) {
        return res.status(400).json({
          success: false,
          error: 'Tu bio corta no debe superar los 240 caracteres.',
        });
      }
      const bioCheck = validateAntiContactText(bioText);
      if (!bioCheck.ok) {
        return res.status(400).json({ success: false, error: bioCheck.error });
      }
      payload.bio = bioCheck.clean;
    }

    if (payload.socialUrl !== undefined) {
      const social = String(payload.socialUrl || '').trim();
      if (social && !/^https:\/\/.+/i.test(social)) {
        return res.status(400).json({
          success: false,
          error: 'Ingresa un enlace válido de tu red social que empiece con https://',
        });
      }
      payload.socialUrl = social;
    }

    if (payload.payoutMethod !== undefined) {
      const method = String(payload.payoutMethod || '').trim();
      if (method && !['Yape', 'Plin', 'CCI'].includes(method)) {
        return res.status(400).json({
          success: false,
          error: 'Método de cobro no válido. Elige Yape, Plin o CCI.',
        });
      }
      const account = String(payload.payoutAccount || '').replace(/\s+/g, '').trim();
      if (method && !account) {
        return res.status(400).json({
          success: false,
          error: 'Ingresa el número o cuenta CCI donde recibirás tus cobros.',
        });
      }
      if ((method === 'Yape' || method === 'Plin') && !/^\d{9}$/.test(account.replace(/^\+?51/, ''))) {
        return res.status(400).json({
          success: false,
          error: `Ingresa un número de ${method} válido de 9 dígitos.`,
        });
      }
      if (method === 'CCI' && !/^\d{20}$/.test(account)) {
        return res.status(400).json({
          success: false,
          error: 'El CCI debe tener exactamente 20 dígitos.',
        });
      }
      payload.payoutMethod = method;
      payload.payoutAccount = account;
    }

    if (payload.avatarUrl !== undefined && !isSafeMediaUrl(String(payload.avatarUrl || '').trim())) {
      return res.status(400).json({
        success: false,
        error: 'URL de foto de perfil inválida.',
      });
    }

    if (payload.portfolioVideos !== undefined) {
      if (!Array.isArray(payload.portfolioVideos)) {
        return res.status(400).json({
          success: false,
          error: `Puedes guardar máximo ${MAX_PORTFOLIO_VIDEOS} videos en tu portafolio.`,
        });
      }
      const existingVideos = Array.isArray(existing.portfolioVideos) ? existing.portfolioVideos : [];
      const existingVideoSet = new Set(existingVideos);
      const hasAddedNewVideo = payload.portfolioVideos.some((u: unknown) => !existingVideoSet.has(String(u || '')));
      const allowedMax = hasAddedNewVideo
        ? MAX_PORTFOLIO_VIDEOS
        : Math.max(MAX_PORTFOLIO_VIDEOS, existingVideos.length);

      if (payload.portfolioVideos.length > allowedMax) {
        return res.status(400).json({
          success: false,
          error: `Puedes guardar máximo ${MAX_PORTFOLIO_VIDEOS} videos en tu portafolio.`,
        });
      }
      const invalidVideo = payload.portfolioVideos.some(
        (u: unknown) => typeof u !== 'string' || !u.trim() || !isSafeMediaUrl(u.trim())
      );
      if (invalidVideo) {
        return res.status(400).json({
          success: false,
          error: 'Uno de los videos del portafolio tiene una URL inválida.',
        });
      }
    }

    const { password, ...restPayload } = payload;
    const updateInput = {
      ...restPayload,
      ...(typeof password === 'string' && password.trim().length >= 6
        ? { password_hash: hashPassword(password.trim()) }
        : {}),
    };

    const updated = await leadsRepository.updateCreator(id, updateInput);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado.' });
    }

    const removedUrls: string[] = [];
    if (payload.avatarUrl !== undefined && existing.avatarUrl) {
      const nextAvatar = String(payload.avatarUrl || '').trim();
      if (existing.avatarUrl !== nextAvatar) {
        removedUrls.push(existing.avatarUrl);
      }
    }
    if (payload.portfolioVideos !== undefined && Array.isArray(existing.portfolioVideos)) {
      const nextExpanded = new Set(expandMediaAndPosterUrls(payload.portfolioVideos));
      for (const oldUrl of existing.portfolioVideos) {
        for (const candidate of expandMediaAndPosterUrls([oldUrl])) {
          if (!nextExpanded.has(candidate)) {
            removedUrls.push(candidate);
          }
        }
      }
    }
    if (removedUrls.length > 0) {
      void deleteCreatorStorageFiles(id, removedUrls);
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

export const createUploadSignedUrl = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const authErr = getOwnershipError(req, id);
    if (authErr) {
      return res.status(authErr.status).json({ success: false, error: authErr.error });
    }

    const existing = await leadsRepository.getCreatorById(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado.' });
    }

    const { kind, contentType, sizeBytes } = req.body || {};
    if (kind !== 'avatar' && kind !== 'video' && kind !== 'poster') {
      return res.status(400).json({ success: false, error: 'Tipo de archivo inválido.' });
    }

    const mime = String(contentType || '').toLowerCase().trim();
    const ext = MIME_TO_EXT[mime];
    if (
      !ext ||
      ((kind === 'avatar' || kind === 'poster') && !mime.startsWith('image/')) ||
      (kind === 'video' && !mime.startsWith('video/'))
    ) {
      return res.status(400).json({
        success: false,
        error:
          kind === 'video'
            ? 'Formato no permitido. Sube video MP4 o WebM sin marca de agua.'
            : 'Formato no permitido. Usa JPG, PNG o WebP.',
      });
    }

    const size = Number(sizeBytes || 0);
    const maxBytes =
      kind === 'avatar'
        ? MAX_AVATAR_BYTES
        : kind === 'poster'
          ? MAX_POSTER_BYTES
          : MAX_VIDEO_BYTES;
    if (!Number.isFinite(size) || size <= 0 || size > maxBytes) {
      return res.status(400).json({
        success: false,
        error:
          kind === 'avatar'
            ? 'La foto debe pesar máximo 2 MB.'
            : kind === 'poster'
              ? 'La miniatura supera el tamaño permitido.'
              : 'El video debe pesar máximo 10 MB.',
      });
    }

    const flatName = `${id}-${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const objectPath = `${id}/${flatName}`;

    const supaUrl = (process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || '').replace(
      /\/+$/,
      ''
    );
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

    if (supaUrl && serviceKey) {
      const signRes = await fetch(
        `${supaUrl}/storage/v1/object/upload/sign/${STORAGE_BUCKET}/${objectPath}`,
        {
          method: 'POST',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({}),
        }
      );

      if (!signRes.ok) {
        const errText = await signRes.text();
        return res.status(502).json({
          success: false,
          error: `No pudimos autorizar la subida en Supabase Storage (${signRes.status}). Verifica el bucket "${STORAGE_BUCKET}".`,
          detail: errText,
        });
      }

      const signJson: any = await signRes.json();
      const rawUrl = String(signJson?.url || '');
      const signedUrl = rawUrl.startsWith('http')
        ? rawUrl
        : rawUrl.startsWith('/storage/v1')
          ? `${supaUrl}${rawUrl}`
          : `${supaUrl}/storage/v1${rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`}`;
      const publicUrl = `${supaUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${objectPath}`;

      return res.json({
        success: true,
        data: {
          mode: 'signed_url',
          signedUrl,
          publicUrl,
          contentType: mime,
        },
      });
    }

    return res.json({
      success: true,
      data: {
        mode: 'local',
        signedUrl: `/api/creators/${encodeURIComponent(id)}/local-media/${encodeURIComponent(flatName)}`,
        publicUrl: `/api/creators/media/${encodeURIComponent(flatName)}`,
        contentType: mime,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const uploadLocalMedia = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const authErr = getOwnershipError(req, id);
    if (authErr) {
      return res.status(authErr.status).json({ success: false, error: authErr.error });
    }

    const existing = await leadsRepository.getCreatorById(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado.' });
    }

    const safeFile = path.basename(req.params.fileName || '');
    if (!safeFile || !safeFile.startsWith(`${id}-`) || !Buffer.isBuffer(req.body)) {
      return res.status(400).json({ success: false, error: 'Archivo inválido.' });
    }

    fs.mkdirSync(LOCAL_MEDIA_DIR, { recursive: true });
    fs.writeFileSync(path.join(LOCAL_MEDIA_DIR, safeFile), req.body);

    return res.json({
      success: true,
      publicUrl: `/api/creators/media/${encodeURIComponent(safeFile)}`,
    });
  } catch (err) {
    next(err);
  }
};

export const serveLocalMedia = (req: Request, res: Response) => {
  const safeFile = path.basename(req.params.fileName || '');
  if (!safeFile) return res.status(404).end();
  const fullPath = path.resolve(LOCAL_MEDIA_DIR, safeFile);
  if (!fullPath.startsWith(path.resolve(LOCAL_MEDIA_DIR)) || !fs.existsSync(fullPath)) {
    return res.status(404).end();
  }
  return res.sendFile(fullPath);
};

export const deleteUnsavedMedia = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const authErr = getOwnershipError(req, id);
    if (authErr) {
      return res.status(authErr.status).json({ success: false, error: authErr.error });
    }

    const rawUrls = Array.isArray(req.body?.urls) ? req.body.urls : [];
    const requested = expandMediaAndPosterUrls(
      rawUrls.filter((u: unknown): u is string => typeof u === 'string' && isSafeMediaUrl(u))
    );
    if (requested.length === 0) {
      return res.json({ success: true, deleted: 0 });
    }

    const existing = await leadsRepository.getCreatorById(id);
    const protectedSet = new Set(
      expandMediaAndPosterUrls([
        existing?.avatarUrl,
        ...(Array.isArray(existing?.portfolioVideos) ? existing.portfolioVideos : []),
      ])
    );

    const unsavedOnly = requested.filter((u) => !protectedSet.has(u));
    if (unsavedOnly.length > 0) {
      await deleteCreatorStorageFiles(id, unsavedOnly);
    }

    return res.json({ success: true, deleted: unsavedOnly.length });
  } catch (err) {
    next(err);
  }
};

export const deleteCreatorAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const authErr = getOwnershipError(req, id);
    if (authErr) {
      return res.status(authErr.status).json({ success: false, error: authErr.error });
    }

    const existing = await leadsRepository.getCreatorById(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado.' });
    }

    const colCleanup = await collaborationsRepository.cleanupForDeletedCreator(id);
    if (colCleanup.blockedByActiveEscrow) {
      return res.status(409).json({
        success: false,
        error:
          'Tienes una colaboración con pago en garantía activo. Finaliza la entrega o coordina el cierre con soporte antes de eliminar tu cuenta.',
      });
    }

    const mediaUrls = [
      existing.avatarUrl,
      ...(Array.isArray(existing.portfolioVideos) ? existing.portfolioVideos : []),
    ].filter((u): u is string => typeof u === 'string' && Boolean(u.trim()));

    if (mediaUrls.length > 0) {
      await deleteCreatorStorageFiles(id, mediaUrls);
    }

    await leadsRepository.deleteCreator(id);
    return res.json({
      success: true,
      message: 'Tu cuenta, perfil y archivos multimedia han sido eliminados conforme a tus derechos ARCO.',
    });
  } catch (err) {
    next(err);
  }
};
