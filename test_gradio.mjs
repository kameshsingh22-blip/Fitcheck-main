import { Client } from '@gradio/client';

async function checkApi() {
  const client = await Client.connect("yisol/IDM-VTON");
  console.log(JSON.stringify(client.view_api(), null, 2));
}

checkApi().catch(console.error);
