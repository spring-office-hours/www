export const topics = [
  { slug: 'spring-boot', name: 'Spring Boot', art: 'spring-boot', pattern: /\bspring boot\b/i, description: 'Build, test and upgrade Spring Boot applications.' },
  { slug: 'spring-ai', name: 'Spring AI', art: 'spring-ai', pattern: /\bspring ai\b/i, description: 'Explore models, agents and tools in Spring applications.' },
  { slug: 'java', name: 'Java', art: 'all-things-java', pattern: /\b(java|jdk|jvm|openjdk|virtual threads)\b/i, description: 'Follow JDK releases, language changes and the Java community.' },
  { slug: 'security', name: 'Security', art: 'security', pattern: /\b(security|oauth2?|jwt|passkeys?|authentication|authorization|cves?|vulnerabilit(?:y|ies))\b/i, description: 'Protect your applications and keep dependencies up to date.' },
  { slug: 'testing', name: 'Testing', art: 'testing', pattern: /\b(testing|testcontainers|junit|unit tests?|integration tests?)\b/i, description: 'Learn how to test components, databases and entire applications.' },
  { slug: 'cloud', name: 'Cloud', art: 'cloud', pattern: /\b(cloud|kubernetes|docker|aws|azure|k8s)\b/i, description: 'Take Spring applications from a local container to production.' },
]

export function topicMatches(ep: { shortTitle: string; summary: string }, topic: typeof topics[number]) {
  return topic.pattern.test(ep.shortTitle + ' ' + ep.summary)
}

export function yearOf(date: string) {
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'America/New_York' }).format(new Date(date))
}
