const fs = require('fs');
let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// Replace all <img ... > to add onload class
code = code.replace(/<img([^>]*)>/g, (match, p1) => {
    if (!p1.includes('onload')) {
        return `<img\${p1} onload="this.classList.add('loaded')" >`;
    }
    // If it has onerror but no onload
    if (p1.includes('onerror') && !p1.includes('onload')) {
        // Find a safe spot
        return `<img\${p1} onload="this.classList.add('loaded')" >`;
    }
    return match;
});

// Since the regex might mess up existing onerror logic, let's be more precise
// Let's just restore from original and do a safer replace
