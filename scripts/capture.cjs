const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
function connect(url) { return new Promise((resolve, reject) => {
  const parsed = new URL(url); const key = crypto.randomBytes(16).toString('base64');
  const req = http.request({ hostname: parsed.hostname, port: parsed.port, path: parsed.pathname,
    headers: { 'Upgrade':'websocket','Connection':'Upgrade','Sec-WebSocket-Key':key,'Sec-WebSocket-Version':'13' } });
  req.on('upgrade', (res, socket) => resolve(socket)); req.on('error', reject); req.end(); }); }
let msgId=0,pending=new Map(),ws;
async function send(m,p={}){const id=++msgId;return new Promise(r=>{pending.set(id,r);
  const buf=Buffer.from(JSON.stringify({id,method:m,params:p}));const mask=crypto.randomBytes(4);
  const masked=Buffer.from(buf.map((b,i)=>b^mask[i%4]));let h;
  if(buf.length<126){h=Buffer.alloc(2);h[1]=0x80|buf.length}else{h=Buffer.alloc(4);h[1]=0x80|126;h.writeUInt16BE(buf.length,2)}
  h[0]=0x81;ws.write(Buffer.concat([h,mask,masked]))})}
async function main(){
  ws = await connect(process.argv[2]);
  const outDir = process.argv[3] || 'docs/captures';
  let buffer = Buffer.alloc(0);
  ws.on('data', c => { buffer = Buffer.concat([buffer, c]);
    try { let off = 0;
      while (off < buffer.length - 1) {
        const len = buffer[off + 1] & 0x7f;
        let dl = len, hl = 2;
        if (len === 126) { dl = buffer.readUInt16BE(off + 2); hl = 4; }
        if (buffer.length >= off + hl + dl) {
          const d = buffer.slice(off + hl, off + hl + dl);
          buffer = buffer.slice(off + hl + dl); off = 0;
          try { const m = JSON.parse(d.toString());
            if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
          } catch (e) {}
        } else break;
      }
    } catch (e) {} });
  await new Promise(r => setTimeout(r, 1000));

  // First check what tabs exist
  const tabsResult = await send('Runtime.evaluate', { expression: 'JSON.stringify(Array.from(document.querySelectorAll("[data-tab]")).map(b => b.dataset.tab))' });
  console.log('Tabs found:', JSON.stringify(tabsResult.result?.result?.value));
  
  const tabs = JSON.parse(tabsResult.result?.result?.value || '[]');
  
  for (const tab of tabs) {
    // Click the tab
    await send('Runtime.evaluate', { expression: `document.querySelector('[data-tab="${tab}"]').click()` });
    // Wait for render
    await new Promise(r => setTimeout(r, 1500));
    // Capture
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (shot.result && shot.result.data) {
      const png = Buffer.from(shot.result.data, 'base64');
      fs.writeFileSync(`${outDir}/tab-${tab}.png`, png);
      console.log(`Captured tab-${tab}.png (${png.length} bytes)`);
    }
  }
  
  // Also capture default view
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (shot.result && shot.result.data) {
    const png = Buffer.from(shot.result.data, 'base64');
    fs.writeFileSync(`${outDir}/default-view.png`, png);
    console.log(`Captured default-view.png (${png.length} bytes)`);
  }
  
  ws.end();
}
main().catch(e => { console.error(e.message); process.exit(1); });