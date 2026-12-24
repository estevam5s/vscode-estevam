// import { CodePreview } from '@/components/CodePreview'
// import { getCodeBlockFromNotion } from '@/lib/notion-client'
// import { getNotionPagesId } from '@/lib/vercel-edge-config'
// import shiki from 'shiki'
// import { GistContent } from '@/components/GistContent'

// export const revalidate = 1800 // revalidate every 30 minutes
// export const metadata = {
//   title: 'Dev Setup',
// }

// export default async function DevSetup() {
//   // const { setup_dev } = await getNotionPagesId()
//   // const { content } = await getCodeBlockFromNotion(setup_dev)

//   // const highlighter = await shiki.getHighlighter({
//   //   theme: 'rose-pine-moon',
//   // })

//   // const code = highlighter.codeToHtml(content, { lang: 'md' })

//   // return <CodePreview code={code} />
//   {/* @ts-expect-error Server Component */}
//   return <GistContent gistUrl="https://gist.githubusercontent.com/estevam5s/958517e0d8d270c96c20bddd91bf1908/raw/92ec02896edc3aa6e7dc688be2d72de03b15f164/my-setup.md" />
// }


import { CodePreview } from '@/components/CodePreview'
import shiki from 'shiki'

export const metadata = {
  title: 'Dev Setup',
}

const markdown = `
**Computer**: MacBook Pro 13" 2017, Intel Core i5 dual-core 2.3GHz (Turbo Boost up to 3.6GHz), 8GB LPDDR3 RAM, 128GB SSD, Intel Iris Plus Graphics 640

**Display**: 13.3" Retina Display (2560 x 1600), 227 PPI, 500 nits brightness, P3 wide color gamut

**Ports**: 2x Thunderbolt 3 (USB-C) ports supporting:
- Charging
- DisplayPort
- Thunderbolt (up to 40Gb/s)
- USB 3.1 Gen 2 (up to 10Gb/s)

**Audio**: Built-in stereo speakers with high dynamic range, 2 microphones, 3.5mm headphone jack

**Input**: Full-size backlit keyboard with ambient light sensor, Force Touch trackpad

**Wireless**: 802.11ac Wi-Fi, Bluetooth 4.2

**Camera**: 720p FaceTime HD camera

**Battery**: Up to 10 hours wireless web/iTunes movie playback, 54.5-watt-hour lithium-polymer battery, 61W USB-C Power Adapter

**Dimensions**: 1.49cm x 30.41cm x 21.24cm, 1.37kg
`.trim()
 
export default async function DevSetup() {
  const highlighter = await shiki.getHighlighter({
    theme: 'rose-pine-moon',
  })

  const code = highlighter.codeToHtml(markdown, { lang: 'md' })

  return <CodePreview code={code} />
}