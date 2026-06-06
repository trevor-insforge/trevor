import type { StartupData, FileTreeNode, CommitEntry, ContentCard, AgentNode, MLMetrics } from '../types'

function delay(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}

export function buildReplicasLogs(data: StartupData): string[] {
  const repo = data.repoName
  const features = data.firstFeatures
  const stack = data.techStack

  return [
    `Initializing repository: ${repo}`,
    'Cloning template scaffold...',
    `Setting up ${stack[0]} + ${stack[1]} project`,
    'Creating /src/index.ts',
    'Creating /src/App.tsx',
    'Creating /package.json',
    `Writing feature: ${features[0]}`,
    'Creating /src/components/Dashboard.tsx',
    'Creating /src/lib/api.ts',
    `Implementing ${features[1]}`,
    'Creating /src/auth/AuthProvider.tsx',
    'Creating /src/auth/login.ts',
    'Writing Stripe webhook handler',
    'Creating /src/api/webhooks/stripe.ts',
    `Building ${features[2]}`,
    'Creating /src/hooks/useRealtime.ts',
    'Setting up WebSocket connection',
    `Implementing ${features[3]}`,
    'Creating /src/components/PaymentForm.tsx',
    ...features.slice(4).map(f => `Writing feature module: ${f}`),
    'Running TypeScript compiler...',
    '0 errors found',
    'Running ESLint...',
    'All checks passed',
    'Scanning for vulnerabilities...',
    'No critical issues found',
    'Generating PR: "feat: MVP implementation"',
    'PR description auto-written',
    'Requesting review from Trevor',
  ]
}

export function buildFileTree(data: StartupData): FileTreeNode[] {
  const features = data.firstFeatures
  return [
    {
      name: data.repoName,
      type: 'dir',
      children: [
        { name: 'src', type: 'dir', children: [
          { name: 'index.ts', type: 'file' },
          { name: 'App.tsx', type: 'file' },
          { name: 'components', type: 'dir', children: [
            { name: 'Dashboard.tsx', type: 'file' },
            { name: 'PaymentForm.tsx', type: 'file' },
          ]},
          { name: 'auth', type: 'dir', children: [
            { name: 'AuthProvider.tsx', type: 'file' },
            { name: 'login.ts', type: 'file' },
          ]},
          { name: 'api', type: 'dir', children: [
            { name: 'webhooks', type: 'dir', children: [
              { name: 'stripe.ts', type: 'file' },
            ]},
          ]},
          { name: 'hooks', type: 'dir', children: [
            { name: 'useRealtime.ts', type: 'file' },
          ]},
          { name: 'lib', type: 'dir', children: [
            { name: 'api.ts', type: 'file' },
          ]},
        ]},
        { name: 'package.json', type: 'file' },
        { name: 'tsconfig.json', type: 'file' },
        { name: 'README.md', type: 'file' },
        ...features.slice(0, 2).map(f => ({
          name: f.toLowerCase().replace(/\s+/g, '-') + '.ts',
          type: 'file' as const,
        })),
      ],
    },
  ]
}

export function buildCommits(data: StartupData): CommitEntry[] {
  return [
    { hash: 'a3f8c21', message: `feat: initialize ${data.name} scaffold`, time: '2m ago' },
    { hash: 'b7e4d09', message: 'feat: add auth provider + login flow', time: '1m ago' },
    { hash: 'c1a9f33', message: 'feat: implement Stripe webhook handler', time: '45s ago' },
    { hash: 'd5b2e77', message: `feat: ${data.firstFeatures[0]}`, time: '30s ago' },
    { hash: 'e8c4a12', message: `feat: ${data.firstFeatures[1]}`, time: '15s ago' },
    { hash: 'f2d6b88', message: 'chore: configure CI/CD pipeline', time: 'just now' },
  ]
}

export function buildInsForgeLogs(data: StartupData): string[] {
  const logs = [
    'Connecting to InsForge control plane...',
    'Authenticated — org: trevor-startups',
    'Provisioning agent runtime environment',
    'Allocating compute: 2 vCPU, 4GB RAM',
    'Setting up edge node pool (us-east-1, eu-west-1)',
    'Configuring auto-scaling policy',
    'Deploying container registry',
    `Building Docker image: ${data.repoName}:latest`,
    'Pushing image to registry...',
    'Deploying to edge node us-east-1-a',
    'Health check: passing ✓',
    'Deploying to edge node eu-west-1-b',
    'Health check: passing ✓',
    'Configuring CDN + SSL termination',
    'DNS records propagated',
    `Production URL: https://${data.repoName}.insforge.ai`,
    'Agent deployment status: RUNNING',
  ]

  if (data.hasML) {
    logs.push(
      'ML runtime detected — provisioning GPU cluster',
      `Use case: ${data.mlUseCase}`,
      'Loading training dataset...',
      'Dataset validated: 12,400 samples',
      'Initializing model architecture',
      'Starting training job: job-ml-001',
      'Epoch 1/20 — loss: 2.341, accuracy: 0.42',
      'Epoch 5/20 — loss: 1.102, accuracy: 0.71',
      'Epoch 10/20 — loss: 0.534, accuracy: 0.87',
      'Epoch 15/20 — loss: 0.218, accuracy: 0.93',
      'Epoch 20/20 — loss: 0.089, accuracy: 0.97',
      'Training complete — exporting model artifact',
      `Model artifact: https://models.insforge.ai/${data.repoName}/v1`,
    )
  }

  return logs
}

