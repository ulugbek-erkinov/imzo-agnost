// Before (imzo-agnost 1.x)
EIMZOClient.listAllUserKeys(idGen, uiGen, (items) => {
  EIMZOClient.loadKey(items[0], (id) => {
    EIMZOClient.createPkcs7(id, data, null, (pkcs7) => send(pkcs7), onError);
  }, onError);
}, onError);

// After (ImzoKit)
const client = await connectDesktop();
const [key] = await client.keys.all();
const { pkcs7 } = await (await client.ring.get(key)).sign(data);
send(pkcs7);
