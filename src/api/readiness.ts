import type { Request, Response, NextFunction } from "express";

export function handlerReadiness(req: Request, res: Response) {
  res.set("Content-Type", "text/plain; charset=utf-8");
  res.send("OK");
};



export function handlerLogResponses(req: Request, res: Response, next: NextFunction) {

    res.on("finish", () => {

    const statusCode = res.statusCode;

    if (!(res.statusCode >= 200 && res.statusCode <= 299)){
        console.log(`[NON-OK]${req.method} ${req.url} - Status: ${statusCode}`);
    }


    });

    next();


}
