/**
 * Simple markdown to HTML converter
 * Supports basic markdown syntax for rendering note content
 */

export function simpleMarkdown(markdown: string): string {
  if (!markdown) return ''

  let html = markdown
    // Escape HTML special characters first (except ones we're adding)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  // Headers (# ## ### etc)
  html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>')
  html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>')
  html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>')

  // Bold and italic
  html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/__(.*?)__/g, '<strong>$1</strong>')
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>')
  html = html.replace(/_(.*?)_/g, '<em>$1</em>')

  // Inline code
  html = html.replace(/`(.*?)`/g, '<code>$1</code>')

  // Code blocks (indented by 4 spaces or tabs)
  html = html.replace(/^(    |\t)(.*?)$/gm, '<pre><code>$2</code></pre>')

  // Links
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')

  // Line breaks - convert double newlines to paragraphs
  html = html.split('\n\n').map((paragraph) => {
    if (paragraph.match(/^<(h[1-3]|pre|ul|ol)/)) {
      return paragraph
    }
    if (paragraph.trim()) {
      return `<p>${paragraph.replace(/\n/g, '<br>')}</p>`
    }
    return ''
  }).join('')

  // Unordered lists (lines starting with - or *)
  html = html.replace(/^[\*\-] (.*?)$/gm, '<li>$1</li>')
  html = html.replace(/(<li>.*?<\/li>)/m, '<ul>$1</ul>')

  // Ordered lists (lines starting with 1. 2. etc)
  html = html.replace(/^\d+\. (.*?)$/gm, '<li>$1</li>')

  // Blockquotes (lines starting with >)
  html = html.replace(/^&gt; (.*?)$/gm, '<blockquote>$1</blockquote>')

  // Horizontal rules
  html = html.replace(/^(\-{3,}|_{3,}|\*{3,})$/gm, '<hr>')

  // Add CSS classes for styling
  html = html.replace(/<h1>/g, '<h1 class="text-2xl font-bold mt-4 mb-2">')
  html = html.replace(/<h2>/g, '<h2 class="text-xl font-bold mt-3 mb-2">')
  html = html.replace(/<h3>/g, '<h3 class="text-lg font-bold mt-2 mb-1">')
  html = html.replace(/<p>/g, '<p class="mb-3">')
  html = html.replace(/<code>/g, '<code class="bg-gray-200 px-1 py-0.5 rounded font-mono text-sm">')
  html = html.replace(/<pre>/g, '<pre class="bg-gray-100 p-3 rounded overflow-x-auto mb-3">')
  html = html.replace(/<blockquote>/g, '<blockquote class="border-l-4 border-gray-300 pl-4 italic text-gray-600 mb-3">')
  html = html.replace(/<ul>/g, '<ul class="list-disc list-inside mb-3">')
  html = html.replace(/<ol>/g, '<ol class="list-decimal list-inside mb-3">')
  html = html.replace(/<li>/g, '<li class="ml-4">')
  html = html.replace(/<hr>/g, '<hr class="my-4 border-gray-300">')
  html = html.replace(/<a /g, '<a class="text-indigo-600 hover:underline" ')

  return html
}
