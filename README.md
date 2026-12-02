# Product Explorer + Register/Login (Angular)

Standalone-component Angular app with: product search (RxJS), signal store, HTTP interceptors,
user registration and login (reactive forms, async validator, route guards) and a json-server fake backend.

## Folder contents
```
db.json                      -> copy to the PROJECT ROOT (next to package.json)
src/app/                     -> copy into your project's src/app/ (merge, overwrite when asked)
snippets/app.config.txt      -> 2 small edits to your generated app.config.ts
snippets/root-component.txt  -> replace your root component's template (nav + router-outlet)
```

## Setup (Windows, PowerShell)
```powershell
npm install -g @angular/cli
D:
cd D:\
ng new product-explorer --style=css --ssr=false
cd product-explorer
npm install -D json-server@0.17.4
```
1. Copy `db.json` into `D:\product-explorer\`.
2. Copy the `src\app\` folder from this zip over `D:\product-explorer\src\app\`
   (`app.routes.ts` gets overwritten; that is intended).
3. Apply `snippets\app.config.txt` and `snippets\root-component.txt`.
4. In `package.json`, add inside "scripts":
   `"api": "json-server --watch db.json --port 3000"`

## Run (two terminals in D:\product-explorer)
```powershell
npm run api        # fake backend  -> http://localhost:3000
ng serve -o        # Angular app   -> http://localhost:4200
```

## Try it
1. Open http://localhost:4200 -> redirected to /login (route guard).
2. Register -> check Network tab (GET /users?email=..., POST /users) and db.json.
3. Log in -> Dashboard; DevTools > Application > Local Storage shows `token` and `user`.
4. Products page: type in the search box -> one debounced request; earlier ones are cancelled.

## Notes
Learning setup only: passwords are plain text and the token is fake.
A real backend hashes passwords (bcrypt/Argon2), returns a signed JWT, and ideally uses HttpOnly cookies.

# New sample angular project yet to test on my local machine
