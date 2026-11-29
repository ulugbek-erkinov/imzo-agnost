// Three people signed the same bytes: verify each, join one at a time, verify every step
const result = await eimzo.joinAndVerify([p1, p2, p3], referenceDocument, { userIp });

if (result.kind === 'ok') {
  await archive.save(result.pkcs7);                         // one PKCS#7 with three signers
  console.log(result.info.signers.length);                  // 3
}
// DOCUMENT_MISMATCH is thrown if any signature covers different bytes
// (a space, a BOM or another line ending is enough).
