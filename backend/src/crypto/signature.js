const crypto = require("crypto");

function signHash(hash, privateKeyPem) {
  const privateKey = crypto.createPrivateKey({
    key: privateKeyPem,
    format: "pem"
  });

  return crypto.sign(
    "sha256",
    Buffer.from(hash),
    {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_PADDING
    }
  ).toString("base64");
}

function verifySignature(hash, signature, publicKeyPem) {
  if (!publicKeyPem) {
    return false;
  }

  const publicKey = crypto.createPublicKey({
    key: publicKeyPem,
    format: "pem"
  });

  return crypto.verify(
    "sha256",
    Buffer.from(hash),
    publicKey,
    Buffer.from(signature, "base64")
  );
}

module.exports = { signHash, verifySignature };
