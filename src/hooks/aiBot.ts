import { OpenAI } from 'openai'
import { jsonrepair } from 'jsonrepair'

export const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  baseURL: import.meta.env.VITE_OPENAI_API_BASE_URL,
  dangerouslyAllowBrowser: true,
})

export async function chatWithAI(messages: any[]) {
  const completion = await openai.chat.completions.create({
    model: 'Qwen/Qwen3-8B',
    messages,
  })
  return completion.choices[0].message.content
}

/**
 * 婚礼发言分类助手
 */
export async function classifyWeddingSpeech(prompts: string[]) {
  const messages = [
    {
      role: 'system',
      content: `你是一个专业的婚礼发言分类助手，必须将每条发言严格归类为以下三类之一：祝福（表达美好祝愿）、脏话（含侮辱、粗俗或冒犯性语言）、其他（不属于前两类的内容）。输入为一个字符串数组，输出必须是与输入顺序一致的 JSON 对象数组，每个对象包含 type 和 content 字段。仅输出 JSON 格式结果，不得包含任何额外文字、解释、Markdown、代码块或空值。禁止返回 [] 或 空字符串 或空对象。输出示例：[{type:祝福,content:新婚快乐},{type:其他,content:您好}]`,
    },
  ]
  messages.push({
    role: 'user',
    content: JSON.stringify(prompts),
  })
  const res = await chatWithAI(messages)
  return JSON.parse(jsonrepair(res || '[]'))
}
