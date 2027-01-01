#!/bin/sh
set -eu
umask 077
cd "${N8N_USER_FOLDER:-/home/node}"
mkdir -p .n8n/nodes
cd .n8n/nodes
npm install --offline --no-fund --no-audit --ignore-scripts --legacy-peer-deps --no-package-lock --save-exact "${1:-/mist/package.tgz}"
node -e '
const name=process.env.MIST_PACKAGE||"n8n-nodes-mist-prototype";
const p=require("./node_modules/"+name+"/package.json");
const names=p.n8n.credentials;
const legacy=name==="n8n-nodes-mist-prototype" && names.includes("dist/credentials/MistWebhook.credentials.js");
const required=legacy?["MistTokenApi","MistWebhook"]:["MistTokenApi","MistWebhookApi","MistManagedWebhookApi"];
const nodes=["Mist","MistTrigger","MistWebSocketTrigger",...(legacy?["MistWebhookDiagnostics"]:[])];
if(p.name!==name || p.n8n.nodes.length!==nodes.length || nodes.some(n=>!p.n8n.nodes.includes("dist/nodes/"+n+"/"+n+".node.js")) || names.length!==required.length ||
   required.some(c=>!names.includes("dist/credentials/"+c+".credentials.js")))throw Error("Incomplete Mist package");
console.log("Mist package installed",p.version)'
