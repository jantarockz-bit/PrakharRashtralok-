import re
with open("src/utils/textParser.js", "r") as f:
    content = f.read()

content = re.sub(
    r"export function getDeterministicViews\(postInput\) \{.*?\}",
    "export function getDeterministicViews(postInput) {\n  if (!postInput) return 0;\n  if (typeof postInput === 'number' && !isNaN(postInput)) return postInput;\n  if (typeof postInput === 'object' && postInput !== null) {\n    if (postInput.realViews !== undefined && !isNaN(Number(postInput.realViews))) return Number(postInput.realViews);\n    if (postInput.views !== undefined && !isNaN(Number(postInput.views))) return Number(postInput.views);\n    if (postInput.viewCount !== undefined && !isNaN(Number(postInput.viewCount))) return Number(postInput.viewCount);\n  }\n  return 0;\n}",
    content,
    flags=re.DOTALL
)

with open("src/utils/textParser.js", "w") as f:
    f.write(content)
