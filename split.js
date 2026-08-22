const fs = require('fs');
const path = require('path');

function processFile(inputFile, prefix) {
    const html = fs.readFileSync(inputFile, 'utf-8');
    
    // Extract common parts
    const headMatch = html.match(/([\s\S]*?)<div id="pageContainer">/);
    const footMatch = html.match(/(<\/div>\s*<footer[\s\S]*?<\/html>)/);
    
    if (!headMatch || !footMatch) {
        console.error("Could not find delimiters in", inputFile);
        return;
    }
    
    let head = headMatch[1];
    let foot = footMatch[1];
    
    // Extract all sections
    const pageContainerMatch = html.match(/<div id="pageContainer">([\s\S]*?)<\/div>\s*<footer/);
    const pagesHtml = pageContainerMatch[1];
    
    const sections = [];
    const regex = /<section id="screen-([^"]+)"[\s\S]*?<\/section>\s*(?=<section id="screen-|<\/div>|$)/g;
    
    // Manual parsing because regex can be tricky with nested tags
    let currentHtml = pagesHtml;
    let pages = [];
    
    let splitBySection = pagesHtml.split(/<section id="screen-/);
    for (let i = 1; i < splitBySection.length; i++) {
        let sectionContent = '<section id="screen-' + splitBySection[i];
        // Now find the id
        let idMatch = sectionContent.match(/<section id="screen-([^"]+)"/);
        if (idMatch) {
            pages.push({
                id: idMatch[1],
                content: sectionContent
            });
        }
    }

    // Now, we need to replace the onclick="showPage('xyz')" with actual hrefs
    // Both in head and inside content
    function replaceNavLinks(text, currentId) {
        // Replace onclick="showPage('xyz',...)" with onclick="window.location.href='prefix_xyz.html'"
        text = text.replace(/onclick="showPage\('([^']+)'(?:,[^)]+)?\)"/g, (match, targetId) => {
            if (targetId === 'logout') {
                return `onclick="logout()"`;
            }
            return `onclick="window.location.href='${prefix}_${targetId}.html'"`;
        });
        
        // Update nav active class
        // Find the button that points to currentId and add active class
        text = text.replace(/<button class="active"/g, '<button');
        let buttonRegex = new RegExp(`(<button[^>]*onclick="window.location.href='${prefix}_${currentId}.html'"[^>]*>)`);
        text = text.replace(buttonRegex, (match) => {
            if (match.includes('class=')) {
                return match.replace(/class="/, 'class="active ');
            } else {
                return match.replace(/<button/, '<button class="active"');
            }
        });
        
        return text;
    }

    pages.forEach(page => {
        let pageHead = replaceNavLinks(head, page.id);
        let pageContent = replaceNavLinks(page.content, page.id);
        
        // Make the current section active
        pageContent = pageContent.replace(/class="page-screen"/, 'class="page-screen active"');
        pageContent = pageContent.replace(/class="page-screen active"/, 'class="page-screen active"'); // deduplicate just in case
        // Wait, original might have 'class="page-screen"' or 'class="page-screen active"'.
        // Let's just enforce active.
        pageContent = pageContent.replace(/class="page-screen"/g, 'class="page-screen active"');
        
        let finalHtml = pageHead + '<div id="pageContainer">\n' + pageContent + '\n' + foot;
        
        fs.writeFileSync(path.join('frontend', `${prefix}_${page.id}.html`), finalHtml);
        console.log(`Generated frontend/${prefix}_${page.id}.html`);
    });
}

// Ensure frontend directory exists
if (!fs.existsSync('frontend')) {
    fs.mkdirSync('frontend');
}

processFile('dayflow_hr_admin-1.html', 'hr');
processFile('dayflow_employee_features_excalidraw.html', 'emp');
