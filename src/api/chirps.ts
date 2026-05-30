import type { Request, Response } from "express";
import { insertChirp, getChirps, getChirp } from "../DB/queries/chirps.js";
import { getUserById } from "../DB/queries/users.js";
import { badInput, unregisteredUser } from "./errors.js";


const bannedWords = ['kerfuffle', 'sharbert', 'fornax']

const pattern = new RegExp(bannedWords.join('|'), 'gi');


export async function createChirp(req: Request, res: Response) {
    
    const parsedBody = req.body

    const {body, userId} = parsedBody
    
    const user = await getUserById(userId)
 
    if(!user) {
      throw new unregisteredUser("User is not registered", 404);
    } else if(body.length <= 140) {

    const validatedBody = body.replace(pattern, (match: string) => '*'.repeat(match.length))

    const createdChirp = await insertChirp({body: validatedBody, userId})

    res.header("Content-Type", "application/json");

    const jsonAnswer = JSON.stringify({createdChirp});

    res.status(201).send(jsonAnswer);
    } else {
      throw new badInput("Chirp is too long. Max length is 140", 400);
    }
  } 



  export async function fetchChirps(req: Request, res: Response) {

    const chirps = await getChirps()

    res.header("Content-Type", "application/json");

    const jsonAnswer = JSON.stringify(chirps);

    res.status(200).send(jsonAnswer);


  }



  export async function fetchChirp(req: Request, res: Response) {

    const chirp = await getChirp(req.params.chirpId as string)

    if(!chirp) throw new badInput("The chirp you are looking for does not exist", 404)

    res.header("Content-Type", "application/json");

    const jsonAnswer = JSON.stringify(chirp);

    res.status(200).send(jsonAnswer);


  }
