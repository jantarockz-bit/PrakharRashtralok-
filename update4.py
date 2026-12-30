import re
import glob

files = glob.glob("src/**/*.js", recursive=True)
for file in files:
    with open(file, "r") as f:
        content = f.read()
    
    # Replace the fake views assignment
    content = re.sub(
        r"realViews: post\.views \? Number\(post\.views\) : \(post\.replies\?\.totalItems \? Number\(post\.replies\.totalItems\) \+ 1 : \(post\.id \? \(parseInt\(post\.id\.slice\(-4\), 10\) % 25 \+ 5\) : 5\)\),",
        "realViews: post.views ? Number(post.views) : 0,",
        content
    )
    
    with open(file, "w") as f:
        f.write(content)
