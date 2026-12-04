import { CONTACT_STATUS, DEAL_STAGES, TASK_PRIORITY, TASK_STATUS } from '@/utils/constants'

const DAY_MS = 24 * 60 * 60 * 1000

/** Small deterministic random generator: same seed = same data every reset. */
function createRandom(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FIRST_NAMES = [
  'Aarav', 'Priya', 'Rohan', 'Sneha', 'Vikram', 'Ananya',
  'Arjun', 'Meera', 'Karan', 'Isha', 'Neha', 'Rahul',
]
const LAST_NAMES = [
  'Sharma', 'Patel', 'Mehta', 'Iyer', 'Reddy', 'Kapoor',
  'Nair', 'Joshi', 'Singh', 'Desai', 'Gupta', 'Verma',
]
const COMPANIES = [
  { name: 'Acme Corp', domain: 'acme.com' },
  { name: 'Globex', domain: 'globex.io' },
  { name: 'Initech', domain: 'initech.com' },
  { name: 'Umbrella Labs', domain: 'umbrellalabs.com' },
  { name: 'Stark Industries', domain: 'starkind.com' },
  { name: 'Wayne Tech', domain: 'waynetech.com' },
  { name: 'Hooli', domain: 'hooli.com' },
  { name: 'Soylent', domain: 'soylent.co' },
  { name: 'Wonka Foods', domain: 'wonkafoods.com' },
  { name: 'Pied Piper', domain: 'piedpiper.io' },
]
const JOB_TITLES = [
  'CEO', 'CTO', 'Head of Sales', 'Product Manager',
  'Procurement Lead', 'Operations Manager', 'Marketing Director', 'Finance Controller',
]
const DEAL_PRODUCTS = [
  'Annual License', 'Onboarding Package', 'Enterprise Plan',
  'Support Retainer', 'Pilot Project', 'Custom Integration',
]
const TASK_TITLES = [
  'Send proposal', 'Follow-up call', 'Schedule demo', 'Prepare contract',
  'Share pricing sheet', 'Review requirements', 'Onboarding kickoff', 'Check renewal status',
]

/** @returns {{ contacts: object[], deals: object[], tasks: object[] }} */
export function buildSeedData() {
  const random = createRandom(42)
  const now = Date.now()
  const pick = (list) => list[Math.floor(random() * list.length)]
  const daysFromNow = (days) => new Date(now + days * DAY_MS).toISOString()

  const contacts = Array.from({ length: 30 }, (_, i) => {
    const first = FIRST_NAMES[i % 12]
    const last = LAST_NAMES[(i * 5 + 3 + Math.floor(i / 12)) % 12]
    const company = COMPANIES[(i * 7) % 10]
    const roll = random()
    const createdAt = daysFromNow(-Math.floor(random() * 120) - 1)

    return {
      id: `contact_${i + 1}`,
      name: `${first} ${last}`,
      email: `${first}.${last}@${company.domain}`.toLowerCase(),
      phone: `+91 9${String(Math.floor(random() * 1e9)).padStart(9, '0')}`,
      company: company.name,
      jobTitle: pick(JOB_TITLES),
      status:
        roll < 0.3
          ? CONTACT_STATUS.LEAD
          : roll < 0.8
            ? CONTACT_STATUS.ACTIVE
            : CONTACT_STATUS.INACTIVE,
      createdAt,
      updatedAt: createdAt,
    }
  })

  const stagePool = [
    DEAL_STAGES.LEAD, DEAL_STAGES.LEAD,
    DEAL_STAGES.QUALIFIED, DEAL_STAGES.QUALIFIED,
    DEAL_STAGES.PROPOSAL, DEAL_STAGES.PROPOSAL,
    DEAL_STAGES.WON, DEAL_STAGES.LOST,
  ]

  const deals = Array.from({ length: 18 }, (_, i) => {
    const contact = contacts[(i * 3) % 30]
    const createdAt = daysFromNow(-Math.floor(random() * 90) - 1)

    return {
      id: `deal_${i + 1}`,
      title: `${contact.company} - ${pick(DEAL_PRODUCTS)}`,
      contactId: contact.id,
      value: Math.round((5000 + random() * 95000) / 500) * 500,
      stage: pick(stagePool),
      expectedCloseDate: daysFromNow(Math.floor(random() * 75) - 15),
      createdAt,
      updatedAt: createdAt,
    }
  })

  const priorityPool = [
    TASK_PRIORITY.LOW, TASK_PRIORITY.MEDIUM, TASK_PRIORITY.MEDIUM, TASK_PRIORITY.HIGH,
  ]

  const tasks = Array.from({ length: 20 }, (_, i) => {
    const contact = contacts[(i * 4 + 1) % 30]
    const relatedDeal = deals.find((deal) => deal.contactId === contact.id)
    const roll = random()
    const createdAt = daysFromNow(-Math.floor(random() * 30) - 1)

    return {
      id: `task_${i + 1}`,
      title: `${pick(TASK_TITLES)} - ${contact.name}`,
      description: '',
      contactId: contact.id,
      dealId: relatedDeal?.id ?? null,
      dueDate: daysFromNow(Math.floor(random() * 24) - 6),
      priority: pick(priorityPool),
      status:
        roll < 0.4 ? TASK_STATUS.TODO : roll < 0.6 ? TASK_STATUS.IN_PROGRESS : TASK_STATUS.DONE,
      createdAt,
      updatedAt: createdAt,
    }
  })

  return { contacts, deals, tasks }
}