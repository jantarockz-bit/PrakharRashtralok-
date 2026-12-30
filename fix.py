import re
with open("src/utils/textParser.js", "r") as f:
    content = f.read()

# Let's remove the broken duplicated logic manually
import textwrap

correct_function = textwrap.dedent("""
export function getDeterministicViews(postInput) {
  if (!postInput) return 0;
  if (typeof postInput === 'number' && !isNaN(postInput)) return postInput;
  if (typeof postInput === 'object' && postInput !== null) {
    if (postInput.realViews !== undefined && !isNaN(Number(postInput.realViews))) return Number(postInput.realViews);
    if (postInput.views !== undefined && !isNaN(Number(postInput.views))) return Number(postInput.views);
    if (postInput.viewCount !== undefined && !isNaN(Number(postInput.viewCount))) return Number(postInput.viewCount);
  }
  return 0;
}
""").strip()

# find everything from "export function getDeterministicViews(postInput) {" to "return (Math.abs(hash) % 83) + 7;\n}"
start = content.find("export function getDeterministicViews(postInput) {")
end_str = "return (Math.abs(hash) % 83) + 7;\n}"
end = content.find(end_str) + len(end_str)

new_content = content[:start] + correct_function + content[end:]

with open("src/utils/textParser.js", "w") as f:
    f.write(new_content)
