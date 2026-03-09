const crypto = require("crypto");

/**
 * Generates SHA-256 hash of given data
 * @param {Object} data
 * @returns {String} hash
 */
function generateHash(data) {
  const jsonData = JSON.stringify(data);
  return crypto
    .createHash("sha256")
    .update(jsonData)
    .digest("hex");
}

module.exports = generateHash;
