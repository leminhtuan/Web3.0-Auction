import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:algorand_dart/algorand_dart.dart';

class AuctionItem {
  final String id;
  final String name;
  final String type;
  final String imageUrl;
  double currentBid;
  final DateTime endTime;
  final String status;

  AuctionItem({
    required this.id,
    required this.name,
    required this.type,
    required this.imageUrl,
    required this.currentBid,
    required this.endTime,
    this.status = 'LIVE',
  });
}

class AuctionProvider with ChangeNotifier {
  final Algorand algorand = Algorand(
    algodClient: AlgodClient(
      apiUrl: 'https://testnet-api.473.it', // Alternative stable endpoint
      apiKey: '',
    ),
    indexerClient: IndexerClient(
      apiUrl: 'https://testnet-idx.473.it',
      apiKey: '',
    ),
  );

  Account? _account;
  Account? get account => _account;

  AuctionProvider() {
    _initAccount();
  }

  Future<void> _initAccount() async {
    _account = await algorand.createAccount();
    print("BIDDER ADDRESS: ${_account?.publicAddress}");
    notifyListeners();
  }

  String getGatewayUrl(String url) {
    if (url.startsWith('ipfs://')) {
      // Cloudflare gateway is often more reliable for public content
      return url.replaceFirst('ipfs://', 'https://cloudflare-ipfs.com/ipfs/');
    }
    return url;
  }

  List<AuctionItem> _auctions = [
    AuctionItem(
      id: 'AUC-1',
      name: 'Porsche 911 GT3 RS',
      type: 'Xe hơi',
      imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800',
      currentBid: 5200,
      endTime: DateTime.now().add(const Duration(minutes: 45)),
    ),
    AuctionItem(
      id: 'AUC-2',
      name: 'Penthouse Quận 1',
      type: 'Bất động sản',
      imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800',
      currentBid: 150000,
      endTime: DateTime.now().add(const Duration(hours: 2)),
    ),
    AuctionItem(
      id: 'AUC-3',
      name: 'Tranh Sơn Dầu "Hạ Long"',
      type: 'Tranh nghệ thuật',
      imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800',
      currentBid: 850,
      endTime: DateTime.now().add(const Duration(hours: 5)),
    ),
  ];

  List<AuctionItem> get auctions => _auctions;

  Future<void> placeBid(String auctionId, double amount, BuildContext context) async {
    if (_account == null) return;

    try {
      // Extract App ID from auctionId (e.g., AUC-1234 -> 1234)
      final appId = int.tryParse(auctionId.split('-').last) ?? 0;
      if (appId == 0) throw "ID hợp đồng không hợp lệ";

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Đang gửi giao dịch lên Blockchain...')),
      );

      final params = await algorand.getSuggestedTransactionParams();
      
      // Manually encode integer to 8 bytes big-endian for Algorand
      final bidAmountBytes = Uint8List(8);
      final data = ByteData.view(bidAmountBytes.buffer);
      data.setUint64(0, amount.toInt(), Endian.big);

      // Create Application Call Transaction
      final tx = await (ApplicationCallTransactionBuilder()
        ..sender = _account!.address
        ..applicationId = appId
        ..arguments = [
          Uint8List.fromList('HB_A'.codeUnits), // Key
          bidAmountBytes, // Value
          Uint8List.fromList('HB_W'.codeUnits), // Key for wallet
          _account!.address.toBytes(), // Value (Wallet address)
        ]
        ..suggestedParams = params
      ).build();

      // Sign and send
      final signedTx = await tx.sign(_account!);
      
      // In algorand_dart, sendRawTransaction expects Uint8List from messagepack encoding
      final txId = await algorand.sendRawTransaction(
        Encoder.encodeMessagePack(signedTx.toMessagePack()),
      );
      
      // Wait for confirmation
      await algorand.waitForConfirmation(txId);

      // Update local state
      final index = _auctions.indexWhere((a) => a.id == auctionId);
      if (index != -1) {
        _auctions[index].currentBid = amount;
        notifyListeners();
      }

      _showBankNotification(context, "Giao dịch thành công! TxID: ${txId.substring(0, 10)}...");
    } catch (e) {
      _showBankNotification(context, "Lỗi giao dịch: $e");
    }
  }

  void _showBankNotification(BuildContext context, String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.blueAccent,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }
}
