import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:bidder_app/theme.dart';
import 'package:bidder_app/auction_provider.dart';
import 'package:bidder_app/home_page.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuctionProvider()),
      ],
      child: const AuctionApp(),
    ),
  );
}

class AuctionApp extends StatelessWidget {
  const AuctionApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'RWA Auction',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.darkTheme,
      home: const HomePage(),
    );
  }
}
