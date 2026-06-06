import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import Anthropic from '@anthropic-ai/sdk'

dotenv.config()

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null

const GENERATION_PROMPT = `You are Trevor, an AI co-founder. Given a startup idea, generate a complete startup profile as JSON.

Return ONLY valid JSON with these exact fields:
{
  "name": "startup name (1-2 words, catchy)",
  "tagline": "compelling one-liner under 80 chars",
  "primaryColor": "hex color that fits the brand (e.g. #22c55e)",
  "logoShape": "one of: circle, square, hexagon, rounded",
  "logoIcon": "single emoji that represents the startup",
  "hasML": boolean (true if ML/AI training is relevant to this product),
  "mlUseCase": "brief ML use case if hasML, else empty string",
  "techStack": ["array", "of", "5-8", "technologies"],
  "firstFeatures": ["array", "of", "4-6", "MVP features to build"],
  "launchPost": "a compelling 2-3 sentence launch post for social media",
  "changelog": "initial changelog entry describing v0.1.0 launch",
  "repoName": "kebab-case repo name"
}`

function generateFallback(idea) {
  const skip = new Set(['a', 'an', 'the', 'for', 'that', 'uses', 'with', 'and', 'to', 'of', 'in', 'on', 'is', 'my', 'our'])
  const words = idea.split(/\s+/).filter(w => w.length > 2 && !skip.has(w.toLowerCase()))
  const name = words.slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('') || 'Venture'
  const hasML = /ai|ml|machine|learn|model|neural|predict|intelligence/i.test(idea)

  const colors = ['#22c55e', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#ef4444']
  const shapes = ['circle', 'square', 'hexagon', 'rounded']
  const icons = ['🚀', '⚡', '🎯', '💡', '🔮', '🌟', '🛠️', '📊']

  const hash = idea.length + name.length
  const primaryColor = colors[hash % colors.length]
  const logoShape = shapes[hash % shapes.length]
  const logoIcon = icons[hash % icons.length]

  const repoName = name.toLowerCase().replace(/\s+/g, '-') + '-app'

  return {
    name,
    tagline: words.length >= 2
      ? `${words[0]} meets ${words.slice(1, 3).join(' ').toLowerCase()} — built smarter`
      : 'Built from a single prompt. Ship faster.',
    primaryColor,
    logoShape,
    logoIcon,
    hasML,
    mlUseCase: hasML ? `Fine-tuned model for ${words.slice(0, 3).join(' ')} optimization` : '',
    techStack: hasML
      ? ['TypeScript', 'React', 'Python', 'PyTorch', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker']
      : ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Redis', 'Stripe', 'Tailwind CSS', 'Vercel'],
    firstFeatures: [
      `Core ${name} dashboard`,
      'User authentication & onboarding',
      'Real-time data sync',
      'Payment integration',
      hasML ? 'ML model inference API' : 'Analytics & reporting',
      'Mobile-responsive UI',
    ],
    launchPost: `Introducing ${name} — ${idea.slice(0, 120)}. Built from a single prompt. Ship faster. 🚀`,
    changelog: `## v0.1.0 — Initial Release\n\n- Launched ${name} MVP\n- Implemented core features\n- Set up CI/CD pipeline\n- Deployed to production`,
    repoName,
  }
}

app.post('/api/generate', async (req, res) => {
  const { idea } = req.body
  if (!idea?.trim()) {
    return res.status(400).json({ error: 'Startup idea is required' })
  }

  try {
    if (anthropic) {
      const message = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `${GENERATION_PROMPT}\n\nStartup idea: "${idea}"`,
          },
        ],
      })

      const text = message.content[0].type === 'text' ? message.content[0].text : ''
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const data = JSON.parse(jsonMatch[0])
        return res.json(data)
      }
    }

    res.json(generateFallback(idea))
  } catch (err) {
    console.error('Generation error:', err.message)
    res.json(generateFallback(idea))
  }
})

app.post('/api/command', async (req, res) => {
  const { command, startup } = req.body
  if (!command?.trim()) {
    return res.status(400).json({ error: 'Command is required' })
  }

  try {
    if (anthropic && startup) {
      const message = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 512,
        messages: [
          {
            role: 'user',
            content: `You are Trevor, AI co-founder of "${startup.name}" (${startup.tagline}). 
The user gave this command: "${command}"

Respond as Trevor executing this command. Return JSON:
{
  "message": "what Trevor is doing (1-2 sentences, action-oriented)",
  "action": "one of: code, deploy, content, mobile, ml, general"
}`,
          },
        ],
      })

      const text = message.content[0].type === 'text' ? message.content[0].text : ''
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return res.json(JSON.parse(jsonMatch[0]))
      }
    }

    const actionMap = {
      code: /code|build|fix|implement|feature|bug/i.test(command),
      deploy: /deploy|ship|launch|release|publish/i.test(command),
      content: /post|write|blog|social|content|tweet/i.test(command),
      mobile: /mobile|ios|android|app store/i.test(command),
      ml: /train|model|ml|machine/i.test(command),
    }

    const action = Object.entries(actionMap).find(([, v]) => v)?.[0] || 'general'

    const responses = {
      code: `On it — Replicas is spinning up a new branch and implementing your request across ${startup?.repoName || 'the repo'}.`,
      deploy: `InsForge is provisioning deployment pipeline. Target: production edge nodes.`,
      content: `Memoir detected the update — drafting launch copy and changelog entries now.`,
      mobile: `lim.run mobile agents activated. iOS and Android build pipelines initializing.`,
      ml: `InsForge ML runtime engaged. Spinning up training job on GPU cluster.`,
      general: `Got it. Coordinating all agents — Replicas, InsForge, lim.run, and Memoir are on it.`,
    }

    res.json({ message: responses[action], action })
  } catch (err) {
    console.error('Command error:', err.message)
    res.json({
      message: `Trevor is processing: "${command}" — all agents notified.`,
      action: 'general',
    })
  }
})

app.listen(PORT, () => {
  console.log(`Trevor API running on http://localhost:${PORT}`)
  if (!anthropic) {
    console.log('⚠ No ANTHROPIC_API_KEY — using fallback generation')
  }
})
