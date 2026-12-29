export const siteLogo = '/images/spring_logo.png'

export const mainLinks = [
  { name: 'Episodes', to: '/episodes' },
  { name: 'Collections', to: '/collections' },
  { name: 'Guests', to: '/guests' },
  { name: 'Schedule', to: '/schedule' },
]

export const moreLinks = [
  { name: 'Ask a question', to: '/potluck', hint: 'Send a question for the next Potluck' },
  { name: 'Community', to: '/community', hint: 'Read stories from listeners' },
  { name: 'About', to: '/about', hint: 'Meet Dan and DaShaun' },
  { name: 'MCP server', to: '/mcp-server', hint: 'Connect your AI assistant' },
]

export function inSection(path: string, section: string) {
  if (section === '/episodes' && path.startsWith('/seasons/')) return true
  return path === section || path.startsWith(section + '/')
}
