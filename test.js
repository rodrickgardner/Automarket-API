// test.js - Your first Node.js program

console.log("Hello from Node.js!");

// Node.js has access to the file system
const os = require('os');
console.log(`Computer hostname: ${os.hostname()}`);
console.log(`Operating system: ${os.platform()}`);

// Node.js can create servers (we'll do this soon!)
console.log("Ready to build APIs!");