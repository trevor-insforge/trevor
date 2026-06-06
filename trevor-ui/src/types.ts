export interface StartupData {
  name: string
  tagline: string
  primaryColor: string
  logoShape: 'circle' | 'square' | 'hexagon' | 'rounded'
  logoIcon: string
  hasML: boolean
  mlUseCase: string
  techStack: string[]
  firstFeatures: string[]
  launchPost: string
  changelog: string
  repoName: string
}

export interface CommandResponse {
  message: string
  action?: string
}

export type AgentStatus = 'active' | 'idle' | 'error'

export interface AgentNode {
  id: string
  name: string
  status: AgentStatus
}

export interface ContentCard {
  id: string
  type: 'changelog' | 'launch' | 'readme' | 'social'
  title: string
  content: string
  published: boolean
}

export interface MLMetrics {
  epoch: number
  totalEpochs: number
  loss: number
  accuracy: number
  history: { epoch: number; loss: number; accuracy: number }[]
  artifactUrl?: string
}

export interface FileTreeNode {
  name: string
  type: 'file' | 'dir'
  children?: FileTreeNode[]
}

export interface CommitEntry {
  hash: string
  message: string
  time: string
}
