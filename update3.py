import re
with open("src/utils/viewTracker.js", "r") as f:
    content = f.read()

content = content.replace("let realViews = 5; // Fallback", "let realViews = 0; // Fallback")
content = content.replace("realViews = docSnap.data().realViews || 5;", "realViews = docSnap.data().realViews || 0;")
content = re.sub(
    r"// UI instantly reflects.*?el\.innerHTML = calculatedViews\.toLocaleString\('en-IN'\) \+ ' Views';",
    "el.innerHTML = realViews.toLocaleString('en-IN') + ' Views';",
    content,
    flags=re.DOTALL
)

with open("src/utils/viewTracker.js", "w") as f:
    f.write(content)
