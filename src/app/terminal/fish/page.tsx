// import { CodePreview } from '@/components/CodePreview'
// import { GistContent } from '@/components/GistContent'
// import { getCodeBlockFromNotion } from '@/lib/notion-client'
// import { getNotionPagesId } from '@/lib/vercel-edge-config'
// import shiki from 'shiki'

// export const revalidate = 1800 // revalidate every 30 minutes
// export const metadata = {
//   title: 'Fish',
// }

// export default async function FishConfig() {
//   // const { terminal_fish } = await getNotionPagesId()
//   // const { content } = await getCodeBlockFromNotion(terminal_fish)

//   // const highlighter = await shiki.getHighlighter({
//   //   theme: 'rose-pine-moon',
//   // })

//   // const code = highlighter.codeToHtml(content, { lang: 'fish' })

//   // return <CodePreview code={code} raw={content} />
//   {/* @ts-expect-error Server Component */}
//   return <GistContent gistUrl="https://gist.githubusercontent.com/estevam5s/1112acca04539805a840ebba8b57ce99/raw/a7105be3b850f397ca5ab044cb7b98c83f17a220/config.fish" />

// }


import { CodePreview } from '@/components/CodePreview'
import shiki from 'shiki'

export const metadata = {
  title: 'Fish',
}

const fishConfig = `if status is-interactive
# Commands to run in interactive sessions can go here
end

set SPACEFISH_PROMPT_ADD_NEWLINE false

starship init fish | source

# Aliases
# alias cat="bat --theme=\$(defaults read -globalDomain AppleInterfaceStyle &> /dev/null && echo default || echo GitHub)"`

export default async function FishConfig() {
  const highlighter = await shiki.getHighlighter({
    theme: 'rose-pine-moon',
  })

  const code = highlighter.codeToHtml(fishConfig, { lang: 'fish' })

  return <CodePreview code={code} raw={fishConfig} />
}