import re

with open("src/components/newsFeed.js", "r") as f:
    content = f.read()

# Remove import
content = re.sub(r"import \{ mountAdBanner \} from '\./AdBanner\.jsx';\n", "", content)

# Remove adBannerIds definition
content = re.sub(r"  const adBannerIds = \[\];\n", "", content)

# Remove ad insertion loop
ad_insertion = r"""                // Insert Ad after every 2 blocks
        if \(catBlockCount % 2 === 0\) \{
          const adId = `ad-banner-\$\{catBlockCount\}`;
          adBannerIds\.push\(adId\);
          html \+= `<div id="\$\{adId\}" class="px-3"></div>`;
        \}"""
content = re.sub(ad_insertion, "", content)

# Remove mount loop
mount_loop = r"""  adBannerIds\.forEach\(id => \{
    try \{
      mountAdBanner\(id\);
    \} catch\(e\) \{
      console\.error\(e\);
    \}
  \}\);"""
content = re.sub(mount_loop, "", content)

with open("src/components/newsFeed.js", "w") as f:
    f.write(content)
