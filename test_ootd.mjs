import { Client } from '@gradio/client';

async function checkApi() {
  try {
    const client = await Client.connect("levihsu/OOTDiffusion");
    console.log(JSON.stringify(client.view_api(), null, 2));
  } catch (e) {
    console.error(e);
  }
}

checkApi();
