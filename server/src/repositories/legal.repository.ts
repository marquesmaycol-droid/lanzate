import { v4 as uuidv4 } from 'uuid';
import { memoryDB } from '../db/memoryDB.js';

export interface LegalClaimInput {
  fullName: string;
  documentType: 'DNI' | 'CE' | 'RUC' | 'Pasaporte';
  documentNumber: string;
  address: string;
  phone: string;
  email: string;
  isMinor?: boolean;
  guardianName?: string;
  claimType: 'reclamo' | 'queja';
  serviceDescription: string;
  amountClaimed?: number;
  detail: string;
  consumerRequest: string;
}

export interface LegalClaimRecord extends LegalClaimInput {
  id: string;
  claimCode: string;
  status: 'pending' | 'answered';
  createdAt: string;
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/+$/, ''), key };
}

async function supabaseFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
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
    throw new Error(`Supabase legal_claims error ${res.status}: ${errText}`);
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

function fromRow(row: any): LegalClaimRecord {
  return {
    id: row.id,
    claimCode: row.claim_code || row.claimCode,
    fullName: row.full_name || row.fullName,
    documentType: row.document_type || row.documentType,
    documentNumber: row.document_number || row.documentNumber,
    address: row.address,
    phone: row.phone,
    email: row.email,
    isMinor: Boolean(row.is_minor ?? row.isMinor),
    guardianName: row.guardian_name || row.guardianName || undefined,
    claimType: (row.claim_type || row.claimType) === 'queja' ? 'queja' : 'reclamo',
    serviceDescription: row.service_description || row.serviceDescription,
    amountClaimed: row.amount_claimed !== undefined && row.amount_claimed !== null
      ? Number(row.amount_claimed)
      : row.amountClaimed,
    detail: row.detail,
    consumerRequest: row.consumer_request || row.consumerRequest,
    status: row.status === 'answered' ? 'answered' : 'pending',
    createdAt: row.created_at || row.createdAt,
  };
}

export const legalRepository = {
  async createClaim(input: LegalClaimInput): Promise<LegalClaimRecord> {
    const now = new Date().toISOString();
    const id = uuidv4();
    const year = new Date().getFullYear();
    const claimCode = `LR-${year}-${id.replace(/-/g, '').slice(0, 6).toUpperCase()}`;

    if (getSupabaseConfig()) {
      const rowPayload = {
        id,
        claim_code: claimCode,
        full_name: input.fullName,
        document_type: input.documentType,
        document_number: input.documentNumber,
        address: input.address,
        phone: input.phone,
        email: input.email,
        is_minor: Boolean(input.isMinor),
        guardian_name: input.guardianName || null,
        claim_type: input.claimType,
        service_description: input.serviceDescription,
        amount_claimed: input.amountClaimed ?? null,
        detail: input.detail,
        consumer_request: input.consumerRequest,
        status: 'pending',
        created_at: now,
      };
      const inserted = await supabaseFetch<any[]>('legal_claims', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(rowPayload),
      });
      return inserted?.[0] ? fromRow(inserted[0]) : fromRow(rowPayload);
    }

    const db = memoryDB.get();
    if (!Array.isArray(db.legal_claims)) db.legal_claims = [];
    const record: LegalClaimRecord = {
      ...input,
      id,
      claimCode,
      status: 'pending',
      createdAt: now,
    };
    db.legal_claims.unshift(record);
    memoryDB.save();
    return record;
  },

  async listClaims(): Promise<LegalClaimRecord[]> {
    if (getSupabaseConfig()) {
      const rows = await supabaseFetch<any[]>('legal_claims?select=*&order=created_at.desc');
      return Array.isArray(rows) ? rows.map(fromRow) : [];
    }
    const db = memoryDB.get();
    return Array.isArray(db.legal_claims) ? db.legal_claims : [];
  },
};
