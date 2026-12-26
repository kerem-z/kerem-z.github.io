// Makes the password of the panel. Only its hash goes to Cloudflare; the password is shown once, here.
// It is random and long (about 149 bits), so a fast hash is enough: nobody can guess it, with or without the hash.
import { createHash, randomInt } from "node:crypto";
const letters = "abcdefghjkmnpqrstuvwxyz23456789", part = () => Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join("");
const password = Array.from({ length: 5 }, part).join("-");
console.log(`Password (save it in your password manager, it is not stored anywhere):\n\n  ${password}\n\nThen run  npx wrangler secret put PASSWORD_HASH  and paste this:\n\n  ${createHash("sha256").update(password).digest("hex")}\n`);
