const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname);

// 1. Delete mockInfluencers.ts
const mockPath = path.join(projectRoot, 'src', 'shared', 'config', 'mockInfluencers.ts');
if (fs.existsSync(mockPath)) fs.unlinkSync(mockPath);

// 2. Fix store.ts
const storePath = path.join(projectRoot, 'src', 'entities', 'store.ts');
let storeContent = fs.readFileSync(storePath, 'utf8');
storeContent = storeContent.replace("import { UserRole, AppTab } from '@shared/types';", `
export type UserRole = 'entrepreneur' | 'influencer';
export interface AppTab {
  id: string;
  title: string;
}
`);
fs.writeFileSync(storePath, storeContent);

// 3. Fix StandaloneInfluencerProfile.tsx
const profilePath = path.join(projectRoot, 'src', 'pages', 'influencerProfile', 'StandaloneInfluencerProfile.tsx');
if (fs.existsSync(profilePath)) {
  fs.writeFileSync(profilePath, `
import React from 'react';
export default function StandaloneInfluencerProfile(props: any) {
  return <div className="p-10 text-center"><h2>Perfil del Creador (En construcción - B2B)</h2></div>;
}
  `.trim());
}

// 4. Fix Workspace.tsx
const workspacePath = path.join(projectRoot, 'src', 'pages', 'workspace', 'Workspace.tsx');
let workspaceContent = fs.readFileSync(workspacePath, 'utf8');
workspaceContent = workspaceContent.replace("import { MOCK_INFLUENCERS } from '@shared/config/mockInfluencers';", "");
// Replace MOCK_INFLUENCERS.find in onViewInfluencer with a generic fallback
workspaceContent = workspaceContent.replace(
  "const infName = MOCK_INFLUENCERS.find(i => i.id === id)?.name || 'Perfil';",
  "const infName = 'Perfil Creador';"
);
fs.writeFileSync(workspacePath, workspaceContent);

// 5. Rewrite RecommendedInfluencers.tsx
const recommendedPath = path.join(projectRoot, 'src', 'widgets', 'influencer', 'RecommendedInfluencers.tsx');
fs.writeFileSync(recommendedPath, `
import React, { useState, useEffect } from 'react';
import { MatchResult } from '@shared/types';

export default function RecommendedInfluencers({ data }: { data: any }) {
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulamos que el campaignId actual es "camp_1" (creado en nuestro seed)
    const campaignId = "camp_1";
    
    fetch(\`/api/campaigns/\${campaignId}/matches\`)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setMatches(json.data);
        }
      })
      .catch(err => console.error("Error fetching matches:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-10 text-center text-gray-500 font-bold">Calculando Motor de Matching B2B...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-8 border-b pb-4">
        <h2 className="text-3xl font-black text-gray-900 tracking-tight">Oportunidades de Colaboración (Matching Real)</h2>
        <p className="text-gray-500 mt-2 font-medium">Estos creadores hacen match con tu campaña según nuestro motor de 5 variables.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((match, idx) => (
          <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <span className="bg-purple-100 text-purple-700 text-xs font-black px-2.5 py-1 rounded-lg">
                  {match.matchScore}% MATCH
                </span>
                <span className="text-sm text-gray-400">⭐ {match.profile.rating}</span>
              </div>
              
              <h3 className="font-black text-xl text-gray-900 mb-1">{match.profile.headline}</h3>
              <p className="text-gray-500 text-sm font-medium mb-4 flex items-center gap-1">📍 {match.profile.location.city}, {match.profile.location.country}</p>
              
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Razones del Match</p>
                {match.matchReasons.map((reason, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-gray-700 font-medium">
                    <span className="text-emerald-500">✓</span> {reason}
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-between items-center">
                <div className="text-xs font-bold text-gray-500">
                  <span className="block uppercase tracking-wider">Nichos</span>
                  <span className="text-gray-900">{match.profile.niches.join(', ')}</span>
                </div>
                <button className="bg-gray-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-gray-800 transition">
                  Ver Perfil
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {matches.length === 0 && (
        <div className="text-center text-gray-500 py-10 font-bold bg-white rounded-2xl border border-gray-100">
          No hay creadores que hagan match con tu campaña.
        </div>
      )}
    </div>
  );
}
`.trim());

console.log("Phase 4 Frontend Fixes applied successfully.");
