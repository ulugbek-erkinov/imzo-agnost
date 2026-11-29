// Login
const result = await eimzo.mobile.authenticate(documentId, { userIp });

// Signing: send exactly the bytes the phone hashed
const signed = await eimzo.mobile.verify(documentId, documentBytes, { userIp });
if (signed.kind === 'ok') await archive.save(signed.pkcs7Attached);
