import { GistContent } from '@/components/GistContent'

export const metadata = {
  title: 'VSCode Settings',
}

export default async function Settings() {
  {/* @ts-expect-error Server Component */}
  return <GistContent gistUrl="https://gist.githubusercontent.com/estevam5s/89dda6c35d7961a4b7f932a7e9738dc1/raw/c993d7d773bda830db4731c5618e6055a1a36596/settings.json" />
}