// A small, intentionally limited text format. No raw HTML is executed.
export function parseLessonContent(content) {
  const lines = content.replace(/\r\n?/g, '\n').split('\n')
  const blocks = []
  let paragraph = []
  let bullets = []
  let code = null

  function flushText() {
    if (paragraph.length) blocks.push({ type: 'paragraph', text: paragraph.join('\n') })
    if (bullets.length) blocks.push({ type: 'list', items: bullets })
    paragraph = []
    bullets = []
  }

  for (const line of lines) {
    if (code) {
      if (/^```\s*$/.test(line)) {
        blocks.push({ type: 'code', language: code.language, text: code.lines.join('\n') })
        code = null
      } else code.lines.push(line)
      continue
    }

    const fence = line.match(/^```([\w+-]*)\s*$/)
    const heading = line.match(/^(#{1,3})\s+(.+)$/)
    const bullet = line.match(/^[-*]\s+(.+)$/)

    if (fence) {
      flushText()
      code = { language: fence[1], lines: [] }
    } else if (!line.trim()) {
      flushText()
    } else if (heading) {
      flushText()
      blocks.push({ type: 'heading', level: heading[1].length + 1, text: heading[2] })
    } else if (bullet) {
      if (paragraph.length) flushText()
      bullets.push(bullet[1])
    } else {
      if (bullets.length) flushText()
      paragraph.push(line)
    }
  }

  flushText()
  // Even an unfinished fence retains the teacher's actual lines.
  if (code) blocks.push({ type: 'code', language: code.language, text: code.lines.join('\n') })
  return blocks
}
