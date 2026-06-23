import { Client } from '@gradio/client';

async function checkApi() {
  try {
    const client = await Client.connect("Kwai-Kolors/Kolors-Virtual-Try-On");
    console.log(JSON.stringify(client.view_api(), null, 2));
  } catch (e) {
    console.error(e);
  }
}

checkApi();
