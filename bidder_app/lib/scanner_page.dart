import 'package:flutter/material.dart';
import 'qr_scanner_web.dart' 
  if (dart.library.io) 'qr_scanner_mobile.dart';

class ScannerPage extends StatefulWidget {
  const ScannerPage({super.key});

  @override
  State<ScannerPage> createState() => _ScannerPageState();
}

class _ScannerPageState extends State<ScannerPage> {
  final GlobalKey qrKey = GlobalKey(debugLabel: 'QR');

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Quét mã tham gia')),
      body: Column(
        children: [
          Expanded(
            flex: 5,
            child: QRScannerWidget(
              qrKey: qrKey,
              onQRViewCreated: (controller) {
                if (controller != null && controller is! dynamic) {
                   controller.scannedDataStream.listen((scanData) {
                    Navigator.of(context).pop(scanData.code);
                  });
                }
              },
            ),
          ),
          const Expanded(
            flex: 1,
            child: Center(
              child: Text('Hướng camera vào mã QR của phiên đấu giá'),
            ),
          )
        ],
      ),
    );
  }
}
