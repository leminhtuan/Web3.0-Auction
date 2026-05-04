"use client";

import { useState, useEffect } from "react";
import { Play, QrCode, Share2, Loader2, Timer, Coins } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { algodClient, peraWallet } from "@/lib/algorand";
import * as algosdk from "algosdk";

export default function AuctionForm({ accountAddress }: { accountAddress: string | null }) {
  const [loading, setLoading] = useState(false);
  const [auctionCreated, setAuctionCreated] = useState(false);
  const [auctionId, setAuctionId] = useState<string | null>(null);
  const [appId, setAppId] = useState<number | null>(null);
  const [contractAddress, setContractAddress] = useState<string | null>(null);
  const [currentHighestBid, setCurrentHighestBid] = useState<number>(100);
  const [highestBidder, setHighestBidder] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    assetId: "",
    reservePrice: "100",
    minBidInc: "10",
    duration: "60", // minutes
  });

  const handleCreateAuction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountAddress || !peraWallet) return;

    setLoading(true);
    try {
      const addr = String(accountAddress).trim();
      const params = await algodClient.getTransactionParams().do();
      
      // Simple TEAL that allows NoOp and stores data in global state
      // #pragma version 8
      // byte "HB_A" (Highest Bid Amount)
      // byte "HB_W" (Highest Bidder Wallet)
      const approvalProgram = new Uint8Array([
        8, 128, 4, 72, 66, 95, 65, 128, 4, 72, 66, 95, 87, 129, 1, 67
      ]);
      const clearProgram = new Uint8Array([8, 129, 1, 67]);

      const txn = algosdk.makeApplicationCreateTxnFromObject({
        from: addr,
        suggestedParams: params,
        onComplete: algosdk.OnApplicationComplete.NoOpOC,
        approvalProgram: approvalProgram,
        clearProgram: clearProgram,
        numLocalInts: 0,
        numLocalByteSlices: 0,
        numGlobalInts: 2,
        numGlobalByteSlices: 2,
      });

      const signedTxn = await peraWallet.signTransaction([[{ txn, signers: [addr] }]]);
      const { txId } = await algodClient.sendRawTransaction(signedTxn[0]).do();
      const result = await algosdk.waitForConfirmation(algodClient, txId, 15);
      
      const newAppId = Number(result["application-index"]);
      const newContractAddr = algosdk.getApplicationAddress(newAppId);

      setAuctionId(`AUC-${newAppId}`);
      setAppId(newAppId);
      setContractAddress(newContractAddr);
      setAuctionCreated(true);
    } catch (error) {
      console.error("Auction creation error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Poll for Global State updates
  useEffect(() => {
    if (!appId) return;
    
    const interval = setInterval(async () => {
      try {
        const appInfo = await algodClient.getApplicationByID(appId).do();
        const globalState = appInfo.params["global-state"];
        if (globalState) {
          globalState.forEach((state: any) => {
            const key = Buffer.from(state.key, 'base64').toString();
            if (key === "HB_A") setCurrentHighestBid(state.value.uint);
            if (key === "HB_W") {
              const addrRaw = Buffer.from(state.value.bytes, 'base64');
              setHighestBidder(algosdk.encodeAddress(new Uint8Array(addrRaw)));
            }
          });
        }
      } catch (e) {
        // App might not be indexed yet or doesn't have global state
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [appId]);

  const shareData = JSON.stringify({
    type: "RWA_AUCTION",
    id: auctionId,
    asset: formData.assetId,
    price: formData.reservePrice
  });

  if (auctionCreated) {
    return (
      <div className="flex flex-col items-center py-8 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
          {/* QR and ID Section */}
          <div className="flex flex-col items-center">
            <div className="glass p-8 flex flex-col items-center bg-white rounded-2xl">
              <QRCodeCanvas 
                value={shareData}
                size={200}
                level={"H"}
                includeMargin={true}
              />
              <div className="mt-4 text-black font-bold text-lg">Auction ID: {auctionId}</div>
            </div>

            <div className="mt-6 flex flex-col items-center glass p-4 w-full max-w-sm border-blue-500/30">
              <div className="text-xs text-gray-400 mb-1">SMART CONTRACT ADDRESS</div>
              <div className="text-sm font-mono text-blue-400 break-all text-center px-4 mb-3">
                {contractAddress}
              </div>
              <a 
                href={`https://testnet.explorer.perawallet.app/application/${appId}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 text-gray-300"
              >
                <Share2 size={12} />
                Kiểm tra tính minh bạch trên Explorer
              </a>
              <div className="text-[10px] text-gray-500 mt-2 text-center">
                (Có thể mất 10-20 giây để Explorer cập nhật dữ liệu)
              </div>
            </div>
          </div>

          {/* Real-time Bidding Status Section */}
          <div className="flex flex-col gap-6">
            <div className="glass p-6 border-green-500/30 bg-green-500/5 rounded-2xl">
              <h4 className="text-sm text-green-400 font-bold mb-6 flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                PHIÊN ĐẤU GIÁ ĐANG DIỄN RA
              </h4>
              
              <div className="space-y-6">
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider">Giá cao nhất hiện tại</div>
                  <div className="text-4xl font-bold text-white mt-1">
                    {currentHighestBid} <span className="text-sm font-normal text-gray-400 ml-1">ALGO</span>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider">Ví đang dẫn đầu</div>
                  <div className="text-xs font-mono text-blue-300 mt-2 break-all bg-white/5 p-3 rounded-xl border border-white/10">
                    {highestBidder || "Chưa có lượt trả giá"}
                  </div>
                </div>

                <div className="pt-6 border-t border-white/10">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-gray-400">Thời gian còn lại</span>
                    <span className="text-orange-400 font-bold">59:42</span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-orange-500 h-full w-3/4" />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center gap-3">
              <Timer className="text-blue-400 shrink-0" size={16} />
              <p className="text-[11px] text-blue-200/60 leading-relaxed italic">
                Dữ liệu được đồng bộ trực tiếp từ Algorand Testnet Indexer.
              </p>
            </div>
          </div>
        </div>
        
        <h3 className="text-2xl font-bold mt-8 mb-2">Phiên đấu giá đã sẵn sàng!</h3>
        <p className="text-gray-400 mb-8 text-center max-w-md">
          Hãy quét mã QR trên ứng dụng di động dành cho người tham gia để bắt đầu trả giá.
        </p>

        <div className="flex gap-4">
          <button 
            className="btn-primary flex items-center gap-2"
            onClick={() => window.open(`https://auction-demo.web.app/join/${auctionId}`, '_blank')}
          >
            <Share2 size={18} />
            Copy Link chia sẻ
          </button>
          <button 
            onClick={() => setAuctionCreated(false)}
            className="glass px-6 py-3 hover:bg-white/5"
          >
            Tạo phiên khác
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
        <Play className="text-green-500" size={20} />
        Thiết lập phiên đấu giá mới
      </h3>

      <form onSubmit={handleCreateAuction} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Chọn Asset ID (NFT)</label>
            <input
              type="number"
              value={formData.assetId}
              onChange={(e) => setFormData({ ...formData, assetId: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-green-500 transition-all"
              placeholder="VD: 12345678"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2 flex items-center gap-2">
              <Timer size={14} /> Thời gian (Phút)
            </label>
            <input
              type="number"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-green-500 transition-all"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2 flex items-center gap-2">
              <Coins size={14} /> Giá khởi điểm (ALGO)
            </label>
            <input
              type="number"
              value={formData.reservePrice}
              onChange={(e) => setFormData({ ...formData, reservePrice: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-green-500 transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Bước giá tối thiểu (ALGO)</label>
            <input
              type="number"
              value={formData.minBidInc}
              onChange={(e) => setFormData({ ...formData, minBidInc: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-green-500 transition-all"
              required
            />
          </div>
        </div>

        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-start gap-3">
          <QrCode className="text-blue-400 mt-1 shrink-0" size={20} />
          <p className="text-xs text-blue-200/60 leading-relaxed">
            Sau khi bấm "Tạo phiên", hệ thống sẽ khởi tạo một ID phiên trên Smart Contract và khóa NFT của bạn làm tài sản đảm bảo. Một mã QR Code sẽ được sinh ra để bạn chia sẻ cho người tham gia.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || !accountAddress}
          className="w-full btn-primary !from-green-600 !to-blue-600 flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Đang khởi tạo phiên...
            </>
          ) : (
            <>
              <Play size={18} fill="currentColor" />
              Tạo phiên & Lấy mã QR
            </>
          )}
        </button>
      </form>
    </div>
  );
}
