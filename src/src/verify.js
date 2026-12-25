const nacl = require("tweetnacl");

function verifyDiscordSignature(rawBody, signature, timestamp, publicKey) {
  if (!publicKey || !signature || !timestamp) return false;
  try {
    const sigBuf = Buffer.from(signature, "hex");
    const pubBuf = Buffer.from(publicKey, "hex");
    const msgBuf = Buffer.from(timestamp + rawBody, "utf8");
    return nacl.sign.detached.verify(msgBuf, sigBuf, pubBuf);
  } catch {
    return false;
  }
}

module.exports = { verifyDiscordSignature };
