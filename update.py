import re
with open("src/utils/textParser.js", "r") as f:
    content = f.read()

content = re.sub(
    r"export function formatOrganicViews\(postOrViews\) \{.*?\}",
    "export function formatOrganicViews(postOrViews) {\n  const baseViews = getDeterministicViews(postOrViews);\n  if (baseViews === 0) return '0 Views';\n  return baseViews.toLocaleString('en-IN') + ' Views';\n}",
    content,
    flags=re.DOTALL
)

with open("src/utils/textParser.js", "w") as f:
    f.write(content)
