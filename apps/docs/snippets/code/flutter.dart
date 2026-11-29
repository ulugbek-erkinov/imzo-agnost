// Until the ImzoKit Dart package ships, the protocol is:
// 1. POST https://example.uz/frontend/mobile/auth  -> { siteId, documentId, challange }
// 2. hash = OzDSt 1106 (GOST R 34.11-94, CryptoPro S-box) of the challenge bytes, lowercase hex
// 3. code = siteId + documentId + hash; code += CRC32 of code read as hex bytes (8 lowercase hex chars)
// 4. launchUrl(Uri.parse('eimzo://sign?qc=$code'))
// 5. poll POST /frontend/mobile/status (documentId=...) until status == 1, then call your backend
final url = Uri.parse('eimzo://sign?qc=$code');
await launchUrl(url, mode: LaunchMode.externalApplication);
