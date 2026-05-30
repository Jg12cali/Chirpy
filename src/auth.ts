import * as argon2 from "argon2";

import jwt from "jsonwebtoken";

import type { JwtPayload } from "jsonwebtoken";

import { badInput, jwtError } from "./api/errors.js";




export async function hashPassword(password: string) {

const hash = await argon2.hash(password);

return hash;
    

}


export async function checkPasswordHash(password: string, hash: string) {

    if (await argon2.verify(hash, password)) {
      return true
  } else { 
    return false
   
  }  

}


export function makeJWT (userID: string, expiresIn: number, secret: string): string {

type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

const iat = Math.floor(Date.now() / 1000);

const Payload: payload = {iss: "chirpy", sub: userID, iat: iat, exp: iat + expiresIn}

return jwt.sign(Payload, secret)
  
}



export function validateJWT(tokenString: string, secret: string): string {

 try {
    
  const payload = jwt.verify(tokenString, secret)

   if (typeof payload === "string" || !payload.sub) {
    throw new Error("invalid token")
  }
  
  return payload.sub

 } catch {

  throw new jwtError("invalid or expired token", 401)

 }


}

















