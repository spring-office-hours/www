export function useShareCard(code: () => string, title: () => string) {
  const { siteUrl } = useRuntimeConfig().public
  const image = computed(() => {
    const label = episodeLabel(code())
    return new URL(/^S\d+E\d+$/.test(label) ? '/og/' + label + '.png' : '/og-image.png', siteUrl).href
  })
  const alt = () => ['Spring Office Hours', episodeLabel(code()), title()].filter(Boolean).join(' · ')
  useSeoMeta({ ogImage: image, twitterImage: image, ogImageAlt: alt, twitterImageAlt: alt })
  return image
}
