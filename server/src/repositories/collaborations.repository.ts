import { v4 as uuidv4 } from 'uuid';
import { memoryDB } from '../db/memoryDB.js';

export type CollaborationStatus =
  | 'applied'
  | 'selected'
  | 'submitted'
  | 'changes_requested'
  | 'approved';

export type EscrowStatus = 'pending' | 'pending_payment' | 'reserved' | 'verified' | 'released';

export interface CollaborationRecord {
  id: string;
  campaignId: string;
  campaignTitle: string;
  brandName: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  creatorSpecialty?: string;
  creatorLocation?: string;
  agreedPrice: number;
  status: CollaborationStatus;
  escrowStatus: EscrowStatus;
  videoUrl?: string;
  feedbackNote?: string;
  applicationMessage?: string;
  paymentReference?: string;
  paymentProofUrl?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/+$/, ''), key };
}

async function supabaseFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error('Supabase is not configured');

  const headers: Record<string, string> = {
    apikey: cfg.key,
    'Content-Type': 'application/json',
  };
  if (!cfg.key.startsWith('sb_')) {
    headers.Authorization = `Bearer ${cfg.key}`;
  }

  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase collaborations error ${res.status}: ${errText}`);
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

function fromRow(row: any): CollaborationRecord {
  return {
    id: row.id,
    campaignId: row.campaign_id,
    campaignTitle: row.campaign_title,
    brandName: row.brand_name || row.campaign_title,
    creatorId: row.creator_id,
    creatorName: row.creator_name,
    creatorHandle: row.creator_handle,
    creatorSpecialty: row.creator_specialty || undefined,
    creatorLocation: row.creator_location || undefined,
    agreedPrice: Number(row.agreed_price || 150),
    status: row.status || 'applied',
    escrowStatus: row.escrow_status || 'pending',
    videoUrl: row.video_url || undefined,
    feedbackNote: row.feedback_note || undefined,
    applicationMessage: row.application_message || undefined,
    paymentReference: row.payment_reference || undefined,
    paymentProofUrl: row.payment_proof_url || undefined,
    verifiedAt: row.verified_at || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
}

export const collaborationsRepository = {
  async listAll(): Promise<CollaborationRecord[]> {
    if (getSupabaseConfig()) {
      const rows = await supabaseFetch<any[]>(
        'collaborations?select=*&order=updated_at.desc'
      );
      return Array.isArray(rows) ? rows.map(fromRow) : [];
    }

    const db = memoryDB.get();
    return Array.isArray(db.proposals) ? db.proposals : [];
  },

  async getById(id: string): Promise<CollaborationRecord | undefined> {
    if (getSupabaseConfig()) {
      const rows = await supabaseFetch<any[]>(
        `collaborations?id=eq.${encodeURIComponent(id)}&select=*&limit=1`
      );
      return rows?.[0] ? fromRow(rows[0]) : undefined;
    }

    const db = memoryDB.get();
    const list = Array.isArray(db.proposals) ? db.proposals : [];
    return list.find((p: CollaborationRecord) => p.id === id);
  },

  async listByCreatorId(creatorId: string): Promise<CollaborationRecord[]> {
    if (getSupabaseConfig()) {
      const rows = await supabaseFetch<any[]>(
        `collaborations?creator_id=eq.${encodeURIComponent(creatorId)}&select=*&order=updated_at.desc`
      );
      return Array.isArray(rows) ? rows.map(fromRow) : [];
    }

    const db = memoryDB.get();
    const list = Array.isArray(db.proposals) ? db.proposals : [];
    return list.filter((p: CollaborationRecord) => p.creatorId === creatorId);
  },

  async listByCampaignIds(campaignIds: string[]): Promise<CollaborationRecord[]> {
    if (campaignIds.length === 0) return [];

    if (getSupabaseConfig()) {
      const inList = campaignIds.map((id) => encodeURIComponent(id)).join(',');
      const rows = await supabaseFetch<any[]>(
        `collaborations?campaign_id=in.(${inList})&select=*&order=updated_at.desc`
      );
      return Array.isArray(rows) ? rows.map(fromRow) : [];
    }

    const db = memoryDB.get();
    const list = Array.isArray(db.proposals) ? db.proposals : [];
    return list.filter((p: CollaborationRecord) => campaignIds.includes(p.campaignId));
  },

  async createOrInvite(input: {
    campaignId: string;
    campaignTitle: string;
    brandName?: string;
    creatorId: string;
    creatorName: string;
    creatorHandle: string;
    creatorSpecialty?: string;
    creatorLocation?: string;
    agreedPrice: number;
    applicationMessage?: string;
    initiatedBy: 'creator' | 'business';
  }): Promise<{ record: CollaborationRecord; created: boolean }> {
    const initialStatus: CollaborationStatus =
      input.initiatedBy === 'business' ? 'selected' : 'applied';
    const initialEscrow: EscrowStatus =
      input.initiatedBy === 'business' ? 'pending_payment' : 'pending';
    const now = new Date().toISOString();

    if (getSupabaseConfig()) {
      const existing = await supabaseFetch<any[]>(
        `collaborations?campaign_id=eq.${encodeURIComponent(
          input.campaignId
        )}&creator_id=eq.${encodeURIComponent(input.creatorId)}&select=*&limit=1`
      );
      if (existing?.[0]) {
        const current = fromRow(existing[0]);
        if (input.initiatedBy === 'business' && current.status === 'applied') {
          const updated = await this.updateById(current.id, {
            status: 'selected',
            escrowStatus: 'pending_payment',
          });
          return { record: updated || current, created: false };
        }
        return { record: current, created: false };
      }

      const id = uuidv4();
      const rowPayload = {
        id,
        campaign_id: input.campaignId,
        campaign_title: input.campaignTitle,
        brand_name: input.brandName || input.campaignTitle,
        creator_id: input.creatorId,
        creator_name: input.creatorName,
        creator_handle: input.creatorHandle.replace(/^@/, ''),
        creator_specialty: input.creatorSpecialty || null,
        creator_location: input.creatorLocation || null,
        agreed_price: Number(input.agreedPrice || 150),
        status: initialStatus,
        escrow_status: initialEscrow,
        ...(input.applicationMessage ? { application_message: input.applicationMessage } : {}),
        created_at: now,
        updated_at: now,
      };

      const inserted = await supabaseFetch<any[]>('collaborations', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(rowPayload),
      });
      return {
        record: inserted?.[0] ? fromRow(inserted[0]) : fromRow(rowPayload),
        created: true,
      };
    }

    const db = memoryDB.get();
    if (!Array.isArray(db.proposals)) db.proposals = [];
    const existing = db.proposals.find(
      (p: CollaborationRecord) =>
        p.campaignId === input.campaignId && p.creatorId === input.creatorId
    );
    if (existing) {
      if (input.initiatedBy === 'business' && existing.status === 'applied') {
        existing.status = 'selected';
        existing.escrowStatus = 'pending_payment';
        existing.updatedAt = now;
        memoryDB.save();
      }
      return { record: existing, created: false };
    }

    const record: CollaborationRecord = {
      id: uuidv4(),
      campaignId: input.campaignId,
      campaignTitle: input.campaignTitle,
      brandName: input.brandName || input.campaignTitle,
      creatorId: input.creatorId,
      creatorName: input.creatorName,
      creatorHandle: input.creatorHandle.replace(/^@/, ''),
      creatorSpecialty: input.creatorSpecialty,
      creatorLocation: input.creatorLocation,
      agreedPrice: Number(input.agreedPrice || 150),
      status: initialStatus,
      escrowStatus: initialEscrow,
      ...(input.applicationMessage ? { applicationMessage: input.applicationMessage } : {}),
      createdAt: now,
      updatedAt: now,
    };
    db.proposals.unshift(record);
    memoryDB.save();
    return { record, created: true };
  },

  async updateById(
    id: string,
    patch: {
      status?: CollaborationStatus;
      escrowStatus?: EscrowStatus;
      videoUrl?: string | null;
      feedbackNote?: string | null;
      paymentReference?: string | null;
      paymentProofUrl?: string | null;
      verifiedAt?: string | null;
    }
  ): Promise<CollaborationRecord | undefined> {
    const now = new Date().toISOString();

    if (getSupabaseConfig()) {
      const payload: Record<string, any> = { updated_at: now };
      if (patch.status !== undefined) payload.status = patch.status;
      if (patch.escrowStatus !== undefined) payload.escrow_status = patch.escrowStatus;
      if (patch.videoUrl !== undefined) payload.video_url = patch.videoUrl;
      if (patch.feedbackNote !== undefined) payload.feedback_note = patch.feedbackNote;
      if (patch.paymentReference !== undefined) payload.payment_reference = patch.paymentReference;
      if (patch.paymentProofUrl !== undefined) payload.payment_proof_url = patch.paymentProofUrl;
      if (patch.verifiedAt !== undefined) payload.verified_at = patch.verifiedAt;

      const updated = await supabaseFetch<any[]>(
        `collaborations?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(payload),
        }
      );
      return updated?.[0] ? fromRow(updated[0]) : undefined;
    }

    const db = memoryDB.get();
    if (!Array.isArray(db.proposals)) return undefined;
    const idx = db.proposals.findIndex((p: CollaborationRecord) => p.id === id);
    if (idx === -1) return undefined;
    db.proposals[idx] = {
      ...db.proposals[idx],
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.escrowStatus !== undefined ? { escrowStatus: patch.escrowStatus } : {}),
      ...(patch.videoUrl !== undefined ? { videoUrl: patch.videoUrl || undefined } : {}),
      ...(patch.feedbackNote !== undefined
        ? { feedbackNote: patch.feedbackNote || undefined }
        : {}),
      ...(patch.paymentReference !== undefined
        ? { paymentReference: patch.paymentReference || undefined }
        : {}),
      ...(patch.paymentProofUrl !== undefined
        ? { paymentProofUrl: patch.paymentProofUrl || undefined }
        : {}),
      ...(patch.verifiedAt !== undefined ? { verifiedAt: patch.verifiedAt || undefined } : {}),
      updatedAt: now,
    };
    memoryDB.save();
    return db.proposals[idx];
  },

  async cleanupForDeletedCreator(creatorId: string): Promise<{ blockedByActiveEscrow: boolean }> {
    const items = await this.listByCreatorId(creatorId);
    const hasActiveEscrow = items.some(
      (c) => (c.escrowStatus === 'verified' || c.escrowStatus === 'reserved') && c.status !== 'approved'
    );
    if (hasActiveEscrow) {
      return { blockedByActiveEscrow: true };
    }

    const now = new Date().toISOString();
    if (getSupabaseConfig()) {
      await supabaseFetch<any[]>(
        `collaborations?creator_id=eq.${encodeURIComponent(creatorId)}&escrow_status=in.(pending,pending_payment)`,
        { method: 'DELETE' }
      );
      await supabaseFetch<any[]>(
        `collaborations?creator_id=eq.${encodeURIComponent(creatorId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            creator_name: 'Creador eliminado',
            creator_handle: 'eliminado',
            updated_at: now,
          }),
        }
      );
      return { blockedByActiveEscrow: false };
    }

    const db = memoryDB.get();
    if (Array.isArray(db.proposals)) {
      db.proposals = db.proposals
        .filter(
          (p: CollaborationRecord) =>
            !(p.creatorId === creatorId && (p.escrowStatus === 'pending' || p.escrowStatus === 'pending_payment'))
        )
        .map((p: CollaborationRecord) =>
          p.creatorId === creatorId
            ? { ...p, creatorName: 'Creador eliminado', creatorHandle: 'eliminado', updatedAt: now }
            : p
        );
      memoryDB.save();
    }
    return { blockedByActiveEscrow: false };
  },

  async cleanupForDeletedCampaigns(campaignIds: string[]): Promise<{ blockedByActiveEscrow: boolean }> {
    if (campaignIds.length === 0) return { blockedByActiveEscrow: false };
    const items = await this.listByCampaignIds(campaignIds);
    const hasActiveEscrow = items.some(
      (c) => (c.escrowStatus === 'verified' || c.escrowStatus === 'reserved') && c.status !== 'approved'
    );
    if (hasActiveEscrow) {
      return { blockedByActiveEscrow: true };
    }

    const now = new Date().toISOString();
    if (getSupabaseConfig()) {
      const inList = campaignIds.map((id) => encodeURIComponent(id)).join(',');
      await supabaseFetch<any[]>(
        `collaborations?campaign_id=in.(${inList})&escrow_status=in.(pending,pending_payment)`,
        { method: 'DELETE' }
      );
      await supabaseFetch<any[]>(
        `collaborations?campaign_id=in.(${inList})`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            brand_name: 'Marca eliminada',
            campaign_title: 'Campaña eliminada',
            updated_at: now,
          }),
        }
      );
      return { blockedByActiveEscrow: false };
    }

    const db = memoryDB.get();
    if (Array.isArray(db.proposals)) {
      const idSet = new Set(campaignIds);
      db.proposals = db.proposals
        .filter(
          (p: CollaborationRecord) =>
            !(idSet.has(p.campaignId) && (p.escrowStatus === 'pending' || p.escrowStatus === 'pending_payment'))
        )
        .map((p: CollaborationRecord) =>
          idSet.has(p.campaignId)
            ? { ...p, brandName: 'Marca eliminada', campaignTitle: 'Campaña eliminada', updatedAt: now }
            : p
        );
      memoryDB.save();
    }
    return { blockedByActiveEscrow: false };
  },
};
