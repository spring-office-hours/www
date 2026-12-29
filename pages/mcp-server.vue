<script setup lang="ts">
useSeoMeta({
  title: 'MCP server',
  description:
    'Add the Spring Office Hours MCP server to Claude, Cursor, VS Code or any MCP client. Search every episode, pull up show notes and see upcoming shows.',
  ogTitle: 'Spring Office Hours MCP Server',
  ogDescription: 'Search every Spring Office Hours episode from your AI assistant.',
})

const serverUrl = mcpServerUrl

const prompts = [
  { text: 'Which Spring Office Hours episodes covered Spring Security?', tool: 'search_episodes' },
  { text: 'Find every episode with Josh Long.', tool: 'search_episodes' },
  { text: "I'm upgrading to Spring Boot 4. Which episodes should I watch first?", tool: 'search_episodes' },
  { text: 'Summarize S05E27 and give me the links from the show notes.', tool: 'get_episode' },
  { text: 'Which episodes covered Spring AI this year?', tool: 'search_episodes' },
  { text: "When is the next live show, and what's it about?", tool: 'upcoming_shows' },
]

const clients = [
  {
    name: 'Claude Code',
    steps: 'Run this in your terminal.',
    label: 'Terminal',
    code: claudeCodeCommand,
  },
  {
    name: 'Claude',
    steps:
      'In the Claude app or on claude.ai, open Settings, then Connectors. Choose Add custom connector, name it Spring Office Hours and paste the URL.',
    label: 'Connector URL',
    code: serverUrl,
  },
  {
    name: 'Cursor',
    steps: 'Add this to ~/.cursor/mcp.json, or to .cursor/mcp.json in a project.',
    label: 'mcp.json',
    code: JSON.stringify({ mcpServers: { 'spring-office-hours': { url: serverUrl } } }, null, 2),
  },
  {
    name: 'VS Code',
    steps: 'Add this to .vscode/mcp.json in your project. GitHub Copilot picks it up in agent mode.',
    label: '.vscode/mcp.json',
    code: JSON.stringify({ servers: { 'spring-office-hours': { type: 'http', url: serverUrl } } }, null, 2),
  },
  {
    name: 'Any other client',
    steps: 'Add a remote MCP server that uses Streamable HTTP and paste the URL. There is no API key.',
    label: 'Server URL',
    code: serverUrl,
  },
]

const tools = [
  {
    name: 'search_episodes',
    description:
      'Finds episodes by topic, guest or keyword. Title matches come first, then the newest. Leave the query empty for the latest episodes.',
  },
  {
    name: 'get_episode',
    description:
      'Gets one episode by its code, like S05E27. Returns the summary, date, length, audio, YouTube link and every link from the show notes.',
  },
  {
    name: 'upcoming_shows',
    description: 'Lists the live shows on the schedule, soonest first, plus the link to ask the hosts a question.',
  },
]

const { copied, copy } = useCopyText()
const selected = ref(clients[0]!)
</script>

<template>
  <div>
    <LibraryHeader title="Spring Office Hours MCP server">
      Ask your AI assistant to find an episode, pull up the show notes or check the live schedule.
      Connect for free with the Model Context Protocol (MCP).
      <template #art>
        <CollectionArt slug="spring-ai" class="w-80 !bg-transparent" />
      </template>
    </LibraryHeader>

    <div class="container-wide grid items-start gap-10 py-10 lg:grid-cols-[minmax(0,1.8fr)_minmax(20rem,1fr)] lg:gap-14 lg:py-14">
      <section class="min-w-0">
        <h2 class="text-2xl font-bold tracking-tight">Connect your assistant</h2>
        <div class="mt-5 flex flex-wrap gap-2" role="group" aria-label="Choose your client">
          <button v-for="client in clients" :key="client.name" :aria-pressed="selected.name === client.name"
            class="cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors"
            :class="selected.name === client.name ? 'border-spring-900 bg-spring-900 text-white' : 'border-gray-200 hover:bg-spring-50'"
            @click="selected = client">{{ client.name }}</button>
        </div>
        <div aria-live="polite">
          <p class="my-5 leading-7 text-gray-700">{{ selected.steps }}</p>
          <div class="overflow-hidden rounded-2xl bg-[#092e21] text-white">
            <div class="flex items-center justify-between border-b border-white/15 px-5 py-3">
              <span class="font-mono text-sm text-green-100">{{ selected.label }}</span>
              <button class="cursor-pointer rounded-lg bg-[#bcfa91] px-4 py-2 text-sm font-semibold text-spring-950 hover:bg-white"
                @click="copy(selected.code, selected.name)">{{ copied === selected.name ? 'Copied' : 'Copy' }}</button>
            </div>
            <pre class="p-5 text-sm/7 whitespace-pre-wrap [overflow-wrap:anywhere]"><code>{{ selected.code }}</code></pre>
          </div>
        </div>
      </section>

      <aside class="min-w-0 rounded-2xl border border-spring-100 bg-spring-50 p-6">
        <h2 class="text-xl font-bold">Server URL</h2>
        <code class="mt-3 block text-sm text-spring-900 [overflow-wrap:anywhere]">{{ serverUrl }}</code>
        <button class="mt-4 cursor-pointer rounded-lg border border-spring-200 bg-white px-4 py-2 text-sm font-semibold text-spring-800 hover:border-spring-500"
          aria-live="polite" @click="copy(serverUrl, 'url')">{{ copied === 'url' ? 'Copied' : 'Copy URL' }}</button>
        <p class="mt-5 border-t border-spring-200 pt-4 text-sm/6 text-gray-700">
          The server uses Streamable HTTP. All three tools are read-only. You can connect without an API key or a local install.
        </p>
      </aside>
    </div>

    <section class="bg-gray-50 py-12">
      <div class="container-wide">
        <h2 class="text-2xl font-bold tracking-tight">Try a question</h2>
        <p class="mt-2 text-gray-600">Copy a prompt and paste it into your connected assistant.</p>
        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <button v-for="prompt in prompts" :key="prompt.text" type="button"
            class="flex cursor-pointer flex-col justify-between gap-5 rounded-2xl border border-gray-200 bg-white p-5 text-left hover:border-spring-400"
            @click="copy(prompt.text, prompt.text)">
            <span class="font-medium leading-7">{{ prompt.text }}</span>
            <span class="flex w-full flex-wrap items-center justify-between gap-2 text-sm text-spring-700">
              <code>{{ prompt.tool }}</code>
              <span class="font-semibold" aria-live="polite">{{ copied === prompt.text ? 'Copied' : 'Copy prompt' }}</span>
            </span>
          </button>
        </div>
      </div>
    </section>
    <section class="container-wide grid gap-8 py-12 lg:grid-cols-3">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">Available tools</h2>
        <p class="mt-3 text-gray-600">Search covers episode titles and summaries. It doesn’t search transcripts. New episodes appear within a few minutes of publication.</p>
        <NuxtLink to="/potluck" class="mt-4 inline-block font-semibold text-spring-700 hover:underline">Ask Dan and DaShaun directly →</NuxtLink>
      </div>
      <dl class="divide-y divide-gray-200 lg:col-span-2">
        <div v-for="tool in tools" :key="tool.name" class="grid gap-2 py-5 first:pt-0 sm:grid-cols-[12rem_1fr]">
          <dt class="font-mono font-semibold text-spring-800">{{ tool.name }}</dt>
          <dd class="leading-7 text-gray-600">{{ tool.description }}</dd>
        </div>
      </dl>
    </section>
  </div>
</template>
