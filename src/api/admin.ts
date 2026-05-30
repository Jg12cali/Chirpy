import type { Request, Response, NextFunction } from "express";
import type { APIConfig } from "../config.js";

export function displayAdminmetrics(configOb: APIConfig) {
  
return function (req: Request, res: Response, next: NextFunction) {

  const adminPage = `<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${configOb.fileserverHits} times!</p>
  </body>
</html>`;

res.set("Content-Type", "text/html; charset=utf-8").send(adminPage);

console.log("metrics have been reset")

   
  }
};
