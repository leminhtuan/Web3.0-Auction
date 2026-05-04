"use client";

import { useState } from "react";
import { Upload, CheckCircle, Loader2, Sparkles } from "lucide-react";
import { uploadToIPFS } from "@/lib/pinata";
import { algodClient, peraWallet } from "@/lib/algorand";
import * as algosdk from "algosdk";

const ASSET_TEMPLATES = [
  { id: "car", name: "Porsche 911 GT3", type: "Xe hơi", description: "Tình trạng mới 99%, đầy đủ giấy tờ.", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800" },
  { id: "house", name: "Penthouse Quận 1", type: "Bất động sản", description: "View triệu đô, bàn giao full nội thất.", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800" },
  { id: "art", name: "Tranh Sơn Dầu 'Hạ Long'", type: "Tranh nghệ thuật", description: "Tác phẩm độc bản từ họa sĩ nổi tiếng.", image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800" },
];

export default function MintForm({ accountAddress }: { accountAddress: string | null }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [assetId, setAssetId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "car",
  });

  const getGatewayUrl = (url: string) => {
    if (!url) return "";
    return url.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
  };

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("DEBUG: accountAddress in handleMint:", accountAddress);
    
    if (!accountAddress || !peraWallet) {
      console.error("DEBUG: Missing accountAddress or peraWallet");
      return;
    }

    if (!algosdk.isValidAddress(accountAddress)) {
      console.error("DEBUG: Invalid Algorand address:", accountAddress);
      return;
    }

    setLoading(true);
    try {
      // 1. Prepare ARC-3 Metadata
      const assetInfo = ASSET_TEMPLATES.find(t => t.id === formData.type);
      const metadata = {
        name: formData.name,
        description: formData.description,
        image: assetInfo?.image,
        properties: {
          type: assetInfo?.type,
          mintedBy: accountAddress
        }
      };
      
      // Upload JSON to Pinata directly to avoid cache issues
      const pinataJwt = process.env.NEXT_PUBLIC_PINATA_JWT || "";
      const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${pinataJwt}`,
        },
        body: JSON.stringify({
          pinataMetadata: { name: formData.name + "_ARC3" },
          pinataContent: metadata
        }),
      });
      const data = await res.json();
      if (!data.IpfsHash) throw new Error("Failed to upload to Pinata");
      
      console.log("DEBUG: Pinata Hash:", data.IpfsHash);

      // Calculate SHA-256 hash of metadata for ARC-3 verification
      const encoder = new TextEncoder();
      const metadataHash = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(JSON.stringify(metadata))));

      // 2. Prepare Algorand Transaction
      const params = await algodClient.getTransactionParams().do();
      const addr = String(accountAddress).trim();

      // algosdk v2 syntax - ARC-3 compliant
      const txn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
        from: addr,
        suggestedParams: params,
        total: 1,
        decimals: 0,
        defaultFrozen: false,
        unitName: "RWA",
        assetName: formData.name,
        assetURL: `ipfs://${data.IpfsHash}#arc3`,
        assetMetadataHash: metadataHash,
        manager: addr,
        reserve: addr,
        freeze: addr,
        clawback: addr,
      });

      const signedTxn = await peraWallet.signTransaction([[{ txn, signers: [addr] }]]);
      const { txId } = await algodClient.sendRawTransaction(signedTxn[0]).do();
      
      console.log("DEBUG: Transaction submitted with ID:", txId);
      const result = await algosdk.waitForConfirmation(algodClient, txId, 15);
      
      setAssetId(Number(result["asset-index"]));
      setSuccess(true);
    } catch (error) {
      console.error("Minting error details:", error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6">
          <CheckCircle size={40} />
        </div>
        <h2 className="text-2xl font-bold mb-2">Số hoá thành công!</h2>
        <p className="text-gray-400 mb-6">Tài sản của bạn đã được đúc thành NFT (ASA) trên Algorand.</p>
        <div className="glass px-6 py-4 font-mono text-blue-400 mb-6 flex flex-col items-center gap-2">
          <span>Asset ID: {assetId}</span>
          <a 
            href={`https://testnet.explorer.perawallet.app/asset/${assetId}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm bg-blue-500/20 text-blue-300 px-4 py-2 rounded-lg hover:bg-blue-500/30 transition-all flex items-center gap-2"
          >
            <Sparkles size={14} />
            Xem trên Blockchain Explorer
          </a>
        </div>
        <button 
          onClick={() => setSuccess(false)}
          className="text-gray-400 hover:text-white transition-colors underline"
        >
          Tiếp tục số hoá tài sản khác
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
      <div>
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Sparkles className="text-yellow-500" size={20} />
          Thông tin tài sản thực
        </h3>
        
        <form onSubmit={handleMint} className="space-y-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Loại tài sản</label>
            <div className="grid grid-cols-3 gap-3">
              {ASSET_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, type: t.id, name: t.name, description: t.description })}
                  className={`p-3 rounded-xl border text-xs transition-all ${
                    formData.type === t.id ? "border-blue-500 bg-blue-500/10 text-blue-400" : "border-white/10 text-gray-500"
                  }`}
                >
                  {t.type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Tên tài sản</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500 transition-all"
              placeholder="VD: Porsche 911 GT3 RS"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Mô tả chi tiết</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-blue-500 transition-all"
              placeholder="Nhập các thông số kỹ thuật, tình trạng pháp lý..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !accountAddress}
            className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Đang xử lý (IPFS + Mint)...
              </>
            ) : (
              <>
                <Upload size={18} />
                Tokenize & Mint NFT
              </>
            )}
          </button>
          {!accountAddress && (
            <p className="text-center text-xs text-red-400 mt-2">Vui lòng kết nối ví để tiếp tục</p>
          )}
        </form>
      </div>

      <div className="flex flex-col justify-center">
        <div className="glass overflow-hidden rounded-2xl group">
          <div className="relative h-64 overflow-hidden bg-gray-900/50 flex items-center justify-center">
            {formData.type ? (
              <img 
                src={getGatewayUrl(ASSET_TEMPLATES.find(t => t.id === formData.type)?.image || "")} 
                alt="Preview" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1621504450181-5d356f61d307?w=800&q=80"; // Fallback image if IPFS is slow
                }}
              />
            ) : null}
            <div className="absolute top-4 right-4 glass px-3 py-1 text-xs">
              Preview
            </div>
          </div>
          <div className="p-6">
            <div className="text-xs text-blue-400 font-bold mb-1 uppercase">
              {ASSET_TEMPLATES.find(t => t.id === formData.type)?.type}
            </div>
            <h4 className="text-xl font-bold mb-2">{formData.name || "Tên tài sản"}</h4>
            <p className="text-gray-400 text-sm line-clamp-2">
              {formData.description || "Mô tả sẽ hiển thị tại đây..."}
            </p>
          </div>
        </div>
        
        <div className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-xs text-yellow-200/60 leading-relaxed">
          <strong>Lưu ý:</strong> Quá trình này sẽ thực hiện upload metadata lên IPFS (Pinata) và đúc tài sản chuẩn ASA trên Algorand Testnet. Tài sản sau khi đúc sẽ nằm trong ví của bạn.
        </div>
      </div>
    </div>
  );
}
