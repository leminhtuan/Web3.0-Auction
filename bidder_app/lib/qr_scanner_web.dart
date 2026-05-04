import 'package:flutter/material.dart';

class QRScannerWidget extends StatelessWidget {
  final GlobalKey qrKey;
  final Function(dynamic) onQRViewCreated;

  const QRScannerWidget({
    super.key,
    required this.qrKey,
    required this.onQRViewCreated,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      color: Colors.black,
      child: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.videocam_off, color: Colors.white, size: 64),
            const SizedBox(height: 16),
            const Text(
              'Trình quét QR (Chế độ giả lập Web)',
              style: TextStyle(color: Colors.white),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                // Simulate a successful scan
                Navigator.of(context).pop('{"id":"AUC-1", "type":"RWA_AUCTION"}');
              },
              child: const Text('Giả lập quét QR (Porsche)'),
            ),
          ],
        ),
      ),
    );
  }
}
