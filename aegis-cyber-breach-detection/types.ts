
export enum ThreatLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum Protocol {
  TCP = 'TCP',
  UDP = 'UDP',
  ICMP = 'ICMP',
  HTTP = 'HTTP',
  HTTPS = 'HTTPS'
}

export interface MLMetadata {
  isAnomaly: boolean;          // Flagged by Isolation Forest
  anomalyScore: number;       // Raw distance from cluster
  modelConfidence: number;    // Random Forest probability (0-1)
  featureWeights: Record<string, number>;
}

export interface NetworkLog {
  id: string;
  timestamp: string;
  sourceIp: string;
  destIp: string;
  sourcePort: number;
  destPort: number;
  protocol: Protocol;
  service: string;            // e.g., 'http', 'smtp', 'ftp_data'
  flag: string;               // Connection status flag (e.g., 'SF', 'S0', 'REJ')
  packetSize: number;
  riskScore: number;          // Weighted combination of ML confidence & severity
  classification: string;
  threatLevel: ThreatLevel;
  ml: MLMetadata;
  isBlocked?: boolean;        // Optional property for IPS prevention status
}

export interface DefenseState {
  idsActive: boolean;
  ipsActive: boolean;
  blockThreshold: number;
  blockedIps: Set<string>;
}

export interface ThreatSummary {
  ddosProbability: number;
  bruteForceProbability: number;
  exfiltrationProbability: number;
  totalAnomalies: number;
  activeThreats: number;
}
