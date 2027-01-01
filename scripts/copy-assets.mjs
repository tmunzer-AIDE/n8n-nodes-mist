import { copyFile, mkdir } from 'node:fs/promises';

for (const node of ['Mist','MistTrigger','MistWebSocketTrigger']) {
  await mkdir('dist/nodes/'+node, { recursive: true });
  for (const icon of ['mist.svg','mist.dark.svg']) {
    await copyFile('nodes/Mist/'+icon, 'dist/nodes/'+node+'/'+icon);
  }
}
await copyFile('nodes/Mist/Mist.node.json','dist/nodes/Mist/Mist.node.json');
await copyFile('oas/LICENSE', 'dist/MIST-OAS-LICENSE');
await copyFile('nodes/Mist/mist.svg', 'dist/credentials/mist.svg');
