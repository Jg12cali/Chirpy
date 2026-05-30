import type { Request, Response, NextFunction} from "express";

export class badInput extends Error {
  code: number;

  constructor(message: string, code: number) {
    super(message);
    this.code = code;
  }
}

export class unregisteredUser extends Error {
  code: number;

  constructor(message: string, code: number) {
    super(message);
    this.code = code;
  }
}

export class nonSafeEnviornment extends Error {
  code: number;

  constructor(message: string, code: number) {
    super(message);
    this.code = code;
  }
}

export class jwtError extends Error {
  code: number;

  constructor(message: string, code: number) {
    super(message);
    this.code = code;
  }
}


export function errorHandeler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction

) {

    if (err instanceof badInput) {

     const jsonAnswer = JSON.stringify({ message: err.message});

     res.header("Content-Type", "application/json");

     res.status(err.code).send(jsonAnswer);
   
  } else if (err instanceof nonSafeEnviornment) {

     const jsonAnswer = JSON.stringify({ message: err.message});

     res.header("Content-Type", "application/json");

     res.status(err.code).send(jsonAnswer);
  } else if (err instanceof unregisteredUser) {

     const jsonAnswer = JSON.stringify({ message: err.message});

     res.header("Content-Type", "application/json");

     res.status(err.code).send(jsonAnswer);
  } else if (err instanceof jwtError) {

     const jsonAnswer = JSON.stringify({ message: err.message});

     res.header("Content-Type", "application/json");

     res.status(err.code).send(jsonAnswer);
  } else {
    res.status(500).json({ error: "Internal server error" });
  }

     
}
