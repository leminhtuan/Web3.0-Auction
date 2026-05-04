// Note: In a real app, these would be in environment variables
// For the demo, we will provide a structure for the user to fill in
const PINATA_JWT = process.env.NEXT_PUBLIC_PINATA_JWT || "";

export const uploadToIPFS = async (file: File, metadata: any) => {
  if (!PINATA_JWT) {
    console.warn("Pinata JWT not found. Simulated upload.");
    return {
      ipfsHash: "QmSimulatedHash" + Math.random().toString(36).substring(7),
      url: "https://gateway.pinata.cloud/ipfs/QmSimulatedHash"
    };
  }

  // Upload the metadata directly as JSON to Pinata
  try {
    const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      body: JSON.stringify({
        pinataMetadata: {
          name: metadata.name + "_ARC3_Metadata"
        },
        pinataContent: metadata
      }),
    });
    
    const data = await res.json();
    if (!data.IpfsHash) {
      throw new Error("Failed to upload to Pinata: " + JSON.stringify(data));
    }
    
    return {
      ipfsHash: data.IpfsHash,
      url: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`
    };
  } catch (error) {
    console.error("IPFS Upload Error:", error);
    throw error;
  }
};
