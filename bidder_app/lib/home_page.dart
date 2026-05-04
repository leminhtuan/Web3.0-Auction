import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:bidder_app/auction_provider.dart';
import 'package:bidder_app/scanner_page.dart';
import 'package:bidder_app/auction_detail_page.dart';
import 'package:flutter_animate/flutter_animate.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = Provider.of<AuctionProvider>(context);

    return Scaffold(
      appBar: AppBar(
        title: Text('Khám phá RWA', style: Theme.of(context).textTheme.headlineSmall),
        actions: [
          IconButton(
            icon: const Icon(Icons.qr_code_scanner),
            onPressed: () async {
              final result = await Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const ScannerPage()),
              );
              if (result != null) {
                try {
                  // Parse QR JSON from web app
                  final Map<String, dynamic> data = jsonDecode(result as String);
                  final auctionId = data['id'];
                  final auction = provider.auctions.firstWhere(
                    (a) => a.id == auctionId || a.id.contains(auctionId.toString().split('-').last),
                    orElse: () => provider.auctions[0],
                  );
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => AuctionDetailPage(auction: auction)),
                  );
                } catch (e) {
                  // Fallback
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => AuctionDetailPage(auction: provider.auctions[0])),
                  );
                }
              }
            },
          ),
        ],
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: provider.auctions.length,
        itemBuilder: (context, index) {
          final auction = provider.auctions[index];
          return Card(
            margin: const EdgeInsets.only(bottom: 20),
            clipBehavior: Clip.antiAlias,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
            child: InkWell(
              onTap: () {
                Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => AuctionDetailPage(auction: auction)),
                );
              },
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Stack(
                    children: [
                      Image.network(
                        provider.getGatewayUrl(auction.imageUrl),
                        height: 200,
                        width: double.infinity,
                        fit: BoxFit.cover,
                      ),
                      Positioned(
                        top: 12,
                        left: 12,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          decoration: BoxDecoration(
                            color: Colors.redAccent,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: const Text('LIVE', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 10)),
                        ),
                      ),
                    ],
                  ),
                  Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(auction.type.toUpperCase(), style: const TextStyle(color: Colors.blueAccent, fontSize: 12, fontWeight: FontWeight.bold)),
                        const SizedBox(height: 4),
                        Text(auction.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                        const SizedBox(height: 12),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Giá hiện tại', style: TextStyle(color: Colors.grey, fontSize: 12)),
                                Text('${auction.currentBid.toStringAsFixed(0)} ALGO', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.greenAccent)),
                              ],
                            ),
                            const Icon(Icons.arrow_forward_ios, size: 16, color: Colors.grey),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ).animate().fadeIn(delay: Duration(milliseconds: index * 100)).slideY(begin: 0.1);
        },
      ),
    );
  }
}
