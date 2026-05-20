export interface DoraMetrics {
  deploymentFrequency: { value: string; level: 'elite' | 'high' | 'medium' | 'low' };
  leadTimeForChanges:  { value: string; level: 'elite' | 'high' | 'medium' | 'low' };
  changeFailureRate:   { value: string; level: 'elite' | 'high' | 'medium' | 'low' };
  fdrt:                { value: string; level: 'elite' | 'high' | 'medium' | 'low' };
  measuredAt: string;
}
