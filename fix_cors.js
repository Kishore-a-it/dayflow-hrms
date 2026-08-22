const fs = require('fs');
const path = require('path');

const serverPath = path.join(__dirname, 'server.js');
let serverJs = fs.readFileSync(serverPath, 'utf8');

serverJs = serverJs.replace(
    'app.use(cors());',
    `app.use(cors({
    origin: true,
    credentials: true
}));`
);

fs.writeFileSync(serverPath, serverJs);
console.log('Patched server.js with proper CORS');
