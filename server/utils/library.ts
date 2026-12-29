import { parseLibrary } from '../lib/library'

export async function readLibrary() {
  const content = useStorage('assets:content')
  const [collections, guests] = await Promise.all([
    content.getItem<string>('collections.yaml'),
    content.getItem<string>('guests.yaml'),
  ])
  return parseLibrary(String(collections), String(guests))
}
