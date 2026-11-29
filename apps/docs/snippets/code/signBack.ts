// Backend: timestamp, then verify, then compare the bytes you expect
const stamped = await eimzo.timestamp(pkcs7, { userIp });
const result = await eimzo.verifyAttached(stamped.pkcs7, { userIp });

if (result.kind !== 'ok') return reply(result.kind === 'rejected' ? 400 : 503, result.message);
if (!sameBytes(result.document, uploadedFile)) return reply(400, 'Signed a different document');

const signer = result.info.signers[0];
await archive.save({ pkcs7: stamped.pkcs7, signer: signer.certificate[0]?.subjectName });
