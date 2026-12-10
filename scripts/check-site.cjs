const http = require('http');
const crypto = require('crypto');
const fs = require('fs');

async function captureSite() {
  // Launch a simple headless browser to capture the site
  const resp = await fetch('https://ding-ding-projects.github.io/aws-command-cockpit/');
  const html = await resp.text();
  console.log('Site fetch:', resp.status, html.length, 'bytes');
  console.log('Contains og:image:', html.includes('og:image'));
}
captureSite();