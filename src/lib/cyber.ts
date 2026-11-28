import type { OsintEvent } from '../types';

export type CyberVector =
  | 'ransomware'
  | 'apt'
  | 'supply-chain'
  | 'breach'
  | 'vulnerability'
  | 'malware'
  | 'ddos'
  | 'phishing'
  | 'other';

export type CyberVectorFilter = 'all' | CyberVector;

export interface CyberVectorMeta {
  id: CyberVector;
  label: string;
  short: string;
  color: string;
  terms: string[];
}

export const CYBER_VECTORS: CyberVectorMeta[] = [
  {
    id: 'ransomware',
    label: 'Ransomware',
    short: 'RANSOM',
    color: '#ff5f72',
    terms: ['ransomware', 'ransom', 'extortion', 'lockbit', 'akira', 'cl0p', 'blackcat', 'qilin'],
  },
  {
    id: 'apt',
    label: 'Nation-state / APT',
    short: 'APT',
    color: '#b79cff',
    terms: [
      'nation-state', 'nation state', 'state-sponsored', 'state sponsored', 'apt',
      'espionage', 'china-linked', 'russia-linked', 'russian-linked', 'iran-linked',
      'north korea-linked', 'kremlin', 'gru ', 'fsb ', 'mss ',
    ],
  },
  {
    id: 'supply-chain',
    label: 'Supply chain',
    short: 'SUPPLY',
    color: '#71e0c0',
    terms: ['supply chain', 'supply-chain', 'third-party', 'third party', 'dependency', 'npm package'],
  },
  {
    id: 'breach',
    label: 'Data breach',
    short: 'BREACH',
    color: '#ffb454',
    terms: ['breach', 'leak', 'leaked', 'stolen data', 'exposed', 'records', 'credential'],
  },
  {
    id: 'vulnerability',
    label: 'Vulnerability',
    short: 'VULN',
    color: '#66b7ff',
    terms: [
      'zero-day', 'zero day', 'vulnerability', 'cve-', 'exploit', 'remote code execution',
      'rce', 'patch tuesday', 'cvss', 'security flaw',
    ],
  },
  {
    id: 'malware',
    label: 'Malware',
    short: 'MALWARE',
    color: '#ff7a45',
    terms: [
      'malware', 'trojan', 'backdoor', 'botnet', 'infostealer', 'stealer', 'rootkit',
      'spyware', 'remote access trojan', 'worm',
    ],
  },
  {
    id: 'ddos',
    label: 'DDoS',
    short: 'DDOS',
    color: '#ffd166',
    terms: ['ddos', 'denial-of-service', 'denial of service'],
  },
  {
    id: 'phishing',
    label: 'Phishing',
    short: 'PHISH',
    color: '#9be15d',
    terms: ['phishing', 'smishing', 'vishing', 'credential harvesting', 'email scam'],
  },
  {
    id: 'other',
    label: 'Unclassified',
    short: 'OTHER',
    color: '#89979f',
    terms: [],
  },
];

const VECTOR_LOOKUP = new Map(CYBER_VECTORS.map((vector) => [vector.id, vector]));

export function getCyberVectorMeta(id: CyberVector): CyberVectorMeta {
  return VECTOR_LOOKUP.get(id) ?? VECTOR_LOOKUP.get('other')!;
}

export function classifyCyber(event: OsintEvent): CyberVector {
  const text = `${event.title} ${event.summary} ${event.tags.join(' ')}`.toLowerCase();
  for (const vector of CYBER_VECTORS) {
    if (vector.id === 'other') continue;
    if (vector.terms.some((term) => text.includes(term))) return vector.id;
  }
  return 'other';
}