export function buildMLMetrics(data: StartupData): MLMetrics {
  const history = Array.from({ length: 20 }, (_, i) => ({
    epoch: i + 1,
    loss: Math.max(0.05, 2.5 * Math.exp(-0.2 * i) + Math.random() * 0.1),
    accuracy: Math.min(0.99, 0.4 + 0.03 * i + Math.random() * 0.02),
  }))

  return {
    epoch: 20,
    totalEpochs: 20,
    loss: history[19].loss,
    accuracy: history[19].accuracy,
    history,
    artifactUrl: `https://models.insforge.ai/${data.repoName}/v1`,
  }
}

export function buildLimRunLogs(data: StartupData): string[] {
  return [
    'lim.run orchestrator online',
    'Registering agent nodes...',
    'Node registered: Replicas (engineering)',
    'Node registered: InsForge (infrastructure)',
    'Node registered: Memoir (content)',
    'Execution graph compiled — 3 nodes, 12 edges',
    'Mobile build pipeline initialized',
    'Configuring iOS agent (Xcode 16, Swift 6)',
    'Configuring Android agent (Gradle 8.7, Kotlin 2.0)',
    'iOS agent: ACTIVE — building .ipa',
    'Android agent: ACTIVE — building .apk',
    `Bundle ID: com.${data.repoName}.app`,
    'iOS build: compiling Swift sources...',
    'Android build: running Gradle assembleRelease',
    'iOS: Code signing with distribution cert',
    'Android: ProGuard optimization pass',
    'iOS build: SUCCESS (42.3s)',
    'Android build: SUCCESS (67.1s)',
    'TestFlight upload: queued',
    'Play Store internal track: queued',
    'All agents: operational',
  ]
}

export function buildAgentNodes(): AgentNode[] {
  return [
    { id: 'replicas', name: 'Replicas', status: 'active' },
    { id: 'insforge', name: 'InsForge', status: 'active' },
    { id: 'memoir', name: 'Memoir', status: 'active' },
  ]
}

export function buildMemoirLogs(data: StartupData): string[] {
  return [
    'Memoir content engine initialized',
    'Watching repository for new commits...',
    'Detected 3 new commits',
    'Analyzing diff: auth provider + login flow',
    'Generating changelog entry...',
    'Drafting launch post...',
    'Creating README update...',
    'Generating social copy (Twitter/X)...',
    'Generating social copy (LinkedIn)...',
    'Content cards ready for review',
    `Launch post drafted: "${data.launchPost.slice(0, 60)}..."`,
    'Changelog card: v0.1.0 ready',
    'README update: feature list synced',
    'Social copy: 2 variants generated',
    'All content awaiting publish approval',
  ]
}

export function buildContentCards(data: StartupData): ContentCard[] {
  return [
    {
      id: 'changelog-1',
      type: 'changelog',
      title: 'v0.1.0 — Initial Release',
      content: data.changelog,
      published: false,
    },
    {
      id: 'launch-1',
      type: 'launch',
      title: 'Launch Post',
      content: data.launchPost,
      published: false,
    },
    {
      id: 'readme-1',
      type: 'readme',
      title: 'README Update',
      content: `# ${data.name}\n\n${data.tagline}\n\n## Features\n${data.firstFeatures.map(f => `- ${f}`).join('\n')}\n\n## Tech Stack\n${data.techStack.map(t => `- ${t}`).join('\n')}`,
      published: false,
    },
    {
      id: 'social-1',
      type: 'social',
      title: 'Social Copy — Twitter/X',
      content: `🚀 ${data.launchPost}\n\nBuilt with @replicasdev @insforgeai @limrun @memoirso\n\n#startup #AI #buildinpublic`,
      published: false,
    },
  ]
}

export async function streamLogs(
  logs: string[],
  onLog: (log: string, index: number) => void,
  intervalMs = 400,
) {
  for (let i = 0; i < logs.length; i++) {
    onLog(logs[i], i)
    await delay(intervalMs + Math.random() * 200)
  }
}
