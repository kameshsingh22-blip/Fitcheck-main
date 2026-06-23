import { Client } from "@gradio/client";

export interface HFTryOnOptions {
  modelImageUrl: string
  garmentImageUrl: string
  description?: string
}

export async function queueVirtualTryOn(options: HFTryOnOptions): Promise<any> {
  try {
    const client = await Client.connect("yisol/IDM-VTON");
    
    // Fetch images to pass to Gradio as Blobs
    const [modelBlob, garmentBlob] = await Promise.all([
      fetch(options.modelImageUrl).then(r => r.blob()),
      fetch(options.garmentImageUrl).then(r => r.blob())
    ]);

    const result: any = await client.predict("/tryon", { 
        dict: { background: modelBlob, layers: [], composite: null }, 
        garm_img: garmentBlob, 
        garment_des: options.description || "A garment", 
        is_checked: true, 
        is_checked_crop: false, 
        denoise_steps: 30, 
        seed: Math.floor(Math.random() * 10000), 
    });

    // IDM-VTON returns an array of data. The first item is usually the generated image object.
    const outputUrl = result?.data?.[0]?.url || result?.[0]?.url || result?.data?.[0];
    
    if (!outputUrl) {
      throw new Error('Failed to generate image from Hugging Face Gradio Space. Response: ' + JSON.stringify(result));
    }

    // Return the URL as an object so it matches the expected interface
    return {
      images: [
        {
          url: outputUrl.url || outputUrl // in case outputUrl is an object
        }
      ]
    };
  } catch (error) {
    console.error('Error in queueVirtualTryOn (HF):', error);
    throw error;
  }
}
