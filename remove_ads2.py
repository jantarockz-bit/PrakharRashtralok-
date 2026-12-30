import re

with open("src/components/newsFeed.js", "r") as f:
    content = f.read()

# Replace the ad insertion block
content = re.sub(
    r"// Insert Ad after every 2 blocks\s+if \(catBlockCount % 2 === 0\) \{\s+const adId = `ad-banner-\$\{catBlockCount\}`;\s+adBannerIds\.push\(adId\);\s+html \+= `<div id=\"\$\{adId\}\" class=\"px-3\"></div>`;\s+\}",
    "",
    content
)

with open("src/components/newsFeed.js", "w") as f:
    f.write(content)
