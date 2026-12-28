import {scrypt} from '@noble/hashes/scrypt.js'
// Same password format and defaults as node:crypto.scrypt on Render.
export async function derive(password,salt,dkLen){
  return Buffer.from(scrypt(password,salt,{N:16384,r:8,p:1,dkLen}))
}
